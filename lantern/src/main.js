import "./style.css";
import "./trust.css";
import "./trust.js";
import "./stars.js";
import "./extra-eggs.js";
import "./continuation.css";
import "./platform.js";
import { entranceElapsed, finishEntrance } from "./entrance.js";
import { achievementDetail, profiles } from "./profiles.js";

const scene = document.querySelector(".scene");
const title = document.querySelector(".title");
const wall = document.querySelector("#wall");
const beam = document.querySelector("#beam");
const glow = document.querySelector("#flame-glow");
const spill = document.querySelector("#lantern-spill");
const cursorGlow = document.querySelector("#cursor-glow");
const wick = document.querySelector("#wick");
const lanternPhoto = document.querySelector("#stock-lantern");
const rooftop = document.querySelector("#rooftop");
const evidence = document.querySelector("#evidence");
const bubbles = [...evidence.querySelectorAll(".thought")];
const announcement = document.querySelector("#announcement");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const rows = 6;
const columnPool = 38;
const drift = 0.108;
const lanternArt = { flameX: .483, flameY: .610, footY: .976 };

const state = {
  width: 0,
  wallWidth: 0,
  height: 0,
  compact: false,
  portraitSize: 0,
  visibleColumns: 0,
  source: { x: 0, y: 0 },
  lanternMask: { width: 84, height: 145, centerLift: 30 },
  pointer: null,
  origin: { x: 0, y: 0 },
  titleBottom: 0,
  phase: 0,
  hovered: null,
  focused: null,
  pinned: null,
  overEvidence: false,
  readingEvidence: false,
  dirty: true
};

const columns = Array.from({ length: columnPool }, (_, loopIndex) => {
  const element = document.createElement("div");
  element.className = "portrait-column";
  element.hidden = true;
  wall.append(element);
  const column = { loopIndex, order: null, element, ambient: null, reveal: 1, portraits: [] };

  for (let row = 0; row < rows; row++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "portrait";
    button.tabIndex = -1;
    button.style.setProperty("--row", row);
    button.setAttribute("aria-hidden", "true");

    const face = document.createElement("span");
    face.className = "portrait-face";
    const image = document.createElement("span");
    image.className = "portrait-image";
    image.setAttribute("aria-hidden", "true");
    face.append(image);
    button.append(face);
    element.append(button);
    column.portraits.push({
      button, image, row, column, profile: null, lit: false, clearance: null, x: 0, y: 0, scale: 1
    });
  }
  return column;
});
const portraitsByButton = new Map(columns.flatMap(({ portraits }) => portraits.map((portrait) => [portrait.button, portrait])));

function wrap(number, limit) {
  return ((number % limit) + limit) % limit;
}

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function changed() {
  state.dirty = true;
}

function resetPortrait(portrait) {
  for (const key of ["hovered", "focused", "pinned"]) {
    if (state[key] === portrait) state[key] = null;
  }
}

function updateLightAccess(portrait, lit) {
  if (portrait.lit === lit) return;
  portrait.lit = lit;
  const { button } = portrait;
  button.classList.toggle("lit", lit);
  button.setAttribute("aria-hidden", String(!lit));
  button.tabIndex = lit ? 0 : -1;
  if (lit) {
    button.setAttribute("aria-label", "Show example achievements");
    button.setAttribute("aria-pressed", "false");
  } else {
    button.removeAttribute("aria-label");
    button.removeAttribute("aria-pressed");
    resetPortrait(portrait);
  }
}

function applyProfile(portrait, order) {
  const profile = profiles[wrap(order * rows + portrait.row + 121, profiles.length)];
  if (portrait.profile === profile) return;
  portrait.profile = profile;
  portrait.image.style.setProperty("--portrait", `url("${profile.image}")`);
  portrait.image.style.setProperty("--position", profile.position);
  resetPortrait(portrait);
}

