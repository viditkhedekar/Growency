(() => {
  const glyphs = {
    3: ['011110', '111111', '110011', '000011', '001110', '001111', '000011', '110011', '111111', '011110'],
    0: ['011110', '111111', '110011', '110011', '110011', '110011', '110011', '110011', '111111', '011110'],
    ',': ['00', '00', '00', '00', '00', '00', '00', '00', '11', '11', '01', '10'],
    '+': ['00000', '00000', '00100', '00100', '11111', '11111', '00100', '00100', '00000', '00000']
  };

  const scene = document.querySelector('.mosaic-art');
  const tileLayer = scene.querySelector('.number-tiles');
  const cursorLayer = scene.querySelector('.number-cursors');
  const reactionLayer = scene.querySelector('.number-reactions');
  const playback = document.querySelector('.mosaic-playback');
  const number = '300,000+';
  const rowCount = 12;
  const gap = .75;
  const columnCount = Array.from(number).reduce((total, digit) => total + glyphs[digit][0].length + gap, -gap);
  const cells = [];
  const tileFragment = document.createDocumentFragment();
  let leftColumn = 0;

  for (const digit of number) {
    const glyph = glyphs[digit];
    glyph.forEach((row, y) => {
      Array.from(row).forEach((enabled, offset) => {
        if (enabled !== '1') return;
        const x = leftColumn + offset;
        const [company, role, , mark] = jobs[(cells.length * 17 + y * 7) % jobs.length];
        const tile = document.createElement('span');
        tile.className = 'mosaic-tile';
        tile.style.left = (x / columnCount * 100) + '%';
        tile.style.top = (y / rowCount * 100) + '%';
        const logo = new Image(16, 16);
        logo.src = new URL('marks/' + mark + '.png', assetRoot).href;
        logo.alt = '';
        const label = document.createElement('strong');
        label.textContent = role;
        tile.title = company + ' · ' + role;
        tile.append(logo, label, document.createElement('i'));
        tileFragment.append(tile);
        cells.push({ x, y, tile });
      });
    });
    leftColumn += glyph[0].length + gap;
  }

  scene.style.setProperty('--mosaic-ratio', columnCount / (rowCount * .84));
  scene.style.setProperty('--tile-width', (92 / columnCount) + '%');
  scene.style.setProperty('--tile-height', (90 / rowCount) + '%');
  tileLayer.append(tileFragment);
  scene.classList.add('is-ready');

  const workerCount = 10;
  const columnsPerWorker = workerCount / 2;
  const routes = Array.from({ length: workerCount }, () => []);

  for (const cell of cells) {
    const column = Math.floor((cell.x + .5) / columnCount * columnsPerWorker);
    const band = cell.y < 5 ? 0 : columnsPerWorker;
    // Leave a scattering of unmatched jobs visible in each digit.
    if (Math.floor(cell.x * 13 + cell.y * 17 + cell.x * cell.y * 3) % 18 < 4) continue;
    routes[column + band].push(cell);
  }

  const workers = routes.map((targets, index) => {
    targets.sort((a, b) => a.y - b.y || (a.y % 2 ? b.x - a.x : a.x - b.x));
    if (index >= columnsPerWorker) targets.reverse();
    const image = new Image(56, 69);
    image.src = new URL('cursor.webp', assetRoot).href;
    image.alt = '';
    image.className = 'mosaic-cursor';
    cursorLayer.append(image);
    const launch = { x: columnCount * (.42 + index % columnsPerWorker * .036), y: index < columnsPerWorker ? 4.5 : 6 };
    let from = launch;
    let start = 130 + index * 85;
    const moves = targets.map((to, step) => {
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const duration = step === 0 ? 1150 + distance * 30 : 490 + Math.min(distance * 75, 540);
      const clickAt = start + duration;
      const end = clickAt + 130 + (index % 3) * 23;
      const move = { from, to, start, clickAt, end };
      from = to;
      start = end;
      return move;
    });
    return { image, targets, moves, clicked: 0 };
  });

  let elapsed = 0;
  let previousTime = null;
  let frameId = 0;
  let playing = false;
  let completed = false;

  function setPosition(element, x, y) {
    element.style.left = (x / columnCount * 100) + '%';
    element.style.top = (y / rowCount * 100) + '%';
  }

  function react(target) {
    const thumb = new Image(72, 72);
    thumb.src = new URL('thumb-mosaic.webp', assetRoot).href;
    thumb.alt = '';
    thumb.className = 'mosaic-reaction';
    setPosition(thumb, target.x + .6, target.y + .25);
    thumb.addEventListener('animationend', () => thumb.remove(), { once: true });
    reactionLayer.append(thumb);
  }

  function draw(time) {
    let finished = 0;
    for (const [index, worker] of workers.entries()) {
      const { image, moves } = worker;
      while (worker.clicked < moves.length && moves[worker.clicked].clickAt <= time) {
        const target = moves[worker.clicked].to;
        target.tile.classList.add('is-applied');
        if ((index + worker.clicked * 3) % 19 === 0) react(target);
        worker.clicked++;
      }

      const previous = moves[worker.clicked - 1];
      const pressing = previous && time < previous.end;
      const move = pressing ? previous : moves[worker.clicked];
      image.hidden = !move;
      if (!move) {
        finished++;
        continue;
      }

      const progress = Math.min(1, Math.max(0, (time - move.start) / (move.clickAt - move.start)));
      const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
      const arc = Math.sin(Math.PI * eased) * (index % 2 ? -.42 : .42);
      const x = move.from.x + (move.to.x - move.from.x) * eased + .55;
      const y = move.from.y + (move.to.y - move.from.y) * eased + .42 + arc;
      image.style.setProperty('--cursor-x', (x / columnCount * 100) + 'cqw');
      image.style.setProperty('--cursor-y', (y * .84 / columnCount * 100) + 'cqw');
      image.classList.toggle('click', pressing && time - previous.clickAt < 90);
    }
    return finished === workerCount;
  }

  function setAction(action) {
    const labels = { play: 'Play animation', pause: 'Pause animation', replay: 'Replay animation' };
    playback.dataset.action = action;
    playback.setAttribute('aria-label', labels[action]);
    playback.title = labels[action];
  }

  function tick(now) {
    frameId = 0;
    if (previousTime !== null) elapsed += Math.min(50, now - previousTime);
    previousTime = now;
    completed = draw(elapsed);
    if (completed) {
      playing = false;
      setAction('replay');
      return;
    }
    frameId = requestAnimationFrame(tick);
  }

  function showSettled() {
    cancelAnimationFrame(frameId);
    playing = false;
    completed = true;
    reactionLayer.replaceChildren();
    for (const { image, targets } of workers) {
      image.hidden = true;
      for (const target of targets) target.tile.classList.add('is-applied');
    }
    setAction('replay');
  }

  function play() {
    if (completed) {
      for (const { tile } of cells) tile.classList.remove('is-applied');
      for (const worker of workers) worker.clicked = 0;
      reactionLayer.replaceChildren();
      elapsed = 0;
      completed = false;
      draw(elapsed);
    }
    playing = true;
    previousTime = null;
    scene.classList.remove('mosaic-paused');
    setAction('pause');
    frameId = requestAnimationFrame(tick);
  }

  playback.addEventListener('click', () => {
    if (playing) {
      cancelAnimationFrame(frameId);
      playing = false;
      scene.classList.add('mosaic-paused');
      setAction('play');
      return;
    }
    play();
  });

  playback.hidden = false;
  if (motionPreference.matches) showSettled();
  else {
    draw(0);
    play();
  }
  motionPreference.addEventListener('change', (event) => {
    if (event.matches) showSettled();
  });
})();
