// snake.exe: a 20×20 snake game drawn on a canvas. app.js calls snakeGame.pause() when its window closes.
(function () {
  const root = document.querySelector('.snake');
  if (!root) return;
  const board = root.querySelector('.snake-board');
  const ctx = root.querySelector('canvas').getContext('2d');
  const msg = root.querySelector('.snake-msg');
  const scoreEl = root.querySelector('[data-score]');
  const bestEl = root.querySelector('[data-best]');
  const toggleBtn = root.querySelector('[data-toggle]');
  const N = 20, C = 18, STEP = 130;
  const COLORS = { board: '#D7F26B', head: '#17181C', body: '#2A2522', food: '#1F6F6B' };
  const OPPOSITE = { U: 'D', D: 'U', L: 'R', R: 'L' };
  const KEYS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' };

  let best = 0;
  try { best = Number(localStorage.getItem('snake-best')) || 0; } catch (e) { /* storage blocked */ }
  let s, timer = null;

  function fresh() {
    s = { snake: [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }], dir: 'R', queue: [], food: { x: 14, y: 10 }, score: 0, running: false, over: false, started: false };
  }

  function placeFood() {
    const free = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      if (!s.snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function draw() {
    ctx.fillStyle = COLORS.board;
    ctx.fillRect(0, 0, N * C, N * C);
    if (s.food) {
      ctx.fillStyle = COLORS.body;
      ctx.fillRect(s.food.x * C + 2, s.food.y * C + 2, 14, 14);
      ctx.fillStyle = COLORS.food;
      ctx.fillRect(s.food.x * C + 3, s.food.y * C + 3, 12, 12);
    }
    s.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? COLORS.head : COLORS.body;
      ctx.fillRect(p.x * C + 1, p.y * C + 1, 16, 16);
    });
    scoreEl.textContent = s.score;
    bestEl.textContent = Math.max(best, s.score);
    msg.hidden = s.running;
    if (!s.running) {
      const d = root.dataset;
      msg.querySelector('strong').textContent = s.won ? d.msgWon + ' · ' + s.score : s.over ? d.msgOver + ' · ' + s.score : s.started ? d.msgPaused : d.msgStart;
      msg.querySelector('span').textContent = s.over ? d.msgOverSub : s.started ? d.msgPausedSub : d.msgStartSub;
    }
    toggleBtn.textContent = s.running ? '❚❚' : '▶';
    toggleBtn.setAttribute('aria-label', s.running ? root.dataset.pause : root.dataset.play);
  }

  function tick() {
    // take one queued turn per step so quick double presses don't reverse into the body
    while (s.queue.length) {
      const d = s.queue.shift();
      if (d !== s.dir && d !== OPPOSITE[s.dir]) { s.dir = d; break; }
    }
    const h = s.snake[0];
    const head = { x: h.x + (s.dir === 'R' ? 1 : s.dir === 'L' ? -1 : 0), y: h.y + (s.dir === 'D' ? 1 : s.dir === 'U' ? -1 : 0) };
    const eats = s.food && head.x === s.food.x && head.y === s.food.y;
    const body = eats ? s.snake : s.snake.slice(0, -1);
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((p) => p.x === head.x && p.y === head.y)) {
      stop();
      s.over = true;
      saveBest();
      draw();
      return;
    }
    s.snake = [head, ...body];
    if (eats) {
      s.score += 1;
      s.food = placeFood();
      // the snake filled the board: that's a win
      if (!s.food) { stop(); s.over = true; s.won = true; saveBest(); draw(); return; }
    }
    draw();
  }

  function saveBest() {
    if (s.score <= best) return;
    best = s.score;
    try { localStorage.setItem('snake-best', String(best)); } catch (e) { /* storage blocked */ }
  }

  function stop() { clearInterval(timer); timer = null; s.running = false; }
  function start() {
    if (s.over || !s.started) fresh();
    s.started = true;
    s.running = true;
    clearInterval(timer);
    timer = setInterval(tick, STEP);
    draw();
  }
  function pause() { if (s.running) { stop(); draw(); } }
  function toggle() { s.running ? pause() : start(); }
  function turn(d) {
    if (!s.running) start();
    if (s.queue.length < 3) s.queue.push(d);
  }

  board.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') { e.preventDefault(); toggle(); return; }
    const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { e.preventDefault(); turn(d); }
  });
  root.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => turn(b.dataset.dir)));
  toggleBtn.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  fresh();
  draw();
  window.snakeGame = { pause, focus: () => board.focus() };
})();
