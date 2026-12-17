'use strict';
/* ================= REALISTIC PASS: villa, terrace, cheeses, prosecco ================= */
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const NOISE = (() => {
  const n = document.createElement('canvas'); n.width = n.height = 128; const c = n.getContext('2d');
  const id = c.createImageData(128, 128), r = mulberry(5);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  c.putImageData(id, 0, 0); return n;
})();
function grain(c, x, y, w, h, a, mode, sc) {
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = mode || 'overlay';
  const p = c.createPattern(NOISE, 'repeat'); if (p.setTransform && typeof DOMMatrix !== 'undefined') p.setTransform(new DOMMatrix().scale(sc || .5));
  c.fillStyle = p; c.fillRect(x, y, w, h); c.restore();
}
function foliage(c, cx, cy, rx, ry, n, cols, seed, r0, r1) {
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
    const k = clamp01(.5 + (y - cy) / ry * .45 + (x - cx) / rx * .15 + (r() - .5) * .35);
    C(c, x, y, r0 + r() * (r1 - r0), cols[Math.min(cols.length - 1, k * cols.length | 0)]);
  }
}
const LEAF = ['#9cc062', '#6f9e45', '#4f8034', '#386326', '#24451a'];
const DARKLEAF = ['#6a9448', '#4a7a36', '#356029', '#24461d', '#16301a'];
function stonePine(c, x, y, s, seed) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-10, -40, 12, -70, -2, -112); c.lineTo(6, -112); c.bezierCurveTo(20, -70, 2, -40, 6, 0); c.closePath();
  c.fillStyle = LG(c, -8, 0, 10, 0, '#4a3324', '#8a6a4f', '#5a4030'); c.fill();
  [[0, -100, -46, -130], [4, -108, 52, -126], [2, -88, 34, -112], [-2, -92, -30, -116]].forEach(b => { c.beginPath(); c.moveTo(b[0], b[1]); c.quadraticCurveTo((b[0] + b[2]) / 2, b[3] + 10, b[2], b[3]); stk(c, '#5a4030', 3.2); });
  [[-44, -134, 36, 12], [2, -146, 50, 16], [50, -132, 34, 11], [22, -122, 30, 9], [-22, -124, 30, 9]].forEach(([cx, cy, rx, ry], i) => {
    E(c, cx, cy + 4, rx, ry * .9, '#1b3417'); foliage(c, cx, cy, rx, ry, 190, LEAF, seed + i, 1.1, 2.8);
  });
  c.restore();
}
function cypress(c, x, y, h, w, seed) {
  c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + w * .7, y - h * .7, x + w * .6, y - h * .2, x + w * .3, y); c.lineTo(x - w * .3, y); c.bezierCurveTo(x - w * .6, y - h * .2, x - w * .7, y - h * .7, x, y - h); c.closePath();
  c.fillStyle = LG(c, x - w / 2, 0, x + w / 2, 0, '#2f5a2a', '#1a3a1c'); c.fill();
  c.save(); c.clip(); foliage(c, x, y - h * .5, w * .45, h * .5, h * 2.2, DARKLEAF, seed, 1, 2.4); c.restore();
}
function ridge(c, x0, x1, base, amp, seed, fill, f, bot) {
  c.beginPath(); c.moveTo(x0, bot != null ? bot : base + 120); let y;
  for (let x = x0; x <= x1; x += 4) { y = base - amp * (.55 + .45 * Math.sin(x * (f || .012) + seed) + .3 * Math.sin(x * .037 + seed * 2.3) + .1 * Math.sin(x * .13 + seed)); c.lineTo(x, y); }
  c.lineTo(x1, bot != null ? bot : base + 120); c.closePath(); c.fillStyle = fill; c.fill();
}
function stoneWall(c, x, y, w, h, seed, light) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#9c8a6e'; c.fillRect(x, y, w, h);
  const r = mulberry(seed);
  for (let yy = y; yy < y + h;) {
    const rh = 5 + r() * 4;
    for (let xx = x - r() * 12; xx < x + w;) {
      const rw = 7 + r() * 13, t = r();
      RR(c, xx + .6, yy + .6, rw - 1.2, rh - 1.2, 2);
      c.fillStyle = `hsl(${32 + t * 12},${20 + t * 16}%,${(light || 64) + t * 16}%)`; c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(xx + 1, yy + 1, rw - 3, 1);
      xx += rw;
    }
    yy += rh;
  }
  grain(c, x, y, w, h, .25);
  c.fillStyle = LG(c, x, 0, x + w, 0, 'rgba(0,0,0,.18)', 'rgba(255,230,190,.08)', 'rgba(0,0,0,.12)'); c.fillRect(x, y, w, h);
  c.restore();
}
function roofTiles(c, x0, x1, y0, y1, dusk) {
  c.fillStyle = dusk ? '#5a2a1c' : '#8a3e22'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let j = 0; y0 + j * 4.5 < y1; j++) {
    const yy = y0 + j * 4.5;
    for (let x = x0 + (j % 2) * 3.5; x < x1; x += 7) {
      const t = (Math.sin(x * 1.7 + j * 3.1) + 1) / 2;
      c.beginPath(); c.moveTo(x, yy + 5); c.quadraticCurveTo(x + 3.5, yy - 1, x + 7, yy + 5); c.closePath();
      c.fillStyle = `hsl(${12 + t * 12},${50 + t * 14}%,${(dusk ? 26 : 40) + t * 12}%)`; c.fill();
    }
  }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, y1, x1 - x0, 4);
}
function shutterWin(c, x, y, w, h, lit, arch) {
  for (const sd of [-1, 1]) {
    const sx = sd < 0 ? x - w * .52 : x + w;
    RR(c, sx, y, w * .52, h, 1); c.fillStyle = LG(c, sx, 0, sx + w * .52, 0, '#b8302c', '#8a1e1e'); c.fill();
    for (let k = y + 3; k < y + h - 2; k += 2.6) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(sx + 1.5, k, w * .52 - 3, .8); }
  }
  c.beginPath(); if (arch) { c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, TAU); c.lineTo(x + w, y + h); c.closePath(); } else c.rect(x, y, w, h);
  c.fillStyle = lit ? LG(c, 0, y, 0, y + h, '#ffe3a0', '#f0a050') : LG(c, 0, y, 0, y + h, '#3a3d48', '#1c1d24'); c.fill();
  c.save(); c.clip(); if (!lit) { c.fillStyle = 'rgba(200,225,255,.22)'; poly(c, [[x, y + h * .6], [x + w * .6, y], [x + w, y], [x + w * .1, y + h]]); c.fill(); } else { C(c, x + w / 2, y + h * .7, w * .5, 'rgba(255,240,200,.5)'); }
  c.restore();
  c.strokeStyle = '#f4eee2'; c.lineWidth = 1.2; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * .45); c.lineTo(x + w, y + h * .45); c.stroke();
  c.fillStyle = '#e8dcc4'; c.fillRect(x - 2, y + h, w + 4, 3);
  if (lit) C(c, x + w / 2, y + h / 2, w * 1.4, RG(c, x + w / 2, y + h / 2, w * 1.4, 'rgba(255,190,100,.28)', 'rgba(255,190,100,0)'));
}
function bougain(c, cx, cy, rx, ry, seed) {
  foliage(c, cx, cy, rx, ry, rx * ry * .22, ['#5f9a45', '#3f7a32', '#2c5a24'], seed, 1, 2.6);
  foliage(c, cx, cy - ry * .1, rx * .92, ry * .85, rx * ry * .3, ['#ff7ac0', '#ef3f98', '#d42682', '#a5156a'], seed + 9, 1, 2.4);
}
function boxBall(c, x, y, r, seed) { E(c, x, y + r * .2, r, r * .95, '#1f3a1a'); foliage(c, x, y, r, r * .95, r * r * 1.6, DARKLEAF, seed, .8, 1.9); }
function terraPot(c, x, y, w, h) {
  poly(c, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w * .38, y], [x - w * .38, y]]);
  c.fillStyle = LG(c, x - w / 2, 0, x + w / 2, 0, '#e8a274', '#c06a3e', '#8a4626'); c.fill();
  RR(c, x - w / 2 - 2, y - h - 4, w + 4, 5, 2); c.fillStyle = LG(c, x - w / 2, 0, x + w / 2, 0, '#f0b080', '#b8643a'); c.fill();
}
function travertine(c, b, top, vy, base, dusk) {
  c.fillStyle = base; c.fillRect(b.x0, top, b.x1 - b.x0, b.y1 - top);
  const r = mulberry(17);
  let y = top, j = 0;
  while (y < b.y1 + 10) {
    const k = (y - vy) / (top - vy), rh = 9 * k; const sc = k;
    let x = 200 - 600 * sc - r() * 30 * sc;
    while (x < 200 + 600 * sc) {
      const rw = (26 + r() * 26) * sc, t = r();
      c.fillStyle = dusk ? `hsl(${18 + t * 10},${18 + t * 8}%,${30 + t * 8}%)` : `hsl(${36 + t * 8},${30 + t * 14}%,${78 + t * 9}%)`;
      c.fillRect(x + .5, y + .5, rw - 1, rh - 1);
      if (r() < .4) { c.fillStyle = dusk ? 'rgba(0,0,0,.08)' : 'rgba(150,120,80,.12)'; c.fillRect(x + rw * r(), y + rh * .3, rw * .3, rh * .15); }
      x += rw;
    }
    y += rh; j++;
  }
  grain(c, b.x0, top, b.x1 - b.x0, b.y1 - top, .22);
}
function lawn(c, x, y, rx, ry, seed) {
  E(c, x, y + 2, rx + 4, ry + 3, '#d8c8a8');
  E(c, x, y, rx, ry, LG(c, 0, y - ry, 0, y + ry, '#7fb556', '#4f8a34'));
  const r = mulberry(seed);
  c.save(); E(c, x, y, rx, ry); c.clip();
  for (let i = 0; i < rx * ry * .7; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * d * rx, py = y + Math.sin(a) * d * ry; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - .5) * 2, py - 2 - r() * 3); stk(c, r() < .5 ? 'rgba(160,210,110,.7)' : 'rgba(40,90,30,.5)', .7); }
  c.restore();
}
function cloud(c, x, y, w, a) { for (let i = 0; i < 6; i++) { const px = x + (i - 2.5) * w * .18, py = y + Math.sin(i * 1.7) * w * .05, r = w * (.18 + (i % 3) * .06); C(c, px, py, r, RG(c, px, py, r, `rgba(255,255,255,${a})`, 'rgba(255,255,255,0)')); } }

