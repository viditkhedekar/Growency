import { entranceElapsed, startEntrance, titleEntranceDuration } from "./entrance.js";

const scene = document.querySelector(".scene");
const title = document.querySelector(".title-word");
const titleText = title.querySelector(".title-fallback").textContent;
const lettering = document.querySelector("#star-title");
const subline = document.querySelector(".title-subline");
const sky = document.querySelector("#night-sky");
const trail = document.querySelector("#sky-trail");
const pattern = document.querySelector("#sky-pattern");
const northStar = document.querySelector("#north-star");
const westStar = document.querySelector("#west-star");
const moon = document.querySelector("#moon");
const moonHalo = document.querySelector("#moon-halo");
const signal = document.querySelector("#city-signal");
const glimmers = document.querySelector("#city-glimmers");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function noise(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function sizeCanvas(canvas, width, height) {
  const pixelRatio = Math.min(2, devicePixelRatio || 1, Math.sqrt(6_000_000 / (width * height)));
  canvas.width = Math.ceil(width * pixelRatio);
  canvas.height = Math.ceil(height * pixelRatio);
  const context = canvas.getContext("2d");
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  return context;
}

function makeStar(color) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 36;
  const context = tile.getContext("2d");
  const halo = context.createRadialGradient(18, 18, 0, 18, 18, 18);
  halo.addColorStop(0, "#fffdf8");
  halo.addColorStop(.18, "#fffdf8fa");
  halo.addColorStop(.33, `${color}bd`);
  halo.addColorStop(.56, `${color}43`);
  halo.addColorStop(1, `${color}00`);
  context.fillStyle = halo;
  context.fillRect(0, 0, 36, 36);
  return tile;
}

const sprites = ["#d0eaff", "#91b9ff", "#f6bb8c", "#f9e9c4"].map(makeStar);
let titleFrame;
let sublineEntrance;
let revealedLayout;
function stamp(context, { x, y, size, palette, opacity }) {
  context.globalAlpha = opacity;
  context.drawImage(sprites[palette], x - size / 2, y - size / 2, size, size);
}

