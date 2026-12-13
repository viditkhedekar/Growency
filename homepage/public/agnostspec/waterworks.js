const page = document.querySelector("main");
const staticPipe = page.querySelector(".pipeline");
const motionCanvas = page.querySelector(".pipeline-motion");
const motionContext = motionCanvas.getContext("2d");
let context = motionContext;
const intro = page.querySelector(".intro");
const headingCanvas = intro.querySelector(".hero-title-pipes");
const headingSpray = intro.querySelector(".hero-title-spray");
const headingMotionContext = headingSpray.getContext("2d");
const valveControl = intro.querySelector(".hero-valve-control");
const glassControl = intro.querySelector(".hero-glass-control");
const feedback = intro.querySelector("#waterworks-feedback");
const valve = { x: 134, y: 21 };
const valveBurst = { control: valveControl, duration: 1.48, announcement: "The little valve released a fountain." };
const duckReveal = { control: glassControl, duration: 3.2, announcement: "You found the rubber duck." };
const capabilities = page.querySelector(".capabilities");
const setup = page.querySelector(".setup");
const booking = page.querySelector(".booking");
const faq = page.querySelector(".faq");
const workflow = page.querySelector(".workflow");
const pricing = page.querySelector(".pricing");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const machinePhoto = new Image();
const sealStates = Array.from({ length: 4 }, createSeal);
const letterSeals = Array.from({ length: 2 }, createSeal);

function createSeal() {
  return { progress: 0, committed: false, sealedAt: undefined };
}
let layout;
let frame;
let lastFrame;
let animationTime = 0;
let lastOffset;
let pipes = [];

function ease(t) {
  const n = Math.min(1, Math.max(0, t));
  return n * n * (3 - 2 * n);
}

function advanceSeal(state, target, delta, now) {
  state.committed ||= target >= 0.86;
  const goal = state.committed ? 1 : Math.max(0, target);
  const moving = !motion.matches && Math.abs(goal - state.progress) >= 0.004;
  if (motion.matches) {
    state.progress = state.committed ? 1 : 0;
  } else if (moving) {
    state.progress += (goal - state.progress) * (1 - Math.exp(-delta * 14));
  } else {
    state.progress = goal;
  }
  if (state.committed && state.progress >= 0.87) state.sealedAt ??= now;
  return moving;
}

function gradient(top, bottom, stops) {
  const fill = context.createLinearGradient(0, top, 0, bottom);
  for (const [offset, color] of stops) fill.addColorStop(offset, color);
  return fill;
}

function disk(x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fillStyle = color;
  context.fill();
}

function panel(x, y, width, height, radius, color) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
}

function diamond(x, y, size, color) {
  context.save();
  context.translate(x, y);
  context.scale(size / 100, size / 100);
  context.fillStyle = color;
  context.fillRect(-10, -10, 20, 20);
  context.rotate(Math.PI / 4);
  context.lineWidth = 13;
  context.strokeStyle = color;
  context.strokeRect(-29, -29, 58, 58);
  context.restore();
}

// A matched dial insert keeps the pressure needle inside the original metal rim.
function drawGauge(x, y, r, pressure) {
  context.save();
  context.translate(x, y);
  context.scale(r / 62, r / 62);
  const face = context.createRadialGradient(0, 22, 8, 0, 13, 76);
  face.addColorStop(0, "#ffffff");
  face.addColorStop(0.84, "#f4f3fd");
  face.addColorStop(1, "#ced0e4");
  disk(0, 0, 62, face);
  for (let i = -24; i <= 24; i++) {
    context.save();
    context.rotate(i * Math.PI / 32);
    const color = i < -9 ? "#9b521a" : i > 7 ? "#007e63" : "#514966";
    const major = i % 4 === 0;
    context.fillStyle = color;
    context.fillRect(major ? -1.2 : -0.6, -60, major ? 2.4 : 1.2, major ? 12 : 7);
    context.restore();
  }
  diamond(0, 34, 20, "#633cc0");
  context.rotate(-1.54 + 2.82 * pressure);
  context.shadowColor = "#33215d55";
  context.shadowBlur = 2;
  context.shadowOffsetY = 3;
  panel(-2, -52, 4, 70, 2, "#312845");
  context.shadowColor = "transparent";
  disk(0, 0, 8, "#312845");
  disk(0, 0, 5.5, gradient(-6, 6, [[0, "#faf9ff"], [0.45, "#aaa6bd"], [1, "#555067"]]));
  disk(0, 0, 3, "#312845");
  context.restore();
}

const nickel = [[0, "#5d596f"], [0.08, "#bfbfd2"], [0.18, "#fbfaff"],
  [0.34, "#b3b1c6"], [0.5, "#8a879e"], [0.68, "#60596f"], [0.91, "#c5c2d7"], [1, "#777186"]];
const enamel = [[0, "#34226a"], [0.07, "#7961ce"], [0.22, "#ad96ef"],
  [0.34, "#8d6cdd"], [0.58, "#6244bc"], [0.89, "#48318b"], [0.96, "#5a43a5"], [1, "#392768"]];

function drawHeroGauge(gauge, pipeX, diameter, pressure) {
  const {x, y, r} = gauge;
  const neckY = y - diameter * 0.18;
  const neckHeight = diameter * 0.36;
  const neckStart = x + r * 0.57;
  metallicRing(pipeX - diameter * 0.02, y, -Math.PI / 2, diameter * 1.02);
  panel(neckStart, neckY, pipeX - neckStart - diameter * 0.35, neckHeight, 2,
    gradient(neckY, neckY + neckHeight, nickel));
  metallicRing(x + r * 1.19, y, 0, diameter * 0.39);

  context.save();
  context.shadowColor = "#3e315955";
  context.shadowBlur = 13;
  context.shadowOffsetY = 8;
  disk(x, y, r, "#635974");
  context.shadowColor = "transparent";
  disk(x, y, r * 0.99, gradient(y - r, y + r, nickel));
  disk(x, y, r * 0.86, "#6f6984");
  disk(x, y, r * 0.82, "#e1ddec");
  for (const direction of [-1, 1]) {
    disk(x + direction * r * 0.92, y, r * 0.056, "#696481");
    disk(x + direction * r * 0.92, y - 0.8, r * 0.035, "#e2dfee");
  }
  drawGauge(x, y, r * 0.77, pressure);
  context.restore();
}