function paintVilla(c, b, dusk) {
  const D = !!dusk;
  // sky
  c.fillStyle = D ? LG(c, 0, b.y0, 0, 120, '#1c1d4a', '#5a3a78', '#d0708a', '#ffb070') : LG(c, 0, b.y0, 0, 118, '#4f9fdc', '#9fd0ef', '#e4f2f8', '#fbeedd');
  c.fillRect(b.x0, b.y0, b.x1 - b.x0, 130 - b.y0);
  if (D) { stars(c, b.x0, b.y0, b.x1, 70, 140, 21, .9); C(c, 330, 34, 11, '#fff6d8'); C(c, 335, 31, 10, '#463070'); }
  else { cloud(c, 330, 40, 140, .75); cloud(c, 60, 24, 110, .55); cloud(c, 200, 70, 90, .35); }
  // sea
  const hz = 112;
  c.fillStyle = D ? LG(c, 0, hz, 0, 200, '#6a4a7a', '#2a2050') : LG(c, 0, hz, 0, 200, '#7fb6d6', '#2c7fb8', '#1a5f96'); c.fillRect(b.x0, hz, b.x1 - b.x0, 100);
  const r = mulberry(3); c.fillStyle = D ? 'rgba(255,190,130,.5)' : 'rgba(255,255,255,.55)';
  for (let i = 0; i < 70; i++) { const y = hz + 2 + r() * 60, w = 3 + r() * 10 * ((y - hz) / 60 + .3); c.fillRect(b.x0 + r() * (b.x1 - b.x0), y, w, .7); }
  if (!D) for (const [bx, by] of [[150, 128], [118, 140]]) { c.fillStyle = '#fff'; c.fillRect(bx, by, 5, 1.6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(bx - 12, by + 1, 12, .6); }
  // mountains / coast (right)
  ridge(c, 150, b.x1, 113, 16, 1, D ? '#3a2a5a' : '#9ab4c4', .015, 113);
  ridge(c, 318, b.x1, 160, 50, 4, D ? '#221a3a' : '#5f8a5a', .02);
  if (!D) { c.save(); ridge(c, 318, b.x1, 160, 50, 4, '#5f8a5a', .02); c.clip(); foliage(c, 380, 140, 90, 40, 600, ['#88a868', '#6a9050', '#4f7a40', '#3a6232'], 8, .8, 2); const rr = mulberry(44); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(205,195,170,.8)'; c.fillRect(330 + rr() * 80, 125 + rr() * 30, 9 + rr() * 10, 3 + rr() * 3); } for (let i = 0; i < 14; i++) { RR(c, 335 + rr() * 70, 128 + rr() * 26, 4, 3, .5); c.fillStyle = ['#f3e6d0', '#e8c8a0', '#fff'][i % 3]; c.fill(); } c.restore(); }
  // hedge band & cypress & pine
  cypress(c, 232, 204, 118, 18, 6); cypress(c, 362, 202, 100, 16, 7); cypress(c, 384, 206, 80, 14, 8);
  stonePine(c, 290, 206, .82, 30);
  foliage(c, 320, 196, 110, 14, 700, D ? ['#2a3a2a', '#1e2e20', '#142018'] : ['#8ab060', '#5f9040', '#3f6e2c', '#2a5020'], 12, 1.4, 3.4);
  // low stone wall with travertine coping
  stoneWall(c, 226, 204, b.x1 - 226, 32, 19, D ? 34 : 62);
  c.fillStyle = D ? '#6a5a5a' : '#efe4cf'; c.fillRect(226, 200, b.x1 - 226, 5);
  // villa
  stoneWall(c, b.x0, 48, 232 - b.x0, 190, 23, D ? 32 : 62);
  if (D) { c.fillStyle = 'rgba(30,20,60,.35)'; c.fillRect(b.x0, 48, 232 - b.x0, 190); }
  roofTiles(c, b.x0, 240, 28, 52, D);
  c.fillStyle = D ? '#3a1a10' : '#6a2e18'; poly(c, [[b.x0, 28], [242, 28], [232, 22], [b.x0, 22]]); c.fill();
  shutterWin(c, 46, 66, 22, 32, D); shutterWin(c, 150, 66, 22, 32, D);
  shutterWin(c, 30, 130, 30, 104, D, true); shutterWin(c, 124, 130, 30, 104, D, true);
  if (D) [[45, 118], [139, 118]].forEach(([x, y]) => { C(c, x, y, 3, '#ffd690'); C(c, x, y, 14, RG(c, x, y, 14, 'rgba(255,200,110,.5)', 'rgba(255,200,110,0)')); });
  // vine garland & bougainvillea
  c.beginPath(); c.moveTo(b.x0, 56); for (let x = b.x0; x < 232; x += 30) c.quadraticCurveTo(x + 15, 66, x + 30, 56); stk(c, '#3f6a2a', 1.4);
  foliage(c, 100, 60, 140, 6, 260, ['#7aaa50', '#4f8034', '#2f5a22'], 33, .8, 2);
  bougain(c, 214, 120, 22, 70, 41); bougain(c, 90, 128, 22, 14, 42); bougain(c, 0, 132, 16, 12, 43);
  // pots with box balls along villa
  for (const px of [12, 82, 176]) { terraPot(c, px, 238, 14, 12); boxBall(c, px, 220, 10, px); }
  // terrace
  travertine(c, b, 236, 40, D ? '#3a2830' : '#e9dcc2', D);
  c.fillStyle = D ? LG(c, 0, 236, 0, b.y1, 'rgba(60,30,90,.25)', 'rgba(10,0,25,.55)') : LG(c, 0, 236, 0, b.y1, 'rgba(255,240,210,.10)', 'rgba(90,50,20,.16)');
  c.fillRect(b.x0, 236, b.x1 - b.x0, b.y1 - 236);
  c.fillStyle = 'rgba(40,25,15,.18)'; poly(c, [[b.x0, 236], [232, 236], [210, 262], [b.x0, 262]]); c.fill(); // villa shadow
}
function poolPaint(c, outer, inner, D) {
  poly(c, outer); c.fillStyle = D ? '#cbbcb4' : '#f3ead8'; c.fill();
  grain(c, outer[3][0], outer[0][1], outer[2][0] - outer[3][0], outer[2][1] - outer[0][1], .18);
  poly(c, inner); c.fillStyle = D ? LG(c, 0, inner[0][1], 0, inner[2][1], '#46d0e0', '#168ec4', '#0b4a8a') : LG(c, 0, inner[0][1], 0, inner[2][1], '#9fe8ec', '#3cc4dc', '#1696be'); c.fill();
  c.save(); poly(c, inner); c.clip();
  const y0 = inner[0][1], y1 = inner[2][1];
  c.fillStyle = D ? 'rgba(10,40,80,.5)' : 'rgba(10,90,120,.45)'; c.fillRect(inner[3][0], y0, inner[2][0] - inner[3][0], 5); // waterline tiles
  c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = .6;
  for (let x = inner[3][0]; x < inner[2][0]; x += 6) { c.beginPath(); c.moveTo(200 + (x - 200) * .85, y0); c.lineTo(x, y1); c.stroke(); }
  for (let y = y0 + 6; y < y1; y += 5) { c.beginPath(); c.moveTo(0, y); c.lineTo(400, y); c.stroke(); }
  c.fillStyle = D ? 'rgba(20,10,40,.35)' : 'rgba(40,70,40,.22)'; E(c, 280, y0 + 10, 60, 9); E(c, 110, y0 + 8, 90, 7);
  c.fillStyle = LG(c, 0, y0, 0, y1, 'rgba(255,255,255,.22)', 'rgba(255,255,255,0)'); c.fillRect(0, y0, 400, (y1 - y0) * .5);
  c.restore();
  c.beginPath(); c.moveTo(inner[0][0], inner[0][1]); c.lineTo(inner[1][0], inner[1][1]); stk(c, 'rgba(0,0,0,.18)', 2);
}

BG.villa = function (c, b) {
  paintVilla(c, b, false);
  poolPaint(c, [[48, 246], [352, 246], [372, 338], [28, 338]], [[58, 252], [342, 252], [358, 330], [42, 330]], false);
  lawn(c, 98, 528, 82, 26, 12);
  const r3 = mulberry(12); for (let i = 0; i < 30; i++) { const x = 30 + r3() * 136, y = 512 + r3() * 26; C(c, x, y, 1.6, ['#ffd23f', '#ff6fae', '#ffffff', '#b06ad8'][i % 4]); }
  grain(c, b.x0, b.y0, b.x1 - b.x0, 236 - b.y0, .12);
};
BG.final = function (c, b) {
  paintVilla(c, b, true);
  poolPaint(c, [[60, 246], [340, 246], [356, 318], [44, 318]], [[68, 251], [332, 251], [346, 312], [54, 312]], true);
  C(c, 200, 285, 140, RG(c, 200, 285, 140, 'rgba(90,240,255,.22)', 'rgba(90,240,255,0)'));
  lawn(c, 92, 470, 90, 30, 5); E(c, 92, 470, 94, 33, 'rgba(10,0,30,.5)');
  for (const [x, y] of [[20, 560], [380, 560], [380, 400]]) { RR(c, x - 6, y - 18, 12, 16, 2); c.fillStyle = '#2a2a30'; c.fill(); C(c, x, y - 10, 4, '#ffd690'); C(c, x, y - 10, 26, RG(c, x, y - 10, 26, 'rgba(255,200,110,.45)', 'rgba(255,200,110,0)')); }
};
const _oldCheese = BG.cheese;
BG.cheese = function (c, b) {
  _oldCheese(c, b);
  for (const y of [362, 442, 522]) {
    RR(c, 30, y - 17, 340, 9, 3); c.fillStyle = LG(c, 0, y - 17, 0, y - 8, '#c48a52', '#8a5a30'); c.fill();
    grain(c, 30, y - 17, 340, 9, .3, 'overlay', .3);
    c.strokeStyle = 'rgba(80,45,20,.35)'; c.lineWidth = .6; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(32, y - 15 + k * 2.5); c.bezierCurveTo(140, y - 16 + k * 2.5, 260, y - 13 + k * 2.5, 368, y - 15 + k * 2.5); c.stroke(); }
    grapes(c, 22, y - 6, .8, y); grapes(c, 382, y - 6, .8, y + 3);
  }
};
function grapes(c, x, y, s, seed) {
  c.save(); c.translate(x, y); c.scale(s, s); const r = mulberry(seed);
  c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(3, -32, 6, -34); stk(c, '#6a5a30', 1.6);
  const pts = []; for (let row = 0; row < 5; row++) for (let k = 0; k <= 4 - row; k++) pts.push([(k - (4 - row) / 2) * 6.4 + (r() - .5) * 1.5, -22 + row * 5.5]);
  pts.reverse().forEach(([px, py]) => { C(c, px, py, 3.7, RGf(c, px, py, 3.7, px - 1.2, py - 1.4, '#f0a0ae', '#b83a58', '#5a1428')); C(c, px - 1.2, py - 1.3, .9, 'rgba(255,255,255,.75)'); });
  c.restore();
}

/* ---------- coupe glass (replaces the flute everywhere) ---------- */
drawFlute = function (c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-7, -14); c.quadraticCurveTo(-6, -8, 0, -8); c.quadraticCurveTo(6, -8, 7, -14); c.closePath();
  c.fillStyle = LG(c, 0, -14, 0, -8, 'rgba(255,230,150,.95)', 'rgba(230,180,70,.95)'); c.fill();
  E(c, 0, -14, 7, 1.6, 'rgba(255,245,200,.9)'); c.beginPath(); c.ellipse(0, -14, 7, 1.6, 0, 0, TAU); stk(c, 'rgba(255,255,255,.9)', .5);
  c.beginPath(); c.moveTo(-5.6, -12.5); c.quadraticCurveTo(-5, -9.5, -2, -9); stk(c, 'rgba(255,255,255,.7)', .6);
  c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 2); stk(c, 'rgba(240,248,255,.9)', .9); E(c, 0, 2.2, 4, 1.1, 'rgba(235,245,255,.85)');
  C(c, -2, -12, .45, '#fff'); C(c, 1.5, -11, .4, '#fff'); C(c, 3, -12.6, .35, '#fff');
  c.restore();
};