function measure() {
  const { width, height, top, left } = scene.getBoundingClientRect();
  state.width = width;
  state.origin = { x: left + window.scrollX, y: top + window.scrollY };
  state.height = height;
  state.compact = width <= 650;
  state.wallWidth = Math.min(width, 2380, Math.max(1240, height * 2.5));
  state.rowGap = state.compact ? clamp(height * .055, 32, 45) : clamp(height * .068, 39, 84);
  const columnSpacing = clamp(state.rowGap * 1.06, 47, 76);
  state.portraitSize = state.compact
    ? clamp(width * .078, 23, 35)
    : Math.min(state.rowGap * .84, clamp(state.wallWidth / 31, 32, 65));
  state.visibleColumns = state.compact
    ? clamp(Math.round(width / 42), 8, 12)
    : clamp(Math.round(state.wallWidth / columnSpacing), 13, 32);
  state.titleBottom = title.getBoundingClientRect().bottom - top;
  scene.style.setProperty("--wall-width", `${state.wallWidth}px`);
  wall.style.setProperty("--portrait-size", `${state.portraitSize}px`);
  wall.style.setProperty("--row-gap", `${state.rowGap}px`);
  if (displayed) evidenceWidth = evidence.offsetWidth;

  if (lanternPhoto.naturalWidth) {
    lanternPhoto.style.bottom = "";
    let lamp = lanternPhoto.getBoundingClientRect();
    if (!state.compact && width / height > 2.08 && rooftop.naturalWidth) {
      const cover = Math.max(width / rooftop.naturalWidth, height / rooftop.naturalHeight);
      const artWidth = rooftop.naturalWidth * cover;
      const artHeight = rooftop.naturalHeight * cover;
      const artX = (lamp.left - left + lamp.width * lanternArt.flameX + (artWidth - width) / 2) / artWidth;
      const cropY = parseFloat(getComputedStyle(rooftop).objectPosition.split(" ")[1]) / 100;
      const ledgeY = artHeight * (.865 - .055 * artX) - (artHeight - height) * cropY;
      const foot = clamp(ledgeY, height * .79, height * .95);
      lanternPhoto.style.bottom = `${height - foot - lamp.height * (1 - lanternArt.footY)}px`;
      lamp = lanternPhoto.getBoundingClientRect();
    }
    state.source.x = lamp.left - left + lamp.width * lanternArt.flameX;
    state.source.y = lamp.top - top + lamp.height * lanternArt.flameY;
    state.lanternMask = { width: lamp.width * .43, height: lamp.height * .43, centerLift: lamp.height * .09 };
    for (const element of [glow, wick]) {
      element.style.left = `${state.source.x}px`;
      element.style.top = `${state.source.y}px`;
    }
    spill.style.left = `${state.source.x}px`;
    spill.style.top = `${lamp.top - top + lamp.height * lanternArt.footY - 3}px`;
    scene.classList.add("ready");
  }

  changed();
}

function placePortraits(introTime) {
  const { width, wallWidth, height, compact, rowGap, visibleColumns, phase, source, lanternMask } = state;
  const arc = compact ? .88 : 1.02;
  const radius = wallWidth * (compact ? .47 : .488) / Math.sin(arc);
  const top = Math.max(height * (compact ? .48 : .478), state.titleBottom + 31);
  const bow = compact ? 35 : clamp(height * .081, 43, 108);
  const tilt = compact ? 11 : 28;
  const featuredEvery = compact ? 4 : 7;
  const depthRange = 1 - Math.cos(arc);
  const revealSpread = compact ? 720 : 945;
  const revealDuration = compact ? 470 : 535;

  for (const column of columns) {
    const { element } = column;
    const turn = Math.round((phase - column.loopIndex) / columnPool);
    const order = column.loopIndex + turn * columnPool;
    const relative = (order - phase) * 2 / visibleColumns;
    const edgeFade = clamp((1.105 - Math.abs(relative)) / .15, 0, 1);
    if (edgeFade <= 0) {
      if (!element.hidden) {
        element.hidden = true;
        for (const portrait of column.portraits) updateLightAccess(portrait, false);
      }
      continue;
    }

    const angle = relative * arc;
    const depth = Math.cos(angle);
    const x = width / 2 + Math.sin(angle) * radius;
    const scale = .72 + depth * .28;
    const stagger = compact && wrap(order, 2) === 1 ? 5 : 0;
    const firstY = top - ((1 - depth) / depthRange) * bow - relative * tilt + stagger;
    const featureRow = wrap(Math.floor(order / featuredEvery) * 2 + 3, rows - 1);
    const featuredColumn = wrap(order, featuredEvery) === 2 && Math.abs(relative) < .97;
    const ambient = ((.52 + .24 * depth) * edgeFade).toFixed(2);
    const newOrder = element.hidden || column.order !== order;
    if (element.hidden) element.hidden = false;
    if (column.ambient !== ambient) {
      column.ambient = ambient;
      element.style.setProperty("--ambient", ambient);
    }
    const lane = (relative + 1.105) / 2.21;
    const reveal = clamp((introTime - 320 - lane * revealSpread) / revealDuration, 0, 1);
    const settled = 1 - (1 - reveal) ** 3;
    const remaining = 1 - settled;
    if (column.reveal !== reveal) {
      element.style.opacity = reveal < 1 ? (reveal * reveal * (3 - 2 * reveal)).toFixed(3) : "";
      element.inert = reveal < .84;
      column.reveal = reveal;
    }
    const roll = remaining > 0 ? ` perspective(440px) rotateY(${(-.42 * remaining).toFixed(3)}rad)` : "";
    const enterX = x - (compact ? 16 : 33) * remaining;
    const enterY = firstY + (compact ? 9 : 13) * remaining;
    const enterScale = scale * (1 - .12 * remaining);
    element.style.transform = `translate3d(${enterX.toFixed(2)}px,${enterY.toFixed(2)}px,0) scale(${enterScale.toFixed(4)})${roll}`;

    for (const portrait of column.portraits) {
      if (newOrder) applyProfile(portrait, order);
      const y = firstY + portrait.row * rowGap * scale;
      let clearance = 1;
      if (Math.abs(x - source.x) < lanternMask.width * 1.17) {
        const across = (x - source.x) / lanternMask.width;
        const down = (y - source.y + lanternMask.centerLift) / lanternMask.height;
        const distance = Math.hypot(across * across, down * down);
        clearance = clamp((distance - .69) / .67, 0, 1);
      }
      const shade = clearance.toFixed(2);
      if (portrait.clearance !== shade) {
        portrait.clearance = shade;
        portrait.button.style.setProperty("--clearance", shade);
      }
      const lit = featuredColumn && portrait.row === featureRow && edgeFade * clearance > .62;
      portrait.x = x;
      portrait.y = y;
      portrait.scale = scale;
      updateLightAccess(portrait, lit);
    }
    column.order = order;
  }
}

