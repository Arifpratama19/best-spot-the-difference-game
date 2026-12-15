'use strict';
/* Pasar Senja — procedural flat-illustration art helpers.
   Every scene is drawn with code: gradients, soft shadows, layered shapes.
   No images, no emoji, no network. Panel space is 604 x 540. */
const PW = 604, PH = 540;

function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rr = (c, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
const ell = (c, x, y, rx, ry, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); };
const poly = (c, pts) => {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
};
const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
function fill(c, color) { c.fillStyle = color; c.fill(); }
function shadow(c, x, y, rx, ry, alpha) {
  c.save(); c.fillStyle = `rgba(24,12,40,${alpha == null ? 0.22 : alpha})`;
  ell(c, x, y, rx, ry); c.fill(); c.restore();
}
function vgrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [t, col] of stops) g.addColorStop(t, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function glow(c, x, y, r, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  c.fillStyle = g; circ(c, x, y, r); c.fill();
}
function text(c, str, x, y, size, color, align, weight) {
  c.save();
  c.font = `${weight || 800} ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`;
  c.textAlign = align || 'center'; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(str, x, y);
  c.restore();
}

/* ---------- sky pieces ---------- */
function stars(c, seed, n, ymax) {
  const rnd = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * PW, y = rnd() * (ymax || 200), r = 0.8 + rnd() * 1.7;
    c.fillStyle = `rgba(255,246,220,${0.35 + rnd() * 0.6})`;
    circ(c, x, y, r); c.fill();
    if (rnd() > 0.82) { // sparkle cross
      c.strokeStyle = 'rgba(255,246,220,.7)'; c.lineWidth = 1.2;
      line(c, x - r * 3, y, x + r * 3, y); line(c, x, y - r * 3, x, y + r * 3);
    }
  }
}
function crescentMoon(c, x, y, r) {
  glow(c, x, y, r * 2.6, 'rgba(255,236,180,A)', 0.35);
  c.fillStyle = '#ffeec2';
  c.beginPath();
  c.arc(x, y, r, Math.PI * 0.38, Math.PI * 1.62, false);
  c.quadraticCurveTo(x - r * 0.28, y, x + Math.cos(Math.PI * 0.38) * r, y + Math.sin(Math.PI * 0.38) * r);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(240,210,150,.55)';
  circ(c, x - r * 0.45, y + r * 0.3, r * 0.16); c.fill();
  circ(c, x - r * 0.2, y - r * 0.45, r * 0.11); c.fill();
}
function sunDisc(c, x, y, r, core, edge) {
  glow(c, x, y, r * 3.1, 'rgba(255,170,80,A)', 0.45);
  const g = c.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r);
  g.addColorStop(0, core || '#fff3c4'); g.addColorStop(1, edge || '#ff9a3d');
  c.fillStyle = g; circ(c, x, y, r); c.fill();
}
function cloud(c, x, y, s, color, alpha) {
  c.save(); c.globalAlpha = alpha == null ? 0.9 : alpha; c.fillStyle = color;
  ell(c, x, y, 46 * s, 17 * s); c.fill();
  ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s); c.fill();
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s); c.fill();
  ell(c, x + 2 * s, y - 11 * s, 28 * s, 15 * s); c.fill();
  c.restore();
}
function bird(c, x, y, s, color) {
  c.save(); c.strokeStyle = color; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  c.restore();
}
function stringLights(c, x1, y1, x2, y2, sag, n, seed, bulbR) {
  const rnd = mulberry(seed);
  const cols = ['#ffd166', '#ff8fa3', '#7fe0d4', '#ffb35c', '#c3a6ff'];
  c.strokeStyle = 'rgba(30,20,50,.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    const col = cols[Math.floor(rnd() * cols.length)];
    c.strokeStyle = 'rgba(30,20,50,.8)'; c.lineWidth = 1.6;
    line(c, x, y, x, y + 7);
    glow(c, x, y + 7 + (bulbR || 5), (bulbR || 5) * 3.4, 'rgba(255,205,110,A)', 0.30);
    c.fillStyle = col; circ(c, x, y + 7 + (bulbR || 5), bulbR || 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)';
    circ(c, x - 1.6, y + 5 + (bulbR || 5), 1.6); c.fill();
  }
}
function lantern(c, x, y, s, color) {
  glow(c, x, y, 34 * s, 'rgba(255,190,90,A)', 0.35);
  c.strokeStyle = 'rgba(40,25,55,.8)'; c.lineWidth = 1.8;
  line(c, x, y - 26 * s, x, y - 14 * s);
  const g = c.createLinearGradient(x - 13 * s, y, x + 13 * s, y);
  g.addColorStop(0, color); g.addColorStop(0.5, '#ffe9b8'); g.addColorStop(1, color);
  c.fillStyle = g; ell(c, x, y, 13 * s, 15 * s); c.fill();
  c.strokeStyle = 'rgba(120,60,30,.45)'; c.lineWidth = 1.2;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(k) * 13 * s + 0.1, 15 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#8a4b2a';
  rr(c, x - 6 * s, y - 17 * s, 12 * s, 4 * s, 2); c.fill();
  rr(c, x - 6 * s, y + 13 * s, 12 * s, 4 * s, 2); c.fill();
  c.strokeStyle = '#e4572e'; c.lineWidth = 2;
  line(c, x, y + 17 * s, x, y + 27 * s);
  c.fillStyle = '#e4572e'; poly(c, [[x - 3.5 * s, y + 27 * s], [x + 3.5 * s, y + 27 * s], [x, y + 36 * s]]); c.fill();
}
function balloon(c, x, y, r, color) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r * 1.15);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, color); g.addColorStop(1, color);
  c.fillStyle = g; ell(c, x, y, r * 0.86, r); c.fill();
  c.fillStyle = color;
  poly(c, [[x - 4, y + r - 1], [x + 4, y + r - 1], [x, y + r + 7]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.65)';
  ell(c, x - r * 0.34, y - r * 0.42, r * 0.18, r * 0.3, -0.5); c.fill();
}
function palmTree(c, x, y, s, lean, coconuts) {
  shadow(c, x + 10 * s, y + 4, 44 * s, 9 * s, 0.18);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(lean || 0);
  c.strokeStyle = '#8a5a36'; c.lineCap = 'round';
  c.lineWidth = 13;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -70, 34, -138); c.stroke();
  c.strokeStyle = 'rgba(90,55,25,.55)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const t = i / 6, px = 34 * t * t + 4 * t, py = -138 * t;
    line(c, px - 6, py, px + 7, py - 5);
  }
  const topX = 34, topY = -142;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * 0.95 + i * (Math.PI * 1.05 / 7);
    const len = 74 - Math.abs(i - 3.5) * 5;
    const ex = topX + Math.cos(a) * len, ey = topY + Math.sin(a) * len * 0.55 + 26;
    c.strokeStyle = i % 2 ? '#2e9e63' : '#37b878'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(topX, topY);
    c.quadraticCurveTo(topX + Math.cos(a) * len * 0.6, topY + Math.sin(a) * len * 0.5 - 16, ex, ey);
    c.stroke();
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(20,110,60,.8)';
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const px = topX + (ex - topX) * t, py = topY + (ey - topY) * t - Math.sin(t * Math.PI) * 12;
      line(c, px, py, px + 7, py + 11);
    }
  }
  const n = coconuts == null ? 3 : coconuts;
  for (let i = 0; i < n; i++) {
    c.fillStyle = '#6d8f3a';
    circ(c, topX - 8 + i * 9, topY + 9 + (i % 2) * 5, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    circ(c, topX - 10 + i * 9, topY + 6 + (i % 2) * 5, 2.2); c.fill();
  }
  c.restore();
}
function leafyTree(c, x, y, s, fruitColor, fruitN, seed) {
  shadow(c, x, y + 3, 52 * s, 10 * s, 0.18);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7a4a2b';
  poly(c, [[-8, 0], [-4, -64], [5, -64], [9, 0]]); c.fill();
  c.strokeStyle = '#7a4a2b'; c.lineWidth = 8; c.lineCap = 'round';
  line(c, 0, -52, -30, -82); line(c, 0, -58, 30, -88); line(c, 0, -62, 2, -96);
  const blobs = [[0, -118, 52], [-42, -96, 36], [42, -98, 38], [-18, -138, 36], [24, -140, 34], [0, -92, 40]];
  const greens = ['#2f9e5f', '#35b06a', '#27894f', '#3cb873'];
  blobs.forEach(([bx, by, br], i) => {
    c.fillStyle = greens[i % greens.length];
    circ(c, bx, by, br); c.fill();
  });
  const rnd = mulberry(seed || 7);
  c.fillStyle = 'rgba(255,255,255,.10)';
  for (let i = 0; i < 14; i++) { circ(c, -48 + rnd() * 96, -152 + rnd() * 78, 5 + rnd() * 8); c.fill(); }
  if (fruitColor) {
    const fr = mulberry((seed || 7) + 99);
    for (let i = 0; i < (fruitN || 10); i++) {
      const fx = -50 + fr() * 100, fy = -150 + fr() * 72;
      c.fillStyle = fruitColor; circ(c, fx, fy, 5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)'; circ(c, fx - 1.6, fy - 1.6, 1.6); c.fill();
    }
  }
  c.restore();
}
function flower(c, x, y, s, petal, center) {
  c.strokeStyle = '#2e8f57'; c.lineWidth = 2.2 * s;
  line(c, x, y, x, y - 13 * s);
  c.fillStyle = '#35a862';
  ell(c, x - 5 * s, y - 6 * s, 5 * s, 2.6 * s, -0.6); c.fill();
  c.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 - Math.PI / 2;
    circ(c, x + Math.cos(a) * 5.4 * s, y - 16 * s + Math.sin(a) * 5.4 * s, 4.4 * s); c.fill();
  }
  c.fillStyle = center || '#ffd166';
  circ(c, x, y - 16 * s, 3.6 * s); c.fill();
}
function butterfly(c, x, y, s, color, flap) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const f = 0.55 + 0.45 * Math.abs(Math.sin(flap || 0));
  c.fillStyle = color;
  ell(c, -9 * f, -6, 10 * f, 7, -0.5); c.fill();
  ell(c, 9 * f, -6, 10 * f, 7, 0.5); c.fill();
  ell(c, -7 * f, 5, 7.5 * f, 5.5, 0.5); c.fill();
  ell(c, 7 * f, 5, 7.5 * f, 5.5, -0.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)';
  circ(c, -9 * f, -7, 2.4); c.fill(); circ(c, 9 * f, -7, 2.4); c.fill();
  c.fillStyle = '#3a2a4a'; ell(c, 0, 0, 2.6, 9); c.fill();
  c.strokeStyle = '#3a2a4a'; c.lineWidth = 1.6;
  line(c, 0, -8, -6, -15); line(c, 0, -8, 6, -15);
  c.restore();
}
function cat(c, x, y, s, color, flip) {
  shadow(c, x, y + 2, 22 * s, 5 * s, 0.2);
  c.save(); c.translate(x, y); c.scale((flip ? -1 : 1) * s, s);
  c.strokeStyle = color; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-30, -16, -27, -34); c.stroke();
  c.fillStyle = color;
  ell(c, 0, -13, 19, 13); c.fill();            // body
  circ(c, 16, -26, 11.5); c.fill();            // head
  poly(c, [[8, -34], [10, -46], [17, -37]]); c.fill();   // ears
  poly(c, [[19, -37], [26, -45], [27, -33]]); c.fill();
  c.fillStyle = 'rgba(255,170,180,.9)';
  poly(c, [[10.5, -36], [11.5, -42], [15, -37]]); c.fill();
  poly(c, [[21, -36], [24.5, -41], [25, -34.5]]); c.fill();
  c.fillStyle = color;
  rr(c, 6, -12, 6, 12, 3); c.fill(); rr(c, -14, -12, 6, 12, 3); c.fill(); // legs
  c.fillStyle = 'rgba(255,255,255,.85)';
  ell(c, 3, -9, 10, 7); c.fill();              // belly patch
  c.fillStyle = '#2b2038';
  circ(c, 13, -27, 1.9); c.fill(); circ(c, 21, -27, 1.9); c.fill();
  c.fillStyle = '#e56b8c'; poly(c, [[15.4, -22.5], [18.6, -22.5], [17, -20.4]]); c.fill();
  c.strokeStyle = 'rgba(43,32,56,.55)'; c.lineWidth = 1.1;
  line(c, 22, -22, 30, -23.5); line(c, 22, -20, 30, -19);
  c.restore();
}
function person(c, x, y, s, shirt, skin, pants, hat) {
  shadow(c, x, y + 2, 17 * s, 4.5 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = pants || '#3c4a6b';
  rr(c, -9, -34, 7.5, 34, 3); c.fill(); rr(c, 1.5, -34, 7.5, 34, 3); c.fill();
  c.fillStyle = '#2b2038';
  ell(c, -6, -1, 6, 3); c.fill(); ell(c, 6, -1, 6, 3); c.fill();
  c.fillStyle = shirt;
  rr(c, -13, -66, 26, 36, 9); c.fill();
  c.fillStyle = 'rgba(255,255,255,.16)'; rr(c, -13, -66, 10, 36, 8); c.fill();
  c.strokeStyle = shirt; c.lineWidth = 8; c.lineCap = 'round';
  line(c, -12, -58, -19, -36); line(c, 12, -58, 19, -38);
  c.strokeStyle = skin; c.lineWidth = 6.5;
  line(c, -19, -36, -20, -29); line(c, 19, -38, 20, -31);
  c.fillStyle = skin; circ(c, 0, -78, 12.5); c.fill();
  c.fillStyle = '#2e2138';
  c.beginPath(); c.arc(0, -81, 12.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  if (hat) {
    c.fillStyle = hat;
    ell(c, 0, -86, 19, 5); c.fill();
    c.beginPath(); c.arc(0, -86, 11, Math.PI, 0); c.fill();
  }
  c.fillStyle = '#2b2038';
  circ(c, -4.5, -77, 1.7); c.fill(); circ(c, 4.5, -77, 1.7); c.fill();
  c.strokeStyle = '#2b2038'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, -72.5, 4.6, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  c.fillStyle = 'rgba(244,130,130,.55)';
  circ(c, -8.5, -72, 3); c.fill(); circ(c, 8.5, -72, 3); c.fill();
  c.restore();
}

/* ---------- structures & props ---------- */
function stripedRoof(c, x, y, w, h, colA, colB) {
  // trapezoid awning with scalloped front edge
  const n = Math.max(4, Math.round(w / 26));
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? colB : colA;
    const x0 = x + (w / n) * i, x1 = x + (w / n) * (i + 1);
    poly(c, [[x0 + 14, y], [x1 + 14, y], [x1, y + h], [x0, y + h]]); c.fill();
    circ(c, (x0 + x1) / 2, y + h, w / n / 2); c.fill();
  }
  c.fillStyle = 'rgba(0,0,0,.14)';
  poly(c, [[x + 14, y], [x + w + 14, y], [x + w, y + 7], [x, y + 7]]); c.fill();
}
function stall(c, x, y, w, roofA, roofB, goodsSeed) {
  // y = ground line; stall ~150 tall
  shadow(c, x + w / 2, y + 4, w * 0.55, 9, 0.22);
  c.fillStyle = 'rgba(255,190,110,.16)';
  rr(c, x + 4, y - 104, w - 8, 104, 6); c.fill();
  c.fillStyle = '#6b4630';
  rr(c, x + 2, y - 108, 7, 108, 3); c.fill();
  rr(c, x + w - 9, y - 108, 7, 108, 3); c.fill();
  // counter
  c.fillStyle = '#8a5a36'; rr(c, x - 2, y - 52, w + 4, 52, 5); c.fill();
  c.fillStyle = '#a06a3e'; rr(c, x - 5, y - 58, w + 10, 10, 4); c.fill();
  c.strokeStyle = 'rgba(70,40,18,.5)'; c.lineWidth = 2;
  for (let i = 1; i < 4; i++) line(c, x + (w / 4) * i, y - 48, x + (w / 4) * i, y - 5);
  // goods on counter: jars, fruit piles, boxes
  const rnd = mulberry(goodsSeed);
  const jarCols = ['#e4572e', '#f2b134', '#3cb873', '#4a90d9', '#e56b8c', '#ffd166'];
  let gx = x + 12;
  while (gx < x + w - 26) {
    const kind = rnd();
    if (kind < 0.45) {
      const col = jarCols[Math.floor(rnd() * jarCols.length)];
      c.fillStyle = 'rgba(255,255,255,.75)'; rr(c, gx, y - 84, 17, 27, 4); c.fill();
      c.fillStyle = col; rr(c, gx + 2, y - 74, 13, 15, 3); c.fill();
      c.fillStyle = '#c94f30'; rr(c, gx - 1, y - 89, 19, 7, 3); c.fill();
      gx += 25;
    } else if (kind < 0.8) {
      const col = jarCols[Math.floor(rnd() * jarCols.length)];
      c.fillStyle = '#9c6b40'; poly(c, [[gx, y - 58], [gx + 30, y - 58], [gx + 25, y - 72], [gx + 5, y - 72]]); c.fill();
      c.fillStyle = col;
      circ(c, gx + 9, y - 74, 6.5); c.fill(); circ(c, gx + 20, y - 74, 6.5); c.fill();
      circ(c, gx + 15, y - 81, 6.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      circ(c, gx + 7, y - 76, 2); c.fill(); circ(c, gx + 13, y - 83, 2); c.fill();
      gx += 38;
    } else {
      c.fillStyle = jarCols[Math.floor(rnd() * jarCols.length)];
      rr(c, gx, y - 78, 20, 20, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; rr(c, gx + 3, y - 73, 14, 6, 2); c.fill();
      gx += 28;
    }
  }
  stripedRoof(c, x - 10, y - 150, w + 20, 42, roofA, roofB);
}
function gerobak(c, x, y, signText, signColor) {
  shadow(c, x + 62, y + 4, 78, 10, 0.25);
  c.fillStyle = '#3e6b8f'; rr(c, x, y - 92, 124, 78, 8); c.fill();
  c.fillStyle = '#4d81ab'; rr(c, x, y - 92, 124, 26, 8); c.fill();
  c.fillStyle = 'rgba(220,240,255,.85)'; rr(c, x + 10, y - 86, 66, 40, 5); c.fill();
  c.fillStyle = '#f2b134'; circ(c, x + 30, y - 62, 12); c.fill();   // bakso bowl pile
  c.fillStyle = '#e4572e'; circ(c, x + 52, y - 58, 9); c.fill();
  c.fillStyle = '#7ac74f'; circ(c, x + 64, y - 66, 7); c.fill();
  c.fillStyle = '#8a5a36'; rr(c, x + 84, y - 80, 32, 8, 3); c.fill(); // shelf
  c.fillStyle = '#e56b8c'; rr(c, x + 88, y - 96, 10, 17, 3); c.fill();
  c.fillStyle = '#ffd166'; rr(c, x + 102, y - 96, 10, 17, 3); c.fill();
  c.fillStyle = signColor || '#fff3d6'; rr(c, x + 12, y - 40, 100, 24, 5); c.fill();
  text(c, signText, x + 62, y - 27, 17, '#8a3b12');
  c.strokeStyle = '#5d3d22'; c.lineWidth = 6; c.lineCap = 'round';
  line(c, x + 124, y - 60, x + 146, y - 44);
  c.fillStyle = '#2b2038';
  circ(c, x + 26, y - 8, 14); c.fill(); circ(c, x + 98, y - 8, 14); c.fill();
  c.fillStyle = '#cfd6e4';
  circ(c, x + 26, y - 8, 6); c.fill(); circ(c, x + 98, y - 8, 6); c.fill();
  // umbrella pole + canopy
  c.strokeStyle = '#6b4630'; c.lineWidth = 5;
  line(c, x + 62, y - 92, x + 62, y - 168);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#fff3d6' : '#e4572e';
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(x + 62, y - 168);
    c.arc(x + 62, y - 150, 88, a0, a1); c.closePath(); c.fill();
  }
  c.fillStyle = '#e4572e'; circ(c, x + 62, y - 172, 5); c.fill();
}
function sampan(c, x, y, s, hull, flagColor, label) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(10,30,60,.28)'; ell(c, 0, 16, 74, 8); c.fill();
  c.fillStyle = hull;
  poly(c, [[-78, -6], [78, -6], [56, 16], [-52, 16]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)';
  poly(c, [[-78, -6], [78, -6], [74, 1], [-73, 1]]); c.fill();
  c.fillStyle = '#8a5a36'; rr(c, -40, -13, 80, 8, 3); c.fill(); // bench
  c.strokeStyle = '#6b4630'; c.lineWidth = 5; c.lineCap = 'round';
  line(c, 6, -8, 6, -86);                                     // mast
  c.fillStyle = '#fff3d6';
  poly(c, [[10, -84], [10, -18], [52, -18]]); c.fill();       // sail
  c.fillStyle = 'rgba(255,180,90,.5)';
  poly(c, [[10, -84], [10, -18], [30, -18]]); c.fill();
  c.fillStyle = flagColor;
  poly(c, [[6, -88], [30, -82], [6, -75]]); c.fill();         // flag
  if (label) text(c, label, -28, 6, 13, 'rgba(255,255,255,.92)');
  c.strokeStyle = '#8a5a36'; c.lineWidth = 4;
  line(c, -58, -10, -86, 14);                                  // oar
  c.restore();
}
function barelangBridge(c, x, y, w, h, color) {
  // cable-stayed bridge silhouette (Barelang, Batam)
  c.save(); c.translate(x, y);
  c.fillStyle = color;
  rr(c, 0, h - 8, w, 8, 3); c.fill();                          // deck
  const towers = [w * 0.30, w * 0.70];
  for (const tx of towers) {
    poly(c, [[tx - 7, h], [tx - 3, 0], [tx + 3, 0], [tx + 7, h]]); c.fill();
    c.strokeStyle = color; c.lineWidth = 1.8;
    for (let i = 1; i <= 6; i++) {
      const dx = i * (w * 0.052), dy = (i / 6) * (h - 14);
      line(c, tx, 4 + dy * 0.12, tx - dx, h - 8);
      line(c, tx, 4 + dy * 0.12, tx + dx, h - 8);
    }
  }
  for (let i = 0; i < 9; i++) rr(c, 14 + i * (w - 28) / 8 - 3, h, 6, 26, 2), c.fill();
  c.restore();
}
function motorbike(c, x, y, s, bodyColor, helmet) {
  shadow(c, x, y + 3, 62 * s, 8 * s, 0.22);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#26202e';
  circ(c, -42, -16, 17); c.fill(); circ(c, 44, -16, 17); c.fill();
  c.fillStyle = '#cfd6e4';
  circ(c, -42, -16, 8); c.fill(); circ(c, 44, -16, 8); c.fill();
  c.strokeStyle = '#8b93a5'; c.lineWidth = 3;
  for (const wx of [-42, 44]) for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3;
    line(c, wx - Math.cos(a) * 7, -16 - Math.sin(a) * 7, wx + Math.cos(a) * 7, -16 + Math.sin(a) * 7);
  }
  c.fillStyle = bodyColor;
  poly(c, [[-52, -30], [-30, -52], [8, -54], [30, -34], [16, -20], [-34, -20]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)';
  poly(c, [[-46, -34], [-28, -50], [-6, -51], [-16, -36]]); c.fill();
  c.fillStyle = '#33303e'; rr(c, -38, -62, 46, 11, 5); c.fill();      // seat
  c.strokeStyle = '#4a4554'; c.lineWidth = 6; c.lineCap = 'round';
  line(c, 30, -36, 44, -16); line(c, 30, -36, 22, -66);               // fork
  c.lineWidth = 5; line(c, 22, -66, 8, -72); line(c, 22, -66, 30, -74); // handlebar
  c.fillStyle = '#ffe9a8'; circ(c, 33, -52, 7); c.fill();              // headlamp
  c.fillStyle = 'rgba(255,255,255,.8)'; circ(c, 31, -54, 2.6); c.fill();
  c.fillStyle = '#5a5566'; rr(c, -24, -30, 34, 16, 5); c.fill();       // engine
  c.strokeStyle = '#9aa2b2'; c.lineWidth = 6;
  line(c, -6, -18, -48, -12);                                          // exhaust
  c.fillStyle = '#e4572e'; rr(c, -58, -44, 8, 7, 2); c.fill();         // tail light
  if (helmet) {
    c.fillStyle = '#f2b134';
    c.beginPath(); c.arc(-24, -66, 13, Math.PI, 0); c.fill();
    rr(c, -37, -68, 26, 5, 2); c.fill();
    c.fillStyle = 'rgba(60,50,80,.85)'; rr(c, -14, -74, 12, 6, 3); c.fill();
  }
  c.restore();
}
function house(c, x, y, w, h, wall, roof, litWindow) {
  shadow(c, x + w / 2, y + 3, w * 0.55, 8, 0.18);
  c.fillStyle = wall; rr(c, x, y - h, w, h, 4); c.fill();
  c.fillStyle = 'rgba(0,0,0,.10)'; rr(c, x + w - 16, y - h, 16, h, 4); c.fill();
  c.fillStyle = roof;
  poly(c, [[x - 12, y - h], [x + w / 2, y - h - 44], [x + w + 12, y - h]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.14)';
  poly(c, [[x - 12, y - h], [x + w / 2, y - h - 44], [x + w / 2, y - h]]); c.fill();
  c.fillStyle = '#6b4630'; rr(c, x + w / 2 - 14, y - 52, 28, 52, 4); c.fill();
  c.fillStyle = '#ffd166'; circ(c, x + w / 2 + 8, y - 26, 2.6); c.fill();
  for (const wx of [x + 14, x + w - 40]) {
    c.fillStyle = litWindow ? '#ffd98a' : '#42506e';
    rr(c, wx, y - h + 22, 26, 30, 3); c.fill();
    if (litWindow) glow(c, wx + 13, y - h + 37, 30, 'rgba(255,205,110,A)', 0.35);
    c.strokeStyle = '#6b4630'; c.lineWidth = 3;
    c.strokeRect(wx, y - h + 22, 26, 30);
    line(c, wx + 13, y - h + 22, wx + 13, y - h + 52);
  }
}
function lampPost(c, x, y, s, on) {
  shadow(c, x, y + 2, 16 * s, 4 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#33415e'; rr(c, -3.5, -118, 7, 118, 3); c.fill();
  rr(c, -9, -10, 18, 10, 3); c.fill();
  c.strokeStyle = '#33415e'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -114); c.quadraticCurveTo(4, -132, 22, -132); c.stroke();
  if (on) glow(c, 26, -124, 44, 'rgba(255,214,130,A)', 0.55);
  c.fillStyle = on ? '#ffe6a8' : '#9aa7bd';
  circ(c, 26, -124, 9); c.fill();
  c.fillStyle = '#33415e';
  poly(c, [[14, -130], [38, -130], [30, -140], [22, -140]]); c.fill();
  c.restore();
}
function bench(c, x, y, s, color) {
  shadow(c, x, y + 2, 52 * s, 6 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#4a3a30';
  rr(c, -44, -22, 7, 22, 2); c.fill(); rr(c, 37, -22, 7, 22, 2); c.fill();
  c.fillStyle = color;
  rr(c, -52, -30, 104, 9, 4); c.fill();
  rr(c, -52, -52, 104, 8, 4); c.fill();
  rr(c, -52, -40, 104, 8, 4); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; rr(c, -52, -52, 104, 3, 2); c.fill();
  c.restore();
}
function fountain(c, x, y, s, waterColor) {
  shadow(c, x, y + 4, 96 * s, 12 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#b9c4d6'; ell(c, 0, 0, 98, 22); c.fill();
  c.fillStyle = '#93a5bf'; ell(c, 0, -6, 98, 22); c.fill();
  c.fillStyle = waterColor; ell(c, 0, -8, 86, 17); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
  for (const [rx, ry] of [[64, 11], [40, 7]]) {
    c.beginPath(); c.ellipse(0, -8, rx, ry, 0, 0.15, Math.PI - 0.15); c.stroke();
  }
  c.fillStyle = '#aebbd2';
  poly(c, [[-12, -6], [-7, -52], [7, -52], [12, -6]]); c.fill();
  ell(c, 0, -54, 40, 10); c.fill();
  c.fillStyle = waterColor; ell(c, 0, -56, 33, 7.5); c.fill();
  poly(c, [[-6, -56], [-3.5, -82], [3.5, -82], [6, -56]]); c.fillStyle = '#aebbd2'; c.fill();
  circ(c, 0, -88, 8); c.fill();
  // water arcs
  c.strokeStyle = 'rgba(190,235,255,.9)'; c.lineWidth = 3; c.lineCap = 'round';
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const spread = 30 + i * 22;
      c.beginPath(); c.moveTo(0, -90);
      c.quadraticCurveTo(dir * spread * 0.55, -112 - i * 4, dir * spread, -58);
      c.stroke();
      c.beginPath(); c.moveTo(dir * 26, -58);
      c.quadraticCurveTo(dir * (40 + i * 16), -74, dir * (52 + i * 16), -12);
      c.stroke();
    }
  }
  c.fillStyle = 'rgba(255,255,255,.9)';
  for (const [dx, dy] of [[-58, -14], [58, -14], [-30, -60], [30, -60], [0, -96]])
    { circ(c, dx, dy, 2.6); c.fill(); }
  c.restore();
}
function crate(c, x, y, s, color, fruit) {
  shadow(c, x + 26 * s, y + 2, 30 * s, 5 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  if (fruit) {
    c.fillStyle = fruit;
    for (let i = 0; i < 5; i++) { circ(c, 8 + i * 10, -38 - (i % 2) * 5, 7.5); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.45)';
    for (let i = 0; i < 5; i++) { circ(c, 5.5 + i * 10, -41 - (i % 2) * 5, 2.2); c.fill(); }
  }
  c.fillStyle = color; rr(c, 0, -34, 52, 34, 3); c.fill();
  c.strokeStyle = 'rgba(80,50,20,.55)'; c.lineWidth = 2.4;
  line(c, 0, -23, 52, -23); line(c, 0, -12, 52, -12);
  line(c, 9, -34, 9, 0); line(c, 43, -34, 43, 0);
  c.restore();
}
function sack(c, x, y, s, color, label) {
  shadow(c, x, y + 2, 30 * s, 6 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(-28, 0, 28, 0);
  g.addColorStop(0, color); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, color);
  c.save(); c.globalAlpha = 0.92; c.fillStyle = g;
  c.beginPath();
  c.moveTo(-27, 0); c.quadraticCurveTo(-32, -34, -16, -50);
  c.quadraticCurveTo(-8, -58, 0, -58); c.quadraticCurveTo(8, -58, 16, -50);
  c.quadraticCurveTo(32, -34, 27, 0); c.closePath(); c.fill(); c.restore();
  c.fillStyle = color; ell(c, 0, -56, 15, 6); c.fill();
  c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 2.4;
  line(c, -13, -51, 13, -51);
  if (label) {
    c.fillStyle = 'rgba(255,250,238,.92)'; rr(c, -21, -38, 42, 20, 4); c.fill();
    text(c, label, 0, -27.5, 13, '#7a4a1e');
  }
  c.restore();
}
function coconutPile(c, x, y, s, n) {
  shadow(c, x, y + 3, 52 * s, 8 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  const pos = [[-34, -12], [-12, -12], [11, -12], [33, -12], [-23, -30], [0, -31], [22, -30], [-11, -47], [11, -47], [0, -63]];
  for (let i = 0; i < Math.min(n, pos.length); i++) {
    const [cx, cy] = pos[i];
    const g = c.createRadialGradient(cx - 5, cy - 6, 3, cx, cy, 15);
    g.addColorStop(0, '#a8c46a'); g.addColorStop(1, '#5d7d33');
    c.fillStyle = g; circ(c, cx, cy, 14); c.fill();
    c.fillStyle = 'rgba(60,80,30,.8)';
    circ(c, cx - 3.5, cy - 4, 1.8); c.fill(); circ(c, cx + 3.5, cy - 4, 1.8); c.fill();
    circ(c, cx, cy - 0.5, 1.8); c.fill();
  }
  c.restore();
}
function jarRow(c, x, y, n, seed, palette) {
  const rnd = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const jx = x + i * 34;
    const col = palette[Math.floor(rnd() * palette.length)];
    const h = 34 + rnd() * 14;
    c.fillStyle = 'rgba(255,255,255,.8)'; rr(c, jx, y - h, 26, h, 5); c.fill();
    c.fillStyle = col; rr(c, jx + 3, y - h + 12, 20, h - 15, 4); c.fill();
    c.fillStyle = '#c94f30'; rr(c, jx - 1, y - h - 6, 28, 8, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, jx + 5, y - h + 5, 5, h - 14, 2); c.fill();
  }
}
function scaleTool(c, x, y, s, needleAngle) {
  shadow(c, x, y + 2, 34 * s, 6 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#c94f30'; rr(c, -30, -14, 60, 14, 5); c.fill();
  c.fillStyle = '#8a3320'; rr(c, -6, -64, 12, 52, 4); c.fill();
  c.fillStyle = '#fff6e0'; circ(c, 0, -82, 27); c.fill();
  c.strokeStyle = '#8a3320'; c.lineWidth = 4; circ(c, 0, -82, 27); c.stroke();
  c.strokeStyle = '#7a6a55'; c.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 8);
    line(c, Math.cos(a) * 20, -82 + Math.sin(a) * 20, Math.cos(a) * 24, -82 + Math.sin(a) * 24);
  }
  c.strokeStyle = '#d93b2b'; c.lineWidth = 3.4; c.lineCap = 'round';
  line(c, 0, -82, Math.cos(needleAngle) * 19, -82 + Math.sin(needleAngle) * 19);
  c.fillStyle = '#8a3320'; circ(c, 0, -82, 4); c.fill();
  c.fillStyle = '#d8dee9'; ell(c, 0, -112, 30, 8); c.fill();   // pan
  c.fillStyle = '#aebbd2'; ell(c, 0, -109, 30, 7); c.fill();
  c.restore();
}
function beachUmbrella(c, x, y, s, colA, colB) {
  shadow(c, x + 26 * s, y + 3, 74 * s, 9 * s, 0.18);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.10);
  c.strokeStyle = '#8a5a36'; c.lineWidth = 5; c.lineCap = 'round';
  line(c, 0, 0, 0, -128);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? colB : colA;
    const a0 = Math.PI + (i / 8) * Math.PI, a1 = Math.PI + ((i + 1) / 8) * Math.PI;
    c.beginPath(); c.moveTo(0, -150);
    c.arc(0, -122, 96, a0, a1); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(0,0,0,.10)';
  c.beginPath(); c.moveTo(0, -150); c.arc(0, -122, 96, Math.PI * 1.5, Math.PI * 2); c.closePath(); c.fill();
  c.fillStyle = colA; circ(c, 0, -154, 5.5); c.fill();
  c.restore();
}
function signPost(c, x, y, s, label, flip) {
  shadow(c, x, y + 2, 14 * s, 4 * s, 0.2);
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#6b4630'; rr(c, -4, -104, 8, 104, 3); c.fill();
  c.save(); if (flip) c.scale(-1, 1);
  c.fillStyle = '#2e7d5b';
  poly(c, [[-6, -104], [64, -104], [82, -90], [64, -76], [-6, -76]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)';
  poly(c, [[-6, -104], [64, -104], [72, -97], [-6, -97]]); c.fill();
  c.restore();
  text(c, label, flip ? -30 : 30, -89.5, 16, '#ffffff');
  c.restore();
}
function chicken(c, x, y, s, flip) {
  shadow(c, x, y + 2, 16 * s, 4 * s, 0.2);
  c.save(); c.translate(x, y); c.scale((flip ? -1 : 1) * s, s);
  c.strokeStyle = '#e8a13a'; c.lineWidth = 2.6;
  line(c, -4, -12, -4, 0); line(c, 5, -12, 5, 0);
  c.fillStyle = '#fff6ea'; ell(c, 0, -20, 19, 13, -0.25); c.fill();
  c.fillStyle = '#f3e2c8'; ell(c, -3, -19, 11, 8, -0.4); c.fill();
  poly(c, [[-16, -26], [-28, -40], [-22, -18]]); c.fillStyle = '#e8d3ae'; c.fill();
  c.fillStyle = '#fff6ea'; circ(c, 15, -34, 8.5); c.fill();
  c.fillStyle = '#e4572e';
  circ(c, 11, -42, 3.6); c.fill(); circ(c, 16, -43.5, 4); c.fill(); circ(c, 20.5, -41.5, 3.2); c.fill();
  ell(c, 19, -27, 3.4, 5); c.fill();
  c.fillStyle = '#f2b134'; poly(c, [[22, -35], [31, -32.5], [22, -30]]); c.fill();
  c.fillStyle = '#2b2038'; circ(c, 17, -35, 1.8); c.fill();
  c.restore();
}
function kite(c, x, y, s, color) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.18);
  c.fillStyle = color;
  poly(c, [[0, -30], [22, 0], [0, 36], [-22, 0]]); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)';
  poly(c, [[0, -30], [22, 0], [0, 0]]); c.fill();
  c.fillStyle = '#ffd166';
  poly(c, [[0, 0], [22, 0], [0, 36]]); c.fill();
  c.strokeStyle = 'rgba(60,40,70,.6)'; c.lineWidth = 1.6;
  line(c, 0, -30, 0, 36); line(c, -22, 0, 22, 0);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x, y + 34 * s);
  c.quadraticCurveTo(x - 26, y + 80 * s, x - 58, y + 128 * s); c.stroke();
  const cols = ['#e4572e', '#ffd166', '#3cb873', '#4a90d9'];
  for (let i = 0; i < 4; i++) {
    const t = 0.2 + i * 0.2;
    const bx = x - 58 * t * t - 8 * t, by = y + (34 + 94 * t) * s;
    c.fillStyle = cols[i];
    poly(c, [[bx - 7, by - 4], [bx + 7, by - 4], [bx, by + 5]]); c.fill();
  }
}
