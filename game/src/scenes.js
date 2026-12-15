'use strict';
/* Pasar Senja — six procedural scenes. Each draw(c, mod, t) renders one panel
   (604x540). `mod` is the set of difference ids applied to this panel: the left
   panel gets an empty set, the right panel gets every id. Same `t` for both
   panels, so animation can never create a false difference. */
const NO_MOD = new Set();

function speckle(c, seed, n, x, y, w, h, color, rMax) {
  const rnd = mulberry(seed);
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    circ(c, x + rnd() * w, y + rnd() * h, 0.8 + rnd() * (rMax || 2));
    c.fill();
  }
}
function waves(c, seed, y0, y1, color) {
  const rnd = mulberry(seed);
  c.strokeStyle = color; c.lineWidth = 2.4; c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * PW, y = y0 + rnd() * (y1 - y0), len = 14 + rnd() * 30;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + len / 2, y - 4 - rnd() * 3, x + len, y);
    c.stroke();
  }
}
function bannerSign(c, x, y, w, h, label, bg, fg, size) {
  c.fillStyle = 'rgba(24,12,40,.35)'; rr(c, x - w / 2 + 3, y - h / 2 + 5, w, h, 10); c.fill();
  c.fillStyle = bg; rr(c, x - w / 2, y - h / 2, w, h, 10); c.fill();
  c.strokeStyle = fg; c.lineWidth = 2.5;
  rr(c, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 7); c.stroke();
  text(c, label, x, y + 1, size || 26, fg);
}