/* ---------- villa props ---------- */
PROPS.lounger.draw = function (c) {
  shade(c, 0, 0, 44, 6, .3);
  c.fillStyle = '#6a4424'; [-35, 33].forEach(x => { c.fillRect(x - 2, -10, 4, 9); });
  RR(c, -39, -17, 76, 9, 2); c.fillStyle = LG(c, 0, -17, 0, -8, '#c08a58', '#7a4e2a'); c.fill();
  for (let x = -37; x < 36; x += 3.4) { c.fillStyle = 'rgba(60,35,15,.45)'; c.fillRect(x, -16, 1, 7); }
  RR(c, -31, -25, 66, 10, 4); c.fillStyle = LG(c, 0, -25, 0, -15, '#fffaf0', '#e4d8c4'); c.fill();
  c.beginPath(); c.moveTo(-29, -20); c.lineTo(33, -20); stk(c, 'rgba(160,140,110,.35)', .6);
  c.save(); c.translate(-29, -20); c.rotate(-1.0);
  RR(c, -3, -5, 28, 10, 4.5); c.fillStyle = LG(c, 0, -5, 0, 5, '#fffaf0', '#ddd0ba'); c.fill(); c.restore();
  E(c, 24, -25, 7, 3, LG(c, 0, -28, 0, -22, '#ffffff', '#d8ccb8'));
};
PROPS.cushion.draw = function (c, v) {
  const red = v % 2 === 0;
  shade(c, 0, 0, 14, 3);
  c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-17, -12, -13, -21); c.quadraticCurveTo(0, -24, 13, -21); c.quadraticCurveTo(17, -12, 14, -3); c.quadraticCurveTo(0, 0, -14, -3); c.closePath();
  c.fillStyle = RGf(c, 0, -12, 20, -5, -17, red ? '#e8483e' : '#ffffff', red ? '#c0221e' : '#ece4d6', red ? '#7a1010' : '#b8ad9a'); c.fill();
  stk(c, red ? '#8a1414' : '#c8bca8', .8);
  c.beginPath(); c.moveTo(-9, -18); c.quadraticCurveTo(-4, -13, -1, -12); c.moveTo(9, -6); c.quadraticCurveTo(4, -10, 1, -12); stk(c, 'rgba(0,0,0,.18)', .7);
  C(c, 0, -12, 1.3, red ? '#7a1010' : '#a8a090');
};
PROPS.table.draw = function (c) {
  shade(c, 0, 0, 34, 7, .32);
  c.beginPath(); c.moveTo(-30, -30); c.quadraticCurveTo(-34, -18, -31, -9); for (let i = 0; i <= 8; i++) { const x = -31 + i * 62 / 8; c.quadraticCurveTo(x - 3.9, -7 + (i % 2) * 2, x, -9); } c.quadraticCurveTo(34, -18, 30, -30); c.closePath();
  c.fillStyle = LG(c, -32, 0, 32, 0, '#3f7a6a', '#2a5a4e', '#1a3e36'); c.fill();
  c.save(); c.clip(); for (let x = -34; x < 34; x += 3.4) for (let y = -30; y < -6; y += 3.4) C(c, x + ((y / 3.4) % 2) * 1.7, y, .55, 'rgba(255,255,255,.55)'); c.restore();
  E(c, 0, -30, 31, 9, LG(c, 0, -39, 0, -21, '#4a8a78', '#2f6658'));
  c.save(); E(c, 0, -30, 31, 9); c.clip(); for (let x = -34; x < 34; x += 3.4) for (let y = -40; y < -20; y += 2.4) C(c, x + ((y / 2.4) % 2) * 1.7, y, .45, 'rgba(255,255,255,.55)'); c.restore();
  E(c, -10, -30, 9, 2.6, '#f6f2ea'); E(c, -10, -30, 5.5, 1.5, '#e8e0d2');
  drawFlute(c, -14, -29, 1.15); drawFlute(c, 12, -32, 1);
  grapes(c, 22, -26, .45, 5);
};
PROPS.bottle.draw = function (c) {
  shade(c, 0, 0, 8, 2.4);
  c.beginPath(); c.moveTo(-2.6, -50); c.lineTo(-2.6, -38); c.quadraticCurveTo(-7.5, -33, -7.5, -26); c.lineTo(-7.5, -2); c.quadraticCurveTo(0, 1, 7.5, -2); c.lineTo(7.5, -26); c.quadraticCurveTo(7.5, -33, 2.6, -38); c.lineTo(2.6, -50); c.closePath();
  c.fillStyle = LG(c, -7.5, 0, 7.5, 0, '#1a2a1c', '#2f4a30', '#0c160e', '#050805'); c.fill();
  c.beginPath(); c.moveTo(-3.5, -50); c.lineTo(3.5, -50); c.lineTo(3.4, -36); c.quadraticCurveTo(6, -33.5, 6.8, -30); c.lineTo(-6.8, -30); c.quadraticCurveTo(-6, -33.5, -3.4, -36); c.closePath();
  c.fillStyle = LG(c, -6, 0, 6, 0, '#a87a2a', '#ffe9a0', '#d8a840', '#8a5e1a'); c.fill();
  c.strokeStyle = 'rgba(120,80,20,.5)'; c.lineWidth = .4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-3 + i * 1.2, -50); c.lineTo(-2.4 + i * 1.1, -40); c.stroke(); }
  RR(c, -7.5, -24, 15, 13, 1); c.fillStyle = LG(c, -7.5, 0, 7.5, 0, '#e8c86a', '#fff0b8', '#d8a848'); c.fill();
  c.fillStyle = '#1a1208'; c.fillRect(-7.5, -24, 15, 2.6);
  c.fillStyle = '#3a2810'; c.font = '700 2.6px serif'; c.textAlign = 'center'; c.fillText('PROSECCO', 0, -15.8); c.font = '700 3.2px serif'; c.fillStyle = '#b8402a'; c.fillText('37', 0, -12.6);
  c.beginPath(); c.moveTo(-5, -28); c.lineTo(-5, -4); stk(c, 'rgba(255,255,255,.45)', 1.1);
  c.beginPath(); c.moveTo(5.6, -26); c.lineTo(5.6, -6); stk(c, 'rgba(255,255,255,.12)', .7);
};
PROPS.amph.draw = function (c) {
  shade(c, 0, 0, 13, 3.5);
  c.beginPath(); c.moveTo(-5, -54); c.lineTo(-5, -46); c.bezierCurveTo(-16, -40, -16, -16, -6, -3); c.lineTo(6, -3); c.bezierCurveTo(16, -16, 16, -40, 5, -46); c.lineTo(5, -54); c.closePath();
  c.fillStyle = LG(c, -15, 0, 15, 0, '#efb88e', '#c97a4c', '#8a4a28'); c.fill();
  c.save(); c.clip(); grain(c, -16, -56, 32, 56, .35, 'overlay', .3);
  const r = mulberry(4); for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(240,230,210,.22)'; E(c, -12 + r() * 24, -50 + r() * 44, 2 + r() * 4, 1 + r() * 2); }
  c.fillStyle = 'rgba(60,30,15,.25)'; c.fillRect(-16, -9, 32, 6); c.restore();
  RR(c, -6, -3.5, 12, 3.5, 1); c.fillStyle = '#9a5430'; c.fill(); E(c, 0, -54, 6.5, 2, '#8a4a28'); E(c, 0, -54, 4.5, 1.2, '#3a1a0c');
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 5, -50); c.bezierCurveTo(sd * 13, -50, sd * 13, -40, sd * 10, -39); stk(c, '#b06a3e', 2.2); }
  c.beginPath(); c.moveTo(-9, -38); c.quadraticCurveTo(-12, -24, -7, -10); stk(c, 'rgba(255,240,220,.4)', 1.6);
};
PROPS.pot.draw = function (c, v) {
  shade(c, 0, 0, 14, 3.5);
  terraPot(c, 0, 0, 25, 22);
  c.save(); poly(c, [[-12.5, -22], [12.5, -22], [9.5, 0], [-9.5, 0]]); c.clip(); grain(c, -14, -24, 28, 24, .35, 'overlay', .3); c.restore();
  if (v % 3 === 0) boxBall(c, 0, -36, 12, 7);
  else {
    foliage(c, 0, -34, 13, 9, 120, LEAF, 21 + v, .9, 2.2);
    const fl = v % 3 === 1 ? ['#ff5a5a', '#e8283a', '#b81424'] : ['#c8a0f0', '#a070d8', '#7a48b8'];
    foliage(c, 0, -38, 11, 6, 50, fl, 31 + v, .8, 1.9);
  }
};
PROPS.palm.draw = function (c) {
  shade(c, 0, 0, 18, 4);
  for (let i = 0; i < 7; i++) { RR(c, -2.8 + Math.sin(i) * .7, -24 - i * 8.2, 5.6, 9, 2); c.fillStyle = i % 2 ? '#7a5634' : '#9a7044'; c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-2.8, -16 - i * 8.2, 5.6, 1); }
  const L = [-2.7, -2.3, -1.9, -1.4, -.9, -.4, .1, .5, .9];
  L.forEach((a, i) => {
    const len = 30 + (i % 3) * 4, ex = Math.cos(a - .8) * len, ey = -80 + Math.sin(a - .8) * len * .55 + 18;
    for (let k = 1; k < 12; k++) {
      const p = k / 12, px = ex * p, py = -80 + (ey + 80) * p - Math.sin(p * Math.PI) * 12;
      const dir = ex > 0 ? 1 : -1;
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + dir * 2 + (k % 2 ? 2 : -2), py + 6 + p * 4); stk(c, ['#5aa04a', '#3f8a3c', '#2a6a2e'][k % 3], 1.7);
    }
    c.beginPath(); c.moveTo(0, -80); c.quadraticCurveTo(ex * .5, -96 + i, ex, ey); stk(c, '#3a6a28', 1.2);
  });
  terraPot(c, 0, 0, 27, 26);
};
PROPS.otree.draw = function (c) {
  shade(c, 0, 0, 26, 6);
  c.beginPath(); c.moveTo(-2, -24); c.bezierCurveTo(-6, -46, 4, -56, 0, -70); stk(c, '#6a4a2c', 5);
  E(c, 0, -84, 32, 27, '#1f3d1c'); foliage(c, 0, -86, 32, 27, 520, LEAF, 31, 1.1, 2.6);
  const r = mulberry(9); for (let i = 0; i < 14; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 26, ox = Math.cos(a) * d, oy = -84 + Math.sin(a) * d * .8; C(c, ox, oy, 3.4, RGf(c, ox, oy, 3.6, ox - 1, oy - 1.4, '#ffd27a', '#ff9418', '#c85a06')); }
  terraPot(c, 0, 0, 34, 26);
  c.save(); poly(c, [[-17, -26], [17, -26], [13, 0], [-13, 0]]); c.clip(); grain(c, -18, -30, 36, 30, .35, 'overlay', .3); c.restore();
};