function drawSleeve(x, y, rotation, diameter, locked) {
  const scale = diameter / 60;
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(scale, scale);

  // Contact shadow on the pipe and split, polished bands around the seal.
  const shadow = context.createLinearGradient(69, 0, 96, 0);
  shadow.addColorStop(0, "#4b406479");
  shadow.addColorStop(1, "#4b406400");
  context.fillStyle = shadow;
  context.fillRect(69, -29, 27, 58);
  panel(-74, -39, 148, 78, 6, "#473859");
  const metal = gradient(-45, 45, nickel);
  for (const side of [-1, 1]) {
    panel(side * 61 - 9, -46, 18, 92, 4, metal);
    panel(side * 61 - 7, -45, 2, 89, 1, "#f7f5ff99");
    panel(side * 61 + 4, -45, 2, 89, 1, "#3b304e60");
  }
  panel(-56, -50, 112, 100, 11, "#39245e");
  panel(-54, -49, 108, 97, 10, gradient(-49, 48, enamel));
  panel(-50, -46, 4, 87, 2, "#f7dfff33");
  panel(46, -45, 4, 87, 2, "#1e054e54");
  for (const side of [-1, 1]) {
    disk(side * 40, 1, 5, "#35195f");
    disk(side * 40, 0, 4, gradient(-4, 4, nickel));
  }
  diamond(0, 1, 55, "#491f91");
  diamond(0, 0, 54, "white");
  panel(-13, 32, 26, 7, 3, "#280e59");
  context.shadowBlur = locked ? 8 : 0;
  context.shadowColor = "#45ffd8";
  panel(-10, 33, 20, 4, 2, locked ? "#66ffe6" : "#ffd08e");
  context.restore();
}

// The sight glass and violet pump come from the previous waterworks photograph.
function drawGlass(x, y, angle, diameter) {
  if (!machinePhoto.naturalWidth) return;
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(diameter / 70, diameter / 70);
  context.save();
  context.beginPath();
  context.roundRect(-66, -38, 132, 76, 5);
  context.clip();
  context.rotate(-Math.PI / 2);
  context.drawImage(machinePhoto, 1626, 369, 96, 180, -45, -76, 90, 152);
  context.restore();

  const alloy = gradient(-43, 43, nickel);
  for (const end of [-1, 1]) {
    const edge = end * 65;
    panel(edge - 8, -42, 16, 84, 3, alloy);
    panel(edge + end * 2 - 1, -43, 3, 86, 1, "#eeeaf7b0");
    for (const lug of [-1, 1]) disk(edge, lug * 34, 2.5, "#6a617f");
  }
  context.restore();
}

const pumpOutline = new Path2D("M 17 148 L 56 148 L 69 94 L 87 79 L 87 37 Q 87 14 111 10 L 205 10 Q 231 10 238 42 L 259 43 Q 292 43 290 68 L 289 102 L 280 112 L 290 148 L 323 148 L 323 249 L 293 249 L 312 295 L 322 301 L 322 324 L 12 324 L 11 300 L 27 294 L 45 250 L 17 250 Z");

function drawPump(x, y, diameter, pressure) {
  context.save();
  context.translate(x, y);
  const scale = diameter / 69;
  context.scale(scale, scale);
  if (machinePhoto.naturalWidth) {
    context.save();
    context.translate(-169, -195);
    context.clip(pumpOutline);
    context.drawImage(machinePhoto, 829, 429, 343, 326, 0, 0, 343, 326);
    context.restore();
  } else {
    disk(0, -12, 76, "#6638a0");
  }
  drawGauge(0, -12, 62, pressure);
  context.restore();
}

function metallicRing(x, y, angle, diameter) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.scale(diameter / 60, diameter / 60);
  panel(-15, -37, 30, 74, 4, gradient(-37, 37, nickel));
  panel(-10, -38, 4, 75, 2, "#f7f5ffbb");
  panel(7, -38, 4, 75, 2, "#442f614e");
  for (const side of [-1, 1]) {
    panel(-20, side * 29 - 3, 7, 6, 1, "#4e4461");
    panel(-19, side * 29 - 3, 4, 3, 1, "#d9d5ea");
  }
  context.restore();
}

const reservoirOutline = new Path2D("M 3 410 L 24 407 L 27 204 L 40 183 L 14 173 L 20 149 L 42 140 L 47 116 L 89 94 L 140 88 L 147 61 L 140 55 Q 105 53 107 27 Q 120 7 176 6 Q 231 6 244 28 Q 245 49 212 55 L 210 87 Q 273 94 301 127 L 306 156 L 314 157 L 315 183 L 293 193 L 292 205 L 316 204 L 329 213 L 328 403 L 335 412 L 338 495 L 305 499 L 308 525 L 321 552 L 330 555 L 329 574 L 249 574 L 249 554 L 259 549 L 246 507 L 80 506 L 67 550 L 79 555 L 78 575 L 15 575 L 12 557 L 25 548 L 27 500 L 3 496 Z");

