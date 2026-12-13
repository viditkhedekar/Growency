const motion = matchMedia("(prefers-reduced-motion: reduce)");
let start;
let finished = false;

export const titleEntranceDuration = 1420;

export function startEntrance() {
  if (start !== undefined || finished) return;
  if (motion.matches || document.hidden) {
    finished = true;
  } else {
    start = performance.now();
  }
}

export function finishEntrance() {
  finished = true;
}

export function entranceElapsed(time = performance.now()) {
  if (finished || motion.matches) return Infinity;
  if (start === undefined) return -Infinity;
  return Math.max(0, time - start);
}

motion.addEventListener("change", () => {
  if (motion.matches) finishEntrance();
});

setTimeout(() => {
  if (start === undefined) finishEntrance();
}, 950);
