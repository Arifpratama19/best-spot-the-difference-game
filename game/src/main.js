'use strict';
/* Pasar Senja — Spot the Difference.
   Find every difference between two near-identical procedural scenes.
   6 levels, combo scoring, limited hints, stars, unlock progression. */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const PANELS = [
  { x: 28, y: 94, w: PW, h: PH, tag: 'GAMBAR A' },
  { x: 648, y: 94, w: PW, h: PH, tag: 'GAMBAR B' },
];
const CREAM = '#fff3e0', GOLD = '#ffd166', INK = '#2b1d45';

const store = {
  data: { unlocked: 1, stars: [0, 0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0, 0] },
  load() {
    try {
      const raw = localStorage.getItem('pasarSenjaV1');
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.stars)) this.data = d;
      }
    } catch (e) { /* private mode: play without saving */ }
  },
  save() {
    try { localStorage.setItem('pasarSenjaV1', JSON.stringify(this.data)); } catch (e) { /* ignore */ }
  },
};
store.load();

const G = {
  screen: 'title',           // title | howto | levels | play | pause | win | lose
  level: 0,
  found: new Set(),
  foundAt: {},               // diff id -> timestamp (marker animation)
  wrongMarks: [],            // {panel,x,y,at}
  score: 0, combo: 0, bestCombo: 0, mistakes: 0,
  hintsLeft: 3, hintsUsed: 0, hintId: null, hintUntil: 0,
  timeLeft: 0, timeTotal: 0, lastTickSec: -1,
  message: '', messageColor: CREAM, messageUntil: 0,
  shakeUntil: 0, winAt: 0, starsEarned: 0, timeBonus: 0,
  confetti: [], mouse: { x: -99, y: -99 }, buttons: [],
  startedAt: 0,
};
const now = () => performance.now() / 1000;
const level = () => LEVELS[G.level];
const remaining = () => level().diffs.length - G.found.size;
const mult = () => 1 + Math.min(Math.max(G.combo - 1, 0), 6) * 0.5;

function say(msg, color, secs) {
  G.message = msg; G.messageColor = color || CREAM;
  G.messageUntil = now() + (secs || 2.2);
}
function startLevel(idx) {
  G.level = idx;
  G.found = new Set(); G.foundAt = {}; G.wrongMarks = [];
  G.score = 0; G.combo = 0; G.bestCombo = 0; G.mistakes = 0;
  G.hintsLeft = 3; G.hintsUsed = 0; G.hintId = null; G.hintUntil = 0;
  G.timeTotal = level().time; G.timeLeft = level().time; G.lastTickSec = -1;
  G.confetti = []; G.screen = 'play'; G.startedAt = now();
  say(`Temukan ${level().diffs.length} perbedaan!`, GOLD, 2.6);
}
function burst(x, y, n, colors) {
  const rnd = Math.random;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, sp = 60 + rnd() * 240;
    G.confetti.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160,
      w: 5 + rnd() * 7, h: 3 + rnd() * 5, rot: rnd() * Math.PI,
      vr: (rnd() - 0.5) * 12, life: 1.6 + rnd() * 1.4, age: 0,
      color: colors[Math.floor(rnd() * colors.length)],
    });
  }
}
const CONFETTI_COLORS = ['#ffd166', '#e56b8c', '#2ec4b6', '#f08c3a', '#8b5cf6', '#7ac74f', '#ffffff'];