function drawReservoir(x, y, diameter) {
  if (!machinePhoto.naturalWidth) return;
  context.save();
  context.translate(x, y);
  const scale = diameter / 69;
  context.scale(scale, scale);
  context.translate(-171, -448);
  context.clip(reservoirOutline);
  context.drawImage(machinePhoto, 71, 174, 340, 578, 0, 0, 340, 578);
  context.restore();
}

function pipeGeometry({left, right, top, turns, radius}) {
  const vertices = [{x: -110, y: top}, {x: right, y: top}];
  turns.forEach((y, index) => {
    const rightward = index % 2 !== 0;
    const terminal = index === turns.length - 1;
    vertices.push({x: rightward ? left : right, y});
    vertices.push({x: terminal ? -110 : rightward ? right : left, y});
  });

  const path = new Path2D();
  const pieces = [];
  let start = vertices[0];
  path.moveTo(start.x, start.y);
  for (let index = 1; index < vertices.length - 1; index++) {
    const corner = vertices[index];
    const next = vertices[index + 1];
    const fromX = Math.sign(start.x - corner.x);
    const fromY = Math.sign(start.y - corner.y);
    const toX = Math.sign(next.x - corner.x);
    const toY = Math.sign(next.y - corner.y);
    const end = {x: corner.x + fromX * radius, y: corner.y + fromY * radius};
    const resume = {x: corner.x + toX * radius, y: corner.y + toY * radius};
    pieces.push({start, end}, {
      center: {x: end.x + toX * radius, y: end.y + toY * radius},
      sx: -(fromX + toX), sy: -(fromY + toY)
    });
    path.arcTo(corner.x, corner.y, resume.x, resume.y, radius);
    start = resume;
  }
  const end = vertices.at(-1);
  pieces.push({start, end});
  path.lineTo(end.x, end.y);
  return {path, pieces};
}

function noise(value) {
  let hash = Math.imul(value ^ 17341, 0x45d9f3b);
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

function steel(nx, ny, grain = 0) {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const keyLight = Math.max(0, nx * -0.49 + ny * -0.59 + nz * 0.64);
  const window = Math.max(0, nx * -0.27 + ny * -0.35 + nz * 0.897) ** 24;
  const softbox = Math.max(0, nx * -0.41 + ny * -0.58 + nz * 0.70) ** 80;
  const bounced = Math.max(0, nx * 0.60 + ny * 0.65 + nz * 0.36) ** 9;
  const tone = 92 + keyLight * 83 + window * 63 + softbox * 23 + bounced * 49 + grain;
  return [tone - 0.5, tone + 1.5, tone + 15 - 7 * window];
}

// Each run starts at a point. Curved runs list their control points before their endpoint.
const headingRuns = [
  [[18, 94], [18, 34], [18, 16, 36, 16], [47, 16]],
  [[9, 43], [45, 43]],
  [[110, 94], [110, 43]],
  [[110, 68], [110, 53, 100, 42, 86, 42], [70, 42, 61, 53, 61, 68],
    [61, 83, 70, 94, 86, 94], [100, 94, 110, 83, 110, 68]],
  [[134, 43], [134, 94]],
  [[159, 16], [159, 82], [159, 94, 171, 94], [175, 94]],
  [[194, 43], [194, 71], [194, 94, 216, 94], [238, 94, 238, 71], [238, 43]],
  [[238, 74], [238, 94]],
  [[263, 94], [263, 43]],
  [[263, 66], [268, 43, 287, 43], [294, 43]],
  [[313, 68], [360, 68], [360, 42, 336, 42], [320, 42, 310, 54, 310, 68],
    [310, 83, 322, 94, 338, 94], [350, 94, 358, 87]],
  [[421, 47], [411, 41, 400, 42], [387, 42, 378, 48, 378, 56],
    [378, 65, 387, 66, 401, 69], [416, 72, 425, 75, 425, 82],
    [425, 90, 417, 95, 401, 95], [388, 95, 378, 88]]
];

function sampleBend(start, command, t) {
  const u = 1 - t;
  if (command.length === 4) {
    const [cx, cy, x, y] = command;
    return [u * u * start[0] + 2 * u * t * cx + t * t * x, u * u * start[1] + 2 * u * t * cy + t * t * y];
  }
  const [ax, ay, bx, by, x, y] = command;
  return [
    u ** 3 * start[0] + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * x,
    u ** 3 * start[1] + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * y
  ];
}

function drawPipeHeading() {
  const ink = headingCanvas.getContext("2d");
  if (!ink) return;
  const {width, height} = headingCanvas;
  const scale = 2;
  const radius = 7.6 * scale;
  const reach = radius + 1;
  const nearest = new Float32Array(width * height).fill(reach ** 2);
  const normalX = new Float32Array(nearest.length);
  const normalY = new Float32Array(nearest.length);

  function recordSegment([x1, y1], [x2, y2]) {
    const ax = x1 * scale;
    const ay = y1 * scale;
    const vx = x2 * scale - ax;
    const vy = y2 * scale - ay;
    const lengthSquared = vx * vx + vy * vy;
    const left = Math.max(0, Math.floor(Math.min(ax, ax + vx) - reach));
    const right = Math.min(width - 1, Math.ceil(Math.max(ax, ax + vx) + reach));
    const top = Math.max(0, Math.floor(Math.min(ay, ay + vy) - reach));
    const bottom = Math.min(height - 1, Math.ceil(Math.max(ay, ay + vy) + reach));

    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const dx = x + 0.5 - ax;
        const dy = y + 0.5 - ay;
        const t = Math.max(0, Math.min(1, (dx * vx + dy * vy) / lengthSquared));
        const nx = dx - t * vx;
        const ny = dy - t * vy;
        const distance = nx * nx + ny * ny;
        const index = y * width + x;
        if (distance >= nearest[index]) continue;
        nearest[index] = distance;
        normalX[index] = nx;
        normalY[index] = ny;
      }
    }
  }

  for (const [first, ...commands] of headingRuns) {
    let previous = first;
    for (const command of commands) {
      if (command.length === 2) {
        recordSegment(previous, command);
        previous = command;
        continue;
      }
      let point = previous;
      for (let step = 1; step <= 18; step++) {
        const next = sampleBend(previous, command, step / 18);
        recordSegment(point, next);
        point = next;
      }
      previous = point;
    }
  }

  const surface = document.createElement("canvas");
  surface.width = width;
  surface.height = height;
  const brush = surface.getContext("2d");
  if (!brush) return;
  const pixels = brush.createImageData(width, height);
  for (let index = 0; index < nearest.length; index++) {
    const distance = Math.sqrt(nearest[index]);
    if (distance >= radius + 0.5) continue;
    const divisor = Math.max(radius, distance);
    const [red, green, blue] = steel(normalX[index] / divisor, normalY[index] / divisor, 3 * (noise(index) - 0.5));
    const offset = index * 4;
    pixels.data[offset] = red * 0.96;
    pixels.data[offset + 1] = green * 0.94;
    pixels.data[offset + 2] = blue;
    pixels.data[offset + 3] = 255 * Math.min(1, radius - distance + 0.5);
  }
  brush.putImageData(pixels, 0, 0);

  const savedContext = context;
  context = ink;
  context.save();
  context.scale(scale, scale);
  context.shadowColor = "#44365852";
  context.shadowOffsetY = 5;
  context.shadowBlur = 8;
  context.drawImage(surface, 0, 0, width / scale, height / scale);
  context.shadowColor = "transparent";

  for (const [x, y] of [[110, 79], [238, 85], [263, 83]]) {
    metallicRing(x, y, Math.PI / 2, 14.7);
  }
  const glass = context.createLinearGradient(151, 0, 167, 0);
  glass.addColorStop(0, "#27777f");
  glass.addColorStop(0.27, "#abe5e9");
  glass.addColorStop(0.61, "#58c6d4");
  glass.addColorStop(1, "#226677");
  panel(151.4, 43, 15.2, 22, 3, glass);
  for (const y of [43, 65]) metallicRing(159, y, Math.PI / 2, 14.4);
  disk(155.2, 52, 1.6, "#d9faff");
  disk(161, 57, 1.3, "#e4ffff");

  disk(valve.x, valve.y, 8.3, gradient(13, 29, nickel));
  disk(valve.x, valve.y, 5.8, gradient(15, 27, enamel));
  disk(valve.x - 1.6, valve.y - 1.8, 1.6, "#c5b1ff");
  context.restore();
  context = savedContext;
  headingCanvas.parentElement.classList.add("is-drawn");
}

