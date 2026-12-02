// snake.exe: a 20×20 snake game on a canvas, with arcade screens and a global leaderboard
// (/api/leaderboard, a Netlify function). app.js calls snakeGame.pause() when its window closes.
(function () {
  const root = document.querySelector('.snake');
  if (!root) return;
  const board = root.querySelector('.snake-board');
  const ctx = root.querySelector('canvas').getContext('2d');
  const screens = {};
  root.querySelectorAll('[data-screen]').forEach((el) => { screens[el.dataset.screen] = el; });
  const form = screens.enter;
  const nick = form.querySelector('input');
  const startBtn = root.querySelector('[data-start]');
  const musicBtn = root.querySelector('[data-music]');
  const fullBtn = root.querySelector('[data-full]');
  const audio = window.snakeAudio || { isOn: () => false, setOn() {}, unlock: () => Promise.resolve(), startMusic() {}, stopMusic() {}, sfx() {} };
  const all = (sel) => root.querySelectorAll(sel);
  const N = 20, C = 16, STEP = 130, LOCK = 1100, API = '/api/leaderboard';
  const COLORS = { bg: '#17181C', grid: '#1D1F24', head: '#EEF0EA', body: '#5FBFB5', food: '#FF7A5C' };
  const OPPOSITE = { U: 'D', D: 'U', L: 'R', R: 'L' };
  const KEYS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' };
  const pad3 = (n) => String(n).padStart(3, '0');
  const track = (n, p) => { if (window.track) window.track(n, p); };

  let localBest = 0;
  try { localBest = Number(localStorage.getItem('snake-best')) || 0; } catch (e) { /* storage blocked */ }
  let top = null; // null = leaderboard not reachable
  let mine = -1;
  let phase = 'attract';
  let overReady = false;
  let s, timer = null, lock = null, playedMs = 0, resumedAt = 0, saving = false;

  function fresh() {
    s = { snake: [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }], dir: 'R', queue: [], food: { x: 14, y: 10 }, score: 0 };
    playedMs = 0;
  }

  function placeFood() {
    const free = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      if (!s.snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function rankFor(score) {
    if (!top || score < 1) return 0;
    const i = top.findIndex((r) => score > r.score);
    const r = i === -1 ? top.length + 1 : i + 1;
    return r <= 10 ? r : 0;
  }

  function draw() {
    ctx.globalAlpha = 1;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, N * C, N * C);
    ctx.globalAlpha = phase === 'play' ? 1 : 0.15;
    if (s.food) {
      ctx.fillStyle = COLORS.food;
      ctx.fillRect(s.food.x * C + 2, s.food.y * C + 2, 12, 12);
    }
    s.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? COLORS.head : COLORS.body;
      ctx.fillRect(p.x * C + 1, p.y * C + 1, 14, 14);
    });
    ctx.globalAlpha = 1;
  }

  function render() {
    draw();
    Object.entries(screens).forEach(([k, el]) => { el.hidden = k !== phase; });
    const hiScore = Math.max(localBest, top && top[0] ? top[0].score : 0, s.score);
    all('[data-score]').forEach((el) => { el.textContent = pad3(s.score); });
    all('[data-hi]').forEach((el) => { el.textContent = pad3(hiScore); });
    all('[data-hi-name]').forEach((el) => { el.textContent = top && top[0] ? top[0].name : '---'; });
    screens.over.querySelector('[data-ready]').hidden = !overReady;
    startBtn.textContent = phase === 'play' ? 'PAUSE' : 'START';
    musicBtn.textContent = audio.isOn() ? '♪ MUSIC ON' : '♪ MUSIC OFF';
    musicBtn.setAttribute('aria-pressed', String(audio.isOn()));
    musicBtn.classList.toggle('on', audio.isOn());
    fullBtn.textContent = isFull() ? '✕ ESC' : '⛶ FULL SCREEN';
    fullBtn.setAttribute('aria-pressed', String(isFull()));
  }

  function renderList() {
    const list = screens.board.querySelector('[data-list]');
    list.textContent = '';
    if (!top || !top.length) {
      const li = document.createElement('li');
      li.className = 'msg';
      li.textContent = top ? root.dataset.empty : root.dataset.offline;
      list.append(li);
      return;
    }
    top.forEach((r, i) => {
      const li = document.createElement('li');
      if (i === mine) li.className = 'me';
      const name = document.createElement('span');
      name.textContent = String(i + 1).padStart(2, '0') + '  ' + r.name;
      const sc = document.createElement('span');
      sc.textContent = pad3(r.score);
      li.append(name, sc);
      list.append(li);
    });
  }

  function load() {
    return fetch(API, { headers: { accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { top = Array.isArray(d.top) ? d.top : null; })
      .catch(() => { top = null; })
      .then(render);
  }

  function tick() {
    while (s.queue.length) {
      const d = s.queue.shift();
      if (d !== s.dir && d !== OPPOSITE[s.dir]) { s.dir = d; break; }
    }
    const h = s.snake[0];
    const head = { x: h.x + (s.dir === 'R' ? 1 : s.dir === 'L' ? -1 : 0), y: h.y + (s.dir === 'D' ? 1 : s.dir === 'U' ? -1 : 0) };
    const eats = s.food && head.x === s.food.x && head.y === s.food.y;
    const body = eats ? s.snake : s.snake.slice(0, -1);
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((p) => p.x === head.x && p.y === head.y)) {
      gameOver();
      return;
    }
    s.snake = [head, ...body];
    if (eats) {
      s.score += 1;
      audio.sfx('eat');
      s.food = placeFood();
      if (!s.food) { gameOver(); return; }
    }
    draw();
    all('[data-score]').forEach((el) => { el.textContent = pad3(s.score); });
  }

  function stopClock() {
    clearInterval(timer);
    timer = null;
    if (resumedAt) { playedMs += Date.now() - resumedAt; resumedAt = 0; }
  }

  function gameOver() {
    stopClock();
    audio.stopMusic();
    audio.sfx('crash');
    audio.sfx('over');
    track('snake_game_over', { score: s.score, seconds: Math.round(playedMs / 1000) });
    phase = 'over';
    overReady = false;
    if (s.score > localBest) {
      localBest = s.score;
      try { localStorage.setItem('snake-best', String(localBest)); } catch (e) { /* storage blocked */ }
    }
    render();
    // a short lock so the key held when you crashed doesn't restart the game; meanwhile refresh
    // the top 10, since other people may have played since the window opened
    clearTimeout(lock);
    const refreshed = s.score > 0 ? load() : Promise.resolve();
    const wait = new Promise((resolve) => { lock = setTimeout(resolve, LOCK); });
    Promise.all([refreshed, wait]).then(() => {
      if (phase !== 'over') return;
      const r = rankFor(s.score);
      if (r) {
        phase = 'enter';
        form.querySelector('[data-rank]').textContent = r;
        nick.value = '';
        setHint();
        render();
        nick.focus();
      } else {
        overReady = true;
        render();
      }
    });
  }

  function start() {
    if (phase !== 'pause') { fresh(); mine = -1; track('snake_start'); }
    phase = 'play';
    resumedAt = Date.now();
    clearInterval(timer);
    timer = setInterval(tick, STEP);
    audio.startMusic();
    render();
    board.focus();
  }
  function pause() {
    if (phase !== 'play') return;
    stopClock();
    audio.stopMusic();
    phase = 'pause';
    render();
  }
  function canStart() { return phase === 'attract' || phase === 'pause' || phase === 'board' || (phase === 'over' && overReady); }
  function pressStart() {
    if (phase === 'play') pause();
    else if (canStart()) start();
  }
  function turn(d) {
    if (phase === 'play') { if (s.queue.length < 3) s.queue.push(d); return; }
    // arrows start from the title screen or resume a pause; after a game over only START does
    if (phase === 'attract' || phase === 'pause') { start(); s.queue.push(d); }
  }

  function clean(v) { return v.toUpperCase().replace(/[^A-Z0-9ÑÁÉÍÓÚÜ _-]/g, '').slice(0, 12); }
  function setHint(err) {
    const hint = form.querySelector('[data-nick-hint]');
    hint.textContent = err || 'A-Z 0-9 _ -';
    hint.classList.toggle('sx-bad', Boolean(err));
    form.querySelector('[data-nick-len]').textContent = nick.value.length;
  }
  function showBoard() {
    phase = 'board';
    renderList();
    render();
    board.focus();
  }

  nick.addEventListener('input', () => {
    const v = clean(nick.value);
    if (v !== nick.value) nick.value = v;
    setHint();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nick.value.trim();
    if (!name) { setHint(root.dataset.errEmpty); return; }
    if (saving) return;
    saving = true;
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, score: s.score, ms: playedMs }) })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!ok) { setHint(d && d.error === 'blocked' ? root.dataset.errBlocked : root.dataset.errSave); return; }
        top = d.top || top;
        mine = d.rank ? d.rank - 1 : -1;
        track('snake_score_saved', { score: s.score, rank: d.rank || null });
        showBoard();
      })
      .catch(() => setHint(root.dataset.errSave))
      .then(() => { saving = false; });
  });
  form.querySelector('[data-skip]').addEventListener('click', () => { mine = -1; showBoard(); });

  board.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // typing a name, or pressing a form button, is not playing
    if (e.target !== board) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pressStart(); return; }
    if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleMusic(); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFull(); return; }
    const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (d) { e.preventDefault(); turn(d); }
  });
  root.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => turn(b.dataset.dir)));
  startBtn.addEventListener('click', pressStart);

  function toggleMusic() {
    audio.setOn(!audio.isOn());
    track('snake_music', { on: audio.isOn() });
    if (audio.isOn() && phase === 'play') audio.startMusic();
    render();
  }
  // full screen: the Fullscreen API where there is one, otherwise (iPhone) a fixed overlay;
  // the .is-full class drives the layout in both cases
  function isFull() { return root.classList.contains('is-full'); }
  function setFull(v) {
    root.classList.toggle('is-full', v);
    document.documentElement.classList.toggle('snake-full', v);
    render();
    if (phase !== 'enter') board.focus();
  }
  function toggleFull() {
    if (isFull()) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setFull(false);
    } else {
      if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
      track('snake_fullscreen');
      setFull(true);
    }
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && isFull()) setFull(false); });
  // Esc leaves the overlay version too (the browser handles it for the real full screen)
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isFull() && !document.fullscreenElement) setFull(false); });
  musicBtn.addEventListener('click', toggleMusic);
  fullBtn.addEventListener('click', toggleFull);
  // with sound on from an earlier visit, the first START or arrow is the gesture that unlocks audio
  startBtn.addEventListener('pointerdown', () => audio.unlock());
  board.addEventListener('keydown', () => audio.unlock());
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  fresh();
  render();
  let loaded = false;
  window.snakeGame = {
    pause: () => { pause(); if (isFull()) toggleFull(); },
    // the leaderboard is only fetched once someone opens the game
    open: () => { if (!loaded) { loaded = true; load(); } if (phase !== 'enter') board.focus(); }
  };
})();