/* ---------- cheeses ---------- */
function hole(c, x, y, rx, ry, base) {
  E(c, x, y, rx, ry, RGf(c, x, y, rx, x, y - ry * .5, 'rgba(150,100,20,.75)', base));
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI * .1, Math.PI * .9); stk(c, 'rgba(255,250,220,.7)', .6);
}
function specks(c, x, y, w, h, n, col, seed, rmax) { const r = mulberry(seed); for (let i = 0; i < n; i++) C(c, x + r() * w, y + r() * h, .3 + r() * (rmax || .7), col); }
PROPS.wedge.draw = function (c, v) {
  const P = [['#fbe8a6', '#f3d27a', '#d8ae50'], ['#ffd27a', '#f5b04a', '#d48a2a'], ['#fbecc0', '#f0d89a', '#d4b878']][v % 3];
  shade(c, 0, 0, 22, 4);
  poly(c, [[-20, -14], [20, -14], [20, -2], [-20, -2]]); c.fillStyle = LG(c, 0, -14, 0, -2, P[1], P[2]); c.fill();
  poly(c, [[-20, -14], [20, -14], [16, -30]]); c.fillStyle = LG(c, -20, -30, 20, -14, P[0], P[1]); c.fill();
  poly(c, [[20, -14], [20, -2], [24, -18], [16, -30]]); c.fillStyle = LG(c, 16, 0, 24, 0, '#c89a50', '#9a7030'); c.fill(); // rind
  c.beginPath(); c.moveTo(-20, -14); c.lineTo(20, -14); stk(c, 'rgba(255,255,240,.6)', .6);
  c.save(); poly(c, [[-20, -14], [20, -14], [20, -2], [-20, -2], [-20, -14], [16, -30]]); c.clip();
  if (v % 3 === 0) { hole(c, -10, -8, 3.4, 2.6, P[1]); hole(c, 3, -6.5, 2.4, 1.9, P[1]); hole(c, 12, -9, 1.7, 1.3, P[1]); hole(c, 6, -20, 2.6, 1.4, P[0]); hole(c, -4, -17, 1.7, 1, P[0]); hole(c, 13, -24, 1.4, .8, P[0]); }
  else if (v % 3 === 1) { specks(c, -19, -29, 40, 27, 26, 'rgba(200,40,30,.75)', 7, .8); specks(c, -19, -29, 40, 27, 20, 'rgba(70,110,40,.6)', 8, .5); }
  else { specks(c, -19, -29, 40, 27, 40, 'rgba(160,120,60,.45)', 9, .5); hole(c, -6, -8, 1.4, 1, P[1]); }
  grain(c, -22, -32, 46, 32, .18, 'overlay', .3); c.restore();
};
PROPS.wheel.draw = function (c, v) {
  const R = [['#b8743a', '#7a4218', '#4a2408'], ['#e0403a', '#a81e1a', '#6a0c0a'], ['#f0c050', '#c8902a', '#8a5a14']][v % 3];
  shade(c, 0, 0, 24, 4.5);
  RR(c, -22, -24, 44, 22, 10); c.fillStyle = LG(c, -22, 0, 22, 0, R[0], R[1], R[2]); c.fill();
  if (v % 3 === 0) { c.save(); RR(c, -22, -24, 44, 22, 10); c.clip(); c.strokeStyle = 'rgba(40,20,5,.35)'; c.lineWidth = .6; for (let x = -30; x < 30; x += 4) { c.beginPath(); c.moveTo(x, -26); c.lineTo(x + 10, 0); c.moveTo(x + 10, -26); c.lineTo(x, 0); c.stroke(); } c.restore(); }
  E(c, 0, -24, 22, 7, LG(c, 0, -31, 0, -17, R[0], R[1]));
  E(c, -6, -26, 10, 2.5, 'rgba(255,255,255,.18)');
  poly(c, [[0, -24], [22, -24], [14, -18]]); c.fillStyle = '#f8e6b0'; c.fill();
  poly(c, [[0, -24], [14, -18], [14, -2], [0, -8]]); c.fillStyle = LG(c, 0, -24, 14, -2, '#fbecc0', '#ecd290'); c.fill();
  c.beginPath(); c.moveTo(14, -18); c.lineTo(14, -2); stk(c, R[1], 1.4);
  hole(c, 6, -13, 1.2, .9, '#ecd290'); hole(c, 9, -7, .9, .7, '#ecd290');
};
PROPS.block.draw = function (c, v) {
  const T = v % 3;
  const top = ['#f6e6b2', '#fbf6ea', '#f6f2ea'][T], front = ['#efd690', '#f4ecd8', '#ece6da'][T];
  shade(c, 0, 0, 21, 4);
  poly(c, [[-18, -22], [14, -22], [20, -28], [-12, -28]]); c.fillStyle = top; c.fill();
  poly(c, [[14, -22], [20, -28], [20, -8], [14, -2]]); c.fillStyle = T === 0 ? '#c89a50' : '#e2dccd'; c.fill();
  RR(c, -18, -22, 32, 20, 1.5); c.fillStyle = LG(c, 0, -22, 0, -2, front, T === 0 ? '#e0bf70' : '#dcd2bc'); c.fill();
  c.save(); poly(c, [[-18, -22], [-12, -28], [20, -28], [20, -8], [14, -2], [-18, -2]]); c.clip();
  if (T === 0) { specks(c, -18, -28, 38, 26, 34, 'rgba(255,255,240,.85)', 3, .6); hole(c, -10, -12, 1.4, 1, front); hole(c, 4, -8, 1.1, .8, front); }
  else if (T === 1) { specks(c, -18, -28, 38, 26, 16, '#7a1a2a', 4, 1.3); specks(c, -18, -28, 38, 26, 10, '#4a0c18', 5, .9); }
  else { const r = mulberry(6); for (let i = 0; i < 9; i++) { c.beginPath(); let x = -18 + r() * 34, y = -27 + r() * 24; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .3) * 5; y += (r() - .5) * 3; c.lineTo(x, y); } stk(c, r() < .5 ? 'rgba(60,90,90,.75)' : 'rgba(90,120,110,.5)', .5 + r() * 1.1); } }
  grain(c, -20, -30, 42, 30, .2, 'overlay', .3); c.restore();
  c.beginPath(); c.moveTo(-18, -22); c.lineTo(14, -22); c.lineTo(20, -28); stk(c, 'rgba(255,255,255,.5)', .5);
};
PROPS.brie.draw = function (c) {
  shade(c, 0, 0, 22, 4);
  poly(c, [[-20, -10], [20, -10], [20, -2], [-20, -2]]); c.fillStyle = LG(c, 0, -10, 0, -2, '#fff4cc', '#f4e0a0'); c.fill();
  c.save(); poly(c, [[-20, -10], [20, -10], [20, -2], [-20, -2]]); c.clip(); specks(c, -20, -10, 40, 8, 10, 'rgba(200,170,100,.55)', 2, .7); c.restore();
  c.beginPath(); c.moveTo(-20, -10); c.quadraticCurveTo(0, -9, 20, -10); stk(c, '#fffbf0', 2);
  poly(c, [[-20, -10], [20, -10], [14, -22]]); c.fillStyle = LG(c, -20, -22, 20, -10, '#ffffff', '#f2ede2', '#e4dccb'); c.fill();
  c.save(); poly(c, [[-20, -10], [20, -10], [14, -22]]); c.clip(); const r = mulberry(8); for (let i = 0; i < 40; i++) C(c, -20 + r() * 38, -22 + r() * 12, .5 + r() * .8, r() < .5 ? 'rgba(255,255,255,.9)' : 'rgba(200,190,160,.35)'); c.restore();
  poly(c, [[20, -10], [20, -2], [24, -12], [14, -22]]); c.fillStyle = '#f0e8d8'; c.fill();
};
PROPS.paraffin.draw = function (c) {
  shade(c, 0, 0, 21, 4);
  poly(c, [[-18, -22], [14, -22], [20, -28], [-12, -28]]); c.fillStyle = LG(c, -12, -28, 20, -22, '#fdfcf6', '#eef0ea'); c.fill();
  poly(c, [[14, -22], [20, -28], [20, -8], [14, -2]]); c.fillStyle = LG(c, 14, 0, 20, 0, '#e6e8e2', '#d4d8d4'); c.fill();
  RR(c, -18, -22, 32, 20, 3); c.fillStyle = LG(c, 0, -22, 0, -2, '#fbfaf2', '#ebebe2', '#dcdfd8'); c.fill();
  C(c, -4, -12, 12, RG(c, -4, -12, 12, 'rgba(255,255,250,.55)', 'rgba(255,255,250,0)'));
  c.beginPath(); c.moveTo(-15, -19); c.quadraticCurveTo(-16, -11, -14, -5); stk(c, 'rgba(255,255,255,.95)', 2);
  c.beginPath(); c.moveTo(-10, -26); c.lineTo(12, -26); stk(c, 'rgba(255,255,255,.8)', 1);
  c.beginPath(); c.arc(4, -12, 4, .3, 2.4); stk(c, 'rgba(190,195,200,.3)', .5); c.beginPath(); c.arc(4, -12, 6, .4, 2.2); stk(c, 'rgba(190,195,200,.22)', .5);
};