function bendTexture(sx, sy, radius, half) {
  const scale = 2;
  const span = Math.ceil((radius + half + 1) * scale);
  const bend = document.createElement("canvas");
  bend.width = bend.height = span;
  const brush = bend.getContext("2d");
  const pixels = brush.createImageData(span, span);
  for (let y = 0; y < span; y++) {
    for (let x = 0; x < span; x++) {
      const dx = sx * (x + 0.5) / scale;
      const dy = sy * (y + 0.5) / scale;
      const distance = Math.hypot(dx, dy);
      const cross = (distance - radius) / half;
      if (Math.abs(cross) > 1 + 1 / (scale * half)) continue;
      const normal = Math.min(1, Math.max(-1, cross)) / distance;
      const fine = 5 * (noise(y * span + x) - 0.5);
      const brushed = 0.8 * Math.sin(28 * cross) + 0.8 * Math.sin(78 * cross);
      const [red, green, blue] = steel(dx * normal, dy * normal, fine + brushed);
      const px = sx < 0 ? span - 1 - x : x;
      const py = sy < 0 ? span - 1 - y : y;
      const offset = (py * span + px) * 4;
      pixels.data[offset] = red;
      pixels.data[offset + 1] = green;
      pixels.data[offset + 2] = blue;
      pixels.data[offset + 3] = 255 * Math.min(1, Math.max(0, (1 - Math.abs(cross)) * half * scale + 0.5));
    }
  }
  brush.putImageData(pixels, 0, 0);
  return bend;
}

function drawStraight({start, end}, half) {
  const horizontal = start.y === end.y;
  const x = horizontal ? Math.min(start.x, end.x) : start.x - half;
  const y = horizontal ? start.y - half : Math.min(start.y, end.y);
  const width = horizontal ? Math.abs(start.x - end.x) : half * 2;
  const height = horizontal ? half * 2 : Math.abs(start.y - end.y);
  const material = context.createLinearGradient(x, y, horizontal ? x : x + width, horizontal ? y + height : y);
  for (let i = 0; i <= 96; i++) {
    const n = i / 48 - 1;
    const brushed = 0.8 * Math.sin(28 * n) + 0.8 * Math.sin(78 * n);
    const color = steel(horizontal ? 0 : n, horizontal ? n : 0, brushed).map(Math.round);
    material.addColorStop(i / 96, `rgb(${color.join(" ")})`);
  }
  context.fillStyle = material;
  context.fillRect(x, y, width, height);
}

function drawPipe() {
  const { path, pieces, radius, diameter, bends } = layout;
  const half = diameter / 2;
  context.save();
  context.shadowColor = "#51416c45";
  context.shadowOffsetX = diameter * 0.16;
  context.shadowOffsetY = diameter * 0.27;
  context.shadowBlur = diameter * 0.29;
  context.strokeStyle = "#746d88";
  context.lineWidth = diameter - 1;
  context.stroke(path);
  context.restore();

  for (const piece of pieces) {
    if (!piece.center) {
      drawStraight(piece, half);
      continue;
    }
    const {center, sx, sy} = piece;
    const key = `${sx},${sy}`;
    if (!bends.has(key)) bends.set(key, bendTexture(sx, sy, radius, half));
    const bend = bends.get(key);
    const span = bend.width / 2;
    context.drawImage(bend, center.x - (sx < 0 ? span : 0), center.y - (sy < 0 ? span : 0), span, span);
  }
}