function activePortrait() {
  if ((state.overEvidence || state.readingEvidence) && displayed?.lit) return displayed;
  return (state.hovered?.lit ? state.hovered : null) ?? state.focused ?? state.pinned;
}

let glance = null;
function paintGlance() {
  const next = state.hovered && !state.hovered.lit ? state.hovered : null;
  if (glance === next) return;
  glance?.button.classList.remove("glanced");
  glance = next;
  glance?.button.classList.add("glanced");
}

let displayed = null;
let evidenceWidth = 0;
let evidenceHeight = 0;
let bubbleAnimations = [];

function positionEvidence(portrait) {
  const margin = state.compact ? 16 : 22;
  const offset = state.portraitSize * portrait.scale * .87 + (state.compact ? 10 : 17);
  const leftSide = portrait.x + offset + evidenceWidth > state.width - margin;
  const x = leftSide ? portrait.x - offset - evidenceWidth : portrait.x + offset;
  const y = portrait.y - evidenceHeight * .90;
  const left = clamp(x, margin, state.width - evidenceWidth - margin);
  const top = clamp(y, state.titleBottom + 14, state.height - evidenceHeight - 107);

  evidence.toggleAttribute("data-left", leftSide);
  evidence.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
  return { left, top };
}

function showEvidence(portrait) {
  if (displayed !== portrait) {
    displayed?.button.classList.remove("active");
    displayed?.column.element.classList.remove("active-column");
    displayed = portrait;
    bubbleAnimations.forEach((animation) => animation.cancel());

    wall.toggleAttribute("data-inspecting", Boolean(portrait));
    evidence.classList.toggle("visible", Boolean(portrait));
    evidence.toggleAttribute("inert", !portrait);
    evidence.setAttribute("aria-hidden", String(!portrait));
    openThought(null);
    pinnedThought = null;
    if (!portrait) return;

    portrait.button.classList.add("active");
    portrait.column.element.classList.add("active-column");
    portrait.profile.achievements.forEach(([number, description], index) => {
      bubbles[index].querySelector("strong").textContent = number;
      bubbles[index].querySelector(".thought-trigger span").textContent = description;
      bubbles[index].querySelector("p").textContent = achievementDetail(description);
    });
    measureBubbles();
    evidenceWidth = evidence.offsetWidth;
    evidenceHeight = evidence.offsetHeight;
    const position = positionEvidence(portrait);

    if (!reducedMotion.matches) {
      bubbleAnimations = bubbles.map((bubble, index) => {
        const x = portrait.x - (position.left + bubble.offsetLeft + bubble.offsetWidth * .5);
        const y = portrait.y - (position.top + bubble.offsetTop + bubble.offsetHeight * .5);
        return bubble.animate(
          [{ opacity: 0, transform: `translate(${x * .89}px, ${y * .89}px) scale(.53)` },
            { opacity: .78, offset: .55, transform: `translate(${x * .19}px, ${y * .12}px) scale(.92)` },
            { opacity: 1, transform: "translate(0, 0) scale(1)" }],
          { delay: index * 112, duration: 780, easing: "cubic-bezier(.16,.59,.22,1)", fill: "backwards" }
        );
      });
    }
  } else if (portrait) {
    positionEvidence(portrait);
  }
}

