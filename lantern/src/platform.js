const platform = document.querySelector(".lantern-continuation");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

function fitIllustration(frame) {
  let canvas = frame.querySelector(":scope > .p3-fit-canvas");
  const art = canvas?.firstElementChild ?? frame.querySelector(":scope > .p3-art");
  if (!art || !frame.clientWidth) return;

  if (!canvas) {
    canvas = document.createElement("div");
    canvas.className = "p3-fit-canvas";
    frame.insertBefore(canvas, art);
    canvas.append(art);
  }

  const width = Number(frame.dataset.width);
  const height = Number(frame.dataset.height);
  const minimum = Number(frame.dataset.minScale) || 0;
  const naturalScale = Math.min(1, frame.clientWidth / width);
  const scale = Math.max(naturalScale, minimum);
  const pans = naturalScale < minimum;

  art.style.width = `${width}px`;
  art.style.transform = `scale(${scale})`;
  canvas.style.width = `${width * scale}px`;
  canvas.style.height = `${height * scale}px`;
  frame.style.height = `${height * scale + (pans ? 40 : 0)}px`;
  frame.classList.toggle("is-panning", pans);

  let hint = frame.querySelector(":scope > .p3-pan-hint");
  if (pans) {
    frame.tabIndex = 0;
    frame.setAttribute("role", "region");
    frame.setAttribute("aria-label", "Product illustration. Scroll horizontally to explore.");
    if (!hint) {
      hint = document.createElement("div");
      hint.className = "p3-pan-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Swipe or scroll to explore →";
      frame.append(hint);
    }
    hint.style.width = `${frame.clientWidth}px`;
  } else {
    hint?.remove();
    frame.removeAttribute("tabindex");
    frame.removeAttribute("role");
    frame.removeAttribute("aria-label");
    frame.scrollLeft = 0;
  }
}

function initAgentTabs() {
  const list = platform.querySelector(".p3-tabs[role=tablist]");
  if (!list) return;

  const tabs = [...list.querySelectorAll("[role=tab]")];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  let index = Math.max(0, tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true"));
  let timer = 0;
  let manuallySelected = false;
  let onScreen = false;
  const switcher = list.closest(".p3-section");

  function keepSelectedTabVisible(behavior) {
    const activeTab = tabs[index];
    const start = activeTab.offsetLeft - 6;
    const end = activeTab.offsetLeft + activeTab.offsetWidth + 6;
    if (start < list.scrollLeft || end > list.scrollLeft + list.clientWidth) {
      list.scrollTo({
        left: start < list.scrollLeft ? start : end - list.clientWidth,
        behavior
      });
    }
  }

  function select(next, focus = false) {
    index = (next + tabs.length) % tabs.length;
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", String(selected));
      panels[position].hidden = !selected;
      if (selected) {
        panels[position].querySelectorAll(".p3-fit").forEach(fitIllustration);
        if (focus) tab.focus();
      }
    });
    keepSelectedTabVisible(reduceMotion.matches ? "instant" : "smooth");
    list.parentElement.style.setProperty("--p3-progress", `${100 * (index + 1) / tabs.length}%`);
  }

  function schedule() {
    clearInterval(timer);
    if (manuallySelected || reduceMotion.matches || document.hidden || !onScreen
      || switcher.matches(":hover") || switcher.contains(document.activeElement)) return;
    timer = setInterval(() => select(index + 1), 8000);
  }

  for (const [position, tab] of tabs.entries()) {
    tab.addEventListener("click", () => {
      manuallySelected = true;
      select(position);
      schedule();
    });
    tab.addEventListener("keydown", (event) => {
      const options = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(options, event.key)) return;
      event.preventDefault();
      manuallySelected = true;
      select(options[event.key], true);
      schedule();
    });
  }

  switcher.addEventListener("pointerenter", schedule);
  switcher.addEventListener("pointerleave", schedule);
  switcher.addEventListener("focusin", schedule);
  switcher.addEventListener("focusout", () => requestAnimationFrame(schedule));
  document.addEventListener("visibilitychange", schedule);
  reduceMotion.addEventListener("change", schedule);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  }, { threshold: .12 }).observe(switcher);
  new ResizeObserver(() => keepSelectedTabVisible("instant")).observe(list);
  select(index);
}

if (platform) {
  const illustrations = [...platform.querySelectorAll(".p3-fit")];
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) fitIllustration(target);
  });
  for (const illustration of illustrations) {
    fitIllustration(illustration);
    observer.observe(illustration);
  }
  initAgentTabs();
}