function drawDroplet(x, y, radius, vx, vy, opacity) {
  const shape = 1 + Math.min(2.3, Math.hypot(vx, vy) / 148);
  const angle = Math.atan2(vy, vx);
  context.globalAlpha = opacity;
  context.beginPath();
  context.ellipse(x, y, radius * shape, radius, angle, 0, 2 * Math.PI);
  context.fillStyle = radius > 0.95 ? "#6dabb6" : "#81bcc3";
  context.fill();
  if (radius < 1.1) return;
  context.beginPath();
  context.ellipse(x - radius * 0.21, y - radius * 0.45, radius * shape * 0.67, radius * 0.32, angle, 0, 2 * Math.PI);
  context.fillStyle = "#f8ffff";
  context.fill();
}

function drawCrack(point, half, alpha) {
  context.save();
  context.globalAlpha = alpha;
  context.translate(point.x, point.y);
  context.rotate(point.angle);
  context.scale(half / 28, 1);
  const crack = new Path2D("M -18 -23 L -11 -20 L -4 -27 L 1 -24 L 9 -28 L 14 -23 L 22 -26");
  context.translate(0, 27 - half);
  context.strokeStyle = "#ded9ed";
  context.lineWidth = 2.1;
  context.stroke(crack);
  context.translate(0, -1.05);
  context.strokeStyle = "#484054";
  context.lineWidth = 1.6;
  context.stroke(crack);
  context.restore();
}

function drawSpray(point, diameter, progress, now, stoppedAt) {
  const flight = point.flight ?? 1.18;
  if (stoppedAt !== undefined && now - stoppedAt >= flight) return;
  const half = diameter / 2;
  const scale = point.sprayScale ?? Math.min(1.1, diameter / 54);
  if (stoppedAt === undefined && point.startsAt === undefined) {
    drawCrack(point, half, 1 - ease((progress - 0.65) / 0.27));
  }
  const nozzleX = point.x + Math.sin(point.angle) * half * 0.87;
  const nozzleY = point.y - Math.cos(point.angle) * half * 0.87;
  const interval = point.interval ?? 0.009;
  const first = Math.ceil(Math.max(now - flight, point.startsAt ?? -Infinity) / interval);
  const last = Math.floor(Math.min(now, stoppedAt ?? now) / interval);

  context.save();
  context.translate(nozzleX, nozzleY);
  context.scale(scale, scale);
  for (let index = first; index <= last; index++) {
    const born = index * interval;
    const age = now - born;
    const key = index * 11 + point.seed;
    const splash = noise(key);
    const mist = splash < 0.29;
    const head = point.angle - Math.PI / 2 + point.tilt;
    const aim = head + (noise(key + 1) - 0.5) * (mist ? 1.55 : 0.65);
    const pinch = stoppedAt === undefined ? 1 - 0.31 * ease(progress) : 0.69 + 0.31 * ease((stoppedAt - born) / 0.21);
    const pulse = 1 + 0.16 * Math.sin(born * 29) + 0.11 * Math.sin(born * 46 + point.seed);
    const velocity = (112 + 150 * noise(key + 2)) * pinch * pulse;
    const drag = mist ? 2.4 : 0.9;
    const distance = velocity * (1 - Math.exp(-age * drag)) / drag;
    const gravity = mist ? 208 : 345;
    const x = Math.cos(aim) * distance + (noise(key + 3) - 0.5) * (5 + age * 21);
    const y = Math.sin(aim) * distance + gravity * age * age;
    const life = (0.68 + noise(key + 4) * 0.49) * (flight / 1.18);
    const opacity = (mist ? 0.39 : 0.75) * ease((life - age) / 0.23);
    if (opacity <= 0) continue;
    const radius = mist ? 0.4 + 0.61 * noise(key + 5) : 0.67 + 1.75 * noise(key + 5) ** 2;
    const atSpeed = velocity * Math.exp(-age * drag);
    drawDroplet(x, y, radius * (point.dropSize ?? 1), atSpeed * Math.cos(aim), atSpeed * Math.sin(aim) + 2 * gravity * age, opacity);
  }
  context.restore();
}

const miniLeaks = [
  { x: 18, y: 57, angle: -Math.PI / 2, tilt: 0.38, seed: 293, flight: 0.8, sprayScale: 0.47, interval: 0.007, dropSize: 1.28 },
  { x: 419, y: 46, angle: Math.PI / 2, tilt: -0.32, seed: 811, flight: 0.8, sprayScale: 0.46, interval: 0.007, dropSize: 1.28 }
];
const fountain = { ...valve, angle: 0, tilt: 0.2, seed: 521, flight: 0.84, sprayScale: 0.57, startsAt: 0 };
const pressurePulseDuration = 0.96;

function advanceLetterSeals(scroll, view, delta, now) {
  const lead = Math.min(24, view * 0.027);
  const firstDistance = Math.min(76, view * 0.09);
  const secondStart = lead + firstDistance + 10;
  const secondDistance = Math.min(87, view * 0.10);
  const [first, second] = letterSeals;
  const firstMoving = advanceSeal(first, (scroll - lead) / firstDistance, delta, now);

  // Give the first clamp time to land before the second one starts, even on a fast scroll.
  const readyForSecond = first.sealedAt !== undefined && (motion.matches || now - first.sealedAt >= 0.19);
  if (readyForSecond) {
    const secondMoving = advanceSeal(second, (scroll - secondStart) / secondDistance, delta, now);
    return firstMoving || secondMoving;
  }
  return firstMoving || (first.sealedAt !== undefined && scroll > secondStart);
}

