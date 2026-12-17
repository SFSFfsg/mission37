'use strict';
/* ================= BACKGROUNDS (cached) + ANIMATED LAYERS ================= */
function stars(c, x0, y0, x1, y1, n, seed, maxA) {
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = r();
    c.fillStyle = `rgba(${200 + s * 55 | 0},${210 + s * 45 | 0},255,${(.25 + s * .75) * (maxA || 1)})`;
    c.fillRect(x, y, s > .93 ? 1.8 : 1, s > .93 ? 1.8 : 1);
  }
}
function blackHole(c, x, y, R) {
  const rr = mulberry(77);
  c.save(); c.translate(x, y);
  C(c, 0, 0, R * 4.5, RG(c, 0, 0, R * 4.5, 'rgba(255,150,60,.25)', 'rgba(200,80,20,.08)', 'rgba(0,0,0,0)'));
  // solid glowing annulus base
  const g = c.createRadialGradient(0, 0, R * 1.0, 0, 0, R * 2.7);
  g.addColorStop(0, 'rgba(255,235,190,1)'); g.addColorStop(.12, 'rgba(255,190,110,.95)'); g.addColorStop(.45, 'rgba(230,110,40,.6)'); g.addColorStop(1, 'rgba(120,40,10,0)');
  C(c, 0, 0, R * 2.7, g);
  c.globalCompositeOperation = 'lighter';
  // lensed halo: streaky ring wrapping above and below the hole
  for (let i = 0; i < 70; i++) {
    const r = R * (1.15 + rr() * 1.35), a0 = rr() * TAU, len = .6 + rr() * 1.6, w = .6 + rr() * 2.2;
    const hot = 1 - (r / R - 1.15) / 1.35;
    c.beginPath(); c.ellipse(0, 0, r * 1.02, r * .96, 0, a0, a0 + len);
    stk(c, `rgba(255,${150 + hot * 90 | 0},${60 + hot * 110 | 0},${.15 + hot * .35})`, w * 1.4);
  }
  c.globalCompositeOperation = 'source-over';
  C(c, 0, 0, R * 1.08, RG(c, 0, 0, R * 1.08, '#000', '#000', '#0a0402'));
  // thin photon ring
  c.beginPath(); c.arc(0, 0, R * 1.03, 0, TAU); stk(c, 'rgba(255,236,200,.95)', 1.1);
  c.globalCompositeOperation = 'lighter';
  // bright right-side Doppler glow
  C(c, R * .95, -R * .2, R * .9, RG(c, R * .95, -R * .2, R * .9, 'rgba(255,240,210,.55)', 'rgba(255,160,70,0)'));
  // accretion band crossing in front
  c.rotate(-.12);
  c.save(); c.scale(1, .14); const bg2 = c.createRadialGradient(0, 0, 0, 0, 0, R * 4.6); bg2.addColorStop(0, 'rgba(255,240,210,.95)'); bg2.addColorStop(.35, 'rgba(255,170,80,.7)'); bg2.addColorStop(1, 'rgba(200,80,20,0)'); C(c, 0, 0, R * 4.6, bg2); c.restore();
  for (let i = 0; i < 90; i++) {
    const yy = (rr() - .5) * R * .55, len = R * (2 + rr() * 3), xx = (rr() - .5) * R * 5;
    const core = 1 - Math.abs(yy) / (R * .3);
    c.beginPath(); c.moveTo(xx - len / 2, yy); c.quadraticCurveTo(xx, yy - R * .04, xx + len / 2, yy + (rr() - .5) * 2);
    stk(c, `rgba(255,${160 + core * 90 | 0},${70 + core * 120 | 0},${.08 + Math.max(0, core) * .3})`, .8 + rr() * 2);
  }
  c.beginPath(); c.ellipse(0, 0, R * 3, R * .07, 0, 0, TAU); c.fillStyle = 'rgba(255,245,225,.55)'; c.fill();
  c.restore();
}
function ringPlanet(c, x, y, r, a, b2) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.ellipse(0, 0, r * 2, r * .45, -.35, Math.PI, TAU); stk(c, 'rgba(230,220,200,.6)', r * .22);
  C(c, 0, 0, r, RGf(c, 0, 0, r, -r * .4, -r * .4, a, b2, '#0a1428'));
  c.beginPath(); c.ellipse(0, 0, r * 2, r * .45, -.35, 0, Math.PI); stk(c, 'rgba(240,230,210,.8)', r * .22);
  c.restore();
}
function perspFloor(c, b, top, vx, vy, base, line, rows, cols) {
  c.fillStyle = base; c.fillRect(b.x0, top, b.x1 - b.x0, b.y1 - top);
  c.save(); c.beginPath(); c.rect(b.x0, top, b.x1 - b.x0, b.y1 - top); c.clip();
  c.strokeStyle = line; c.lineWidth = 1;
  for (let i = -cols; i <= cols * 2; i++) { const x = 200 + (i - cols / 2) * (400 / cols); c.beginPath(); c.moveTo(vx + (x - vx) * ((top - vy) / (top - vy)), top); const k = (b.y1 + 40 - vy) / (top - vy); c.lineTo(vx + (x - vx) * k, b.y1 + 40); c.stroke(); }
  for (let j = 0; j < rows; j++) { const y = top + Math.pow(j / rows, 1.6) * (b.y1 - top + 60); c.beginPath(); c.moveTo(b.x0, y); c.lineTo(b.x1, y); c.stroke(); }
  c.restore();
}

