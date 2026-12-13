import "./extra-eggs.css";

const scene = document.querySelector(".scene");
const surface = document.querySelector("#sky-drawing-surface");
const drawing = document.querySelector("#drawn-stars");
const perch = document.querySelector("#rooftop-perch");
const flock = document.querySelector("#rooftop-birds");
const title = document.querySelector("h1");
const titleWord = title.querySelector(".title-word");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

let stroke;
const fadingMarks = new Map();

function addMark(className, x, y, width, angle) {
  const mark = document.createElement("i");
  mark.className = className;
  mark.style.left = `${x}px`;
  mark.style.top = `${y}px`;
  if (width) {
    mark.style.width = `${width}px`;
    mark.style.transform = `rotate(${angle}rad)`;
  }
  drawing.append(mark);

  const fade = mark.animate([
    { opacity: 0 },
    { opacity: 1, offset: .12 },
    { opacity: .69, offset: .59 },
    { opacity: 0 }
  ], { duration: width ? 1580 : 2050, easing: "ease-out" });
  fadingMarks.set(mark, fade);
  const remove = () => {
    mark.remove();
    fadingMarks.delete(mark);
  };
  fade.finished.then(remove, remove);
  if (fadingMarks.size > 64) {
    const oldest = fadingMarks.keys().next().value;
    fadingMarks.get(oldest).cancel();
  }
}

function pointInSky(event) {
  const bounds = surface.getBoundingClientRect();
  const heading = title.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom) return null;

  const word = titleWord.getBoundingClientRect();
  if (event.clientX >= word.left && event.clientX <= word.right
    && event.clientY >= heading.top && event.clientY <= heading.bottom) return null;

  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

surface.addEventListener("pointerdown", (event) => {
  if (reduced.matches || event.button !== 0 || stroke) return;
  const position = pointInSky(event);
  if (position) stroke = { id: event.pointerId, position, drawing: false };
});

surface.addEventListener("pointermove", (event) => {
  if (!stroke || stroke.id !== event.pointerId) return;
  const position = pointInSky(event);
  if (!position) return;
  const { x, y } = stroke.position;
  const dx = position.x - x;
  const dy = position.y - y;
  const distance = Math.hypot(dx, dy);
  if (distance < 18) return;

  if (!stroke.drawing) {
    surface.setPointerCapture(event.pointerId);
    stroke.drawing = true;
    addMark("drawn-star", x, y);
  }
  if (distance <= 115) addMark("drawn-link", x, y, distance, Math.atan2(dy, dx));
  addMark("drawn-star", position.x, position.y);
  stroke.position = position;
});

function finishStroke(event) {
  if (stroke?.id === event.pointerId) stroke = null;
}

window.addEventListener("pointerup", finishStroke);
window.addEventListener("pointercancel", finishStroke);
surface.addEventListener("lostpointercapture", finishStroke);

const birds = Array.from({ length: 5 }, (_, index) => {
  const bird = document.createElement("span");
  bird.className = "rooftop-bird";
  bird.style.setProperty("--beat", `${148 + index * 21}ms`);
  flock.append(bird);
  return bird;
});
let flight = [];

function releaseBirds() {
  if (reduced.matches || flight.some((animation) => animation.playState === "running")) return;

  const sceneBounds = scene.getBoundingClientRect();
  const trigger = perch.getBoundingClientRect();
  const x = trigger.left - sceneBounds.left + trigger.width / 2;
  const y = trigger.top - sceneBounds.top + trigger.height / 2;
  const crossing = Math.min(sceneBounds.width * .45, 560);
  const climb = Math.max(138, sceneBounds.height * .39);

  flock.classList.add("flying");
  flight = birds.map((bird, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const wave = Math.ceil(index / 2);
    const spacing = wave * side * 24;
    return bird.animate([
      { opacity: 0, transform: `translate(${x + spacing * .28}px,${y}px) rotate(-22deg) scale(.55)` },
      { opacity: .9, offset: .24, transform: `translate(${x - crossing * .16 + spacing}px,${y - climb * .34 + wave * 8}px) rotate(-18deg) scale(.82)` },
      { opacity: .89, offset: .62, transform: `translate(${x - crossing * .59 + spacing}px,${y - climb * .78 + wave * 11}px) rotate(-7deg) scale(.97)` },
      { opacity: 0, transform: `translate(${x - crossing + spacing}px,${y - climb + wave * 13}px) rotate(3deg) scale(.69)` }
    ], { delay: index * 88, duration: 2550 + index * 61, easing: "linear" });
  });
  Promise.allSettled(flight.map((animation) => animation.finished)).then(() => flock.classList.remove("flying"));
}

perch.addEventListener("pointerenter", releaseBirds);
perch.addEventListener("click", releaseBirds);
reduced.addEventListener("change", () => {
  if (!reduced.matches) return;
  stroke = null;
  for (const animation of fadingMarks.values()) animation.cancel();
  for (const animation of flight) animation.cancel();
});