function drawLetterClamp(x, y, angle, sealed) {
  metallicRing(x, y, angle, 14.7);
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  panel(-2.6, -10.7, 5.2, 21.4, 1.8, gradient(-10.7, 10.7, enamel));
  panel(-1.35, -1.7, 2.7, 3.4, 1, sealed ? "#6df3db" : "#f6c687");
  context.restore();
}

function drawLetterPressure(now) {
  context.save();
  context.beginPath();
  context.roundRect(151.8, 45.6, 14.4, 17, 2);
  context.clip();
  for (const [sealIndex, state] of letterSeals.entries()) {
    if (state.sealedAt === undefined) continue;
    const elapsed = now - state.sealedAt;
    if (elapsed >= pressurePulseDuration) continue;
    for (let index = 0; index < 8; index++) {
      const progress = (elapsed - index * 0.052) / 0.51;
      if (progress < 0 || progress > 1) continue;
      const x = 153.8 + 10.3 * noise(index + sealIndex * 17);
      const y = 63 - 18 * progress;
      const radius = 0.7 + 1.25 * noise(index + 33);
      context.globalAlpha = Math.sin(progress * Math.PI) * 0.86;
      disk(x, y, radius, "#c6ffff");
      disk(x + 0.25, y + 0.32, radius * 0.55, "#4ca9bd");
    }
  }
  context.restore();
}

function drawHeadingWater(now, valveAge) {
  if (!headingMotionContext || valveControl.hidden) return false;
  const mainContext = context;
  context = headingMotionContext;
  context.resetTransform();
  context.clearRect(0, 0, headingSpray.width, headingSpray.height);
  context.setTransform(2, 0, 0, 2, 140, 100);

  for (const [index, leak] of miniLeaks.entries()) {
    const {progress, sealedAt} = letterSeals[index];
    if (!motion.matches || sealedAt === undefined) drawSpray(leak, 15.2, progress, now, sealedAt);
  }
  const firstTravel = ease(letterSeals[0].progress);
  const secondTravel = ease(letterSeals[1].progress);
  drawLetterClamp(18, 82 - 25 * firstTravel, Math.PI / 2, letterSeals[0].sealedAt !== undefined);
  drawLetterClamp(396 + 23 * secondTravel, 42 + 4 * secondTravel, 0.46 * secondTravel, letterSeals[1].sealedAt !== undefined);
  drawLetterPressure(now);

  if (valveAge < valveBurst.duration) {
    context.save();
    context.shadowColor = "#b99bff";
    context.shadowBlur = 9;
    disk(valve.x, valve.y, 5.6, gradient(15, 27, enamel));
    context.restore();
    const age = motion.matches ? 0.32 : valveAge;
    drawSpray(fountain, 16, 0, age, age >= 0.64 ? 0.64 : undefined);
  }
  context = mainContext;
  return letterSeals.some(({sealedAt}) => sealedAt === undefined || now - sealedAt < pressurePulseDuration) ||
    valveAge < valveBurst.duration;
}

const duckBody = new Path2D(
  "M -20 2 C -15 1 -10 7 -4 7 Q -1 7 0 3 C 1 1 -2 -1 -2 -6 C -2 -13 3 -17 10 -17 " +
  "C 17 -17 21 -12 21 -7 Q 21 -2 16 2 Q 13 5 15 8 Q 17 17 6 19 C -7 20 -16 17 -20 11 Q -23 4 -20 2 Z"
);
const duckWing = new Path2D("M -13 8 Q -8 6 -2 9 Q 4 11 8 8 Q 9 15 1 16 Q -10 15 -13 8 Z");
const duckBill = new Path2D("M 17 -8 Q 23 -9 29 -6 Q 31 -4 26 -2 L 18 -2 Z");

function paintRubberDuck(x, y, size, rotation, opacity) {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  context.rotate(rotation);
  context.globalAlpha = opacity;
  context.shadowColor = "#432a3855";
  context.shadowOffsetY = 4;
  context.shadowBlur = 7;
  context.fillStyle = gradient(-17, 19, [[0, "#fff4a3"], [0.55, "#ffd551"], [1, "#da8e1e"]]);
  context.strokeStyle = "#b56f2e";
  context.lineWidth = 0.9;
  context.fill(duckBody);
  context.stroke(duckBody);
  context.shadowColor = "transparent";
  context.fillStyle = "#eba332";
  context.fill(duckWing);
  context.fillStyle = "#f68035";
  context.fill(duckBill);
  disk(13, -9, 2, "#312442");
  disk(13.5, -9.6, 0.7, "#fffaf1");
  context.restore();
}

function drawRubberDuck({x, y}, diameter, elapsed) {
  if (elapsed >= duckReveal.duration) {
    const size = Math.max(0.2, diameter / 145);
    paintRubberDuck(x + diameter * 0.28, y + diameter * 0.12, size, -0.07, 0.9);
    return;
  }
  const age = motion.matches ? 1 : elapsed;
  const size = Math.max(0.62, Math.min(1, diameter / 65));
  const emergence = ease(age / 0.54);
  const opacity = emergence * ease((duckReveal.duration - age) / 0.45);
  const bob = motion.matches ? 0 : Math.sin(age * 7) * 2.3;
  const rotation = motion.matches ? 0 : Math.sin(age * 5) * 0.07;
  paintRubberDuck(x + (14 * emergence - 12) * size, y + diameter * (0.42 + 0.68 * emergence) + bob, size, rotation, opacity);
}

