// snake.exe sound: an original chiptune loop and a few effects, synthesized with Web Audio
// (no audio files). Off by default; the visitor's choice is remembered in localStorage.
(function () {
  let ctx = null, master = null, noiseBuf = null;
  let on = false;
  try { on = localStorage.getItem('snake-sound') === 'on'; } catch (e) { /* storage blocked */ }
  let playing = false, wanted = false, sched = null, nextT = 0, step = 0;
  const E8 = 60 / 150 / 2;
  const CHORDS = [[57, [69, 72, 76]], [53, [65, 69, 72]], [48, [67, 72, 76]], [55, [67, 71, 74]]];
  const LEAD = [76, 79, 81, 79, 76, 74, 72, 74, 72, 69, 72, 74, 76, 74, 72, 71];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function ensure() {
    if (ctx) return ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve();
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx.resume();
  }

  function tone(type, f, t, dur, gain, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(t, dur, gain, hp) {
    const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    src.buffer = noiseBuf;
    f.type = 'highpass';
    f.frequency.value = hp;
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
  const kick = (t) => tone('sine', 140, t, 0.2, 0.9, 45);

  function playStep(t) {
    const [root, triad] = CHORDS[Math.floor(step / 8) % 4];
    tone('square', hz(root - 12 + (step % 2 ? 12 : 0)), t, E8 * 0.95, 0.16);
    tone('square', hz(LEAD[step % 16]), t, E8 * 0.85, 0.09);
    tone('triangle', hz(triad[step % 3] + 12), t, E8 * 0.5, 0.12);
    if (step % 4 === 0) kick(t);
    if (step % 4 === 2) noise(t, 0.14, 0.35, 1200);
    noise(t, 0.035, 0.12, 6000);
    step += 1;
  }
  function loop() {
    while (nextT < ctx.currentTime + 0.12) { playStep(nextT); nextT += E8; }
  }

  function startMusic() {
    if (!on || playing) return;
    wanted = true;
    ensure().then(() => {
      // the game may have paused or ended while the audio was starting up
      if (!on || !wanted || playing || !ctx) return;
      playing = true;
      nextT = ctx.currentTime + 0.05;
      clearInterval(sched);
      sched = setInterval(loop, 25);
    });
  }
  function stopMusic() {
    wanted = false;
    playing = false;
    clearInterval(sched);
    sched = null;
  }

  const SFX = {
    eat: (t) => { tone('square', hz(84), t, 0.06, 0.2); tone('square', hz(91), t + 0.05, 0.07, 0.2); },
    crash: (t) => { tone('square', 400, t, 0.5, 0.3, 50); noise(t, 0.4, 0.4, 200); },
    over: (t) => { [72, 67, 64, 60].forEach((m, i) => tone('square', hz(m), t + 0.25 + i * 0.14, i === 3 ? 0.45 : 0.13, 0.22)); },
    blip: (t) => tone('square', hz(88), t, 0.05, 0.15)
  };
  function sfx(name) {
    if (!on || !ctx || !SFX[name]) return;
    SFX[name](ctx.currentTime + 0.01);
  }

  window.snakeAudio = {
    isOn: () => on,
    // called from a click or key press, so the browser lets the audio start
    setOn(v) {
      on = Boolean(v);
      try { localStorage.setItem('snake-sound', on ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
      if (on) ensure().then(() => sfx('blip'));
      else stopMusic();
    },
    unlock: () => (on ? ensure() : Promise.resolve()),
    startMusic, stopMusic, sfx
  };
})();
