'use strict';
/* Pasar Senja — procedural WebAudio sounds. No audio files, no network. */
const Sound = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggleMute() { muted = !muted; if (!muted) this.click(); return muted; },
    click() { tone(660, 0.07, 'triangle', 0.10); },
    good(combo) {
      const base = 620 + Math.min(combo || 0, 8) * 45;
      tone(base, 0.14, 'sine', 0.18);
      tone(base * 1.335, 0.20, 'sine', 0.16, 0.07);
      tone(base * 2, 0.16, 'triangle', 0.08, 0.13);
    },
    bad() {
      tone(165, 0.22, 'sawtooth', 0.10, 0, 110);
      tone(110, 0.22, 'square', 0.05, 0.02, 82);
    },
    hint() {
      tone(1180, 0.12, 'sine', 0.12);
      tone(1560, 0.14, 'sine', 0.12, 0.09);
      tone(2090, 0.20, 'sine', 0.10, 0.18);
    },
    tick() { tone(980, 0.05, 'square', 0.05); },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
        tone(f, 0.26, 'triangle', 0.17, i * 0.11));
      tone(1568, 0.5, 'sine', 0.12, 0.8);
    },
    lose() {
      [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.16));
    },
    star(i) { tone(880 + i * 220, 0.3, 'sine', 0.16); },
  };
})();