function placeHeroControls(glass, diameter) {
  const word = headingCanvas.getBoundingClientRect();
  const copy = intro.querySelector(".intro-copy").getBoundingClientRect();
  const scale = word.width / 444;
  valveControl.style.left = `${word.left - copy.left + valve.x * scale}px`;
  valveControl.style.top = `${word.top - copy.top + valve.y * scale}px`;
  valveControl.hidden = !headingMotionContext || scale === 0;
  glassControl.style.left = `${glass.x}px`;
  glassControl.style.top = `${glass.y}px`;
  glassControl.style.setProperty("--control-width", `${diameter * 1.78}px`);
  glassControl.style.setProperty("--control-height", `${diameter * 1.2}px`);
  glassControl.hidden = !machinePhoto.naturalWidth;
}

for (const effect of [valveBurst, duckReveal]) {
  effect.control.addEventListener("click", () => {
    effect.startedAt = performance.now();
    feedback.textContent = effect.announcement;
    clearTimeout(effect.timer);
    effect.timer = setTimeout(scheduleRender, effect.duration * 1000 + 32);
    scheduleRender();
  });
}

function drawGlassBubbles({x, y, angle}, diameter, now) {
  const turned = angle !== 0;
  const width = diameter * (turned ? 0.86 : 1.56);
  const height = diameter * (turned ? 1.58 : 0.76);
  context.save();
  context.translate(x, y);
  context.beginPath();
  context.roundRect(-width / 2, -height / 2, width, height, 3);
  context.clip();
  for (let index = 0; index < 12; index++) {
    const phase = (index * 0.39 + now * (0.26 + 0.025 * (index % 5))) % 1;
    const bx = width * ((index * 0.37) % 1 - 0.5) + Math.sin(now * 3 + index) * diameter * 0.048;
    const by = height * (0.5 - phase);
    const radius = diameter * (0.018 + 0.004 * (index % 5));
    context.globalAlpha = Math.min(0.84, phase * 8, (1 - phase) * 7);
    disk(bx, by, radius, "#0783a263");
    disk(bx - radius * 0.12, by - radius * 0.14, radius * 0.77, "#d3ffffa0");
    disk(bx - radius * 0.41, by - radius * 0.45, radius * 0.29, "#ffffff");
  }
  context.restore();
}

function measure() {
  const width = page.clientWidth;
  const height = page.clientHeight;
  if (!width || !height) return;
  const small = width <= 720;
  const diameter = small ? Math.max(16, Math.min(30, width * 0.05)) : Math.min(63, width * 0.042);
  const edge = small ? Math.max(14, width * 0.049) : Math.min(114, width * 0.075);
  const left = edge;
  const right = width - edge;
  const top = small ? 36 : 53;
  const firstTurn = intro.offsetHeight - (small ? 25 : 34);
  const secondTurn = capabilities.offsetTop + (small ? 16 : 0);
  const pricingTurn = pricing.offsetTop + (small ? 12 : 0);
  const bookingTurn = booking.offsetTop + (small ? 12 : 0);
  const outlet = height - (small ? 51 : diameter * 1.45 + 19);
  const radius = diameter * 1.55;
  const turns = [firstTurn, secondTurn, pricingTurn, bookingTurn, outlet];
  const points = { left, right, top, turns, radius };
  const breaks = [
    { x: right, y: intro.offsetHeight * 0.56, angle: -Math.PI / 2, tilt: 0.43, seed: 47 },
    { x: left, y: workflow.offsetTop + workflow.offsetHeight * 0.35, angle: Math.PI / 2, tilt: -0.93, seed: 83 },
    { x: right, y: setup.offsetTop + setup.offsetHeight * 0.49, angle: -Math.PI / 2, tilt: 0.83, seed: 149 },
    { x: right, y: faq.offsetTop + faq.offsetHeight * 0.29, angle: -Math.PI / 2, tilt: 0.98, seed: 211 }
  ];

  const resolution = Math.min(devicePixelRatio, 1.65, 3500 / width);
  const pipeResolution = Math.min(resolution, Math.sqrt(22000000 / (width * height)));
  const view = window.innerHeight;
  motionCanvas.width = Math.round(width * resolution);
  motionCanvas.height = Math.round(view * resolution);
  motionCanvas.style.setProperty("--motion-height", `${view}px`);
  lastOffset = undefined;
  const glass = [
    { x: width * (small ? 0.64 : 0.68), y: top, angle: 0 },
    { x: left, y: workflow.offsetTop + workflow.offsetHeight * 0.72, angle: Math.PI / 2 },
    { x: left, y: pricingTurn + (bookingTurn - pricingTurn) * 0.45, angle: Math.PI / 2 }
  ];
  const heroGauge = width > 900
    ? { x: right - diameter * 2.65, y: Math.max(top + radius + diameter * 0.62, intro.offsetHeight * 0.25), r: diameter * 0.9 }
    : undefined;
  layout = { ...points, ...pipeGeometry(points), width, height, diameter, breaks, glass, resolution, pipeResolution, view, outlet, heroGauge, bends: new Map() };
  placeHeroControls(glass[0], diameter);
  sizeStaticPipe();
  drawStationaryParts();
  scheduleRender();
}

function sizeStaticPipe() {
  const { width, height, pipeResolution } = layout;
  // Keep the enamel edges sharp without relying on a single document-sized canvas.
  const tileHeight = 1500;
  const count = Math.ceil(height / tileHeight);
  if (pipes.length !== count) {
    pipes = Array.from({length: count}, () => document.createElement("canvas"));
    staticPipe.replaceChildren(...pipes);
  }
  pipes.forEach((tile, index) => {
    const top = index * tileHeight;
    const heightOnPage = Math.min(tileHeight, height - top);
    tile.width = Math.round(width * pipeResolution);
    tile.height = Math.round(heightOnPage * pipeResolution);
    tile.style.top = `${top}px`;
    tile.style.height = `${heightOnPage}px`;
  });
}