let beamX = 0;
let beamY = 0;
let tipOpacity = 0;
function paintBeam(portrait, elapsed) {
  const { source, width, height, pointer } = state;
  const aimX = pointer?.x ?? portrait?.x ?? width * .57;
  const aimY = pointer?.y ?? portrait?.y ?? height * .67;
  const ease = reducedMotion.matches ? 1 : 1 - Math.pow(.987, elapsed);
  beamX += (aimX - beamX) * ease;
  beamY += (aimY - beamY) * ease;
  tipOpacity += ((pointer ? .84 : 0) - tipOpacity) * ease;

  const x = beamX - source.x;
  const y = beamY - source.y;
  beam.style.width = `${Math.hypot(x, y) + 69}px`;
  beam.style.transform = `translate3d(${source.x}px,${source.y}px,0) rotate(${Math.atan2(y, x)}rad)`;
  beam.style.opacity = pointer ? ".87" : ".42";
  cursorGlow.style.transform = `translate3d(${beamX}px,${beamY}px,0)`;
  cursorGlow.style.opacity = tipOpacity.toFixed(3);
}

scene.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  state.pointer = {
    x: clamp(event.pageX - state.origin.x, 0, state.width),
    y: clamp(event.pageY - state.origin.y, 0, state.height)
  };
}, { passive: true });

scene.addEventListener("pointerleave", () => { state.pointer = null; });

let wickAnimation;
function flickerLantern() {
  if (reducedMotion.matches || wickAnimation?.playState === "running") return;
  wickAnimation = glow.animate([
    { opacity: 1, transform: "scale(1)" },
    { opacity: .88, transform: "scale(.84)", offset: .16 },
    { opacity: 1, transform: "scale(1.34)", offset: .42 },
    { opacity: 1, transform: "scale(1)" }
  ], { duration: 950, easing: "ease-in-out" });
}

wick.addEventListener("pointerenter", flickerLantern);
wick.addEventListener("click", flickerLantern);

let previousTime = 0;
let previousMotionPreference = reducedMotion.matches;
let wallEntered = false;
function frame(time) {
  const elapsed = clamp(time - previousTime, 1, 40);
  previousTime = time;
  syncMotionPreference();
  const introTime = entranceElapsed(time);
  // Hover leaves the wall drifting. Keyboard focus and a pinned portrait hold it in place.
  const moving = !reducedMotion.matches && !state.focused && !state.pinned
    && !state.overEvidence && !state.readingEvidence;
  if (moving && introTime > 460) state.phase += drift * elapsed / 1000;

  if (moving || state.dirty || !wallEntered) {
    placePortraits(introTime);
    paintGlance();
    showEvidence(activePortrait());
    state.dirty = false;
  }
  if (!wallEntered && introTime >= (state.compact ? 1530 : 1810)) {
    wallEntered = true;
    finishEntrance();
  }
  paintBeam(activePortrait(), elapsed);
  requestAnimationFrame(frame);
}

function portraitFrom(target) {
  if (!(target instanceof Element)) return null;
  return portraitsByButton.get(target.closest(".portrait")) ?? null;
}

function announce(portrait) {
  announcement.textContent = portrait.profile.achievements.map(([number, description]) => `${number} ${description}.`).join(" ");
}

let leaveTimer = 0;
function schedulePortraitExit() {
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(() => {
    if (!state.overEvidence && !state.readingEvidence) {
      state.hovered = null;
      changed();
    }
  }, 305);
}

wall.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const portrait = portraitFrom(event.target);
  if (!portrait) return;
  clearTimeout(leaveTimer);
  state.hovered = portrait;
  changed();
});

wall.addEventListener("pointerout", (event) => {
  if (event.pointerType === "touch" || portraitFrom(event.target) === portraitFrom(event.relatedTarget)) return;
  schedulePortraitExit();
});

let expandedThought = null;
let pinnedThought = null;

