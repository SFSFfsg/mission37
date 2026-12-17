'use strict';
/* ================= ART: everything is painted procedurally ================= */
const TAU = Math.PI * 2;
const SK = { l: '#ffe3cf', m: '#f5c3a3', d: '#d99677' };

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function E(c, x, y, rx, ry, f, r) { c.beginPath(); c.ellipse(x, y, Math.max(.01, Math.abs(rx)), Math.max(.01, Math.abs(ry)), r || 0, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } }
function C(c, x, y, r, f) { E(c, x, y, r, r, f); }
function RR(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function LG(c, x0, y0, x1, y1, ...s) { const g = c.createLinearGradient(x0, y0, x1, y1); const n = s.length - 1; s.forEach((col, i) => g.addColorStop(i / n, col)); return g; }
function RG(c, x, y, r, ...s) { const g = c.createRadialGradient(x, y, 0, x, y, r); const n = s.length - 1; s.forEach((col, i) => g.addColorStop(i / n, col)); return g; }
function RGf(c, x, y, r, fx, fy, ...s) { const g = c.createRadialGradient(fx, fy, 0, x, y, r); const n = s.length - 1; s.forEach((col, i) => g.addColorStop(i / n, col)); return g; }
function stk(c, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function shade(c, x, y, rx, ry, a) {
  a = a == null ? .3 : a; c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(20,12,30,${a})`); g.addColorStop(.55, `rgba(20,12,30,${a * .55})`); g.addColorStop(1, 'rgba(20,12,30,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
}
function poly(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function twinkle(c, x, y, r, a) {
  c.save(); c.globalAlpha = a; c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  C(c, x, y, r * .35, 'rgba(255,255,230,.9)'); c.restore();
}

/* ---------- eyes ---------- */
function eye(c, x, y, r, ir, o) {
  o = o || {};
  if ((o.blink || 0) > .5) {
    c.beginPath(); c.moveTo(x - r * 1.1, y); c.quadraticCurveTo(x, y + r * .75, x + r * 1.1, y); stk(c, '#2a160c', r * .32);
    if (o.lash) { c.beginPath(); c.moveTo(x + r * 1.05 * (o.side || 1), y); c.lineTo(x + r * 1.45 * (o.side || 1), y - r * .3); stk(c, '#2a160c', r * .22); }
    return;
  }
  E(c, x, y, r * 1.08, r * 1.25, '#fffdfb');
  c.save(); E(c, x, y, r * 1.08, r * 1.25); c.clip();
  const lx = (o.look || 0) * r * .32, ly = (o.lookY || 0) * r * .25;
  C(c, x + lx, y + r * .12 + ly, r * .9, RGf(c, x + lx, y + r * .12 + ly, r * .9, x + lx - r * .1, y + r * .45 + ly, ir[0], ir[1], ir[2]));
  C(c, x + lx, y + r * .12 + ly, r * .46, '#120805');
  C(c, x + lx - r * .33, y - r * .22 + ly, r * .27, '#fff');
  C(c, x + lx + r * .32, y + r * .4 + ly, r * .12, 'rgba(255,255,255,.85)');
  c.fillStyle = 'rgba(90,40,25,.16)'; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 1.15);
  c.restore();
  c.beginPath(); c.ellipse(x, y + r * .05, r * 1.12, r * 1.3, 0, Math.PI * 1.06, Math.PI * 1.94); stk(c, '#24120a', r * (o.lash ? .36 : .24));
  if (o.lash) {
    const sd = o.side || 1;
    c.beginPath(); c.moveTo(x + sd * r * .95, y - r * .7); c.quadraticCurveTo(x + sd * r * 1.35, y - r * .95, x + sd * r * 1.55, y - r * .85); stk(c, '#24120a', r * .26);
  }
}
function blush(c, x, y, r, a) { C(c, x, y, r, RG(c, x, y, r, `rgba(255,110,110,${a})`, 'rgba(255,110,110,0)')); }

/* ---------- HEROINE ---------- */
const HERO_IRIS = ['#c98d55', '#7b4320', '#3a1b0b'];
const HAIR = { l: '#8a5638', m: '#5a321f', d: '#2f1a10' };
const OUTFITS = {
  casual: { top: ['#ffffff', '#e6ebf1'], legs: '#5f78a8', shoe: '#f3f3f3', leaf: true },
  captain: { top: ['#3d4c78', '#1d2645'], sleeve: '#2f3b62', legs: '#222b48', shoe: '#14141c', captain: true },
  villa: { dress: ['#f48f72', '#d65a47'], shoe: '#c99a6b', glasses: true },
  garden: { top: ['#f6f1e2', '#ddd5bd'], sleeve: '#efe8d4', legs: '#6c6a4a', shoe: '#3f7f49', hat: true, glove: '#f2c64b', apron: ['#79a964', '#4f7d3e'] },
  lab: { top: ['#ffffff', '#dbe3ec'], sleeve: '#f2f5f8', legs: '#2c3142', shoe: '#1a1a22', coat: true, goggles: true }
};

function heroTorso(c) {
  c.beginPath(); c.moveTo(-13, -63.5);
  c.quadraticCurveTo(-16.5, -62, -15.5, -55); c.lineTo(-13.2, -30); c.quadraticCurveTo(0, -27, 13.2, -30);
  c.lineTo(15.5, -55); c.quadraticCurveTo(16.5, -62, 13, -63.5); c.quadraticCurveTo(0, -57, -13, -63.5); c.closePath();
}

function drawHeroine(c, x, y, s, o) {
  o = o || {};
  const t = o.t || 0, of = OUTFITS[o.outfit || 'casual'];
  const mv = !!o.moving, wp = o.walk || 0, glam = !!o.glam;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  if (!o.noShadow) shade(c, 0, 0, 22, 6, .34);
  const bob = mv ? -Math.abs(Math.sin(wp)) * 2.2 : Math.sin(t * 2.1) * .6;
  const sw = mv ? Math.sin(wp) : 0;
  c.translate(0, bob);
  // legs
  for (const sd of [-1, 1]) {
    const lift = mv ? Math.max(0, sd * sw) * 3 : 0;
    const lc = of.dress ? SK.m : of.legs;
    if (of.dress) { RR(c, sd * 5 - 2.6, -24, 5.2, 22 - lift, 2.5); c.fillStyle = LG(c, -8, 0, 8, 0, SK.m, SK.d); c.fill(); }
    else { RR(c, sd * 5.4 - 3.6, -33, 7.2, 30 - lift, 3); c.fillStyle = lc; c.fill(); }
    E(c, sd * 5.6, -3 - lift, 5.2, 3.2, of.shoe);
    if (of.hat) { RR(c, sd * 5.4 - 4, -13 - lift, 8, 11, 2.5); c.fillStyle = of.shoe; c.fill(); }
  }
  // back hair
  const hl = glam ? -34 : -43, hs = Math.sin(t * 1.6) * (glam ? 2.6 : 1.2), hw = glam ? 31 : 28;
  if (!o.towel) {
    c.beginPath(); c.moveTo(0, -110);
    c.bezierCurveTo(-22, -111, -hw - 1, -96, -hw, -80);
    c.bezierCurveTo(-hw, -66, -hw - 2 + hs, -56, -hw + 1 + hs, hl);
    c.quadraticCurveTo(-18 + hs, hl + 5, -10, hl - 1); c.lineTo(10, hl - 1);
    c.quadraticCurveTo(18 + hs, hl + 5, hw - 1 + hs, hl);
    c.bezierCurveTo(hw + 2 + hs, -56, hw, -66, hw, -80);
    c.bezierCurveTo(hw + 1, -96, 22, -111, 0, -110); c.closePath();
    c.fillStyle = LG(c, 0, -110, 0, hl, HAIR.m, glam ? '#3a2014' : HAIR.d); c.fill();
  }
  // neck
  RR(c, -3.9, -71, 7.8, 10, 3); c.fillStyle = LG(c, 0, -71, 0, -61, SK.d, SK.m); c.fill();
  // body
  if (of.dress) {
    c.beginPath(); c.moveTo(-11.5, -62); c.quadraticCurveTo(-14, -52, -11, -44); c.quadraticCurveTo(-17, -30, -20, -15);
    c.quadraticCurveTo(0, -10, 20, -15); c.quadraticCurveTo(17, -30, 11, -44); c.quadraticCurveTo(14, -52, 11.5, -62);
    c.quadraticCurveTo(0, -55, -11.5, -62); c.closePath();
    c.fillStyle = LG(c, -18, -60, 18, -14, of.dress[0], of.dress[1]); c.fill();
    c.save(); c.clip(); const r = mulberry(7);
    for (let i = 0; i < 16; i++) { const fx = -18 + r() * 36, fy = -60 + r() * 46; for (let k = 0; k < 5; k++) C(c, fx + Math.cos(k * 1.26) * 1.6, fy + Math.sin(k * 1.26) * 1.6, 1.1, 'rgba(255,245,230,.9)'); C(c, fx, fy, .8, '#ffd36a'); }
    c.restore();
    c.beginPath(); c.moveTo(-9, -62.5); c.lineTo(-10.5, -67); c.moveTo(9, -62.5); c.lineTo(10.5, -67); stk(c, of.dress[1], 1.6);
  } else {
    heroTorso(c); c.fillStyle = LG(c, -15, -64, 15, -30, of.top[0], of.top[1]); c.fill();
    if (of.leaf) {
      c.save(); heroTorso(c); c.clip(); const r = mulberry(3);
      for (let i = 0; i < 14; i++) { const lx = -14 + r() * 28, ly = -60 + r() * 30, a = r() * TAU; E(c, lx, ly, 3.2, 1.3, i % 3 ? '#5f9e5a' : '#3f7d43', a); }
      c.restore();
      c.beginPath(); c.moveTo(-10, -62.5); c.lineTo(-11, -67); c.moveTo(10, -62.5); c.lineTo(11, -67); stk(c, '#f4f4f4', 1.5);
    }
    if (of.captain) {
      c.save(); heroTorso(c); c.clip();
      c.fillStyle = '#e9edf5'; c.fillRect(-15, -64, 30, 6);
      c.fillStyle = of.top[1]; c.beginPath(); c.moveTo(-6, -64); c.lineTo(0, -57); c.lineTo(6, -64); c.fill();
      c.fillStyle = '#ff8a3d'; c.fillRect(-15, -38, 30, 2.4);
      c.restore();
      C(c, 7.5, -50, 4.2, LG(c, 4, -54, 11, -46, '#ffd27a', '#e88a2c'));
      c.fillStyle = '#2a1a05'; c.font = 'bold 4.4px sans-serif'; c.textAlign = 'center'; c.fillText('37', 7.5, -48.4);
    }
    if (of.apron) {
      RR(c, -10, -55, 20, 27, 3); c.fillStyle = LG(c, -10, -55, 10, -28, of.apron[0], of.apron[1]); c.fill();
      RR(c, -5, -42, 10, 6, 1.5); c.fillStyle = 'rgba(0,0,0,.15)'; c.fill();
      c.beginPath(); c.moveTo(-8, -55); c.lineTo(-11, -63); c.moveTo(8, -55); c.lineTo(11, -63); stk(c, of.apron[1], 1.8);
    }
    if (of.coat) {
      c.beginPath(); c.moveTo(-13.2, -31); c.lineTo(-15, -15); c.lineTo(-3, -15); c.lineTo(-1, -31); c.closePath(); c.fillStyle = '#eef2f6'; c.fill();
      c.beginPath(); c.moveTo(13.2, -31); c.lineTo(15, -15); c.lineTo(3, -15); c.lineTo(1, -31); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-6, -63); c.lineTo(-1, -46); c.lineTo(-1, -30); c.moveTo(6, -63); c.lineTo(1, -46); stk(c, '#b9c4d2', 1);
      RR(c, 4, -50, 6, 4, 1); c.fillStyle = '#4aa3ff'; c.fill();
    }
  }
  // arms
  for (const sd of [-1, 1]) {
    const raise = o.glass && sd === 1, pick = o.pick && sd === 1;
    const swing = mv ? -sd * sw * 4 : 0;
    let ex = sd * 17, ey = -48, hx = sd * 17.5, hy = -36 + swing;
    if (raise) { ex = 21; ey = -50; hx = 17; hy = -63; }
    if (pick) { ex = 22; ey = -60; hx = 24 + Math.sin(t * 14) * 2; hy = -70; }
    c.beginPath(); c.moveTo(sd * 13.5, -61); c.quadraticCurveTo(ex, ey, hx, hy);
    stk(c, of.sleeve || SK.m, 6.4);
    C(c, hx, hy, 3.4, of.glove || SK.m);
    if (raise) drawFlute(c, hx + 1, hy + 2, 1);
  }
  // head
  const hy0 = -84;
  E(c, 0, hy0, 21.8, 23, RGf(c, 0, hy0, 27, -7, hy0 - 8, SK.l, SK.m, SK.d));
  // soft jaw shadow on neck
  // face
  const bl = o.blink || 0;
  eye(c, -8.6, hy0 + 2, 5, HERO_IRIS, { blink: bl, look: o.look, lash: true, side: -1 });
  eye(c, 8.6, hy0 + 2, 5, HERO_IRIS, { blink: bl, look: o.look, lash: true, side: 1 });
  c.beginPath(); c.moveTo(-13.6, hy0 - 6); c.quadraticCurveTo(-9, hy0 - 9.4, -3.8, hy0 - 7.2); stk(c, '#3b2216', 1.9);
  c.beginPath(); c.moveTo(13.6, hy0 - 6); c.quadraticCurveTo(9, hy0 - 9.4, 3.8, hy0 - 7.2); stk(c, '#3b2216', 1.9);
  c.beginPath(); c.moveTo(-.6, hy0 + 5); c.quadraticCurveTo(-2.6, hy0 + 10, .6, hy0 + 10.4); stk(c, 'rgba(165,90,65,.55)', 1.1);
  E(c, -.4, hy0 + 6, .9, 2, 'rgba(255,255,255,.35)');
  blush(c, -13, hy0 + 9, 5.5, .36); blush(c, 13, hy0 + 9, 5.5, .36);
  const fr = mulberry(11); c.fillStyle = 'rgba(160,90,60,.28)';
  for (let i = 0; i < 9; i++) { C(c, (fr() - .5) * 18, hy0 + 6 + fr() * 6, .45); }
  const m = o.mouth || 'smile';
  if (m === 'open' || m === 'laugh') {
    c.beginPath(); c.moveTo(-6, hy0 + 13); c.quadraticCurveTo(0, hy0 + 22, 6, hy0 + 13); c.quadraticCurveTo(0, hy0 + 14.5, -6, hy0 + 13); c.fillStyle = '#7a2632'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-6, hy0 + 12, 12, 3); C(c, 0, hy0 + 20, 3, '#e86b7a'); c.restore();
  } else if (m === 'o') {
    E(c, 0, hy0 + 15, 2.6, 3.2, '#7a2632');
  } else {
    c.beginPath(); c.moveTo(-6.2, hy0 + 13.4); c.quadraticCurveTo(0, hy0 + 18.6, 6.2, hy0 + 13.4); c.quadraticCurveTo(0, hy0 + 15.4, -6.2, hy0 + 13.4);
    c.fillStyle = '#c9605e'; c.fill();
    c.beginPath(); c.moveTo(-6.2, hy0 + 13.4); c.quadraticCurveTo(0, hy0 + 15.6, 6.2, hy0 + 13.4); stk(c, '#a2464a', .8);
    E(c, 0, hy0 + 16.6, 2.4, .7, 'rgba(255,255,255,.25)');
  }
  // front hair
  if (o.towel) {
    c.beginPath(); c.moveTo(-23, hy0 - 2); c.bezierCurveTo(-28, hy0 - 30, 26, hy0 - 34, 23, hy0 - 2);
    c.bezierCurveTo(12, hy0 - 14, -12, hy0 - 14, -23, hy0 - 2); c.fillStyle = LG(c, 0, hy0 - 34, 0, hy0, '#ffffff', '#f3c6d4'); c.fill();
    E(c, 6, hy0 - 30, 12, 9, '#fde3ec', -.4);
    c.beginPath(); c.moveTo(-18, hy0 - 12); c.quadraticCurveTo(0, hy0 - 22, 18, hy0 - 12); stk(c, 'rgba(220,150,175,.6)', 1.2);
  } else {
    const hg = LG(c, -24, hy0 - 26, 24, hy0 + 30, HAIR.l, HAIR.m, HAIR.d);
    c.beginPath(); c.moveTo(3, hy0 - 24.5);
    c.bezierCurveTo(-12, hy0 - 24.5, -25, hy0 - 15, -24, hy0 + 5);
    c.bezierCurveTo(-24, hy0 + 18, -22 + hs * .6, hy0 + 28, -20 + hs, hy0 + (glam ? 46 : 38));
    c.lineTo(-15 + hs, hy0 + (glam ? 42 : 34));
    c.bezierCurveTo(-16, hy0 + 22, -18, hy0 + 12, -17.5, hy0 + 3);
    c.bezierCurveTo(-15.5, hy0 - 9, -6, hy0 - 15, 3, hy0 - 17); c.closePath(); c.fillStyle = hg; c.fill();
    c.beginPath(); c.moveTo(3, hy0 - 24.5);
    c.bezierCurveTo(16, hy0 - 24.5, 26, hy0 - 15, 25, hy0 + 3);
    c.bezierCurveTo(25, hy0 + 18, 23 + hs * .6, hy0 + 28, 21 + hs, hy0 + (glam ? 46 : 38));
    c.lineTo(16 + hs, hy0 + (glam ? 42 : 34));
    c.bezierCurveTo(17, hy0 + 22, 18.5, hy0 + 12, 17.5, hy0 + 3);
    c.bezierCurveTo(15, hy0 - 7, 9, hy0 - 13, 3, hy0 - 17); c.closePath(); c.fillStyle = hg; c.fill();
    // side-swept fringe
    c.beginPath(); c.moveTo(5, hy0 - 21); c.bezierCurveTo(-6, hy0 - 17, -14, hy0 - 9, -18.5, hy0 + 1);
    c.bezierCurveTo(-12, hy0 - 6, -4, hy0 - 11, 7, hy0 - 14); c.closePath(); c.fillStyle = hg; c.fill();
    // highlights
    c.globalAlpha = glam ? .75 : .4;
    c.beginPath(); c.moveTo(-4, hy0 - 22); c.bezierCurveTo(-15, hy0 - 19, -21, hy0 - 9, -21, hy0 + 6); stk(c, '#c08a62', glam ? 2.2 : 1.4);
    c.beginPath(); c.moveTo(10, hy0 - 21); c.bezierCurveTo(19, hy0 - 16, 22, hy0 - 6, 22, hy0 + 8); stk(c, '#b07a55', glam ? 2 : 1.2);
    c.beginPath(); c.moveTo(-20 + hs, hy0 + 14); c.quadraticCurveTo(-20, hy0 + 26, -18 + hs, hy0 + 34); stk(c, '#a06a48', 1);
    c.globalAlpha = 1;
    if (glam) { c.globalAlpha = .5 + .3 * Math.sin(t * 3); c.beginPath(); c.ellipse(0, hy0 - 12, 18, 9, 0, Math.PI * 1.1, Math.PI * 1.9); stk(c, '#ffe9d6', 1.6); c.globalAlpha = 1; }
  }
  if (of.glasses && !o.towel) {
    for (const sd of [-1, 1]) { RR(c, sd * 9 - 6, hy0 - 25, 12, 7, 3.5); c.fillStyle = LG(c, 0, hy0 - 25, 0, hy0 - 18, '#3a2a30', '#120c10'); c.fill(); }
    c.beginPath(); c.moveTo(-3, hy0 - 22); c.lineTo(3, hy0 - 22); stk(c, '#d9a441', 1.2);
    E(c, -11, hy0 - 23, 2, 1, 'rgba(255,255,255,.5)');
  }
  if (of.hat) {
    E(c, 0, hy0 - 17, 36, 9, LG(c, 0, hy0 - 26, 0, hy0 - 8, '#f6dc8f', '#d8b25a'));
    c.beginPath(); c.moveTo(-17, hy0 - 18); c.bezierCurveTo(-17, hy0 - 40, 17, hy0 - 40, 17, hy0 - 18); c.closePath(); c.fillStyle = LG(c, -17, 0, 17, 0, '#f8e3a3', '#d9b35c'); c.fill();
    c.beginPath(); c.moveTo(-17, hy0 - 21); c.quadraticCurveTo(0, hy0 - 17, 17, hy0 - 21); stk(c, '#5f9e5a', 3.2);
    C(c, 12, hy0 - 21, 2.6, '#ff6f91');
  }
  if (of.goggles && !o.towel) {
    c.beginPath(); c.moveTo(-24, hy0 - 12); c.quadraticCurveTo(0, hy0 - 22, 24, hy0 - 12); stk(c, '#3b4a66', 2.5);
    for (const sd of [-1, 1]) { E(c, sd * 8, hy0 - 18, 6.5, 5, 'rgba(140,220,255,.85)'); c.beginPath(); c.ellipse(sd * 8, hy0 - 18, 6.5, 5, 0, 0, TAU); stk(c, '#2a3550', 1.5); }
  }
  if (of.captain) { // headset
    c.beginPath(); c.moveTo(-23, hy0 + 2); c.quadraticCurveTo(-21, hy0 + 14, -9, hy0 + 15); stk(c, '#20283d', 1.4); C(c, -8.5, hy0 + 15, 1.6, '#ff8a3d');
  }
  if (glam) for (let i = 0; i < 4; i++) { const a = t * 1.3 + i * 1.57; twinkle(c, Math.cos(a) * 34, hy0 - 6 + Math.sin(a * 1.3) * 22, 3 + Math.sin(t * 5 + i) * 1.3, .85); }
  c.restore();
}

function drawFlute(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-3, -16); c.lineTo(3, -16); c.lineTo(1.6, -4); c.lineTo(-1.6, -4); c.closePath();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); stk(c, 'rgba(255,255,255,.9)', .6);
  c.beginPath(); c.moveTo(-2.6, -13); c.lineTo(2.6, -13); c.lineTo(1.6, -4.5); c.lineTo(-1.6, -4.5); c.closePath(); c.fillStyle = 'rgba(255,214,110,.92)'; c.fill();
  c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 3); stk(c, 'rgba(255,255,255,.9)', .8); E(c, 0, 3, 3, .9, 'rgba(255,255,255,.85)');
  C(c, -.6, -9, .45, '#fff'); C(c, .7, -7, .35, '#fff'); C(c, 0, -11, .35, '#fff');
  c.restore();
}

/* ---------- KIDS ---------- */
const KID_IRIS = ['#a3825d', '#5e4128', '#2a1b0f'];
function drawKid(c, x, y, s, who, o) {
  o = o || {};
  const D = who === 'danya', t = o.t || 0, mv = !!o.moving, wp = o.walk || 0;
  const r = D ? 19 : 17.5, hy = D ? -61 : -48, tt = D ? -44 : -33, tb = D ? -19 : -13;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  shade(c, 0, 0, D ? 17 : 15, 5, .32);
  const bob = mv ? -Math.abs(Math.sin(wp)) * 2.4 : (o.jump ? -Math.abs(Math.sin(t * 8)) * 8 : Math.sin(t * 2.6) * .5);
  const sw = mv ? Math.sin(wp) : 0;
  c.translate(0, bob);
  // legs
  for (const sd of [-1, 1]) {
    const lift = mv ? Math.max(0, sd * sw) * 3 : 0;
    if (D) { RR(c, sd * 5 - 3.5, tb - 2, 7, -tb - 1 - lift, 3); c.fillStyle = LG(c, -8, 0, 8, 0, '#d4dee8', '#b4c1cf'); c.fill(); E(c, sd * 5.4, -3 - lift, 5.4, 3.3, '#d7363b'); E(c, sd * 5.4, -1.6 - lift, 5.4, 1.4, '#fff'); }
    else { RR(c, sd * 4.6 - 3.4, tb - 1, 6.8, -tb - lift, 3); c.fillStyle = '#272c48'; c.fill(); E(c, sd * 4.8, -2.8 - lift, 4.8, 3, '#a2a9b3'); E(c, sd * 4.8, -1.5 - lift, 4.8, 1.2, '#e9ecef'); }
  }
  // torso
  const sh = D ? 12 : 11.5, bw = D ? 13.5 : 13;
  c.beginPath(); c.moveTo(-sh, tt); c.quadraticCurveTo(-sh - 3, tt + 2, -bw, tb); c.quadraticCurveTo(0, tb + 3, bw, tb); c.quadraticCurveTo(sh + 3, tt + 2, sh, tt); c.quadraticCurveTo(0, tt - 3, -sh, tt); c.closePath();
  if (D) { c.fillStyle = LG(c, -14, tt, 14, tb, '#3aa196', '#1f6d66'); c.fill(); }
  else {
    c.save(); c.clip();
    c.fillStyle = LG(c, 0, tt, 0, tb, '#f6f0aa', '#efe596'); c.fillRect(-16, tt - 4, 32, 30);
    c.fillStyle = '#fbfaf2'; c.fillRect(-16, tt + 9, 32, 4);
    c.fillStyle = '#b87553'; c.fillRect(-16, tt + 13, 32, 10);
    c.restore();
    c.beginPath(); c.moveTo(0, tt - 1); c.lineTo(0, tb + 1); stk(c, '#ff5a2a', 1.6);
  }
  if (D) {
    c.beginPath(); c.moveTo(0, tt - 1); c.lineTo(0, tb + 1); stk(c, '#17524d', 1);
    RR(c, -10, tt + 10, 7, 5, 1.5); c.fillStyle = 'rgba(0,0,0,.14)'; c.fill(); RR(c, 3, tt + 10, 7, 5, 1.5); c.fill();
    c.beginPath(); c.moveTo(-4, tt - 1); c.lineTo(0, tt + 4); c.lineTo(4, tt - 1); c.fillStyle = '#f4f6f8'; c.fill();
    c.beginPath(); c.moveTo(-sh - 1, tt + 1); c.quadraticCurveTo(0, tt - 7, sh + 1, tt + 1); stk(c, '#2a8a80', 3.4);
  }
  // arms
  for (const sd of [-1, 1]) {
    const swing = mv ? -sd * sw * 3.5 : 0;
    let hx = sd * (sh + 3.5), hyy = tb - 2 + swing, ex = sd * (sh + 4), ey = tt + 9;
    if (o.lens && sd === 1) { hx = 17; hyy = tt + 2; ex = 17; ey = tt + 10; }
    if (o.point && sd === 1) { hx = 19; hyy = tt - 4; ex = 16; ey = tt + 4; }
    if (o.armsUp) { hx = sd * 15; hyy = tt - 14; ex = sd * 16; ey = tt - 2; }
    c.beginPath(); c.moveTo(sd * (sh - 1), tt + 2); c.quadraticCurveTo(ex, ey, hx, hyy); stk(c, D ? '#2c9187' : '#f2eba0', D ? 6 : 5.6);
    C(c, hx, hyy, 3, SK.m);
    if (o.lens && sd === 1) {
      c.beginPath(); c.moveTo(hx, hyy); c.lineTo(hx + 5, hyy - 6); stk(c, '#6b4a2a', 2.2);
      C(c, hx + 9, hyy - 11, 6.5, 'rgba(190,235,255,.55)'); c.beginPath(); c.arc(hx + 9, hyy - 11, 6.5, 0, TAU); stk(c, '#c9a25a', 1.8);
      C(c, hx + 7, hyy - 13, 1.6, 'rgba(255,255,255,.8)');
    }
  }
  // head
  if (!D) dimaHair(c, hy, r, true);
  if (!D) { C(c, -r + .5, hy + 3, 3.6, SK.m); C(c, r - .5, hy + 3, 3.6, SK.m); }
  E(c, 0, hy, r, r * 1.02, RGf(c, 0, hy, r * 1.25, -6, hy - 7, SK.l, SK.m, SK.d));
  const bl = o.blink || 0;
  const er = D ? 4.6 : 4.8;
  eye(c, -7, hy + 2.5, er, KID_IRIS, { blink: bl, look: o.look });
  eye(c, 7, hy + 2.5, er, KID_IRIS, { blink: bl, look: o.look });
  c.beginPath(); c.moveTo(-11, hy - 4.5); c.quadraticCurveTo(-7, hy - 6.8, -3.5, hy - 5); stk(c, D ? '#a07a4a' : '#d6b06a', 1.5);
  c.beginPath(); c.moveTo(11, hy - 4.5); c.quadraticCurveTo(7, hy - 6.8, 3.5, hy - 5); stk(c, D ? '#a07a4a' : '#d6b06a', 1.5);
  E(c, 0, hy + 8, 2.2, 1.6, 'rgba(200,110,90,.45)'); E(c, -.5, hy + 7.4, .8, .5, 'rgba(255,255,255,.5)');
  blush(c, -11, hy + 9, 5, .45); blush(c, 11, hy + 9, 5, .45);
  const mo = o.mouth || (D ? 'smirk' : 'smile');
  if (mo === 'open') { E(c, 0, hy + 13, 3.6, 3.4, '#7a2632'); c.save(); E(c, 0, hy + 13, 3.6, 3.4); c.clip(); C(c, 0, hy + 16, 2.6, '#e86b7a'); c.fillStyle = '#fff'; c.fillRect(-3, hy + 9.5, 6, 1.5); c.restore(); }
  else if (mo === 'smirk') { c.beginPath(); c.moveTo(-4.5, hy + 12); c.quadraticCurveTo(0, hy + 14.5, 5, hy + 11); stk(c, '#a34a4a', 1.4); }
  else if (mo === 'sleep') { c.beginPath(); c.moveTo(-2, hy + 13); c.quadraticCurveTo(0, hy + 14, 2, hy + 13); stk(c, '#a34a4a', 1.1); }
  else { c.beginPath(); c.moveTo(-4.5, hy + 11.5); c.quadraticCurveTo(0, hy + 16, 4.5, hy + 11.5); c.quadraticCurveTo(0, hy + 13.2, -4.5, hy + 11.5); c.fillStyle = '#b8505a'; c.fill(); }
  // hair
  if (D) danyaHair(c, hy, r); else dimaHair(c, hy, r, false);
  c.restore();
}
function danyaHair(c, hy, r) {
  c.beginPath(); c.moveTo(-r - 1.5, hy + 6);
  c.bezierCurveTo(-r - 5, hy - r - 8, r + 5, hy - r - 9, r + 1.5, hy + 6);
  c.quadraticCurveTo(r - 1, hy + 1, r - 3, hy - 3);
  c.quadraticCurveTo(r - 6, hy - 6, r - 9, hy - 4);
  c.quadraticCurveTo(8, hy - 9, 4, hy - 5); c.quadraticCurveTo(1, hy - 10, -3, hy - 6);
  c.quadraticCurveTo(-7, hy - 10, -10, hy - 5); c.quadraticCurveTo(-13, hy - 8, -r + 3, hy - 2);
  c.quadraticCurveTo(-r, hy + 2, -r - 1.5, hy + 6); c.closePath();
  c.fillStyle = LG(c, -r, hy - r - 6, r, hy + 6, '#e3c48a', '#c39b5e', '#9c7642'); c.fill();
  c.globalAlpha = .55;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 4, hy - r - 3); c.quadraticCurveTo(i * 5.5, hy - 12, i * 4.2 - 2, hy - 6); stk(c, i % 2 ? '#f3dfaa' : '#a88050', .9); }
  c.globalAlpha = 1;
}
function dimaHair(c, hy, r, back) {
  const cols = ['#f8e6a2', '#eec866', '#f4d57f', '#e5b955'];
  const curl = (x, y, rr, col) => { C(c, x, y, rr, col); c.beginPath(); c.arc(x, y, rr * .55, Math.PI * .2, Math.PI * 1.6); stk(c, 'rgba(200,150,60,.6)', .8); C(c, x - rr * .3, y - rr * .32, rr * .27, 'rgba(255,252,225,.85)'); };
  if (back) { // curly mass behind the head
    E(c, 0, hy - 3, r * 1.08, r * .98, '#e2b752');
    let i = 0; for (let a = Math.PI * .7; a <= Math.PI * 2.31; a += .27, i++) curl(Math.cos(a) * r * 1.08, hy - 2 + Math.sin(a) * r * 1.0, 5.4, cols[i % 4]);
    return;
  }
  // fringe: only above the brows (face stays visible)
  c.save(); c.beginPath(); c.rect(-r - 8, hy - r - 14, 2 * r + 16, r + 14 - 9.5); c.clip();
  E(c, 0, hy - 4, r * 1.01, r * .95, '#ebc566'); c.restore();
  let i = 0; for (let a = Math.PI * 1.08; a <= Math.PI * 1.93; a += .24, i++) curl(Math.cos(a) * r * .9, hy - 3 + Math.sin(a) * r * .95, 4.8, cols[i % 4]);
  for (let k = -2; k <= 2; k++) curl(k * 5.4, hy - 12.2 + Math.abs(k) * .9, 3.9, cols[(k + 6) % 4]);
  for (const sd of [-1, 1]) { curl(sd * (r + .5), hy - 4, 4.2, cols[1]); curl(sd * (r + 1.5), hy + 2, 3.4, cols[2]); }
}

/* ---------- EMMA (brown maltipoo) ---------- */
const EM = { b: '#8b5637', l: '#b0784f', d: '#5c341d' };
function fluff(c, x, y, rx, ry, n, base, seed) {
  E(c, x, y, rx, ry, base);
  const r = mulberry(seed || 5);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, px = x + Math.cos(a) * rx * .92, py = y + Math.sin(a) * ry * .92, rr = Math.min(rx, ry) * (.32 + r() * .14);
    C(c, px, py, rr, i % 2 ? EM.b : EM.l);
    c.beginPath(); c.arc(px, py, rr * .55, a, a + 3.6); stk(c, 'rgba(70,35,15,.45)', .7);
  }
}
function drawEmma(c, x, y, s, o) {
  o = o || {};
  const t = o.t || 0, mv = !!o.moving, wp = o.walk || 0;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s);
  shade(c, 0, 0, 20, 5, .32);
  if (o.sleep) {
    fluff(c, 0, -11, 19, 11, 16, EM.b, 9);
    fluff(c, -14, -14, 7, 6, 8, EM.l, 4);
    fluff(c, 10, -10, 9.5, 8.5, 10, EM.b, 2);
    E(c, 5, -11, 4.5, 7.5, EM.d, .6);
    E(c, 16, -8, 4.5, 3.4, EM.l); C(c, 19.5, -8.5, 1.9, '#1a100a');
    c.beginPath(); c.moveTo(9, -12); c.quadraticCurveTo(11, -10.5, 13, -12); stk(c, '#1a100a', .9);
    c.restore(); return;
  }
  const sn = o.sniff ? (2.5 + Math.sin(t * 18) * .8) : 0;
  const bob = mv ? -Math.abs(Math.sin(wp * 1.2)) * 2 : 0;
  c.translate(0, bob);
  for (let i = 0; i < 4; i++) {
    const lx = [-11, -5, 6, 12][i], lift = mv ? Math.max(0, Math.sin(wp * 1.2 + i * 1.6)) * 2.5 : 0;
    RR(c, lx - 2.6, -10, 5.2, 9 - lift, 2.4); c.fillStyle = i % 2 ? EM.d : EM.b; c.fill(); E(c, lx, -1.5 - lift, 3, 2, EM.l);
  }
  const wag = Math.sin(t * (o.wagFast ? 22 : 12)) * .45;
  c.save(); c.translate(-15, -17); c.rotate(-.6 + wag);
  for (let k = 0; k < 4; k++) C(c, -k * 1.6, -k * 3.6, 4.4 - k * .55, k % 2 ? EM.l : EM.b);
  c.restore();
  fluff(c, 0, -15, 16.5, 10.5, 16, EM.b, 3);
  c.beginPath(); c.moveTo(7, -22); c.quadraticCurveTo(10, -18, 9, -13); stk(c, '#3f78d8', 2.6);
  C(c, 9.2, -12.5, 1.8, '#ffcf5a');
  const hx = 13, hy = -27 + sn;
  fluff(c, hx, hy, 11, 10.5, 12, EM.b, 7);
  E(c, hx - 7, hy + 4, 5, 9.5, EM.d, .35);
  for (let k = 0; k < 3; k++) C(c, hx - 8 + k * .4, hy + k * 4, 3, k % 2 ? EM.b : EM.d);
  E(c, hx + 8, hy + 3.5, 6.5, 5, EM.l);
  C(c, hx + 13.2, hy + 2.2, 2.5, '#1a100a'); C(c, hx + 12.5, hy + 1.4, .8, 'rgba(255,255,255,.6)');
  if (o.bark || o.tongue) {
    c.beginPath(); c.moveTo(hx + 7, hy + 6.5); c.quadraticCurveTo(hx + 11, hy + (o.bark ? 12 : 9), hx + 14, hy + 6.5); c.closePath(); c.fillStyle = '#5a1f25'; c.fill();
    E(c, hx + 10.5, hy + (o.bark ? 10 : 9.5), 2.4, 2.8, '#f07c8e');
  } else { c.beginPath(); c.moveTo(hx + 7.5, hy + 6.2); c.quadraticCurveTo(hx + 10, hy + 7.6, hx + 12.5, hy + 6); stk(c, '#2a160c', .8); }
  const bl = o.blink || 0;
  if (bl > .5) { c.beginPath(); c.moveTo(hx + 2, hy - 1); c.lineTo(hx + 6, hy - 1); stk(c, '#140a05', 1); }
  else {
    C(c, hx + 4.5, hy - 1.5, 2.5, '#140a05'); C(c, hx + 3.7, hy - 2.4, .9, '#fff');
    C(c, hx - 1.5, hy - 1.8, 2.1, '#140a05'); C(c, hx - 2.1, hy - 2.6, .7, '#fff');
  }
  fluff(c, hx - 1, hy - 8, 6, 4.2, 8, EM.l, 12);
  if (o.sniff) { c.globalAlpha = .6; for (let k = 0; k < 2; k++) { const p = (t * 2 + k * .5) % 1; c.beginPath(); c.arc(hx + 18 + p * 6, hy + 2 - p * 4, 1.5 + p * 2, 0, TAU); stk(c, '#fff', .8); } c.globalAlpha = 1; }
  c.restore();
}

/* ---------- speech bubble ---------- */
function drawBubble(c, x, y, text, o) {
  o = o || {};
  c.save();
  c.font = `${o.bold === false ? 600 : 800} ${o.size || 12}px Nunito, system-ui, sans-serif`;
  const w = Math.min(c.measureText(text).width + 16, 190), h = (o.size || 12) + 12;
  const bx = Math.max(VB.x0 + 4, Math.min(VB.x1 - w - 4, x - w / 2));
  c.globalAlpha = o.alpha == null ? 1 : o.alpha;
  c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
  RR(c, bx, y - h - 7, w, h, h / 2); c.fillStyle = o.bg || '#fff'; c.fill();
  c.beginPath(); c.moveTo(x - 5, y - 8); c.lineTo(x, y); c.lineTo(x + 5, y - 8); c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = o.color || '#1b1730'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, bx + w / 2, y - h / 2 - 7, w - 10);
  c.restore();
}

/* ================= PROPS ================= */
function cheeseHoles(c, pts, col) { pts.forEach(p => E(c, p[0], p[1], p[2], p[2] * .7, col)); }
const PROPS = {
  /* --- space --- */
  chair: { w: 62, h: 68, name: 'Кресло', draw(c) {
    shade(c, 0, 0, 26, 6);
    c.fillStyle = LG(c, -4, 0, 4, 0, '#7b8399', '#dde2ea', '#6e7790'); c.fillRect(-3, -15, 6, 13); E(c, 0, -2.5, 15, 4.2, LG(c, -15, 0, 15, 0, '#a9b0c0', '#e3e7ee', '#8a92a6'));
    E(c, 0, -39, 28, 30, RGf(c, 0, -39, 36, -10, -54, '#ffffff', '#e3e8f0', '#9ca6ba'));
    E(c, 2.5, -35, 20.5, 22, RGf(c, 2.5, -35, 24, -3, -44, '#ffb37a', '#ff7a3a', '#bf4a1b'));
    E(c, 2.5, -20, 18, 7, LG(c, 0, -27, 0, -13, '#ffa266', '#de5f2a'));
    c.beginPath(); c.ellipse(0, -39, 28, 30, 0, Math.PI * 1.1, Math.PI * 1.6); stk(c, 'rgba(255,255,255,.95)', 2);
    c.beginPath(); c.ellipse(0, -39, 28, 30, 0, Math.PI * .05, Math.PI * .5); stk(c, 'rgba(90,100,130,.35)', 2);
  } },
  lamp: { w: 40, h: 98, name: 'Торшер', draw(c) {
    shade(c, 0, 0, 14, 4); E(c, 0, -3, 11, 3.6, LG(c, -11, 0, 11, 0, '#3a3f52', '#5d6378', '#25293a'));
    c.fillStyle = LG(c, -2, 0, 2, 0, '#9aa2b4', '#e6e9f0', '#7d8496'); c.fillRect(-1.6, -76, 3.2, 74);
    C(c, 0, -80, 36, RG(c, 0, -80, 36, 'rgba(255,214,140,.5)', 'rgba(255,214,140,0)'));
    poly(c, [[-15, -72], [15, -72], [8.5, -94], [-8.5, -94]]); c.fillStyle = LG(c, -15, 0, 15, 0, '#ffe9b8', '#ffd07a', '#df9f3e'); c.fill();
    E(c, 0, -72, 15, 3.2, '#fff4d6'); E(c, 0, -94, 8.5, 1.8, '#e7b25c');
  } },
  painting: { w: 54, h: 86, name: 'Картина', draw(c) {
    shade(c, 0, 0, 22, 5);
    c.beginPath(); c.moveTo(-15, 0); c.lineTo(-4, -82); c.moveTo(15, 0); c.lineTo(4, -82); c.moveTo(0, -8); c.lineTo(0, -70); stk(c, '#7a5232', 3);
    c.beginPath(); c.moveTo(-13, -22); c.lineTo(13, -22); stk(c, '#8a6040', 2.4);
    RR(c, -21, -78, 42, 50, 2); c.fillStyle = LG(c, -21, -78, 21, -28, '#e8c27a', '#a8793a'); c.fill();
    c.fillStyle = LG(c, 0, -74, 0, -32, '#0a1030', '#2a1d5a'); c.fillRect(-17.5, -74.5, 35, 43);
    const r = mulberry(4); c.fillStyle = '#fff'; for (let i = 0; i < 18; i++) c.fillRect(-17 + r() * 34, -74 + r() * 42, .9, .9);
    C(c, -3, -53, 9, RGf(c, -3, -53, 10, -6, -57, '#ffd8a0', '#e8873a', '#7a3412'));
    c.beginPath(); c.ellipse(-3, -53, 15, 3.6, -.3, 0, TAU); stk(c, 'rgba(255,230,190,.8)', 1.3);
  } },
  vase: { w: 32, h: 50, name: 'Ваза', draw(c, v) {
    const cols = [['#8ae8f2', '#2fb3c6', '#126c7b'], ['#ffd1e8', '#e06aa8', '#8c2a63'], ['#fff3c4', '#f0b84a', '#9a6a14']][v % 3];
    shade(c, 0, 0, 13, 3.5);
    c.beginPath(); c.moveTo(-5, -47); c.bezierCurveTo(-5, -38, -14.5, -33, -13.5, -18); c.bezierCurveTo(-12.5, -6, -8, 0, 0, 0); c.bezierCurveTo(8, 0, 12.5, -6, 13.5, -18); c.bezierCurveTo(14.5, -33, 5, -38, 5, -47); c.closePath();
    c.fillStyle = LG(c, -13, 0, 13, 0, cols[0], cols[1], cols[2]); c.fill();
    c.beginPath(); c.moveTo(-8, -30); c.quadraticCurveTo(-11, -17, -6, -6); stk(c, 'rgba(255,255,255,.7)', 2);
    c.beginPath(); c.moveTo(-12.6, -20); c.quadraticCurveTo(0, -16, 12.6, -20); stk(c, 'rgba(255,255,255,.35)', 1.4);
    E(c, 0, -47, 5.4, 1.7, cols[2]);
  } },
  suitcase: { w: 46, h: 56, name: 'Чемодан', draw(c, v) {
    shade(c, 0, 0, 21, 4); C(c, -12, -2, 2.2, '#1b1b22'); C(c, 12, -2, 2.2, '#1b1b22');
    c.beginPath(); c.moveTo(-7, -47); c.lineTo(-7, -53); c.lineTo(7, -53); c.lineTo(7, -47); stk(c, '#4a5266', 2.6);
    RR(c, -19, -48, 38, 45, 6); c.fillStyle = v % 2 ? LG(c, -19, 0, 19, 0, '#ffb27a', '#f07a3a', '#b04a1a') : LG(c, -19, 0, 19, 0, '#f1f4f8', '#bcc4d2', '#848da2'); c.fill();
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6.5, -45); c.lineTo(i * 6.5, -6); stk(c, 'rgba(60,70,95,.18)', 1.2); }
    C(c, -8, -32, 5, '#7c5cff'); c.beginPath(); c.ellipse(-8, -32, 8, 2, -.3, 0, TAU); stk(c, '#ffd36a', 1);
    RR(c, 2, -24, 12, 7, 2); c.fillStyle = '#ff5a6e'; c.fill(); c.fillStyle = '#fff'; c.font = 'bold 5.5px sans-serif'; c.textAlign = 'center'; c.fillText('37', 8, -18.6);
  } },
  crate: { w: 50, h: 44, name: 'Контейнер', draw(c) {
    shade(c, 0, 0, 23, 4);
    poly(c, [[-21, -30], [21, -30], [15, -40], [-15, -40]]); c.fillStyle = '#6a7596'; c.fill();
    RR(c, -21, -31, 42, 29, 3); c.fillStyle = LG(c, 0, -31, 0, -2, '#4a5577', '#2c3452'); c.fill();
    c.save(); RR(c, -21, -16, 42, 6, 0); c.clip(); for (let i = -6; i < 6; i++) { c.fillStyle = i % 2 ? '#ffcf3a' : '#1a1a1a'; poly(c, [[i * 7, -16], [i * 7 + 7, -16], [i * 7 + 3, -10], [i * 7 - 4, -10]]); c.fill(); } c.restore();
    c.fillStyle = '#9fe9ff'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.fillText('CARGO-37', 0, -21);
  } },
  splant: { w: 38, h: 60, name: 'Растение', draw(c) {
    shade(c, 0, 0, 14, 3.5);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .32; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(Math.cos(a) * 18, -30 + Math.sin(a) * 10, Math.cos(a) * 16, -18 + Math.sin(a) * 38); stk(c, i % 2 ? '#3fe0b0' : '#2ab08a', 3.2); }
    C(c, 0, -50, 4, RG(c, 0, -50, 8, 'rgba(160,255,220,.9)', 'rgba(160,255,220,0)'));
    poly(c, [[-11, -20], [11, -20], [8, 0], [-8, 0]]); c.fillStyle = LG(c, -11, 0, 11, 0, '#ffffff', '#c8d0de'); c.fill();
    c.fillStyle = '#3fd8ff'; c.fillRect(-9, -12, 18, 1.6);
  } },
  /* --- villa --- */
  lounger: { w: 88, h: 36, name: 'Лежак', solid: true, draw(c) {
    shade(c, 0, 0, 42, 6, .25);
    c.fillStyle = '#8a5a34'; [-34, -10, 14, 34].forEach(x => c.fillRect(x - 1.5, -12, 3, 11));
    RR(c, -38, -16, 74, 6, 3); c.fillStyle = LG(c, 0, -16, 0, -10, '#c8925e', '#9a6638'); c.fill();
    RR(c, -30, -21, 66, 7, 3.5); c.fillStyle = '#fbfbf7'; c.fill();
    c.save(); RR(c, -30, -21, 66, 7, 3.5); c.clip(); for (let i = -30; i < 40; i += 8) { c.fillStyle = '#3a78b8'; c.fillRect(i, -21, 3, 7); } c.restore();
    c.save(); c.translate(-29, -17); c.rotate(-1.05);
    RR(c, -2, -4, 26, 8, 4); c.fillStyle = '#fbfbf7'; c.fill(); c.clip(); for (let i = -2; i < 26; i += 8) { c.fillStyle = '#3a78b8'; c.fillRect(i, -4, 3, 8); } c.restore();
  } },
  cushion: { w: 32, h: 26, name: 'Подушка', draw(c, v) {
    const cols = [['#fffdf6', '#e07a4f'], ['#ffffff', '#2c6aa8']][v % 2];
    shade(c, 0, 0, 14, 3);
    c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-17, -12, -13, -21); c.quadraticCurveTo(0, -25, 13, -21); c.quadraticCurveTo(17, -12, 14, -3); c.quadraticCurveTo(0, 0, -14, -3); c.closePath();
    c.fillStyle = cols[0]; c.fill(); c.save(); c.clip();
    for (let i = -16; i < 18; i += 7) { c.fillStyle = cols[1]; c.fillRect(i, -26, 3, 28); }
    c.fillStyle = LG(c, -14, -22, 14, -2, 'rgba(255,255,255,.35)', 'rgba(0,0,0,.18)'); c.fillRect(-18, -26, 36, 28); c.restore();
    C(c, 0, -12, 1.4, 'rgba(0,0,0,.25)');
  } },
  gnome: { w: 30, h: 46, name: 'Садовый гном', draw(c, v) {
    const coat = ['#3b6fbf', '#3f9a52'][v % 2];
    shade(c, 0, 0, 11, 3);
    E(c, -4.5, -2.5, 4.5, 2.6, '#5a3a22'); E(c, 4.5, -2.5, 4.5, 2.6, '#5a3a22');
    c.beginPath(); c.moveTo(-9, -4); c.quadraticCurveTo(-11, -16, -7, -22); c.lineTo(7, -22); c.quadraticCurveTo(11, -16, 9, -4); c.closePath(); c.fillStyle = LG(c, -10, 0, 10, 0, coat, '#1d3a6a'); c.fill();
    c.fillStyle = '#3a2410'; c.fillRect(-9.5, -11, 19, 2.6); c.fillStyle = '#ffd34a'; c.fillRect(-2, -11.3, 4, 3.2);
    c.beginPath(); c.moveTo(-8, -24); c.quadraticCurveTo(-9, -10, 0, -6); c.quadraticCurveTo(9, -10, 8, -24); c.closePath(); c.fillStyle = LG(c, 0, -24, 0, -6, '#ffffff', '#d9dde4'); c.fill();
    E(c, 0, -27, 7.5, 6, SK.m); C(c, 0, -25.5, 2.6, '#f08a7a'); C(c, -.8, -26.3, .8, 'rgba(255,255,255,.7)');
    C(c, -3, -28.5, .9, '#1a0d06'); C(c, 3, -28.5, .9, '#1a0d06');
    c.beginPath(); c.moveTo(-8.5, -30); c.quadraticCurveTo(-4, -46, 4, -48); c.quadraticCurveTo(2, -40, 8.5, -30); c.closePath(); c.fillStyle = LG(c, -8, -48, 8, -30, '#ff6a5a', '#c8282e'); c.fill();
    E(c, 0, -30.5, 9, 2.4, '#b82024');
  } },
  pot: { w: 36, h: 50, name: 'Горшок', draw(c, v) {
    const fl = ['#e8333f', '#ff6fae', '#ff9a2a'][v % 3];
    shade(c, 0, 0, 14, 3.5);
    poly(c, [[-12.5, -22], [12.5, -22], [9.5, 0], [-9.5, 0]]); c.fillStyle = LG(c, -12, 0, 12, 0, '#eb9a66', '#c4683e', '#97492a'); c.fill();
    RR(c, -14.5, -26, 29, 6, 2); c.fillStyle = LG(c, -14, 0, 14, 0, '#f0a674', '#c8693d'); c.fill();
    const r = mulberry(21 + v);
    for (let i = 0; i < 9; i++) C(c, -11 + r() * 22, -30 - r() * 12, 4.6, i % 2 ? '#3f8a3a' : '#59a64a');
    for (let i = 0; i < 6; i++) { const fx = -9 + r() * 18, fy = -34 - r() * 12; C(c, fx, fy, 3.2, fl); C(c, fx - .8, fy - .8, 1, 'rgba(255,255,255,.6)'); }
  } },
  amph: { w: 32, h: 58, name: 'Амфора', draw(c) {
    shade(c, 0, 0, 13, 3.5);
    c.beginPath(); c.moveTo(-5, -54); c.lineTo(-5, -46); c.bezierCurveTo(-16, -40, -16, -16, -6, -3); c.lineTo(6, -3); c.bezierCurveTo(16, -16, 16, -40, 5, -46); c.lineTo(5, -54); c.closePath();
    c.fillStyle = LG(c, -15, 0, 15, 0, '#f1b386', '#cf7d4c', '#94502b'); c.fill();
    c.fillStyle = '#26508f'; c.fillRect(-14, -33, 28, 5); c.fillStyle = '#f7e6c9'; for (let i = -12; i < 14; i += 5) c.fillRect(i, -32, 2, 3);
    RR(c, -6, -3.5, 12, 3.5, 1); c.fillStyle = '#a65a32'; c.fill();
    E(c, 0, -54, 6.5, 2, '#a65a32');
    c.beginPath(); c.moveTo(-5, -50); c.bezierCurveTo(-13, -50, -13, -40, -10, -39); stk(c, '#b8683b', 2.2);
    c.beginPath(); c.moveTo(5, -50); c.bezierCurveTo(13, -50, 13, -40, 10, -39); stk(c, '#b8683b', 2.2);
    c.beginPath(); c.moveTo(-9, -38); c.quadraticCurveTo(-12, -24, -7, -10); stk(c, 'rgba(255,240,220,.5)', 1.6);
  } },
  palm: { w: 60, h: 98, name: 'Пальма', draw(c) {
    shade(c, 0, 0, 18, 4);
    for (let i = 0; i < 6; i++) { RR(c, -2.6 + Math.sin(i) * .6, -26 - i * 9, 5.2, 10, 2); c.fillStyle = i % 2 ? '#8a6038' : '#a0703f'; c.fill(); }
    const leaves = [-2.5, -2, -1.3, -.6, .1, .7];
    leaves.forEach((a, i) => {
      const ex = Math.cos(a - .9) * 30, ey = -82 + Math.sin(a - .9) * 18 + 16;
      c.beginPath(); c.moveTo(0, -80); c.quadraticCurveTo(ex * .5, -96 + i, ex, ey); stk(c, '#2e7a3c', 2);
      for (let k = 1; k < 8; k++) { const p = k / 8, px = ex * p, py = -80 + (ey + 80) * p - Math.sin(p * Math.PI) * 10; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (ex > 0 ? 3 : -3), py + 7); stk(c, k % 2 ? '#3e9a4c' : '#2f8040', 2.4); }
    });
    poly(c, [[-13, -26], [13, -26], [10, 0], [-10, 0]]); c.fillStyle = LG(c, -13, 0, 13, 0, '#ffffff', '#dfe3ea', '#b9c0cc'); c.fill();
    c.fillStyle = '#26508f'; c.fillRect(-12, -18, 24, 2.4);
  } },
  bottle: { w: 18, h: 52, hw: 36, hh: 60, name: 'Просекко', draw(c) {
    shade(c, 0, 0, 8, 2.4);
    c.beginPath(); c.moveTo(-2.6, -50); c.lineTo(-2.6, -38); c.quadraticCurveTo(-7.5, -33, -7.5, -26); c.lineTo(-7.5, -2); c.quadraticCurveTo(0, 1, 7.5, -2); c.lineTo(7.5, -26); c.quadraticCurveTo(7.5, -33, 2.6, -38); c.lineTo(2.6, -50); c.closePath();
    c.fillStyle = LG(c, -7, 0, 7, 0, '#2f6a3a', '#1a4a26', '#0d2a15'); c.fill();
    RR(c, -3.4, -52, 6.8, 14, 2); c.fillStyle = LG(c, -3, 0, 3, 0, '#ffe28a', '#d9a540'); c.fill();
    RR(c, -7.5, -24, 15, 12, 1); c.fillStyle = '#f7efd8'; c.fill(); c.fillStyle = '#b8862c'; c.font = 'bold 5px sans-serif'; c.textAlign = 'center'; c.fillText('37', 0, -16.3);
    c.beginPath(); c.moveTo(-4.8, -30); c.lineTo(-4.8, -4); stk(c, 'rgba(255,255,255,.35)', 1.2);
  } },
  table: { w: 70, h: 44, name: 'Стол', solid: true, draw(c) {
    shade(c, 0, 0, 30, 6, .28);
    c.beginPath(); c.moveTo(-20, -2); c.lineTo(-14, -28); c.moveTo(20, -2); c.lineTo(14, -28); c.moveTo(0, 0); c.lineTo(0, -28); stk(c, '#3a3a44', 2.2);
    E(c, 0, -30, 31, 9, LG(c, 0, -39, 0, -21, '#ffffff', '#dcd8d0')); E(c, 0, -28.5, 31, 9); stk(c, 'rgba(0,0,0,.12)', 1);
    drawFlute(c, -14, -29, 1.1);
    E(c, 8, -33, 7, 2, 'rgba(255,255,255,.4)');
  } },
  otree: { w: 76, h: 118, name: 'Апельсиновое дерево', draw(c) {
    shade(c, 0, 0, 26, 6);
    c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(-3, -50, 0, -66); stk(c, '#7a5232', 5);
    const r = mulberry(31);
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 26; C(c, Math.cos(a) * d, -84 + Math.sin(a) * d * .8, 9 + r() * 5, ['#2f7a37', '#3f9244', '#56a84f'][i % 3]); }
    for (let i = 0; i < 11; i++) { const a = r() * TAU, d = 6 + r() * 22, ox = Math.cos(a) * d, oy = -84 + Math.sin(a) * d * .8; C(c, ox, oy, 3.6, RGf(c, ox, oy, 4, ox - 1, oy - 1.5, '#ffd27a', '#ff9a1f', '#d96a0a')); }
    poly(c, [[-17, -28], [17, -28], [13, 0], [-13, 0]]); c.fillStyle = LG(c, -17, 0, 17, 0, '#eb9a66', '#c4683e', '#97492a'); c.fill();
    RR(c, -19, -31, 38, 6, 2); c.fillStyle = '#e48e5c'; c.fill();
  } },
  dryer: { w: 44, h: 60, hw: 56, hh: 72, name: 'Фен', draw(c) {
    shade(c, 0, 0, 16, 4);
    c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -30); stk(c, '#b48a5a', 3); E(c, 0, -2, 10, 3, '#8a6440');
    E(c, 0, -32, 17, 5, LG(c, 0, -37, 0, -27, '#fff', '#e0dcd6'));
    C(c, 0, -46, 22, RG(c, 0, -46, 22, 'rgba(255,190,230,.55)', 'rgba(255,190,230,0)'));
    drawDryer(c, 0, -46, .9, -.2);
  } },
  /* --- garden --- */
  currant: { w: 58, h: 56, name: 'Куст смородины', draw(c, v) {
    shade(c, 0, 0, 25, 5);
    c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * 2, 0); c.quadraticCurveTo(i * 6, -18, i * 9, -34); } stk(c, '#6a4a2a', 1.8);
    const r = mulberry(41 + (v >> 2));
    for (let i = 0; i < 30; i++) { const a = r() * Math.PI, d = 8 + r() * 18, x = Math.cos(a) * d * 1.15, y = -10 - Math.sin(a) * d * 1.3; c.save(); c.translate(x, y); c.rotate(r() * TAU); for (let k = 0; k < 3; k++) C(c, Math.cos(k * 2.1) * 3, Math.sin(k * 2.1) * 3, 4.1, ['#2f6e2c', '#468a38', '#63a84a', '#3a7c33'][(i + k) % 4]); c.restore(); }
    const n = v & 3;
    for (let k = 0; k < n; k++) {
      const bx = [-12, 10, -1][k], by = [-22, -18, -34][k];
      c.beginPath(); c.moveTo(bx, by - 6); c.quadraticCurveTo(bx + 2, by, bx + 1, by + 6); stk(c, '#5a7a2a', .8);
      for (let j = 0; j < 6; j++) { const jx = bx + (j % 2 ? 2 : -1) + j * .3, jy = by - 3 + j * 2; C(c, jx, jy, 2.4, k === 1 ? '#2a1838' : '#d8213a'); C(c, jx - .7, jy - .8, .7, 'rgba(255,255,255,.7)'); }
    }
  } },
  fpot: { w: 36, h: 52, name: 'Горшок с цветами', draw(c, v) {
    shade(c, 0, 0, 14, 3.5);
    poly(c, [[-12.5, -22], [12.5, -22], [9.5, 0], [-9.5, 0]]); c.fillStyle = LG(c, -12, 0, 12, 0, '#e8a07a', '#c06d48', '#8f4a2c'); c.fill();
    RR(c, -14.5, -26, 29, 6, 2); c.fillStyle = '#d88a60'; c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-10, -16, 20, 1.2);
    const r = mulberry(55 + v), fl = ['#b06ad8', '#ff7fb6', '#ffd23f'][v % 3];
    for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, -24); c.lineTo(-10 + i * 3.3, -40 - r() * 8); stk(c, '#4a8a3a', 1.6); }
    for (let i = 0; i < 7; i++) { const fx = -10 + i * 3.3, fy = -41 - r() * 8; for (let k = 0; k < 5; k++) C(c, fx + Math.cos(k * 1.26) * 2.4, fy + Math.sin(k * 1.26) * 2.4, 2, fl); C(c, fx, fy, 1.3, '#fff3a0'); }
  } },
  can: { w: 48, h: 38, name: 'Лейка', draw(c) {
    shade(c, 0, 0, 20, 4);
    c.beginPath(); c.moveTo(10, -14); c.lineTo(24, -32); stk(c, '#3f7d6e', 3.6); E(c, 25, -33, 4, 2.6, '#346a5d', -.8);
    c.beginPath(); c.arc(-1, -26, 9, Math.PI * 1.05, Math.PI * 1.95); stk(c, '#3f7d6e', 3);
    RR(c, -14, -26, 26, 24, 5); c.fillStyle = LG(c, -14, 0, 12, 0, '#8ad2bf', '#4f9e8a', '#2f6a5d'); c.fill();
    E(c, -1, -26, 13, 3, '#6fb8a5'); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-11, -22, 3, 17);
  } },
  soil: { w: 44, h: 44, name: 'Мешок земли', draw(c) {
    shade(c, 0, 0, 19, 4);
    c.beginPath(); c.moveTo(-16, -2); c.quadraticCurveTo(-19, -20, -14, -34); c.lineTo(-10, -38); c.lineTo(10, -38); c.lineTo(14, -34); c.quadraticCurveTo(19, -20, 16, -2); c.quadraticCurveTo(0, 1, -16, -2); c.closePath();
    c.fillStyle = LG(c, -18, 0, 18, 0, '#a06a40', '#7d4e2c', '#5a361e'); c.fill();
    c.beginPath(); c.moveTo(-12, -36); c.lineTo(12, -36); stk(c, '#5a361e', 1.6);
    RR(c, -11, -28, 22, 18, 3); c.fillStyle = '#f2e6c6'; c.fill();
    c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -21); stk(c, '#4a8a3a', 1.2); E(c, -3, -22, 3, 1.6, '#5aa84a', -.5); E(c, 3, -22, 3, 1.6, '#5aa84a', .5);
    c.fillStyle = '#6a4024'; c.font = 'bold 4.6px sans-serif'; c.textAlign = 'center'; c.fillText('ЗЕМЛЯ', 0, -11.5);
  } },
  basket: { w: 44, h: 36, name: 'Корзина ягод', draw(c, v) {
    shade(c, 0, 0, 19, 4);
    c.beginPath(); c.ellipse(0, -18, 15, 14, 0, Math.PI, TAU); stk(c, '#a8743a', 2.6);
    const r = mulberry(61); for (let i = 0; i < 16; i++) { const bx = -13 + r() * 26, by = -16 - r() * 5; C(c, bx, by, 2.6, i % 3 ? '#d8213a' : '#2a1838'); C(c, bx - .8, by - .8, .7, 'rgba(255,255,255,.7)'); }
    poly(c, [[-17, -16], [17, -16], [13, -1], [-13, -1]]); c.fillStyle = LG(c, 0, -16, 0, -1, '#e2ac62', '#b07838'); c.fill();
    c.save(); poly(c, [[-17, -16], [17, -16], [13, -1], [-13, -1]]); c.clip();
    for (let y = -14; y < 0; y += 3.5) { c.beginPath(); c.moveTo(-18, y); c.lineTo(18, y); stk(c, 'rgba(110,70,30,.45)', .9); }
    for (let x = -16; x < 18; x += 4) { c.beginPath(); c.moveTo(x, -16); c.lineTo(x * .8, 0); stk(c, 'rgba(255,230,180,.35)', .9); }
    c.restore();
  } },
  /* --- cheese lab --- */
  wedge: { w: 50, h: 36, name: 'Сыр', draw(c, v) {
    const cols = [['#ffe27a', '#f4bc3a'], ['#ffd25a', '#e8a82a'], ['#fff0a8', '#f0cc5a']][v % 3];
    shade(c, 0, 0, 22, 4);
    poly(c, [[-20, -14], [20, -14], [20, -2], [-20, -2]]); c.fillStyle = LG(c, 0, -14, 0, -2, cols[1], '#d39a28'); c.fill();
    poly(c, [[-20, -14], [20, -14], [16, -30]]); c.fillStyle = LG(c, -20, -30, 20, -14, cols[0], cols[1]); c.fill();
    poly(c, [[20, -14], [20, -2], [24, -18], [16, -30]]); c.fillStyle = '#e0a12e'; c.fill();
    cheeseHoles(c, [[-10, -8, 2.8], [4, -7, 2], [12, -10, 1.5], [6, -20, 2.2], [-3, -17, 1.5]], 'rgba(185,120,20,.55)');
  } },
  wheel: { w: 54, h: 38, name: 'Сырная голова', draw(c, v) {
    shade(c, 0, 0, 24, 4.5);
    RR(c, -22, -24, 44, 22, 10); c.fillStyle = LG(c, -22, 0, 22, 0, ['#e8762a', '#c8402a', '#f0b23a'][v % 3], '#a03a1a'); c.fill();
    E(c, 0, -24, 22, 7, LG(c, 0, -31, 0, -17, '#ffb060', '#e07a2a'));
    poly(c, [[0, -24], [22, -24], [14, -18]]); c.fillStyle = '#ffd860'; c.fill();
    poly(c, [[0, -24], [14, -18], [14, -2], [0, -8]]); c.fillStyle = '#f7c440'; c.fill();
    cheeseHoles(c, [[6, -14, 1.8], [10, -8, 1.4]], 'rgba(185,120,20,.6)');
  } },
  block: { w: 46, h: 36, name: 'Сыр', draw(c, v) {
    const top = ['#fff2b0', '#ffe68a', '#fbe8a8'][v % 3];
    shade(c, 0, 0, 21, 4);
    poly(c, [[-18, -22], [14, -22], [20, -28], [-12, -28]]); c.fillStyle = top; c.fill();
    poly(c, [[14, -22], [20, -28], [20, -8], [14, -2]]); c.fillStyle = '#e8c860'; c.fill();
    RR(c, -18, -22, 32, 20, 1.5); c.fillStyle = LG(c, 0, -22, 0, -2, '#ffe07a', '#f0c048'); c.fill();
    cheeseHoles(c, [[-11, -14, 2.4], [-2, -8, 1.8], [7, -15, 2], [-6, -24.5, 1.4], [8, -25, 1.2]], 'rgba(185,130,30,.5)');
  } },
  brie: { w: 48, h: 32, name: 'Бри', draw(c) {
    shade(c, 0, 0, 22, 4);
    poly(c, [[-20, -10], [20, -10], [20, -2], [-20, -2]]); c.fillStyle = '#fff6d8'; c.fill();
    poly(c, [[-20, -10], [20, -10], [14, -22]]); c.fillStyle = LG(c, -20, -22, 20, -10, '#ffffff', '#ece7da'); c.fill();
    poly(c, [[20, -10], [20, -2], [24, -12], [14, -22]]); c.fillStyle = '#fbeec0'; c.fill();
    c.fillStyle = 'rgba(200,190,160,.5)'; for (let i = -16; i < 16; i += 5) c.fillRect(i, -8, 2, 1);
  } },
  paraffin: { w: 46, h: 36, name: 'Парафин', draw(c) {
    shade(c, 0, 0, 21, 4);
    poly(c, [[-18, -22], [14, -22], [20, -28], [-12, -28]]); c.fillStyle = '#fbf8ee'; c.fill();
    poly(c, [[14, -22], [20, -28], [20, -8], [14, -2]]); c.fillStyle = '#e4e2d6'; c.fill();
    RR(c, -18, -22, 32, 20, 1.5); c.fillStyle = LG(c, 0, -22, 0, -2, '#fffbe6', '#efe9cf'); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(-15, -19, 4, 14);
    c.fillStyle = 'rgba(190,200,215,.35)'; c.fillRect(-18, -6, 32, 2);
  } }
};

function drawDryer(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  c.beginPath(); c.moveTo(-2, 4); c.lineTo(-6, 22); c.quadraticCurveTo(-5, 26, -1, 25); c.lineTo(5, 6); c.closePath(); c.fillStyle = LG(c, -6, 0, 5, 0, '#ff9ac8', '#d9508e'); c.fill();
  RR(c, -16, -9, 26, 16, 8); c.fillStyle = LG(c, 0, -9, 0, 7, '#ffc2dd', '#e86aa6'); c.fill();
  RR(c, 8, -6, 9, 10, 2); c.fillStyle = LG(c, 8, 0, 17, 0, '#d9b36a', '#f6deaa'); c.fill();
  C(c, -10, -1, 5, LG(c, -15, -6, -5, 4, '#fff', '#ffd2e6')); C(c, -10, -1, 2, '#e86aa6');
  c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(-2, -9, 8, -6); stk(c, 'rgba(255,255,255,.7)', 1.4);
  c.restore();
}
