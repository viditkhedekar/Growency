const viewport = document.querySelector(".heritage-logoViewport");
const track = viewport.querySelector(".heritage-logoTrack");
const original = track.querySelector(".heritage-logoRun");

function fitLogoLoop() {
  const runWidth = original.offsetWidth;
  if (!runWidth) return;

  // Leave one complete run offscreen so the loop also fills ultrawide displays.
  const needed = Math.max(2, Math.ceil(viewport.clientWidth / runWidth) + 1);
  while (track.children.length < needed) {
    const duplicate = original.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    for (const logo of duplicate.querySelectorAll("img")) logo.alt = "";
    track.append(duplicate);
  }
  while (track.children.length > needed) track.lastElementChild.remove();
  track.style.setProperty("--logo-run-end", `${-runWidth}px`);
}

const observer = new ResizeObserver(fitLogoLoop);
observer.observe(viewport);
observer.observe(original);