function openThought(thought) {
  if (expandedThought === thought) return;
  for (const bubble of bubbles) {
    const isOpen = bubble === thought;
    bubble.toggleAttribute("data-expanded", isOpen);
    bubble.querySelector("button").setAttribute("aria-expanded", String(isOpen));
    bubble.querySelector(".thought-detail").setAttribute("aria-hidden", String(!isOpen));
  }
  expandedThought = thought;
}

function measureBubbles() {
  for (const bubble of bubbles) bubble.classList.add("measuring");
  const widths = bubbles.map((bubble) => bubble.offsetWidth);
  bubbles.forEach((bubble, index) => {
    bubble.style.setProperty("--closed-width", `${widths[index]}px`);
    bubble.classList.remove("measuring");
  });
}

evidence.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const thought = event.target.closest(".thought");
  if (!thought || thought.contains(event.relatedTarget)) return;
  clearTimeout(leaveTimer);
  state.overEvidence = true;
  openThought(thought);
  changed();
});

evidence.addEventListener("pointerout", (event) => {
  if (event.pointerType === "touch") return;
  const previous = event.target.closest(".thought");
  if (!previous || previous.contains(event.relatedTarget)) return;
  if (!(event.relatedTarget instanceof Element) || !evidence.contains(event.relatedTarget)) {
    state.overEvidence = false;
    schedulePortraitExit();
  }
  openThought(pinnedThought);
  changed();
});

evidence.addEventListener("focusin", (event) => {
  if (!event.target.matches(":focus-visible")) return;
  state.readingEvidence = true;
  clearTimeout(leaveTimer);
  openThought(event.target.closest(".thought"));
  changed();
});

evidence.addEventListener("focusout", (event) => {
  if (event.relatedTarget && evidence.contains(event.relatedTarget)) return;
  state.readingEvidence = false;
  openThought(pinnedThought);
  schedulePortraitExit();
});

evidence.addEventListener("click", (event) => {
  const thought = event.target.closest("button")?.closest(".thought");
  if (!thought) return;
  pinnedThought = pinnedThought === thought ? null : thought;
  openThought(pinnedThought);
});

wall.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && portraitFrom(event.target)?.lit) {
    event.preventDefault();
    const portrait = portraitFrom(event.target);
    showEvidence(portrait);
    bubbles[0].querySelector("button").focus();
  }
});

wall.addEventListener("focusin", (event) => {
  const portrait = portraitFrom(event.target);
  if (!portrait?.lit || !event.target.matches(":focus-visible")) return;
  state.hovered = null;
  state.focused = portrait;
  announce(portrait);
  changed();
});

wall.addEventListener("focusout", () => {
  state.focused = null;
  changed();
});

function unpin() {
  state.pinned?.button.setAttribute("aria-pressed", "false");
  state.pinned = null;
  changed();
}

wall.addEventListener("click", (event) => {
  const portrait = portraitFrom(event.target);
  if (!portrait?.lit) return;
  const alreadyPinned = state.pinned === portrait;
  unpin();
  if (!alreadyPinned) {
    state.pinned = portrait;
    portrait.button.setAttribute("aria-pressed", "true");
    announce(portrait);
  }
});

document.addEventListener("pointerdown", (event) => {
  const portrait = portraitFrom(event.target);
  if (!(event.target instanceof Element) || !evidence.contains(event.target)) {
    if (!portrait?.lit) unpin();
  }
  if (portrait && !portrait.lit && event.pointerType === "mouse") event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  unpin();
  const current = activePortrait();
  const focusWasInEvidence = evidence.contains(document.activeElement);
  state.overEvidence = false;
  state.readingEvidence = false;
  state.hovered = null;
  state.focused = null;
  if (focusWasInEvidence || current?.button === document.activeElement) scene.focus({ preventScroll: true });
  changed();
});

function syncMotionPreference() {
  const prefersLessMotion = reducedMotion.matches;
  if (prefersLessMotion === previousMotionPreference) return;
  previousMotionPreference = prefersLessMotion;
  if (prefersLessMotion) {
    for (const animation of [...bubbleAnimations, wickAnimation]) animation?.cancel();
  }
  changed();
}

reducedMotion.addEventListener("change", syncMotionPreference);

lanternPhoto.addEventListener("load", measure);
rooftop.addEventListener("load", measure);
const observer = new ResizeObserver(measure);
observer.observe(scene);
observer.observe(title);
measure();
requestAnimationFrame(frame);