const BG = {
  space(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 300, '#090d1e', '#161c36'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 300 - b.y0);
    // wall ribs
    for (let x = -200; x < 600; x += 60) { c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(x, b.y0, 2, 300 - b.y0); }
    // window
    c.save(); RR(c, 14, 46, 372, 238, 40); c.clip();
    c.fillStyle = LG(c, 0, 46, 0, 284, '#02030b', '#0a0a24'); c.fillRect(0, 40, 400, 250);
    C(c, 120, 120, 160, RG(c, 120, 120, 160, 'rgba(70,90,200,.28)', 'rgba(40,30,120,.1)', 'rgba(0,0,0,0)'));
    C(c, 300, 220, 130, RG(c, 300, 220, 130, 'rgba(160,60,140,.18)', 'rgba(0,0,0,0)'));
    stars(c, 14, 46, 386, 284, 260, 7);
    blackHole(c, 200, 158, 30);
    ringPlanet(c, 58, 100, 13, '#9fd0ff', '#3a6aa8');
    C(c, 340, 236, 6, RGf(c, 340, 236, 6, 338, 234, '#ffe0c0', '#a86a4a'));
    c.restore();
    // frame
    RR(c, 14, 46, 372, 238, 40); stk(c, '#5b6585', 10); RR(c, 14, 46, 372, 238, 40); stk(c, '#9aa6c8', 2);
    c.fillStyle = LG(c, 0, 0, 12, 0, '#4a5372', '#7a86aa', '#3a4260'); c.fillRect(100, 46, 9, 238); c.fillRect(291, 46, 9, 238);
    for (const x of [104.5, 295.5]) for (let y = 70; y < 280; y += 50) C(c, x, y, 1.6, '#c8d2ee');
    c.fillStyle = 'rgba(160,220,255,.06)'; poly(c, [[30, 60], [90, 60], [40, 270], [20, 270]]); c.fill();
    // wall base & glowing strip
    c.fillStyle = LG(c, 0, 284, 0, 302, '#2a3150', '#1a2038'); c.fillRect(b.x0, 284, b.x1 - b.x0, 18);
    c.fillStyle = '#5fe0ff'; c.fillRect(b.x0, 300, b.x1 - b.x0, 2);
    // floor
    perspFloor(c, b, 302, 200, 140, '#1c2236', 'rgba(120,150,220,.16)', 12, 10);
    c.fillStyle = LG(c, 0, 302, 0, 520, 'rgba(110,160,255,.18)', 'rgba(0,0,0,0)'); c.fillRect(20, 302, 360, 220);
    c.fillStyle = LG(c, 0, 302, 0, b.y1, 'rgba(0,0,0,0)', 'rgba(0,0,0,.35)'); c.fillRect(b.x0, 302, b.x1 - b.x0, b.y1 - 302);
    // side consoles
    for (const sd of [-1, 1]) {
      const x = sd < 0 ? -6 : 406;
      c.save(); c.translate(x, 0); c.scale(sd, 1);
      poly(c, [[0, 150], [26, 170], [26, 330], [0, 350]]); c.fillStyle = '#262d4a'; c.fill();
      for (let i = 0; i < 5; i++) { c.fillStyle = ['#5fe0ff', '#ff8a3d', '#7cff9a'][i % 3]; c.fillRect(8, 190 + i * 24, 10, 3); }
      c.restore();
    }
  },
  villa(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 150, '#5fb4ec', '#bfe6fb'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 160 - b.y0);
    C(c, 330, 40, 90, RG(c, 330, 40, 90, 'rgba(255,250,220,.9)', 'rgba(255,240,200,0)'));
    C(c, 330, 40, 16, '#fffbe6');
    // sea and hills
    c.fillStyle = LG(c, 0, 128, 0, 160, '#2c8fcf', '#1f6fa8'); c.fillRect(b.x0, 128, b.x1 - b.x0, 40);
    c.fillStyle = 'rgba(255,255,255,.5)'; const r = mulberry(3); for (let i = 0; i < 40; i++) c.fillRect(200 + r() * 260, 132 + r() * 24, 6 + r() * 8, 1);
    c.fillStyle = '#8fae6a'; c.beginPath(); c.moveTo(b.x0, 132); c.quadraticCurveTo(60, 100, 160, 128); c.lineTo(160, 140); c.lineTo(b.x0, 140); c.fill();
    // villa building (left)
    c.fillStyle = LG(c, 0, 40, 0, 236, '#fffaf2', '#efe4d6'); c.fillRect(b.x0, 50, 230 - b.x0, 186);
    c.fillStyle = '#c8603a'; poly(c, [[b.x0, 50], [236, 50], [222, 34], [b.x0, 34]]); c.fill();
    c.strokeStyle = 'rgba(120,40,20,.35)'; for (let x = -200; x < 236; x += 7) { c.beginPath(); c.moveTo(x, 36); c.lineTo(x + 1, 50); c.stroke(); }
    for (const ax of [20, 92, 164]) {
      c.beginPath(); c.moveTo(ax, 236); c.lineTo(ax, 120); c.arc(ax + 26, 120, 26, Math.PI, TAU); c.lineTo(ax + 52, 236); c.closePath();
      c.fillStyle = LG(c, 0, 94, 0, 236, '#6a4a3a', '#3a2a24'); c.fill();
      c.fillStyle = 'rgba(255,220,160,.18)'; c.fillRect(ax + 8, 150, 36, 86);
    }
    for (const wx of [-60, -130]) { RR(c, wx, 80, 34, 50, 3); c.fillStyle = '#3a6fa8'; c.fill(); c.strokeStyle = '#2a5080'; c.beginPath(); c.moveTo(wx + 17, 80); c.lineTo(wx + 17, 130); c.stroke(); }
    // bougainvillea
    const r2 = mulberry(8); for (let i = 0; i < 60; i++) { const x = -40 + r2() * 270, y = 50 + r2() * 30 + (x > 180 ? r2() * 120 : 0); C(c, x, y, 4 + r2() * 4, ['#e0338a', '#ff5fa8', '#c71f73', '#3f8a3a'][i % 4]); }
    // balustrade (right)
    c.fillStyle = '#fbf6ee'; c.fillRect(230, 196, b.x1 - 230, 8); c.fillRect(230, 226, b.x1 - 230, 10);
    for (let x = 236; x < b.x1; x += 12) { RR(c, x, 204, 6, 22, 3); c.fillStyle = '#f3ebdd'; c.fill(); }
    C(c, 380, 180, 30, '#3f8a3a'); C(c, 360, 170, 22, '#56a84f'); for (let i = 0; i < 6; i++) C(c, 350 + i * 8, 165 + (i % 2) * 14, 3.4, '#ff9a1f');
    // terrace tiles
    perspFloor(c, b, 236, 200, 60, '#d9895a', 'rgba(140,60,30,.35)', 14, 12);
    c.fillStyle = LG(c, 0, 236, 0, b.y1, 'rgba(255,230,190,.15)', 'rgba(80,30,10,.18)'); c.fillRect(b.x0, 236, b.x1 - b.x0, b.y1 - 236);
    // pool
    poly(c, [[48, 246], [352, 246], [372, 338], [28, 338]]); c.fillStyle = '#f6f1e6'; c.fill();
    poly(c, [[58, 252], [342, 252], [358, 330], [42, 330]]); c.fillStyle = LG(c, 0, 252, 0, 330, '#4fd4e8', '#1aa3c8', '#0f7fae'); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; poly(c, [[58, 252], [342, 252], [345, 262], [55, 262]]); c.fill();
    // flower patch (bottom-left)
    E(c, 98, 530, 82, 26, '#5e9a3f'); E(c, 98, 526, 76, 21, '#74b052');
    const r3 = mulberry(12); for (let i = 0; i < 40; i++) { C(c, 34 + r3() * 128, 512 + r3() * 28, 2, ['#ffd23f', '#ff6fae', '#ffffff', '#b06ad8'][i % 4]); }
  },
  garden(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 170, '#8fd0f5', '#e5f6ff'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 200 - b.y0);
    C(c, 60, 50, 70, RG(c, 60, 50, 70, 'rgba(255,250,220,.8)', 'rgba(255,250,220,0)'));
    c.fillStyle = '#a7c48a'; c.beginPath(); c.moveTo(b.x0, 150); c.quadraticCurveTo(100, 100, 220, 140); c.quadraticCurveTo(320, 110, b.x1, 140); c.lineTo(b.x1, 180); c.lineTo(b.x0, 180); c.fill();
    for (const [x, h] of [[230, 70], [250, 90], [270, 60], [330, 80]]) { E(c, x, 150 - h / 2, 8, h / 2, '#2f5a32'); }
    // stone wall
    c.fillStyle = '#e8dcc6'; c.fillRect(b.x0, 160, b.x1 - b.x0, 46);
    const r = mulberry(5); for (let y = 162; y < 204; y += 10) for (let x = b.x0 + ((y / 10) % 2) * 10; x < b.x1; x += 22) { RR(c, x, y, 20, 8, 3); c.fillStyle = r() > .5 ? '#ddd0b8' : '#efe5d2'; c.fill(); }
    // greenhouse
    c.fillStyle = 'rgba(210,240,255,.55)'; poly(c, [[8, 260], [8, 150], [78, 108], [148, 150], [148, 260]]); c.fill();
    c.fillStyle = 'rgba(80,160,90,.6)'; for (let i = 0; i < 9; i++) C(c, 22 + i * 14, 236 - (i % 3) * 10, 10, i % 2 ? '#4f9a44' : '#3f8a3a');
    for (let i = 0; i < 5; i++) C(c, 30 + i * 22, 222, 3, '#e8333f');
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 260); c.lineTo(8, 150); c.lineTo(78, 108); c.lineTo(148, 150); c.lineTo(148, 260); c.stroke();
    c.lineWidth = 1.6; for (let x = 30; x < 148; x += 24) { c.beginPath(); c.moveTo(x, 260); c.lineTo(x, 150 - Math.max(0, 70 - Math.abs(x - 78)) * .6); c.stroke(); }
    c.beginPath(); c.moveTo(8, 200); c.lineTo(148, 200); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; poly(c, [[20, 160], [40, 148], [24, 250], [14, 250]]); c.fill();
    // grass
    c.fillStyle = LG(c, 0, 206, 0, b.y1, '#86bd5c', '#5c973e'); c.fillRect(b.x0, 206, b.x1 - b.x0, b.y1 - 206);
    const r2 = mulberry(9); c.strokeStyle = 'rgba(40,90,30,.35)'; c.lineWidth = 1;
    for (let i = 0; i < 380; i++) { const x = b.x0 + r2() * (b.x1 - b.x0), y = 210 + r2() * (b.y1 - 210); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.5, y - 4); c.stroke(); }
    // gravel path
    c.fillStyle = '#e7d9b8'; c.beginPath(); c.moveTo(176, 262); c.quadraticCurveTo(150, 420, 150, b.y1); c.lineTo(250, b.y1); c.quadraticCurveTo(232, 420, 216, 262); c.closePath(); c.fill();
    c.fillStyle = 'rgba(150,130,100,.35)'; for (let i = 0; i < 160; i++) { const y = 265 + r2() * (b.y1 - 265), w = 40 + (y - 262) * .25; C(c, 196 - w / 2 + r2() * w, y, .9); }
    // raised beds
    for (const [x0, x1] of [[160, 262], [282, 392]]) {
      c.fillStyle = '#8a5a34'; c.fillRect(x0, 262, x1 - x0, 20); c.fillStyle = '#6a4024'; c.fillRect(x0, 280, x1 - x0, 4);
      c.fillStyle = '#5a3a22'; c.fillRect(x0 + 3, 254, x1 - x0 - 6, 10);
      for (let x = x0 + 10; x < x1 - 6; x += 14) { C(c, x, 252, 6, '#4f9a44'); C(c, x - 3, 249, 4, '#6ab857'); }
      c.fillStyle = 'rgba(0,0,0,.2)'; for (let x = x0; x < x1; x += 20) c.fillRect(x, 262, 1, 18);
    }
  },
  cheese(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 300, '#0c1024', '#1a1f3e'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 300 - b.y0);
    c.strokeStyle = 'rgba(120,160,255,.08)'; c.lineWidth = 1;
    for (let y = 20; y < 300; y += 26) for (let x = -200 + ((y / 26) % 2) * 15; x < 600; x += 30) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); } c.closePath(); c.stroke(); }
    // screen
    RR(c, 40, 70, 320, 150, 14); c.fillStyle = '#060a18'; c.fill(); RR(c, 40, 70, 320, 150, 14); stk(c, '#3a4a7a', 4);
    c.fillStyle = 'rgba(80,200,255,.08)'; for (let y = 74; y < 218; y += 4) c.fillRect(44, y, 312, 1);
    c.fillStyle = '#ff4a5a'; c.font = '800 13px Unbounded, sans-serif'; c.textAlign = 'center'; c.fillText('СОВЕРШЕННО СЕКРЕТНО', 200, 98);
    c.fillStyle = '#e8f4ff'; c.font = '800 22px Unbounded, sans-serif'; c.fillText('ДЕЛО № 37-001', 200, 130);
    c.fillStyle = '#9fd8ff'; c.font = '700 11px Nunito, sans-serif'; c.fillText('Предмет: сыр с неизвестным компонентом', 200, 154);
    c.fillStyle = '#ffcf5a'; c.fillText('Опасность: критическая', 200, 172);
    RR(c, 110, 184, 180, 12, 6); c.fillStyle = '#1a2340'; c.fill(); RR(c, 110, 184, 168, 12, 6); c.fillStyle = LG(c, 110, 0, 290, 0, '#ffcf5a', '#ff4a5a'); c.fill();
    // floor
    perspFloor(c, b, 300, 200, 120, '#151a30', 'rgba(110,140,255,.14)', 12, 10);
    // counters
    for (const y of [362, 442, 522]) {
      c.fillStyle = LG(c, 0, y - 16, 0, y, '#c8d2e6', '#8a96b2'); c.fillRect(20, y - 16, 360, 16);
      c.fillStyle = LG(c, 0, y, 0, y + 22, '#4a5576', '#2a3150'); c.fillRect(20, y, 360, 22);
      c.fillStyle = '#5fe0ff'; c.fillRect(20, y + 2, 360, 1.5);
    }
  },
  final(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 200, '#141640', '#3b2a6a', '#b0507a', '#ff9a5a'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 210 - b.y0);
    stars(c, b.x0, b.y0, b.x1, 120, 160, 21, .9);
    C(c, 320, 60, 14, '#fff6d8'); C(c, 326, 56, 12, '#3b2a6a');
    C(c, 200, 196, 120, RG(c, 200, 196, 120, 'rgba(255,190,110,.6)', 'rgba(255,150,90,0)'));
    c.fillStyle = LG(c, 0, 188, 0, 224, '#5a3a7a', '#2a2050'); c.fillRect(b.x0, 188, b.x1 - b.x0, 36);
    c.fillStyle = 'rgba(255,200,120,.6)'; for (let i = 0; i < 12; i++) c.fillRect(200 - 30 + Math.sin(i) * 10 - i * 2, 192 + i * 2.6, 60 + i * 4, 1.2);
    c.fillStyle = '#1e1a3a'; c.beginPath(); c.moveTo(b.x0, 196); c.quadraticCurveTo(40, 168, 120, 192); c.lineTo(120, 200); c.lineTo(b.x0, 200); c.fill();
    for (const [x, h] of [[30, 60], [52, 80], [356, 70], [378, 90]]) E(c, x, 200 - h / 2, 8, h / 2, '#15122c');
    // terrace floor
    perspFloor(c, b, 224, 200, 60, '#7a4a52', 'rgba(40,10,30,.35)', 14, 12);
    c.fillStyle = LG(c, 0, 224, 0, b.y1, 'rgba(255,170,120,.12)', 'rgba(10,0,20,.45)'); c.fillRect(b.x0, 224, b.x1 - b.x0, b.y1 - 224);
    // pool
    poly(c, [[60, 246], [340, 246], [356, 318], [44, 318]]); c.fillStyle = '#e8dcd6'; c.fill();
    poly(c, [[68, 251], [332, 251], [346, 312], [54, 312]]); c.fillStyle = LG(c, 0, 251, 0, 312, '#3fe0f0', '#1a9ad0', '#0d5a9a'); c.fill();
    C(c, 200, 285, 140, RG(c, 200, 285, 140, 'rgba(90,240,255,.25)', 'rgba(90,240,255,0)'));
  }
};
const ANIM = {
  space(c, t) {
    const r = mulberry(99);
    for (let i = 0; i < 26; i++) { const x = 24 + r() * 352, y = 54 + r() * 222, p = r() * 6; if (x > 98 && x < 111 || x > 289 && x < 302 || Math.abs(x - 200) < 100 && Math.abs(y - 158) < 45) continue; twinkle(c, x, y, 1.6 + r() * 1.6, Math.max(0, Math.sin(t * 1.5 + p)) * .8); }
    c.save(); c.globalAlpha = .25 + .15 * Math.sin(t * .8); C(c, 200, 158, 70, RG(c, 200, 158, 70, 'rgba(255,200,140,.5)', 'rgba(255,200,140,0)')); c.restore();
    c.fillStyle = `rgba(95,224,255,${.35 + .25 * Math.sin(t * 3)})`; c.fillRect(-400, 299, 1200, 4);
  },
  villa(c, t) {
    c.save(); poly(c, [[58, 252], [342, 252], [358, 330], [42, 330]]); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.3;
    for (let j = 0; j < 7; j++) { const y = 258 + j * 11; c.beginPath(); for (let x = 40; x <= 360; x += 8) c.lineTo(x, y + Math.sin(x * .07 + t * 2 + j) * 2.2); c.stroke(); }
    for (let i = 0; i < 10; i++) { const x = 70 + i * 30 + Math.sin(t + i) * 6, y = 270 + (i % 4) * 14; twinkle(c, x, y, 2.4, .5 + .5 * Math.sin(t * 3 + i)); }
    c.restore();
  },
  garden(c, t) {
    for (let i = 0; i < 3; i++) {
      const x = (t * 22 + i * 140) % 520 - 60, y = 240 + Math.sin(t * 2 + i * 2) * 30 + i * 40;
      const f = Math.abs(Math.sin(t * 14 + i));
      c.save(); c.translate(x, y);
      E(c, -3, 0, 4, 6 * f + 1, ['#ffd23f', '#ff9ad0', '#ffffff'][i], .4); E(c, 3, 0, 4, 6 * f + 1, ['#ffd23f', '#ff9ad0', '#ffffff'][i], -.4); C(c, 0, 0, 1.2, '#3a2a10');
      c.restore();
    }
  },
  cheese(c, t) {
    c.fillStyle = `rgba(255,74,90,${.5 + .5 * Math.sin(t * 4)})`; C(c, 66, 92, 4);
    c.fillStyle = 'rgba(80,200,255,.06)'; const y = 74 + (t * 40) % 144; c.fillRect(44, y, 312, 6);
  },
  final(c, t) {
    for (let i = 0; i < 18; i++) { const r = mulberry(i + 3); twinkle(c, -40 + r() * 480, 10 + r() * 110, 1.6 + r() * 1.4, Math.max(0, Math.sin(t * 1.3 + i))); }
    // string lights
    c.strokeStyle = 'rgba(40,20,30,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-60, 150); c.quadraticCurveTo(100, 190, 200, 160); c.quadraticCurveTo(300, 190, 460, 150); c.stroke();
    for (let i = 0; i <= 20; i++) {
      const p = i / 20, x = -60 + p * 520; let y;
      if (p < .5) { const q = p * 2; y = (1 - q) * (1 - q) * 150 + 2 * (1 - q) * q * 190 + q * q * 160; } else { const q = (p - .5) * 2; y = (1 - q) * (1 - q) * 160 + 2 * (1 - q) * q * 190 + q * q * 150; }
      const a = .7 + .3 * Math.sin(t * 3 + i * 1.7);
      C(c, x, y + 4, 9, RG(c, x, y + 4, 9, `rgba(255,210,120,${a * .5})`, 'rgba(255,210,120,0)')); C(c, x, y + 4, 2.4, `rgba(255,230,160,${a})`);
    }
    c.save(); poly(c, [[68, 251], [332, 251], [346, 312], [54, 312]]); c.clip(); c.strokeStyle = 'rgba(200,255,255,.35)';
    for (let j = 0; j < 5; j++) { const y = 258 + j * 12; c.beginPath(); for (let x = 50; x <= 350; x += 8) c.lineTo(x, y + Math.sin(x * .06 + t * 1.6 + j) * 2); c.stroke(); }
    c.restore();
  }
};