function drawTitle() {
  if (!document.fonts.check('110px "Instrument Serif"')) return;
  const titleWidth = title.clientWidth;
  const titleHeight = title.clientHeight;
  if (!titleWidth || !titleHeight) return;
  const layout = `${titleWidth}:${titleHeight}:${devicePixelRatio}`;
  if (layout === revealedLayout) return;
  revealedLayout = layout;
  cancelAnimationFrame(titleFrame);

  const mask = document.createElement("canvas");
  mask.width = titleWidth;
  mask.height = titleHeight;
  const silhouette = mask.getContext("2d", { willReadFrequently: true });
  silhouette.font = '100px "Instrument Serif"';
  const letteringWidth = silhouette.measureText(titleText).width;
  const fontSize = Math.min(titleHeight * .98, (titleWidth - 34) * 100 / letteringWidth);
  silhouette.font = `${fontSize}px "Instrument Serif"`;
  if ("letterSpacing" in silhouette) silhouette.letterSpacing = `${-fontSize * .018}px`;
  const full = silhouette.measureText(titleText);
  const left = (titleWidth - full.width) / 2;
  const baseline = (titleHeight + full.actualBoundingBoxAscent - full.actualBoundingBoxDescent) / 2;
  silhouette.fillStyle = "#c6ddff";
  silhouette.fillText(titleText, left, baseline);
  const glyph = silhouette.getImageData(0, 0, titleWidth, titleHeight).data;

  const settled = document.createElement("canvas");
  const surface = sizeCanvas(settled, titleWidth, titleHeight);
  const display = sizeCanvas(lettering, titleWidth, titleHeight);
  surface.globalAlpha = .061;
  surface.shadowBlur = 6;
  surface.shadowColor = "#a8bbff";
  surface.drawImage(mask, 0, 0);
  surface.shadowBlur = 0;
  const random = noise(72924);
  const flowRandom = noise(39121);
  const flow = [];
  const step = Math.max(1.48, fontSize * .01365);

  for (let y = 3; y < titleHeight - 3; y += step) {
    for (let x = 3; x < titleWidth - 3; x += step) {
      const px = x + (random() - .5) * step;
      const py = y + (random() - .5) * step;
      const alpha = glyph[(Math.floor(py) * titleWidth + Math.floor(px)) * 4 + 3];
      if (alpha < 85 || random() < .24) continue;

      const weight = random();
      const bright = weight > .885;
      const hue = random();
      const palette = hue < .16 ? 2 : hue < .40 ? 1 : hue < .47 ? 3 : 0;
      const size = bright
        ? step * (1.8 + random() * 2.1)
        : step * (.67 + random() * .95);
      const star = { x: px, y: py, size, palette, opacity: .48 + random() * .46 };
      stamp(surface, star);
      if (bright && random() < .08) stamp(surface, { ...star, size: star.size * 2.15, opacity: .14 });
      if (bright && flowRandom() > .42) {
        flow.push({
          ...star,
          lane: Math.max(0, Math.min(1, (px - left) / full.width)),
          drift: 18 + flowRandom() * 48,
          rise: (flowRandom() - .52) * 47,
          lag: flowRandom() * 100
        });
      }

      // A small number of stars sit just outside the letter forms.
      if (bright && random() > .40) {
        stamp(surface, { ...star, x: px + (random() - .5) * step * 8, y: py + (random() - .5) * step * 8,
          size: step * (.65 + random()), opacity: .13 + random() * .25 });
      }
    }
  }

  const firstRender = !title.classList.contains("ready");
  startEntrance();
  title.classList.add("ready");
  if (firstRender && entranceElapsed() < 100) {
    sublineEntrance = subline.animate([
      { opacity: 0, transform: "translateY(9px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], {
      delay: 690, duration: 540, easing: "cubic-bezier(.2,.65,.25,1)", fill: "backwards"
    });
  }

  function reveal(time) {
    const elapsed = entranceElapsed(time);
    display.globalAlpha = 1;
    display.clearRect(0, 0, titleWidth, titleHeight);
    display.drawImage(settled, 0, 0, titleWidth, titleHeight);
    if (elapsed >= titleEntranceDuration) return;

    const front = left - 48 + (full.width + 108) * Math.max(0, elapsed) / 1190;
    const veil = display.createLinearGradient(front - 60, 0, front + 25, 0);
    veil.addColorStop(0, "#fff");
    veil.addColorStop(.52, "#ffffff8a");
    veil.addColorStop(1, "#fff0");
    display.globalCompositeOperation = "destination-in";
    display.fillStyle = veil;
    display.fillRect(0, 0, titleWidth, titleHeight);
    display.globalCompositeOperation = "source-over";

    for (const star of flow) {
      const progress = (elapsed - star.lane * 935 - star.lag) / 365;
      if (progress <= 0 || progress >= 1) continue;
      const approach = (1 - progress) ** 2;
      stamp(display, {
        ...star,
        x: star.x - star.drift * approach,
        y: star.y + star.rise * approach,
        size: star.size * (1.13 - .13 * progress),
        opacity: star.opacity * Math.sin(progress * Math.PI) * .82
      });
    }
    titleFrame = requestAnimationFrame(reveal);
  }
  reveal(performance.now());
}

function drawSky() {
  const width = scene.clientWidth;
  const height = scene.clientHeight;
  const context = sizeCanvas(sky, width, height);
  const random = noise(367);
  const count = Math.round(width * .29);

  for (let i = 0; i < count; i++) {
    const x = random() * width;
    const y = random() * height * .60;
    const distance = 1 - y / (height * .64);
    const near = random() > .947;
    stamp(context, {
      x, y, size: near ? 3 + random() * 4 : .7 + random() * 2.7,
      palette: random() > .78 ? 2 : 0, opacity: distance * (near ? .59 : .15 + random() * .4)
    });
  }
}

let trailMotion;
function shootStar() {
  if (motion.matches || trailMotion?.playState === "running") return;
  const origin = northStar.getBoundingClientRect();
  const bounds = scene.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - bounds.left;
  const y = origin.top + origin.height / 2 - bounds.top;
  const travel = Math.min(bounds.width * .3, 370);
  trailMotion = trail.animate([
    { opacity: 0, transform: `translate(${x}px,${y}px) rotate(158deg) scaleX(.25)` },
    { opacity: .90, offset: .25 },
    { opacity: 0, transform: `translate(${x - travel}px,${y + travel * .39}px) rotate(158deg) scaleX(1)` }
  ], { duration: 870, easing: "cubic-bezier(.28,.65,.45,1)" });
}

const constellation = [[0, 30], [22, 17], [47, 25], [72, 7], [102, 17]];
const connections = [[0, 1], [1, 2], [2, 3], [3, 4]];
for (const [x, y] of constellation) {
  const star = document.createElement("span");
  star.style.left = `${x}px`;
  star.style.top = `${y}px`;
  pattern.append(star);
}
for (const [start, end] of connections) {
  const [x, y] = constellation[start];
  const [endX, endY] = constellation[end];
  const line = document.createElement("i");
  line.style.left = `${x}px`;
  line.style.top = `${y}px`;
  line.style.width = `${Math.hypot(endX - x, endY - y)}px`;
  line.style.transform = `rotate(${Math.atan2(endY - y, endX - x)}rad)`;
  pattern.append(line);
}

let constellationMotion;
function revealConstellation() {
  if (motion.matches || constellationMotion?.playState === "running") return;
  const origin = westStar.getBoundingClientRect();
  const bounds = scene.getBoundingClientRect();
  pattern.style.left = `${origin.left + origin.width / 2 - bounds.left}px`;
  pattern.style.top = `${origin.top + origin.height / 2 - bounds.top - 30}px`;
  constellationMotion = pattern.animate([
    { opacity: 0, transform: "translate(-4px, 7px)" },
    { opacity: .88, transform: "translate(0, 0)", offset: .28 },
    { opacity: .65, offset: .70 },
    { opacity: 0 }
  ], { duration: 2350, easing: "ease-out" });
}

function scenePoint(element) {
  const target = element.getBoundingClientRect();
  const bounds = scene.getBoundingClientRect();
  return {
    x: target.left + target.width / 2 - bounds.left,
    y: target.top + target.height / 2 - bounds.top
  };
}

let haloMotion;
function revealHalo() {
  if (motion.matches || haloMotion?.playState === "running") return;
  const { x, y } = scenePoint(moon);
  moonHalo.style.left = `${x}px`;
  moonHalo.style.top = `${y}px`;
  haloMotion = moonHalo.animate([
    { opacity: 0, transform: "scale(.27)" },
    { opacity: .9, transform: "scale(.9)", offset: .38 },
    { opacity: .48, transform: "scale(1.18)", offset: .66 },
    { opacity: 0, transform: "scale(1.51)" }
  ], { duration: 1880, easing: "cubic-bezier(.2,.6,.3,1)" });
}

const windows = [[0, 20], [13, 20], [27, 13], [46, 13], [68, 18], [81, 18], [99, 8], [112, 8]];
const windowLights = windows.map(([x, y]) => {
  const light = document.createElement("i");
  light.style.left = `${x}px`;
  light.style.top = `${y}px`;
  glimmers.append(light);
  return light;
});

let windowMotion = [];
function lightTheWindows() {
  if (motion.matches || windowMotion.some((animation) => animation.playState === "running")) return;
  const { x, y } = scenePoint(signal);
  glimmers.style.left = `${Math.min(scene.clientWidth - 135, Math.max(0, x - 62))}px`;
  glimmers.style.top = `${y - 29}px`;
  windowMotion = windowLights.map((light, index) => light.animate([
    { opacity: 0 },
    { opacity: .91, offset: .26 },
    { opacity: .72, offset: .63 },
    { opacity: 0 }
  ], { delay: 84 * index, duration: 1120, easing: "ease-in-out" }));
}

for (const event of ["pointerenter", "click"]) {
  northStar.addEventListener(event, shootStar);
  westStar.addEventListener(event, revealConstellation);
  moon.addEventListener(event, revealHalo);
  signal.addEventListener(event, lightTheWindows);
}

motion.addEventListener("change", () => {
  if (!motion.matches) return;
  sublineEntrance?.cancel();
  trailMotion?.cancel();
  constellationMotion?.cancel();
  haloMotion?.cancel();
  windowMotion.forEach((animation) => animation.cancel());
});

const observer = new ResizeObserver(() => {
  drawSky();
  drawTitle();
});
observer.observe(scene);
observer.observe(title);
document.fonts.load('110px "Instrument Serif"').then(drawTitle);