/* ---------- UI drawing helpers ---------- */
function bgGradient() {
  vgrad(ctx, 0, 0, W, H, [[0, '#33235e'], [0.55, '#241a45'], [1, '#170f30']]);
  stars(ctx, 999, 60, 720);
  glow(ctx, 640, 730, 620, 'rgba(255,140,66,A)', 0.20);
}
function panelFrame(x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = fill || 'rgba(43,29,69,.92)';
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 18); ctx.stroke();
}
function drawButton(x, y, w, h, label, action, opts) {
  opts = opts || {};
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = hover ? 16 : 8; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) { g.addColorStop(0, '#ffb35c'); g.addColorStop(1, '#e8703a'); }
  else if (opts.danger) { g.addColorStop(0, '#e56b8c'); g.addColorStop(1, '#c94f6d'); }
  else { g.addColorStop(0, hover ? '#5a4386' : '#46336e'); g.addColorStop(1, hover ? '#46336e' : '#37275c'); }
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, Math.min(14, h / 2)); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = opts.primary ? 'rgba(255,240,210,.8)' : 'rgba(255,209,102,.45)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, Math.min(14, h / 2)); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 20,
    opts.primary ? '#4a1f08' : CREAM);
  if (!opts.disabled) G.buttons.push({ x, y, w, h, action });
}
function drawStar(cx, cy, r, filled, scale) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale || 1, scale || 1);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? r * 0.48 : r;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) {
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#ffe29a'); g.addColorStop(1, '#f2a93b');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#b4711e'; ctx.lineWidth = 2; ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,243,224,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,224,.4)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
function drawSceneThumb(idx, x, y, w, h, yOff) {
  ctx.save();
  rr(ctx, x, y, w, h, 12); ctx.clip();
  const s = w / PW;
  ctx.translate(x, y + (yOff || 0));
  ctx.scale(s, s);
  LEVELS[idx].draw(ctx, NO_MOD, 1.2);
  ctx.restore();
}

/* ---------- screens ---------- */
function drawTitle(t) {
  // pasar malam scene as living backdrop
  ctx.save();
  const s = W / PW;
  ctx.translate(0, -150); ctx.scale(s, s);
  LEVELS[0].draw(ctx, NO_MOD, t);
  ctx.restore();
  vgrad(ctx, 0, 0, W, H, [[0, 'rgba(23,15,48,.62)'], [0.45, 'rgba(23,15,48,.30)'], [1, 'rgba(23,15,48,.88)']]);
  ctx.fillStyle = 'rgba(23,15,48,.82)';
  rr(ctx, 330, 56, 620, 212, 24); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 2;
  rr(ctx, 330, 56, 620, 212, 24); ctx.stroke();
  text(ctx, 'SPOT THE DIFFERENCE', 640, 96, 25, GOLD);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  text(ctx, 'PASAR SENJA', 640, 168, 96, '#fff6e6');
  ctx.restore();
  text(ctx, 'Dua gambar nyaris sama — temukan semua perbedaannya!', 640, 232, 26, '#ffe3b8', 'center', 700);
  const totalStars = store.data.stars.reduce((a, b) => a + b, 0);
  if (totalStars > 0) {
    drawStar(588, 276, 15, true);
    text(ctx, `${totalStars} / 18 bintang terkumpul`, 612, 277, 21, CREAM, 'left', 700);
  }
  const nextLevel = Math.min(store.data.unlocked - 1, 5);
  drawButton(490, 316, 300, 64, store.data.unlocked > 1 ? `Lanjut Level ${nextLevel + 1}` : 'Mulai Main',
    () => startLevel(nextLevel), { primary: true, size: 27 });
  drawButton(490, 398, 300, 56, 'Pilih Level', () => { G.screen = 'levels'; }, { size: 23 });
  drawButton(490, 468, 300, 56, 'Cara Main', () => { G.screen = 'howto'; }, { size: 23 });
  drawButton(1156, 24, 104, 44, Sound.muted ? 'Suara: Mati' : 'Suara: Nyala',
    () => Sound.toggleMute(), { size: 16 });
  // level name strip
  const names = LEVELS.map((l, i) => `${i + 1}. ${l.name}`).join('   ·   ');
  text(ctx, names, 640, 592, 20, 'rgba(255,227,184,.92)', 'center', 700);
  text(ctx, '6 level · 43 perbedaan · hint, combo & bintang', 640, 630, 19, 'rgba(255,243,224,.75)', 'center', 600);
  text(ctx, 'Klik perbedaan di gambar mana pun · H hint · P jeda · R ulangi', 640, 678, 18, 'rgba(255,243,224,.6)', 'center', 600);
}
function drawHowto() {
  bgGradient();
  panelFrame(290, 60, 700, 600);
  text(ctx, 'Cara Main', 640, 118, 44, '#fff6e6');
  const blocks = [
    ['Dua gambar, nyaris sama',
      'Gambar A dan B terlihat identik, tapi ada 6–8 perbedaan',
      'tersembunyi: warna, benda hilang/tambahan, ukuran, tulisan.'],
    ['Klik perbedaannya',
      'Klik di gambar mana pun. Benar: lingkaran hijau muncul',
      'di kedua gambar + skor naik.'],
    ['Combo beruntun',
      'Klik benar berturut-turut menaikkan pengali skor sampai',
      'x4. Klik salah: −50 skor, −5 detik, combo putus.'],
    ['Hint terbatas',
      '3 hint per level (tombol H). Satu perbedaan berdenyut',
      'kuning, tapi skor berkurang 150.'],
    ['Bintang 1–3',
      'Cepat, sedikit salah, tanpa hint = 3 bintang.',
      'Selesaikan level untuk membuka level berikutnya.'],
  ];
  blocks.forEach(([head, l1, l2], i) => {
    const y = 172 + i * 86;
    text(ctx, head, 352, y, 21, GOLD, 'left');
    text(ctx, l1, 352, y + 27, 19.5, CREAM, 'left', 600);
    text(ctx, l2, 352, y + 52, 19.5, CREAM, 'left', 600);
  });
  drawButton(540, 592, 200, 52, 'Kembali', () => { G.screen = 'title'; }, { primary: true, size: 22 });
}
function drawLevels() {
  bgGradient();
  text(ctx, 'Pilih Level', 640, 58, 46, '#fff6e6');
  const totalStars = store.data.stars.reduce((a, b) => a + b, 0);
  text(ctx, `Total ${totalStars} / 18 bintang`, 640, 100, 20, GOLD, 'center', 700);
  const cw = 384, ch = 252, gap = 24, x0 = 40, y0 = 126;
  LEVELS.forEach((lv, i) => {
    const x = x0 + (i % 3) * (cw + gap), y = y0 + Math.floor(i / 3) * (ch + 22);
    const locked = i >= store.data.unlocked;
    panelFrame(x, y, cw, ch, 'rgba(43,29,69,.95)');
    drawSceneThumb(i, x + 12, y + 12, cw - 24, 138, [-40, -95, -28, -150, -115, -85][i]);
    if (locked) {
      ctx.fillStyle = 'rgba(23,15,48,.72)';
      rr(ctx, x + 12, y + 12, cw - 24, 138, 12); ctx.fill();
      // padlock
      ctx.strokeStyle = GOLD; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x + cw / 2, y + 74, 17, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = GOLD; rr(ctx, x + cw / 2 - 24, y + 72, 48, 38, 8); ctx.fill();
      ctx.fillStyle = INK; circ(ctx, x + cw / 2, y + 88, 6); ctx.fill();
      rr(ctx, x + cw / 2 - 3, y + 88, 6, 12, 3); ctx.fill();
    }
    text(ctx, `Level ${i + 1} · ${lv.name}`, x + 18, y + 172, 24, '#fff6e6', 'left');
    text(ctx, `${lv.sub} · ${lv.diffs.length} perbedaan · ${Math.floor(lv.time / 60)}:${String(lv.time % 60).padStart(2, '0')}`,
      x + 18, y + 200, 15, 'rgba(255,227,184,.85)', 'left', 600);
    for (let sIdx = 0; sIdx < 3; sIdx++)
      drawStar(x + 34 + sIdx * 40, y + 230, 14, store.data.stars[i] > sIdx);
    if (store.data.best[i] > 0)
      text(ctx, `Skor terbaik ${store.data.best[i]}`, x + cw - 18, y + 230, 17, GOLD, 'right', 700);
    if (!locked) G.buttons.push({ x, y, w: cw, h: ch, action: () => startLevel(i) });
  });
  drawButton(24, 24, 130, 46, '← Menu', () => { G.screen = 'title'; }, { size: 19 });
}

function drawMarker(x, y, r, age) {
  const pop = age < 0.35 ? 0.4 + (age / 0.35) * 0.75 : 1.15 - Math.min((age - 0.35) / 0.25, 1) * 0.15;
  const rad = r * pop;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 9;
  circ(ctx, x, y, rad); ctx.stroke();
  ctx.strokeStyle = '#2ee66b'; ctx.lineWidth = 5;
  circ(ctx, x, y, rad); ctx.stroke();
  // check badge
  const bx = x + rad * 0.72, by = y - rad * 0.72;
  ctx.fillStyle = '#2ee66b'; circ(ctx, bx, by, 13); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; circ(ctx, bx, by, 13); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 6.5, by - 5); ctx.stroke();
  ctx.restore();
}
function drawPanel(panel, mod, t) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#1c1236';
  rr(ctx, panel.x - 4, panel.y - 4, panel.w + 8, panel.h + 8, 16); ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12); ctx.clip();
  ctx.translate(panel.x, panel.y);
  level().draw(ctx, mod, t);
  // hint pulse
  if (G.hintId && now() < G.hintUntil) {
    const d = level().diffs.find(v => v.id === G.hintId);
    if (d && !G.found.has(d.id)) {
      const pulse = 0.5 + 0.5 * Math.sin(now() * 9);
      ctx.strokeStyle = `rgba(255,209,102,${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
      circ(ctx, d.x, d.y, d.r + 6 + pulse * 7); ctx.stroke();
      ctx.setLineDash([]);
      glow(ctx, d.x, d.y, d.r + 26, 'rgba(255,209,102,A)', 0.22 + pulse * 0.18);
    }
  }
  // found markers on both panels
  for (const d of level().diffs) {
    if (G.found.has(d.id)) drawMarker(d.x, d.y, Math.max(26, d.r * 0.82), now() - (G.foundAt[d.id] || 0));
  }
  // wrong marks (only on the clicked panel)
  const panelIdx = PANELS.indexOf(panel);
  for (const m of G.wrongMarks) {
    if (m.panel !== panelIdx) continue;
    const age = now() - m.at;
    if (age > 0.8) continue;
    ctx.save(); ctx.globalAlpha = 1 - age / 0.8;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    line(ctx, m.x - 15, m.y - 15, m.x + 15, m.y + 15);
    line(ctx, m.x + 15, m.y - 15, m.x - 15, m.y + 15);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6.5;
    line(ctx, m.x - 15, m.y - 15, m.x + 15, m.y + 15);
    line(ctx, m.x + 15, m.y - 15, m.x - 15, m.y + 15);
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 2;
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12); ctx.stroke();
  // tag
  ctx.fillStyle = 'rgba(28,18,54,.82)';
  rr(ctx, panel.x + 12, panel.y + 12, 104, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.6)'; ctx.lineWidth = 1.6;
  rr(ctx, panel.x + 12, panel.y + 12, 104, 30, 15); ctx.stroke();
  text(ctx, panel.tag, panel.x + 64, panel.y + 28, 16, GOLD);
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
function drawPlay(t) {
  bgGradient();
  const shake = now() < G.shakeUntil ? (Math.random() - 0.5) * 7 : 0;
  ctx.save(); ctx.translate(shake, 0);
  drawPanel(PANELS[0], NO_MOD, t);
  drawPanel(PANELS[1], new Set(level().diffs.map(d => d.id)), t);
  ctx.restore();
  // HUD top bar
  panelFrame(16, 10, W - 32, 72, 'rgba(34,22,60,.95)');
  text(ctx, `Level ${G.level + 1} · ${level().name}`, 40, 38, 25, '#fff6e6', 'left');
  text(ctx, level().sub, 40, 64, 16, 'rgba(255,227,184,.8)', 'left', 600);
  // remaining pill (center, big)
  const rem = remaining();
  const pillW = 320;
  const pg = ctx.createLinearGradient(640 - pillW / 2, 16, 640 + pillW / 2, 76);
  pg.addColorStop(0, '#e8703a'); pg.addColorStop(1, '#c94f6d');
  ctx.fillStyle = pg; rr(ctx, 640 - pillW / 2, 18, pillW, 56, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,.75)'; ctx.lineWidth = 2;
  rr(ctx, 640 - pillW / 2, 18, pillW, 56, 28); ctx.stroke();
  text(ctx, rem === 0 ? 'Semua ketemu!' : `Sisa ${rem} perbedaan`, 640, 47, 29, '#ffffff');
  // score / combo / timer right
  text(ctx, `Skor ${G.score}`, 1010, 34, 24, GOLD, 'right');
  text(ctx, G.combo >= 2 ? `Combo x${mult().toFixed(1)} (${G.combo} beruntun)` : 'Combo x1.0',
    1010, 62, 17, G.combo >= 2 ? '#7fe0d4' : 'rgba(255,243,224,.65)', 'right', 700);
  const danger = G.timeLeft <= 20;
  text(ctx, fmtTime(G.timeLeft), 1240, 38, 34, danger ? '#ff6b7a' : '#fff6e6', 'right');
  text(ctx, 'waktu', 1240, 66, 15, 'rgba(255,243,224,.65)', 'right', 600);
  // timer bar
  const frac = Math.max(0, G.timeLeft / G.timeTotal);
  ctx.fillStyle = 'rgba(255,243,224,.16)';
  rr(ctx, 1040, 56, 128, 9, 4); ctx.fill();
  ctx.fillStyle = danger ? '#ff6b7a' : '#2ec4b6';
  if (frac > 0) { rr(ctx, 1040, 56, Math.max(9, 128 * frac), 9, 4); ctx.fill(); }
  // bottom bar: progress dots + message + buttons
  const total = level().diffs.length;
  for (let i = 0; i < total; i++) {
    const cx = 52 + i * 34, cy = 678;
    if (i < G.found.size) {
      ctx.fillStyle = '#2ee66b'; circ(ctx, cx, cy, 12); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 5.5, cy); ctx.lineTo(cx - 1, cy + 4.5); ctx.lineTo(cx + 6, cy - 4.5); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,243,224,.14)'; circ(ctx, cx, cy, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2; circ(ctx, cx, cy, 12); ctx.stroke();
      text(ctx, '?', cx, cy + 1, 15, 'rgba(255,227,184,.85)');
    }
  }
  if (now() < G.messageUntil)
    text(ctx, G.message, 640, 678, 24, G.messageColor);
  else
    text(ctx, 'Klik perbedaan di gambar mana pun', 640, 678, 19, 'rgba(255,243,224,.55)', 'center', 600);
  drawButton(880, 652, 128, 52, `Hint (${G.hintsLeft})`, useHint,
    { size: 20, disabled: G.screen !== 'play' });
  drawButton(1020, 652, 104, 52, 'Jeda', () => { if (G.screen === 'play') G.screen = 'pause'; },
    { size: 20, disabled: G.screen !== 'play' });
  drawButton(1136, 652, 116, 52, 'Menu', () => { G.screen = 'title'; },
    { size: 20, disabled: G.screen !== 'play' });
}
function overlayDim() {
  ctx.fillStyle = 'rgba(18,11,38,.68)';
  ctx.fillRect(0, 0, W, H);
}
function drawPause() {
  drawPlay(now());
  overlayDim();
  panelFrame(440, 196, 400, 328);
  text(ctx, 'Jeda', 640, 258, 46, '#fff6e6');
  text(ctx, `Level ${G.level + 1} · ${level().name}`, 640, 300, 20, GOLD, 'center', 700);
  drawButton(520, 330, 240, 54, 'Lanjut Main', () => { G.screen = 'play'; }, { primary: true, size: 22 });
  drawButton(520, 396, 240, 50, 'Ulang Level', () => startLevel(G.level), { size: 20 });
  drawButton(520, 456, 240, 50, 'Menu Utama', () => { G.screen = 'title'; }, { size: 20 });
}
function drawWin(t) {
  drawPlay(t);
  overlayDim();
  panelFrame(390, 128, 500, 464);
  text(ctx, 'Level Selesai!', 640, 188, 46, '#fff6e6');
  text(ctx, `${level().name} · semua ${level().diffs.length} perbedaan ketemu`, 640, 228, 20, GOLD, 'center', 700);
  const age = now() - G.winAt;
  for (let i = 0; i < 3; i++) {
    const reveal = age > 0.35 + i * 0.35;
    const scale = reveal ? Math.min(1, (age - 0.35 - i * 0.35) / 0.25) : 0;
    const bounce = scale > 0 && scale < 1 ? 1 + Math.sin(scale * Math.PI) * 0.45 : 1;
    drawStar(560 + i * 80, 292, 34, G.starsEarned > i && reveal, Math.max(scale, 0.001) * bounce);
  }
  const rows = [
    ['Skor perbedaan', String(G.score - G.timeBonus)],
    ['Bonus waktu', `+${G.timeBonus}`],
    ['Salah klik', String(G.mistakes)],
    ['Hint dipakai', String(G.hintsUsed)],
    ['Combo terbaik', `${G.bestCombo} beruntun`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 352 + i * 32;
    text(ctx, k, 470, y, 20, 'rgba(255,243,224,.85)', 'left', 600);
    text(ctx, v, 810, y, 20, '#fff6e6', 'right');
  });
  text(ctx, `Total skor ${G.score}`, 640, 522, 27, GOLD);
  if (G.level < 5)
    drawButton(452, 544, 188, 54, 'Level Berikutnya', () => startLevel(G.level + 1), { primary: true, size: 19 });
  else
    drawButton(452, 544, 188, 54, 'Pilih Level', () => { G.screen = 'levels'; }, { primary: true, size: 19 });
  drawButton(652, 544, 176, 54, 'Main Lagi', () => startLevel(G.level), { size: 19 });
}
function drawLose(t) {
  drawPlay(t);
  overlayDim();
  panelFrame(415, 176, 450, 368);
  text(ctx, 'Waktu Habis!', 640, 244, 46, '#ff8fa3');
  text(ctx, `Masih sisa ${remaining()} perbedaan di ${level().name}.`, 640, 292, 21, CREAM, 'center', 700);
  text(ctx, `Skor kamu ${G.score} · ${G.found.size} dari ${level().diffs.length} ketemu`, 640, 330, 20, GOLD, 'center', 700);
  // reveal the missed ones as a list
  const missed = level().diffs.filter(d => !G.found.has(d.id)).slice(0, 4);
  missed.forEach((d, i) =>
    text(ctx, `• ${d.label}`, 640, 372 + i * 28, 18, 'rgba(255,227,184,.9)', 'center', 600));
  drawButton(462, 472, 170, 54, 'Coba Lagi', () => startLevel(G.level), { primary: true, size: 20 });
  drawButton(648, 472, 170, 54, 'Menu', () => { G.screen = 'title'; }, { size: 20 });
}

/* ---------- game logic ---------- */
function useHint() {
  if (G.screen !== 'play') return;
  if (G.hintsLeft <= 0) { say('Hint habis untuk level ini', '#ff8fa3'); Sound.bad(); return; }
  const open = level().diffs.filter(d => !G.found.has(d.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  G.hintId = pick.id; G.hintUntil = now() + 2.8;
  G.hintsLeft--; G.hintsUsed++;
  G.score = Math.max(0, G.score - 150);
  say(`Hint: cari yang berdenyut kuning (-150)`, GOLD);
  Sound.hint();
}
function winLevel() {
  G.timeBonus = Math.ceil(G.timeLeft) * 5;
  G.score += G.timeBonus;
  G.starsEarned = (G.mistakes <= 1 && G.hintsUsed === 0) ? 3
    : (G.mistakes <= 4 && G.hintsUsed <= 1) ? 2 : 1;
  store.data.stars[G.level] = Math.max(store.data.stars[G.level], G.starsEarned);
  store.data.best[G.level] = Math.max(store.data.best[G.level], G.score);
  store.data.unlocked = Math.max(store.data.unlocked, Math.min(6, G.level + 2));
  store.save();
  G.screen = 'win'; G.winAt = now();
  Sound.win();
  for (let i = 0; i < G.starsEarned; i++)
    setTimeout(() => Sound.star(i), 380 + i * 350);
  burst(320, 240, 90, CONFETTI_COLORS);
  burst(960, 240, 90, CONFETTI_COLORS);
  burst(640, 160, 70, CONFETTI_COLORS);
}
function clickPanel(panelIdx, lx, ly) {
  const diffs = level().diffs;
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(lx - d.x, ly - d.y);
    if (dist <= d.r + 8 && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best && G.found.has(best.id)) {
    say('Itu sudah ketemu — cari yang lain', 'rgba(255,243,224,.9)', 1.6);
    return;
  }
  if (best) {
    G.found.add(best.id);
    G.foundAt[best.id] = now();
    if (G.hintId === best.id) G.hintId = null;
    G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    const pts = Math.round(100 * mult());
    G.score += pts;
    Sound.good(G.combo);
    const p = PANELS[panelIdx];
    burst(p.x + best.x, p.y + best.y, 22, ['#2ee66b', '#ffd166', '#ffffff']);
    if (remaining() === 0) { winLevel(); return; }
    say(G.combo >= 2 ? `Ketemu! +${pts} · combo x${mult().toFixed(1)}` : `Ketemu! +${pts}`,
      '#7dffab');
    return;
  }
  // wrong click
  G.mistakes++; G.combo = 0;
  G.score = Math.max(0, G.score - 50);
  G.timeLeft = Math.max(0, G.timeLeft - 5);
  G.shakeUntil = now() + 0.28;
  G.wrongMarks.push({ panel: panelIdx, x: lx, y: ly, at: now() });
  say('Bukan di situ! -50 skor, -5 detik', '#ff8fa3');
  Sound.bad();
  if (G.timeLeft <= 0) { G.screen = 'lose'; Sound.lose(); }
}
function handleClick(x, y) {
  Sound.unlock();
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      Sound.click(); b.action(); return;
    }
  }
  if (G.screen !== 'play') return;
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      clickPanel(i, x - p.x, y - p.y);
      return;
    }
  }
}
function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}
canvas.addEventListener('pointerdown', ev => {
  const p = canvasPos(ev);
  handleClick(p.x, p.y);
});
canvas.addEventListener('pointermove', ev => { G.mouse = canvasPos(ev); });
window.addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  Sound.unlock();
  if (k === 'h') useHint();
  else if (k === 'p') {
    if (G.screen === 'play') G.screen = 'pause';
    else if (G.screen === 'pause') G.screen = 'play';
  } else if (k === 'r') {
    if (['play', 'pause', 'win', 'lose'].includes(G.screen)) startLevel(G.level);
  } else if (k === 'escape') {
    if (G.screen === 'play' || G.screen === 'pause') G.screen = 'title';
    else if (G.screen === 'howto' || G.screen === 'levels') G.screen = 'title';
  } else if (k === 'm') Sound.toggleMute();
});

/* ---------- main loop ---------- */
let lastFrame = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastFrame) / 1000);
  lastFrame = ts;
  const t = ts / 1000;
  if (G.screen === 'play') {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== G.lastTickSec) { G.lastTickSec = sec; Sound.tick(); }
    if (G.timeLeft <= 0) {
      G.timeLeft = 0; G.screen = 'lose'; Sound.lose();
    }
  }
  // confetti physics
  for (const p of G.confetti) {
    p.age += dt;
    p.vy += 520 * dt; p.vx *= (1 - 1.6 * dt); p.vy *= (1 - 0.6 * dt);
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
  G.confetti = G.confetti.filter(p => p.age < p.life && p.y < H + 30);
  G.wrongMarks = G.wrongMarks.filter(m => now() - m.at < 0.9);

  G.buttons = [];
  if (G.screen === 'title') drawTitle(t);
  else if (G.screen === 'howto') drawHowto();
  else if (G.screen === 'levels') drawLevels();
  else if (G.screen === 'play') drawPlay(t);
  else if (G.screen === 'pause') drawPause();
  else if (G.screen === 'win') drawWin(t);
  else if (G.screen === 'lose') drawLose(t);

  for (const p of G.confetti) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Small debug/testing hook (also handy for curious players in the console). */
window.__game = {
  get screen() { return G.screen; },
  get level() { return G.level; },
  get score() { return G.score; },
  get combo() { return G.combo; },
  get mistakes() { return G.mistakes; },
  get hintsLeft() { return G.hintsLeft; },
  get timeLeft() { return G.timeLeft; },
  get remaining() { return remaining(); },
  get foundCount() { return G.found.size; },
  get starsEarned() { return G.starsEarned; },
  panels: PANELS,
  diffs: () => level().diffs.map(d => ({ ...d, found: G.found.has(d.id) })),
  startLevel,
  useHint,
};