const LEVELS = [
{
  name: 'Pasar Malam', sub: 'Lampu gantung & gerobak bakso', time: 150,
  diffs: [
    { id: 'moon',    x: 86,  y: 74,  r: 36, label: 'Bulan sabit hilang' },
    { id: 'roof',    x: 368, y: 310, r: 42, label: 'Atap tenda tengah berubah warna' },
    { id: 'balloon', x: 545, y: 262, r: 38, label: 'Balon tengah berubah warna' },
    { id: 'lantern', x: 452, y: 198, r: 32, label: 'Lampion tambahan' },
    { id: 'price',   x: 80,  y: 484, r: 40, label: 'Harga bakso berubah' },
    { id: 'shirt',   x: 420, y: 478, r: 36, label: 'Baju pengunjung berubah warna' },
    { id: 'cat',     x: 190, y: 498, r: 34, label: 'Kucing hilang' },
  ],
  draw(c, mod) {
    vgrad(c, 0, 0, PW, 400, [[0, '#241a4e'], [0.45, '#4b2a6e'], [0.78, '#a13d63'], [1, '#e8703a']]);
    stars(c, 11, 70, 230);
    if (!mod.has('moon')) crescentMoon(c, 86, 74, 27);
    cloud(c, 470, 66, 0.8, '#5a3678', 0.75);
    cloud(c, 250, 44, 0.62, '#4b2a6e', 0.8);
    // distant rooftops
    c.fillStyle = '#33204f';
    const roofs = [[0, 318, 90], [80, 300, 70], [150, 326, 110], [400, 308, 90], [490, 326, 114]];
    for (const [x, y, w] of roofs) {
      c.fillRect(x, y, w, 400 - y);
      poly(c, [[x - 6, y], [x + w / 2, y - 30], [x + w + 6, y]]); c.fill();
    }
    c.fillStyle = 'rgba(255,205,110,.85)';
    speckle(c, 21, 26, 6, 322, 592, 62, 'rgba(255,205,110,.8)', 2.2);
    // ground plaza
    vgrad(c, 0, 398, PW, PH - 398, [[0, '#5d3350'], [1, '#38203e']]);
    c.fillStyle = 'rgba(255,170,100,.13)';
    ell(c, 302, 478, 300, 58); c.fill();
    speckle(c, 31, 90, 0, 410, PW, 124, 'rgba(255,220,180,.14)', 2);
    // banner + poles
    c.fillStyle = '#4a2c3a';
    rr(c, 138, 104, 7, 150, 3); c.fill(); rr(c, 459, 104, 7, 150, 3); c.fill();
    bannerSign(c, 302, 128, 330, 48, 'PASAR MALAM', '#7a1f3d', '#ffd98a', 30);
    stringLights(c, -6, 158, 140, 116, 40, 7, 41, 5);
    stringLights(c, 464, 116, 610, 158, 40, 7, 43, 5);
    stringLights(c, -6, 216, 610, 206, 52, 15, 47, 5.5);
    lantern(c, 118, 202, 1.05, '#e4572e');
    lantern(c, 302, 220, 1.15, '#e56b8c');
    if (mod.has('lantern')) lantern(c, 452, 198, 1.05, '#2ea8a0');
    // back stalls
    stall(c, 138, 442, 140, '#2ea8a0', '#fff3d6', 101);
    stall(c, 300, 442, 136, mod.has('roof') ? '#2e7fc2' : '#e4572e', '#fff3d6', 103);
    stall(c, 458, 442, 138, '#f2b134', '#fff3d6', 107);
    // gerobak front-left
    gerobak(c, 16, 516, mod.has('price') ? 'BAKSO 15RB' : 'BAKSO 10RB');
    if (!mod.has('cat')) cat(c, 190, 524, 0.95, '#f08c3a');
    // shoppers
    person(c, 262, 530, 0.98, '#3cb8a8', '#c98a5e', '#3c4a6b', '#f2b134');
    person(c, 420, 530, 1.0, mod.has('shirt') ? '#8b5cf6' : '#f2c531', '#a96b42', '#5b3a6e');
    person(c, 330, 536, 0.68, '#e56b8c', '#c98a5e', '#2e7fc2');
    // balloon bunch held at right
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4;
    for (const [bx, by] of [[516, 292], [545, 262], [574, 294], [530, 322], [562, 324]])
      line(c, bx, by + 30, 548, 452);
    balloon(c, 516, 292, 27, '#e56b8c');
    balloon(c, 574, 294, 27, '#f2b134');
    balloon(c, 530, 322, 24, '#7ac74f');
    balloon(c, 562, 324, 24, '#c3a6ff');
    balloon(c, 545, 262, 30, mod.has('balloon') ? '#2ec4b6' : '#e63946');
    crate(c, 462, 534, 0.9, '#a9743f', '#f08c3a');
    sack(c, 368, 538, 0.72, '#d9b380', null);
  },
},
{
  name: 'Pelabuhan Sampan', sub: 'Sampan & Jembatan Barelang', time: 150,
  diffs: [
    { id: 'sun',   x: 180, y: 292, r: 44, label: 'Matahari mengecil' },
    { id: 'bird',  x: 452, y: 96,  r: 32, label: 'Satu burung hilang' },
    { id: 'label', x: 266, y: 416, r: 38, label: 'Nomor sampan berubah' },
    { id: 'flag',  x: 486, y: 326, r: 32, label: 'Bendera perahu berubah warna' },
    { id: 'buoy',  x: 498, y: 446, r: 32, label: 'Pelampung berubah warna' },
    { id: 'fish',  x: 392, y: 448, r: 34, label: 'Ikan melompat tambahan' },
    { id: 'net',   x: 536, y: 494, r: 38, label: 'Jaring bergeser' },
  ],
  draw(c, mod, t) {
    vgrad(c, 0, 0, PW, 336, [[0, '#7fb6d9'], [0.5, '#c9d9e8'], [0.82, '#f6c98b'], [1, '#ffb35c']]);
    sunDisc(c, 180, 292, mod.has('sun') ? 21 : 34);
    cloud(c, 96, 78, 0.95, '#ffffff', 0.92);
    cloud(c, 420, 58, 0.75, '#fff4e0', 0.9);
    cloud(c, 540, 128, 0.6, '#ffffff', 0.8);
    bird(c, 392, 84, 1.1, '#3a4a6b');
    bird(c, 420, 112, 0.9, '#3a4a6b');
    if (!mod.has('bird')) bird(c, 452, 96, 1.25, '#2e3d5c');
    bird(c, 492, 76, 0.85, '#3a4a6b');
    bird(c, 300, 66, 0.8, '#46608a');
    // far hills + Barelang bridge
    c.fillStyle = '#7d94b8';
    c.beginPath(); c.moveTo(0, 336);
    c.quadraticCurveTo(120, 292, 260, 330);
    c.quadraticCurveTo(430, 296, 604, 332);
    c.lineTo(604, 336); c.closePath(); c.fill();
    barelangBridge(c, 30, 196, 544, 132, 'rgba(70,84,120,.92)');
    // sea
    vgrad(c, 0, 330, PW, 140, [[0, '#3d8fa8'], [0.4, '#2e7d9b'], [1, '#1f5f7d']]);
    c.fillStyle = 'rgba(255,190,100,.4)';
    for (let i = 0; i < 9; i++) {
      const w = 26 + i * 9;
      ell(c, 180 + Math.sin(t * 1.4 + i) * 4, 342 + i * 13, w / 2, 2.6); c.fill();
    }
    waves(c, 61, 340, 458, 'rgba(255,255,255,.35)');
    // boats
    sampan(c, 118, 430, 0.72, '#2e7d5b', '#f2b134', null);
    sampan(c, 478, 394, 0.82, '#8a4b8f', mod.has('flag') ? '#2ec4b6' : '#e63946', null);
    sampan(c, 302, 410, 1.18, '#c94f30', '#ffd166', mod.has('label') ? 'SAMPAN 7' : 'SAMPAN 1');
    person(c, 330, 404, 0.72, '#f2c531', '#a96b42', '#3c4a6b', '#e4572e');
    // buoy
    c.save(); c.translate(498, 448);
    c.fillStyle = 'rgba(10,40,70,.3)'; ell(c, 0, 12, 20, 5); c.fill();
    c.fillStyle = mod.has('buoy') ? '#f2c531' : '#e63946';
    poly(c, [[-13, 10], [13, 10], [8, -12], [-8, -12]]); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-10.5, -3, 21, 6);
    c.fillStyle = '#33415e'; rr(c, -3, -22, 6, 11, 2); c.fill();
    glow(c, 0, -26, 16, 'rgba(255,220,130,A)', 0.6);
    c.fillStyle = '#ffe6a8'; circ(c, 0, -26, 4.5); c.fill();
    c.restore();
    if (mod.has('fish')) {
      c.save(); c.translate(392, 448); c.rotate(-0.5);
      c.fillStyle = '#7fd4e8'; ell(c, 0, 0, 24, 10); c.fill();
      poly(c, [[-20, 0], [-36, -11], [-36, 11]]); c.fill();
      c.fillStyle = '#2e7d9b'; ell(c, 2, -4, 13, 5); c.fill();
      c.fillStyle = '#17324a'; circ(c, 14, -2, 2.6); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4;
      for (const dx of [-16, 0, 16]) {
        c.beginPath(); c.arc(392 + dx, 466, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      }
    }
    // dock foreground
    vgrad(c, 0, 464, PW, PH - 464, [[0, '#9c6b40'], [1, '#6e4525']]);
    c.strokeStyle = 'rgba(70,40,18,.65)'; c.lineWidth = 3;
    for (let i = 0; i <= 8; i++) line(c, i * 76 - 30, PH, i * 68 + 6, 464);
    line(c, 0, 492, PW, 492); line(c, 0, 518, PW, 518);
    speckle(c, 67, 60, 0, 470, PW, 64, 'rgba(255,220,180,.16)', 2);
    lampPost(c, 52, 532, 0.92, true);
    crate(c, 96, 534, 0.95, '#a9743f', '#e56b8c');
    crate(c, 96, 502, 0.8, '#8a5a36', null);
    // fisherman with rod
    person(c, 212, 532, 0.95, '#2e7fc2', '#a96b42', '#4a3a30', '#f2b134');
    c.strokeStyle = '#5d3d22'; c.lineWidth = 3.4; c.lineCap = 'round';
    line(c, 228, 478, 322, 414);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.3;
    line(c, 322, 414, 330, 458);
    c.fillStyle = '#e63946'; circ(c, 330, 458, 3.4); c.fill();
    // drying net on posts (shifts in variant)
    const nx = mod.has('net') ? 552 : 520;
    c.fillStyle = '#6b4630';
    rr(c, nx - 34, 446, 7, 92, 3); c.fill(); rr(c, nx + 27, 446, 7, 92, 3); c.fill();
    c.strokeStyle = 'rgba(240,230,200,.85)'; c.lineWidth = 1.5;
    for (let i = 0; i <= 6; i++) {
      line(c, nx - 30 + i * 10, 452, nx - 30 + i * 10, 516);
      line(c, nx - 30, 452 + i * 10.6, nx + 30, 452 + i * 10.6);
    }
    c.fillStyle = '#f2b134';
    for (let i = 0; i < 4; i++) { circ(c, nx - 22 + i * 15, 452, 3.4); c.fill(); }
    cat(c, 420, 534, 0.85, '#8b93a5', true);
    sack(c, 366, 538, 0.78, '#c9b18a', null);
  },
},
{
  name: 'Warung Santan', sub: 'Santan peras & sembako', time: 140,
  diffs: [
    { id: 'price',   x: 252, y: 198, r: 38, label: 'Harga beras di papan berubah' },
    { id: 'jar',     x: 452, y: 196, r: 34, label: 'Toples besar berubah warna' },
    { id: 'coconut', x: 330, y: 472, r: 38, label: 'Tumpukan kelapa berkurang' },
    { id: 'sack',    x: 470, y: 504, r: 36, label: 'Label karung berubah' },
    { id: 'needle',  x: 430, y: 372, r: 36, label: 'Jarum timbangan bergeser' },
    { id: 'bulb',    x: 520, y: 118, r: 32, label: 'Satu lampu gantung hilang' },
    { id: 'cat',     x: 540, y: 446, r: 34, label: 'Kucing berubah warna' },
  ],
  draw(c, mod) {
    vgrad(c, 0, 0, PW, 452, [[0, '#f7e3c2'], [1, '#eecfa4']]);
    // wall stripes + wainscot
    c.fillStyle = 'rgba(201,120,60,.13)';
    for (let x = 0; x < PW; x += 48) c.fillRect(x, 0, 22, 452);
    c.fillStyle = '#b4713e'; c.fillRect(0, 428, PW, 26);
    // floor tiles
    vgrad(c, 0, 452, PW, PH - 452, [[0, '#c98d5a'], [1, '#9c6b40']]);
    c.strokeStyle = 'rgba(110,66,32,.55)'; c.lineWidth = 2.4;
    for (let i = 0; i <= 10; i++) line(c, i * 66 - 30, PH, i * 60 + 4, 452);
    line(c, 0, 482, PW, 482); line(c, 0, 512, PW, 512);
    bannerSign(c, 302, 54, 440, 52, 'WARUNG SANTAN & SEMBAKO', '#1f6b4a', '#fff3d6', 27);
    // hanging bulbs
    c.strokeStyle = 'rgba(90,60,30,.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, 96);
    c.quadraticCurveTo(302, 132, 608, 96); c.stroke();
    const bulbX = [70, 160, 250, 340, 430, 520];
    bulbX.forEach((bx, i) => {
      if (mod.has('bulb') && bx === 520) return;
      const by = 104 + Math.sin((bx / PW) * Math.PI) * 14;
      line(c, bx, by - 8, bx, by + 2);
      glow(c, bx, by + 9, 26, 'rgba(255,205,110,A)', 0.5);
      c.fillStyle = ['#ffd166', '#ff8fa3', '#7fe0d4'][i % 3];
      circ(c, bx, by + 9, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; circ(c, bx - 2, by + 6, 2); c.fill();
    });
    // window with dusk view + curtains
    c.fillStyle = '#8a5a36'; rr(c, 28, 128, 128, 150, 8); c.fill();
    vgrad(c, 36, 136, 112, 134, [[0, '#4b2a6e'], [0.7, '#a13d63'], [1, '#e8703a']]);
    crescentMoon(c, 122, 168, 15);
    c.fillStyle = '#33204f';
    poly(c, [[36, 270], [80, 228], [116, 252], [148, 236], [148, 270]]); c.fill();
    c.strokeStyle = '#8a5a36'; c.lineWidth = 5;
    line(c, 92, 136, 92, 270); line(c, 36, 203, 148, 203);
    c.fillStyle = '#c94f6d';
    poly(c, [[28, 128], [58, 128], [50, 212], [30, 226]]); c.fill();
    poly(c, [[156, 128], [126, 128], [134, 212], [154, 226]]); c.fill();
    c.fillStyle = '#a83a57'; rr(c, 24, 120, 136, 14, 6); c.fill();
    // chili + garlic strings by window
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#d93b2b';
      ell(c, 172, 150 + i * 17, 4.5, 9, 0.25); c.fill();
      c.fillStyle = '#f3ead8';
      circ(c, 190, 150 + i * 17, 6.5); c.fill();
    }
    // price board
    c.fillStyle = '#2e4a3a'; rr(c, 206, 140, 158, 196, 10); c.fill();
    c.strokeStyle = '#8a5a36'; c.lineWidth = 6; rr(c, 206, 140, 158, 196, 10); c.stroke();
    text(c, 'HARGA HARI INI', 285, 164, 17, '#ffd98a');
    c.strokeStyle = 'rgba(255,243,214,.5)'; c.lineWidth = 1.6;
    line(c, 222, 180, 348, 180);
    const rows = [
      ['Beras', mod.has('price') ? '14rb' : '12rb'],
      ['Gula', '15rb'], ['Minyak', '18rb'], ['Telur', '2rb'], ['Santan', '8rb'],
    ];
    rows.forEach(([item, price], i) => {
      const y = 202 + i * 27;
      text(c, item, 224, y, 17, '#fff3d6', 'left', 700);
      text(c, price, 346, y, 17, '#ffd98a', 'right', 800);
    });
    // shelves right with jars + cans
    const shelfY = [218, 292, 366];
    shelfY.forEach((sy, si) => {
      c.fillStyle = '#8a5a36'; rr(c, 392, sy, 196, 10, 3); c.fill();
      c.fillStyle = '#6e4525';
      poly(c, [[402, sy + 10], [414, sy + 10], [402, sy + 26]]); c.fill();
      poly(c, [[576, sy + 10], [588, sy + 10], [588, sy + 26]]); c.fill();
      if (si === 0) {
        jarRow(c, 398, sy, 3, 201, ['#e4572e', '#f2b134', '#3cb873']);
        // the special big jar
        const jx = 452;
        c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, jx - 17, sy - 58, 34, 58, 7); c.fill();
        c.fillStyle = mod.has('jar') ? '#2e9e63' : '#d93b2b';
        rr(c, jx - 13, sy - 42, 26, 38, 5); c.fill();
        c.fillStyle = '#8a3320'; rr(c, jx - 19, sy - 66, 38, 10, 4); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, jx - 11, sy - 52, 6, 44, 3); c.fill();
        jarRow(c, 486, sy, 3, 203, ['#4a90d9', '#e56b8c', '#ffd166']);
      } else if (si === 1) {
        jarRow(c, 398, sy, 5, 205, ['#f2b134', '#3cb873', '#e4572e', '#7ac74f']);
      } else {
        // cans + bottles
        const canCols = ['#e4572e', '#2e7fc2', '#3cb873', '#f2b134', '#e56b8c', '#8b5cf6'];
        canCols.forEach((col, i) => {
          const cx = 402 + i * 31;
          c.fillStyle = col; rr(c, cx, sy - 40, 24, 40, 4); c.fill();
          c.fillStyle = 'rgba(255,255,255,.85)'; rr(c, cx + 3, sy - 30, 18, 12, 2); c.fill();
          c.fillStyle = '#d8dee9'; rr(c, cx + 2, sy - 44, 20, 6, 3); c.fill();
        });
      }
    });
    // counter table + scale
    c.fillStyle = '#7a4a2b'; rr(c, 384, 448, 128, 14, 4); c.fill();
    rr(c, 392, 462, 10, 66, 3); c.fill(); rr(c, 494, 462, 10, 66, 3); c.fill();
    scaleTool(c, 430, 448, 0.92, mod.has('needle') ? -Math.PI * 0.28 : -Math.PI * 0.62);
    // eggs basket on counter
    c.fillStyle = '#9c6b40'; poly(c, [[466, 448], [508, 448], [500, 424], [474, 424]]); c.fill();
    c.fillStyle = '#f6e3c2';
    for (const [ex, ey] of [[478, 420], [490, 417], [500, 421], [484, 428], [496, 428]])
      { ell(c, ex, ey, 6, 7.5); c.fill(); }
    // santan press machine front-left
    shadow(c, 128, 534, 84, 10, 0.22);
    c.fillStyle = '#2e7d8f'; rr(c, 62, 420, 128, 104, 12); c.fill();
    c.fillStyle = '#3a99ad'; rr(c, 62, 420, 128, 30, 12); c.fill();
    c.fillStyle = '#d8dee9'; poly(c, [[84, 420], [168, 420], [148, 378], [104, 378]]); c.fill();
    c.fillStyle = '#fff6ea';
    ell(c, 112, 384, 17, 10); c.fill(); ell(c, 140, 384, 17, 10); c.fill();
    c.fillStyle = '#c9b18a';
    ell(c, 112, 382, 12, 6.5); c.fill(); ell(c, 140, 382, 12, 6.5); c.fill();
    c.fillStyle = '#1f5f6e'; circ(c, 96, 472, 17); c.fill();
    c.strokeStyle = '#d8dee9'; c.lineWidth = 4;
    line(c, 96, 472, 96, 460); line(c, 96, 472, 106, 478);
    c.fillStyle = '#e63946'; circ(c, 150, 462, 8); c.fill();
    c.fillStyle = '#3cb873'; circ(c, 150, 488, 8); c.fill();
    text(c, 'PERAS SANTAN', 126, 436, 14, '#ffffff');
    // spout + bucket of santan
    c.fillStyle = '#8b93a5'; poly(c, [[190, 462], [214, 474], [190, 486]]); c.fill();
    c.fillStyle = '#4a90d9'; poly(c, [[196, 534], [240, 534], [234, 492], [202, 492]]); c.fill();
    c.fillStyle = '#ffffff'; ell(c, 218, 493, 16, 5); c.fill();
    // coconut pile center
    coconutPile(c, 330, 534, 1.0, mod.has('coconut') ? 6 : 10);
    // sacks + cat right
    sack(c, 470, 536, 1.05, '#e0c491', mod.has('sack') ? 'GULA' : 'BERAS');
    sack(c, 538, 538, 0.95, '#d9b380', 'GULA');
    cat(c, 540, 478, 0.9, mod.has('cat') ? '#8b93a5' : '#f08c3a', true);
    crate(c, 250, 536, 0.85, '#a9743f', '#d93b2b');
    // broom
    c.strokeStyle = '#8a5a36'; c.lineWidth = 5; c.lineCap = 'round';
    line(c, 44, 540, 66, 430);
    c.fillStyle = '#d9b380';
    poly(c, [[58, 436], [76, 430], [84, 398], [64, 402]]); c.fill();
  },
},
{
  name: 'Pantai Senja', sub: 'Kelapa, payung & perahu', time: 130,
  diffs: [
    { id: 'sun',      x: 302, y: 296, r: 50, label: 'Matahari naik lebih tinggi' },
    { id: 'coconut',  x: 110, y: 366, r: 36, label: 'Kelapa di pohon berkurang' },
    { id: 'umbrella', x: 215, y: 384, r: 48, label: 'Payung pantai berubah warna' },
    { id: 'ball',     x: 374, y: 504, r: 32, label: 'Bola pantai hilang' },
    { id: 'starfish', x: 472, y: 510, r: 32, label: 'Bintang laut tambahan' },
    { id: 'flag',     x: 484, y: 322, r: 32, label: 'Bendera perahu berubah warna' },
  ],
  draw(c, mod, t) {
    vgrad(c, 0, 0, PW, 336, [[0, '#3a2a6e'], [0.45, '#8a3d6e'], [0.78, '#e8703a'], [1, '#ffb35c']]);
    stars(c, 71, 34, 130);
    sunDisc(c, 302, mod.has('sun') ? 270 : 320, 42);
    cloud(c, 110, 92, 0.9, '#6e3a6e', 0.85);
    cloud(c, 492, 70, 0.75, '#5a3070', 0.85);
    cloud(c, 420, 150, 0.6, '#a14a6e', 0.8);
    bird(c, 150, 150, 1.0, '#2e2148');
    bird(c, 186, 176, 0.8, '#2e2148');
    bird(c, 452, 196, 0.9, '#2e2148');
    // sea
    vgrad(c, 0, 330, PW, 106, [[0, '#e88a4a'], [0.25, '#7a5a8f'], [1, '#2e5f7d']]);
    c.fillStyle = 'rgba(255,205,120,.55)';
    for (let i = 0; i < 8; i++) {
      const w = 30 + i * 12;
      ell(c, 302 + Math.sin(t * 1.6 + i * 1.3) * 5, 340 + i * 12, w / 2, 2.8); c.fill();
    }
    waves(c, 73, 338, 428, 'rgba(255,240,220,.4)');
    sampan(c, 478, 372, 0.58, '#5b3a6e', mod.has('flag') ? '#ffd166' : '#e63946', null);
    sampan(c, 96, 388, 0.45, '#4a3a5e', '#7fe0d4', null);
    // sand
    vgrad(c, 0, 432, PW, PH - 432, [[0, '#f6d9a8'], [1, '#e8b87d']]);
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.beginPath(); c.moveTo(0, 434);
    for (let x = 0; x <= PW; x += 24) c.quadraticCurveTo(x + 12, 426, x + 24, 434);
    c.lineTo(PW, 446); c.lineTo(0, 446); c.closePath(); c.fill();
    speckle(c, 79, 110, 0, 448, PW, 86, 'rgba(180,120,60,.35)', 2);
    // palms
    palmTree(c, 66, 522, 1.18, 0.10, mod.has('coconut') ? 1 : 3);
    palmTree(c, 552, 514, 0.88, -0.16, 3);
    // umbrella + towel + cooler
    beachUmbrella(c, 215, 514, 1.0, mod.has('umbrella') ? '#2ea8a0' : '#e4572e', '#fff3d6');
    c.save(); c.translate(318, 524); c.rotate(-0.06);
    shadow(c, 0, 8, 62, 8, 0.15);
    const towelCols = ['#e56b8c', '#fff3d6', '#2ea8a0', '#fff3d6', '#f2b134'];
    towelCols.forEach((col, i) => { c.fillStyle = col; c.fillRect(-58 + i * 24, -12, 24, 26); });
    c.restore();
    c.fillStyle = '#2e7fc2'; rr(c, 252, 492, 42, 32, 6); c.fill();
    c.fillStyle = '#ffffff'; rr(c, 252, 492, 42, 10, 5); c.fill();
    c.strokeStyle = '#1f5f8f'; c.lineWidth = 4;
    c.beginPath(); c.arc(273, 492, 13, Math.PI, 0); c.stroke();
    if (!mod.has('ball')) {
      shadow(c, 374, 524, 24, 6, 0.18);
      const ballCols = ['#e63946', '#ffffff', '#f2b134', '#ffffff', '#2e7fc2', '#ffffff'];
      for (let i = 0; i < 6; i++) {
        c.fillStyle = ballCols[i];
        c.beginPath(); c.moveTo(374, 504);
        c.arc(374, 504, 21, (i / 6) * Math.PI * 2, ((i + 1) / 6) * Math.PI * 2);
        c.closePath(); c.fill();
      }
      c.fillStyle = '#ffffff'; circ(c, 374, 504, 5); c.fill();
    }
    // bucket + spade
    c.fillStyle = '#e56b8c'; poly(c, [[160, 534], [192, 534], [188, 504], [164, 504]]); c.fill();
    c.fillStyle = '#f6d9a8'; ell(c, 176, 504, 12, 4.5); c.fill();
    c.strokeStyle = '#2ea8a0'; c.lineWidth = 5; c.lineCap = 'round';
    line(c, 196, 530, 210, 508);
    c.fillStyle = '#2ea8a0'; ell(c, 213, 503, 7, 10, 0.6); c.fill();
    // starfish
    const star = (x, y, s, col) => {
      c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.4);
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 ? 8 : 19;
        const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.65)';
      circ(c, 0, 0, 3); c.fill(); circ(c, 0, -10, 2); c.fill(); circ(c, 8, 6, 2); c.fill();
      c.restore();
    };
    star(128, 530, 0.9, '#f08c3a');
    if (mod.has('starfish')) star(472, 512, 1.0, '#e56b8c');
    // shells + crab
    speckle(c, 83, 16, 30, 470, 540, 60, 'rgba(255,255,255,.75)', 3);
    c.fillStyle = '#e4572e';
    ell(c, 520, 528, 15, 9); c.fill();
    circ(c, 502, 518, 7); c.fill(); circ(c, 538, 518, 7); c.fill();
    c.fillStyle = '#2b2038'; circ(c, 514, 520, 2.2); c.fill(); circ(c, 526, 520, 2.2); c.fill();
    person(c, 436, 532, 0.72, '#2ea8a0', '#a96b42', '#e4572e', '#ffd166');
    cat(c, 60, 536, 0.8, '#4a3a5e');
  },
},
{
  name: 'Bengkel Kampung', sub: 'Motor, rambu & rumah warga', time: 140,
  diffs: [
    { id: 'window',  x: 47,  y: 347, r: 32, label: 'Lampu jendela rumah padam' },
    { id: 'sign',    x: 440, y: 212, r: 44, label: 'Papan bengkel berubah tulisan' },
    { id: 'motor',   x: 408, y: 472, r: 36, label: 'Motor berubah warna' },
    { id: 'helmet',  x: 380, y: 446, r: 28, label: 'Helm di jok hilang' },
    { id: 'tires',   x: 542, y: 460, r: 34, label: 'Tumpukan ban berkurang' },
    { id: 'arrow',   x: 232, y: 440, r: 38, label: 'Rambu penunjuk berbalik arah' },
    { id: 'chicken', x: 262, y: 508, r: 34, label: 'Ayam tambahan' },
  ],
  draw(c, mod) {
    vgrad(c, 0, 0, PW, 380, [[0, '#8fc3e8'], [0.6, '#cfe3ee'], [1, '#f6d9a8']]);
    sunDisc(c, 540, 74, 30, '#fff6d8', '#ffb35c');
    cloud(c, 120, 70, 0.9, '#ffffff', 0.95);
    cloud(c, 340, 52, 0.7, '#ffffff', 0.9);
    bird(c, 250, 110, 0.9, '#46608a');
    bird(c, 286, 134, 0.75, '#46608a');
    // mountains
    c.fillStyle = '#7d9bb8';
    poly(c, [[-10, 380], [110, 252], [230, 380]]); c.fill();
    c.fillStyle = '#93aec9';
    poly(c, [[150, 380], [290, 272], [420, 380]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    poly(c, [[92, 272], [110, 252], [128, 272], [116, 266], [104, 274]]); c.fill();
    // ground + road
    vgrad(c, 0, 376, PW, 104, [[0, '#7ab86a'], [1, '#5d9c52']]);
    speckle(c, 89, 70, 0, 386, PW, 84, 'rgba(255,255,220,.25)', 2);
    vgrad(c, 0, 478, PW, PH - 478, [[0, '#5a5566'], [1, '#3e3a4a']]);
    c.fillStyle = '#cfd6e4'; c.fillRect(0, 478, PW, 7);
    c.fillStyle = '#ffd166';
    for (let x = 8; x < PW; x += 64) rr(c, x, 506, 36, 7, 3), c.fill();
    // power pole + wires
    c.fillStyle = '#6b4630'; rr(c, 176, 196, 9, 244, 3); c.fill();
    rr(c, 146, 210, 70, 8, 3); c.fill();
    c.strokeStyle = 'rgba(50,40,60,.65)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, 196); c.quadraticCurveTo(90, 232, 150, 214); c.stroke();
    c.beginPath(); c.moveTo(212, 214); c.quadraticCurveTo(400, 252, 608, 204); c.stroke();
    c.beginPath(); c.moveTo(-4, 224); c.quadraticCurveTo(80, 252, 152, 224); c.stroke();
    // house left + tree
    leafyTree(c, 158, 446, 0.92, '#f08c3a', 9, 91);
    house(c, 18, 440, 132, 122, '#f6e3c2', '#c94f30', !mod.has('window'));
    // bengkel building right
    shadow(c, 444, 484, 150, 10, 0.2);
    c.fillStyle = '#e8dcc4'; rr(c, 300, 238, 288, 242, 6); c.fill();
    c.fillStyle = '#3a3448'; rr(c, 322, 300, 196, 180, 6); c.fill();      // open garage
    vgrad(c, 322, 300, 196, 180, [[0, 'rgba(255,190,110,.28)'], [1, 'rgba(0,0,0,0)']]);
    // tools board + shelf inside
    c.fillStyle = '#6b4630'; rr(c, 336, 318, 74, 62, 4); c.fill();
    c.strokeStyle = '#cfd6e4'; c.lineWidth = 4; c.lineCap = 'round';
    line(c, 350, 330, 350, 356); line(c, 368, 330, 368, 362); line(c, 386, 330, 392, 354);
    c.fillStyle = '#e4572e'; rr(c, 344, 352, 12, 16, 3); c.fill();
    c.fillStyle = '#f2b134'; rr(c, 380, 350, 12, 16, 3); c.fill();
    jarRow(c, 428, 356, 3, 301, ['#e4572e', '#2e7fc2', '#3cb873']);
    c.fillStyle = '#8a5a36'; rr(c, 424, 356, 88, 8, 3); c.fill();
    // hanging tire inside
    c.strokeStyle = '#26202e'; c.lineWidth = 13;
    circ(c, 474, 412, 24); c.stroke();
    c.strokeStyle = '#8b93a5'; c.lineWidth = 3;
    line(c, 474, 388, 474, 364);
    // roof + sign
    c.fillStyle = '#8a4b2a';
    poly(c, [[288, 242], [444, 196], [600, 242]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)';
    poly(c, [[288, 242], [444, 196], [444, 242]]); c.fill();
    bannerSign(c, 444, 262, 252, 44, mod.has('sign') ? 'BENGKEL 24 JAM' : 'BENGKEL MOTOR', '#c94f30', '#fff3d6', 25);
    // side window + door of bengkel
    c.fillStyle = '#ffd98a'; rr(c, 532, 316, 40, 48, 4); c.fill();
    glow(c, 552, 340, 34, 'rgba(255,205,110,A)', 0.35);
    c.strokeStyle = '#6b4630'; c.lineWidth = 4; c.strokeRect(532, 316, 40, 48);
    line(c, 552, 316, 552, 364);
    cat(c, 444, 200, 0.8, '#2b2038');
    // motorbike front
    motorbike(c, 408, 524, 1.06, mod.has('motor') ? '#2e7fc2' : '#d93b2b', !mod.has('helmet'));
    person(c, 322, 528, 0.92, '#3a4a6b', '#a96b42', '#2b2038', '#e4572e');
    // tire stack
    const tireN = mod.has('tires') ? 2 : 3;
    for (let i = 0; i < tireN; i++) {
      const ty = 512 - i * 27;
      shadow(c, 542, 530, 34, 6, 0.18);
      c.fillStyle = '#26202e'; ell(c, 542, ty, 31, 15); c.fill();
      c.fillStyle = '#4a4554'; ell(c, 542, ty - 3, 31, 14); c.fill();
      c.fillStyle = '#26202e'; ell(c, 542, ty - 3, 15, 7); c.fill();
    }
    crate(c, 540, 536, 0.8, '#a9743f', null);
    // signpost + chicken + flowers
    signPost(c, 204, 530, 1.0, 'BATAM', mod.has('arrow'));
    chicken(c, 128, 532, 0.95);
    if (mod.has('chicken')) chicken(c, 262, 530, 0.9, true);
    const rnd = mulberry(97);
    for (let i = 0; i < 12; i++)
      flower(c, 16 + rnd() * 270, 462 + rnd() * 14, 0.8, ['#e56b8c', '#ffd166', '#ffffff'][i % 3]);
  },
},
{
  name: 'Taman Kota', sub: 'Air mancur & kupu-kupu', time: 150,
  diffs: [
    { id: 'kite',      x: 452, y: 118, r: 40, label: 'Layangan hilang' },
    { id: 'clock',     x: 302, y: 262, r: 36, label: 'Jam taman berubah waktu' },
    { id: 'butterfly', x: 178, y: 298, r: 34, label: 'Kupu-kupu berubah warna' },
    { id: 'tree',      x: 545, y: 356, r: 46, label: 'Pohon kanan mengecil' },
    { id: 'lamp',      x: 426, y: 368, r: 34, label: 'Lampu taman padam' },
    { id: 'water',     x: 302, y: 458, r: 42, label: 'Air mancur berubah warna' },
    { id: 'duck',      x: 372, y: 462, r: 32, label: 'Bebek tambahan di kolam' },
    { id: 'flowers',   x: 118, y: 502, r: 42, label: 'Bunga kiri berubah warna' },
  ],
  draw(c, mod, t) {
    vgrad(c, 0, 0, PW, 330, [[0, '#7fb6d9'], [0.55, '#c9d9e8'], [1, '#f6d9a8']]);
    sunDisc(c, 86, 76, 28, '#fff6d8', '#ffb35c');
    cloud(c, 230, 66, 0.85, '#ffffff', 0.95);
    cloud(c, 520, 150, 0.65, '#ffffff', 0.88);
    bird(c, 330, 104, 0.9, '#46608a');
    bird(c, 366, 130, 0.75, '#46608a');
    if (!mod.has('kite')) kite(c, 452, 118, 1.0, '#e63946');
    // distant skyline
    c.fillStyle = 'rgba(125,155,184,.65)';
    const towers = [[0, 238, 54], [58, 206, 44], [106, 248, 60], [438, 222, 48], [490, 196, 42], [536, 242, 68]];
    for (const [x, y, w] of towers) c.fillRect(x, y, w, 330 - y);
    speckle(c, 401, 40, 0, 210, PW, 110, 'rgba(255,246,220,.7)', 2);
    // lawn
    vgrad(c, 0, 326, PW, PH - 326, [[0, '#7ab86a'], [1, '#4e8f4a']]);
    speckle(c, 403, 120, 0, 336, PW, 196, 'rgba(255,255,220,.18)', 2);
    // path to fountain
    c.fillStyle = '#e8dcc4';
    poly(c, [[262, PH], [342, PH], [318, 486], [286, 486]]); c.fill();
    c.strokeStyle = 'rgba(160,130,90,.6)'; c.lineWidth = 2.4;
    line(c, 278, 516, 326, 516); line(c, 286, 496, 318, 496);
    // gazebo left-back
    shadow(c, 104, 438, 74, 9, 0.18);
    c.fillStyle = '#f6e3c2'; rr(c, 44, 428, 120, 10, 3); c.fill();
    c.fillStyle = '#8a5a36';
    for (const px of [54, 92, 130, 152]) rr(c, px, 362, 8, 68, 3), c.fill();
    c.strokeStyle = '#a9743f'; c.lineWidth = 5;
    line(c, 54, 404, 160, 404);
    c.fillStyle = '#c94f6d';
    poly(c, [[32, 366], [104, 312], [176, 366]]); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)';
    poly(c, [[32, 366], [104, 312], [104, 366]]); c.fill();
    c.fillStyle = '#8a3320'; circ(c, 104, 310, 6); c.fill();
    person(c, 104, 430, 0.66, '#e56b8c', '#c98a5e', '#3c4a6b');
    // trees + bushes
    leafyTree(c, 56, 486, 1.05, '#e56b8c', 8, 409);
    leafyTree(c, 545, 482, mod.has('tree') ? 0.76 : 1.0, '#f2b134', 8, 411);
    c.fillStyle = '#3d9957';
    for (const [bx, by, br] of [[196, 452, 30], [412, 452, 30], [170, 470, 22], [438, 470, 22]]) {
      circ(c, bx, by, br); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (const [bx, by, br] of [[186, 442, 14], [402, 442, 14]]) { circ(c, bx, by, br); c.fill(); }
    // clock post behind fountain
    c.fillStyle = '#33415e'; rr(c, 298, 292, 8, 150, 3); c.fill();
    rr(c, 284, 434, 36, 10, 3); c.fill();
    c.fillStyle = '#fff6e0'; circ(c, 302, 262, 33); c.fill();
    c.strokeStyle = '#33415e'; c.lineWidth = 6; circ(c, 302, 262, 33); c.stroke();
    c.fillStyle = '#33415e';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      circ(c, 302 + Math.cos(a) * 26, 262 + Math.sin(a) * 26, i % 3 ? 1.8 : 3); c.fill();
    }
    const hourA = mod.has('clock') ? Math.PI * 0.85 : -Math.PI * 0.32;
    const minA = mod.has('clock') ? Math.PI * 0.35 : -Math.PI * 0.5;
    c.strokeStyle = '#2b2038'; c.lineCap = 'round';
    c.lineWidth = 5.5; line(c, 302, 262, 302 + Math.cos(hourA) * 16, 262 + Math.sin(hourA) * 16);
    c.lineWidth = 3.6; line(c, 302, 262, 302 + Math.cos(minA) * 23, 262 + Math.sin(minA) * 23);
    c.fillStyle = '#e4572e'; circ(c, 302, 262, 4); c.fill();
    // lamps + benches
    lampPost(c, 204, 496, 0.95, true);
    lampPost(c, 400, 496, 0.95, !mod.has('lamp'));
    bench(c, 138, 492, 0.95, '#a9743f');
    bench(c, 468, 492, 0.95, '#a9743f');
    // fountain center
    fountain(c, 302, 486, 1.06, mod.has('water') ? '#b07fe0' : '#57b8e6');
    if (mod.has('duck')) {
      c.save(); c.translate(372, 466);
      c.fillStyle = '#ffd93b'; ell(c, 0, 0, 17, 11); c.fill();
      circ(c, 13, -11, 8.5); c.fill();
      c.fillStyle = '#f08c3a'; ell(c, 22, -10, 7, 4); c.fill();
      c.fillStyle = '#2b2038'; circ(c, 15, -13, 1.9); c.fill();
      c.fillStyle = 'rgba(240,170,40,.9)'; ell(c, -3, -2, 10, 6, -0.3); c.fill();
      c.restore();
    }
    // flower beds front
    const bed = (cx, petal, seed) => {
      c.fillStyle = '#6e4525'; ell(c, cx, 520, 92, 20); c.fill();
      c.fillStyle = '#8a5a36'; ell(c, cx, 515, 92, 19); c.fill();
      const rnd = mulberry(seed);
      for (let i = 0; i < 15; i++)
        flower(c, cx - 78 + rnd() * 156, 502 + rnd() * 26, 0.95, petal);
    };
    bed(118, mod.has('flowers') ? '#ffd93b' : '#e56b8c', 419);
    bed(488, '#8b5cf6', 421);
    // butterflies + people
    butterfly(c, 178, 298 + Math.sin(t * 2.2) * 5, 1.0,
      mod.has('butterfly') ? '#2e7fc2' : '#f08c3a', t * 9);
    butterfly(c, 428, 262 + Math.cos(t * 1.9) * 5, 0.85, '#e56b8c', t * 8 + 2);
    person(c, 512, 536, 0.7, '#f2c531', '#a96b42', '#2e7fc2');
    cat(c, 226, 534, 0.85, '#f6e3c2');
  },
},
];