function drawStationaryParts() {
  if (!layout) return;
  const { width, outlet, diameter, right, glass, pipeResolution, turns } = layout;
  for (const tile of pipes) {
    const offset = Number.parseFloat(tile.style.top);
    context = tile.getContext("2d");
    context.setTransform(pipeResolution, 0, 0, pipeResolution, 0, 0);
    context.clearRect(0, 0, tile.width / pipeResolution + 1, tile.height / pipeResolution + 1);
    context.translate(0, -offset);
    drawPipe();
    glass.forEach(({x, y, angle}) => drawGlass(x, y, angle, diameter));
    for (const [index, turn] of turns.entries()) {
      const x = width * (index % 2 ? 0.72 : 0.42);
      metallicRing(x, turn, 0, diameter);
    }
    metallicRing(width * 0.19, layout.top, 0, diameter);
    metallicRing(right, turns[0] - diameter * 2.4, Math.PI / 2, diameter);
    drawReservoir(width * 0.24, outlet, diameter);
  }
}

function render(timestamp) {
  frame = undefined;
  if (!layout) return;
  const { width, diameter, outlet, breaks, glass, resolution, view, heroGauge, right } = layout;
  const pageTop = page.getBoundingClientRect().top;
  const scroll = Math.max(0, -pageTop);
  const delta = lastFrame === undefined ? 0.016 : Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  animationTime += delta;
  const now = motion.matches ? 0 : animationTime;
  const visible = (y, margin = 150) => y >= scroll - margin && y <= scroll + view + margin;

  // Animate only the visible strip so the long pipe never has to be redrawn on scroll.
  const offset = Math.floor(scroll);
  if (offset !== lastOffset) {
    motionCanvas.style.transform = `translateY(${offset}px)`;
    lastOffset = offset;
  }
  context = motionContext;
  context.setTransform(resolution, 0, 0, resolution, 0, 0);
  context.clearRect(0, 0, width + 1, view + 1);
  context.translate(0, -offset);

  let pressure = 0;
  let moving = advanceLetterSeals(window.scrollY, view, delta, now);
  for (const { x, y, angle } of glass) {
    if (!visible(y, diameter * 1.2) || !machinePhoto.naturalWidth) continue;
    drawGlassBubbles({ x, y, angle }, diameter, now);
    moving = true;
  }

  for (const [index, point] of breaks.entries()) {
    const state = sealStates[index];
    const start = Math.max(index === 0 ? 58 : 0, point.y - view * 0.67);
    const scrollFraction = index === 0 && width <= 720 ? 0.16 : 0.26;
    const distance = Math.min(225, view * scrollFraction);
    if (advanceSeal(state, (scroll - start) / distance, delta, now)) moving = true;
    const travel = ease(state.progress);
    const slide = diameter * 2.1 * (1 - travel);
    const lockedFor = now - (state.sealedAt ?? now);
    const settling = state.sealedAt !== undefined && !motion.matches
      ? Math.sin(lockedFor * 38) * Math.exp(-lockedFor * 10) * diameter * 0.055
      : 0;
    const sleeveY = point.y - slide + settling;
    pressure += travel / breaks.length;
    if (!visible(point.y, diameter * 3)) continue;

    const sealed = state.sealedAt !== undefined;
    if (!motion.matches || !sealed) drawSpray(point, diameter, state.progress, now, state.sealedAt);
    drawSleeve(point.x, sleeveY, -Math.PI / 2, diameter, sealed);
    moving ||= !sealed || now - state.sealedAt < 1.22;
  }

  const valveAge = (timestamp - (valveBurst.startedAt ?? -Infinity)) / 1000;
  if (visible(breaks[0].y, 200) && drawHeadingWater(now, valveAge)) moving = true;

  const duckAge = (timestamp - (duckReveal.startedAt ?? -Infinity)) / 1000;
  if (!glassControl.hidden && visible(glass[0].y)) {
    drawRubberDuck(glass[0], diameter, duckAge);
    if (duckAge < duckReveal.duration) moving = true;
  }

  if (heroGauge && visible(heroGauge.y, heroGauge.r)) {
    const heroPressure = 0.52 * ease(sealStates[0].progress) +
      0.24 * (ease(letterSeals[0].progress) + ease(letterSeals[1].progress));
    const flutter = motion.matches ? 0 : 0.023 * (1 - heroPressure) * Math.sin(now * 16);
    drawHeroGauge(heroGauge, right, diameter, 0.18 + 0.73 * heroPressure + flutter);
  }

  if (visible(outlet, diameter * 3)) {
    const tremor = motion.matches || !moving ? 0 : (1 - pressure) * 0.023 * Math.sin(now * 24);
    drawPump(width * 0.66, outlet, diameter, pressure + tremor);
  }

  if (!motion.matches && moving && !document.hidden) scheduleRender();
  else lastFrame = undefined;
}

function scheduleRender() {
  if (!document.hidden && frame === undefined) frame = requestAnimationFrame(render);
}

drawPipeHeading();

if (motionContext) {
  machinePhoto.addEventListener("load", () => {
    if (layout) placeHeroControls(layout.glass[0], layout.diameter);
    drawStationaryParts();
    scheduleRender();
  });
  machinePhoto.src = "/agnostspec/waterworks.jpg";
  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  document.fonts.ready.then(() => {
    if (layout) placeHeroControls(layout.glass[0], layout.diameter);
  });
  document.addEventListener("visibilitychange", () => {
    lastFrame = undefined;
    scheduleRender();
  });
  motion.addEventListener("change", scheduleRender);
  new ResizeObserver(measure).observe(page);
  measure();
}
