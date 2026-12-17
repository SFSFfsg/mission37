'use strict';
/* ================= ENGINE ================= */
const W = 400, H = 760;
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
let DPR = 1, SC = 1, OX = 0, OY = 0;
const VB = { x0: 0, y0: 0, x1: W, y1: H };
const G = { t: 0, scene: null, hero: null, hunters: [], actors: [], fx: [], bubbles: [], onTap: null, round: null, cine: null, waiters: [], glam: false, ts: 1, paused: false, rings: [] };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const wait = ms => new Promise(r => setTimeout(r, ms / (G.ts || 1)));
const waitFor = cond => new Promise(r => G.waiters.push({ cond, r }));

/* ---------- canvas sizing ---------- */
let bgCache = null, spriteCache = new Map();
function resize() {
  const cw = innerWidth, ch = innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  SC = Math.min(cw / W, ch / H); OX = (cw - W * SC) / 2; OY = (ch - H * SC) * .3;
  VB.x0 = -OX / SC; VB.y0 = -OY / SC; VB.x1 = (cw - OX) / SC; VB.y1 = (ch - OY) / SC;
  bgCache = null; spriteCache.clear(); iconCache.clear();
}
addEventListener('resize', resize);

/* ---------- sprites ---------- */
function sprite(kind, s, v) {
  const key = kind + '|' + s.toFixed(2) + '|' + (v || 0);
  let sp = spriteCache.get(key);
  if (sp) return sp;
  const d = PROPS[kind], pad = 14, w = d.w * s + pad * 2, h = d.h * s + pad * 2, k = SC * DPR;
  const oc = document.createElement('canvas'); oc.width = Math.ceil(w * k); oc.height = Math.ceil(h * k);
  const c = oc.getContext('2d'); c.scale(k, k); c.translate(w / 2, h - pad); c.scale(s, s); d.draw(c, v || 0);
  sp = { img: oc, w, h, ax: w / 2, ay: h - pad }; spriteCache.set(key, sp); return sp;
}
function drawSprite(c, kind, x, y, s, v, o) {
  const sp = sprite(kind, s, v); o = o || {};
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1); if (o.alpha != null) c.globalAlpha = o.alpha;
  c.drawImage(sp.img, -sp.ax, -sp.ay, sp.w, sp.h); c.restore();
}
const iconCache = new Map();
function iconCanvas(kind, v) {
  const cnv = document.createElement('canvas'); const k = Math.min(window.devicePixelRatio || 1, 2); cnv.width = 54 * k; cnv.height = 54 * k;
  const c = cnv.getContext('2d'); c.scale(k, k); const d = PROPS[kind]; const s = Math.min(44 / d.w, 46 / d.h, 1.3);
  c.translate(27, 50); c.scale(s, s); d.draw(c, v || 0); return cnv;
}

/* ---------- scene / props ---------- */
function setScene(sc) {
  AU.amb(sc.bg); G.scene = sc; G.hunters = []; G.actors = []; G.fx = []; G.bubbles = []; G.rings = []; G.round = null; G.onTap = null; bgCache = null;
  if (G.hero) G.hero.visible = false;
}
function mkProp(kind, x, y, o) { o = o || {}; return Object.assign({ kind, x, y, s: 1, v: 0, z: 0, id: Math.random().toString(36).slice(2), seed: Math.random() * 10 }, o); }
function addProp(kind, x, y, o) { const p = mkProp(kind, x, y, o); G.scene.props.push(p); return p; }
function propBox(p) {
  const d = PROPS[p.kind], w = (d.hw || Math.max(d.w, 40)) * p.s, h = (d.hh || Math.max(d.h, 40)) * p.s;
  return { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - p.z - h, y1: p.y - p.z + 8 };
}
function hitProp(x, y, filter) {
  let best = null, bd = 1e9;
  for (const p of G.scene.props) {
    if (filter && !filter(p)) continue; if (PROPS[p.kind].solid && !p.tappable) continue;
    const b = propBox(p);
    if (x >= b.x0 - 6 && x <= b.x1 + 6 && y >= b.y0 - 6 && y <= b.y1 + 6) { const d = dist(x, y, p.x, p.y - p.z - (b.y1 - b.y0) / 2); if (d < bd) { bd = d; best = p; } }
  }
  return best;
}

/* ---------- hero ---------- */
function mkHero(x, y, outfit) {
  G.hero = { x, y, tx: x, ty: y, z: 0, outfit, form: null, v: 0, visible: true, moving: false, walk: 0, flip: false, moved: false, morph: null, hop: 0, glass: false, pick: false, blinkT: 2, blink: 0, mouth: null, look: 0 };
  return G.hero;
}
function heroMoveTo(x, y) {
  const h = G.hero, w = G.scene.walk;
  h.tx = clamp(x, w[0], w[2]); h.ty = clamp(y, w[1], w[3]); h.z = 0; h.moving = true; h.moved = true;
  if (h.form) AU.sfx('hop');
}
function morphHero(kind, silent) {
  const h = G.hero; if (h.morph) return;
  if (h.form === kind) return;
  h.morph = { from: h.form, to: kind, t: 0 };
  if (!silent) AU.sfx('morph');
  for (let i = 0; i < 26; i++) { const a = rnd(0, TAU); G.fx.push({ type: 'spark', x: h.x + Math.cos(a) * 26, y: h.y - 30 + Math.sin(a) * 30, vx: -Math.sin(a) * 60, vy: Math.cos(a) * 60 - 20, life: rnd(.5, .9), max: .9, col: pick(['#7ff6ff', '#b6ffea', '#ffffff', '#ffd36a']), r: rnd(1.5, 3) }); }
}
function updHero(dt) {
  const h = G.hero; if (!h || !h.visible) return;
  h.blinkT -= dt; if (h.blinkT < 0) { h.blink = 1; if (h.blinkT < -.13) { h.blink = 0; h.blinkT = rnd(2, 4.5); } }
  if (h.morph) {
    h.morph.t += dt / .75;
    if (h.morph.t >= .5 && !h.morph.swapped) { h.morph.swapped = true; h.form = h.morph.to; if (h.form) h.v = nearestVariant(h.form, h.x, h.y); G.fx.push({ type: 'flash', x: h.x, y: h.y - 25, life: .3, max: .3 }); }
    if (h.morph.t >= 1) h.morph = null;
  }
  if (h.moving) {
    const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy), sp = (h.form ? 95 : 115) * (h.spd || 1);
    if (d < 2) { h.moving = false; h.x = h.tx; h.y = h.ty; if (h.form) { snapHero(); } }
    else { const st = Math.min(d, sp * dt); h.x += dx / d * st; h.y += dy / d * st; h.walk += dt * 11; if (Math.abs(dx) > 1) h.flip = dx < 0; if (Math.floor(h.walk / Math.PI) !== Math.floor((h.walk - dt * 11) / Math.PI)) AU.sfx('step'); }
  }
}
function nearestVariant(kind, x, y) {
  let best = null, bd = 1e9; for (const p of G.scene.props) if (p.kind === kind && !p.secret) { const d = dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = p; } }
  return best ? best.v : 0;
}
function snapHero() {
  const h = G.hero, zs = (G.scene.zones || []).filter(z => z.kind === h.form && z.snaps);
  h.z = 0;
  for (const z of zs) {
    if (h.x >= z.r[0] && h.x <= z.r[2] && h.y >= z.r[1] && h.y <= z.r[3]) {
      let best = null, bd = 1e9;
      for (const s of z.snaps) { if (G.scene.props.some(p => p.kind === h.form && dist(p.x, p.y, s.x, s.y) < 10)) continue; const d = dist(h.x, h.y, s.x, s.y); if (d < bd) { bd = d; best = s; } }
      if (best) { h.x = h.tx = best.x; h.y = h.ty = best.y; h.z = best.z || 0; AU.sfx('hop'); }
      return;
    }
  }
}
function blendAt(kind, x, y) {
  if (!kind) return 0;
  let best = .12;
  for (const p of G.scene.props) {
    if (p.kind !== kind || p.secret) continue;
    const d = dist(x, y, p.x, p.y);
    best = Math.max(best, .95 - Math.max(0, d - 34) / 150);
  }
  for (const z of (G.scene.zones || [])) {
    if (z.kind !== kind) continue;
    const dx = Math.max(z.r[0] - x, 0, x - z.r[2]), dy = Math.max(z.r[1] - y, 0, y - z.r[3]); const d = Math.hypot(dx, dy);
    best = Math.max(best, (z.b || .95) - d / 120);
  }
  if (G.hero && G.hero.z > 0) best = Math.max(best, .96);
  return clamp(best, .08, .97);
}

/* ---------- hunters ---------- */
const HUNTER = {
  danya: { speed: 72, inspect: 1.5, rate: 20, name: 'Даня' },
  dima: { speed: 52, inspect: 1.2, rate: 13, name: 'Дима' },
  emma: { speed: 88, inspect: 1.1, rate: 16, name: 'Эмма' }
};
function mkHunter(who, x, y) {
  const h = { who, x, y, tx: x, ty: y, state: 'idle', timer: 0, walk: 0, flip: false, t: rnd(0, 5), target: null, last: [], rush: false, blink: 0, blinkT: rnd(1, 3), mouth: null, bark: 0, sniff: false, lens: false, jump: false, pose: null, out: false };
  G.hunters.push(h); return h;
}
function say(actor, text, dur, o) {
  G.bubbles = G.bubbles.filter(b => b.a !== actor);
  G.bubbles.push(Object.assign({ a: actor, text, t: 0, dur: dur || 2.2 }, o || {}));
  if (!(o && o.mute)) AU.voice(actor === G.hero ? 'hero' : actor.who, text);
}
function actorTop(a) {
  if (a === G.hero) return a.form ? a.y - a.z - PROPS[a.form].h - 4 : a.y - 116 * .72;
  if (a.who === 'emma') return a.y - 46;
  if (a.who === 'danya') return a.y - 88 * .8;
  if (a.who === 'dima') return a.y - 70 * .8;
  return a.y - 60;
}
function hunterGo(hn, x, y, target) {
  const w = G.scene.walk;
  hn.tx = clamp(x, w[0] - 40, w[2] + 40); hn.ty = clamp(y, w[1], w[3] + 30); hn.target = target; hn.state = 'walk'; hn.lens = false; hn.sniff = false;
}
function updActorAnim(a, dt) {
  a.t += dt; a.blinkT -= dt; if (a.blinkT < 0) { a.blink = 1; if (a.blinkT < -.12) { a.blink = 0; a.blinkT = rnd(1.8, 4); } }
  if (a.bark > 0) a.bark -= dt;
}
function updHunterMove(hn, dt) {
  const dx = hn.tx - hn.x, dy = hn.ty - hn.y, d = Math.hypot(dx, dy);
  const sp = HUNTER[hn.who].speed * (hn.rush ? 1.6 : 1);
  if (d < 3) { hn.x = hn.tx; hn.y = hn.ty; return true; }
  const st = Math.min(d, sp * dt); hn.x += dx / d * st; hn.y += dy / d * st; const wk = hn.who === 'emma' ? 14 : 11, w0 = hn.walk; hn.walk += dt * wk; if (Math.floor(hn.walk / Math.PI) !== Math.floor(w0 / Math.PI)) AU.sfx(hn.who === 'emma' ? 'paw' : 'kstep'); if (Math.abs(dx) > .5) hn.flip = dx < 0;
  return false;
}

/* ---------- FX ---------- */
function poof(x, y, n, cols) {
  for (let i = 0; i < (n || 18); i++) { const a = rnd(0, TAU), sp = rnd(30, 110); G.fx.push({ type: 'smoke', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .6 - 20, life: rnd(.5, .9), max: .9, r: rnd(6, 12), col: cols ? pick(cols) : 'rgba(255,255,255,.9)' }); }
}
function confetti(x, y, n) {
  for (let i = 0; i < (n || 40); i++) { const a = rnd(-Math.PI, 0), sp = rnd(80, 260); G.fx.push({ type: 'conf', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(1.2, 2.2), max: 2.2, col: pick(['#ffcf5a', '#ff6b5a', '#7ff6ff', '#9dff8a', '#ff8ad0', '#ffffff']), r: rnd(2, 4), rot: rnd(0, 6), vr: rnd(-8, 8) }); }
}
function floatText(x, y, text, col) { G.fx.push({ type: 'text', x, y, vx: 0, vy: -30, life: 1.3, max: 1.3, text, col: col || '#fff' }); }
function updFx(dt) {
  for (const f of G.fx) {
    f.life -= dt;
    if (f.type === 'conf') { f.vy += 260 * dt; f.vx *= .99; f.rot += f.vr * dt; }
    else if (f.type === 'smoke') { f.vx *= .92; f.vy *= .92; f.r += dt * 10; }
    else if (f.type === 'berry') { const p = 1 - f.life / f.max; f.x = f.sx + (f.ex - f.sx) * p; f.y = f.sy + (f.ey - f.sy) * p - Math.sin(p * Math.PI) * 60; continue; }
    else if (f.type === 'spark') { f.vy += 40 * dt; }
    else if (f.type === 'fw') { f.vy += 60 * dt; f.vx *= .985; f.vy *= .985; }
    else if (f.type === 'wind') { }
    if (f.vx != null) { f.x += f.vx * dt; f.y += f.vy * dt; }
  }
  G.fx = G.fx.filter(f => f.life > 0);
}
function drawFx(c) {
  for (const f of G.fx) {
    const a = clamp(f.life / f.max, 0, 1);
    if (f.type === 'smoke') { c.globalAlpha = a * .8; C(c, f.x, f.y, f.r, f.col); }
    else if (f.type === 'spark' || f.type === 'fw') { c.globalAlpha = a; C(c, f.x, f.y, f.r * (f.type === 'fw' ? 1 : a + .3), f.col); if (f.type === 'fw') { c.globalAlpha = a * .3; C(c, f.x, f.y, f.r * 3, f.col); } }
    else if (f.type === 'conf') { c.globalAlpha = Math.min(1, a * 2); c.save(); c.translate(f.x, f.y); c.rotate(f.rot); c.fillStyle = f.col; c.fillRect(-f.r, -f.r / 2, f.r * 2, f.r); c.restore(); }
    else if (f.type === 'flash') { c.globalAlpha = a; C(c, f.x, f.y, 60 * (1.2 - a), RG(c, f.x, f.y, 60 * (1.2 - a), 'rgba(255,255,255,.95)', 'rgba(140,255,255,.4)', 'rgba(140,255,255,0)')); }
    else if (f.type === 'text') { c.globalAlpha = Math.min(1, a * 2); c.font = '900 15px Nunito, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.col; c.fillText(f.text, f.x, f.y); }
    else if (f.type === 'berry') { c.globalAlpha = 1; C(c, f.x, f.y, 3.2, f.col); C(c, f.x - 1, f.y - 1, 1, 'rgba(255,255,255,.7)'); }
    else if (f.type === 'heart') { c.globalAlpha = a; c.fillStyle = '#ff5a7a'; c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText('♥', f.x, f.y); }
    else if (f.type === 'z') { c.globalAlpha = a; c.fillStyle = '#e8e6ff'; c.font = `900 ${f.r}px Unbounded, sans-serif`; c.textAlign = 'center'; c.fillText('z', f.x, f.y); }
  }
  c.globalAlpha = 1;
}

/* ---------- render ---------- */
function drawHeroActor(c, h) {
  const t = G.t;
  if (h.morph) {
    const m = h.morph, p = m.t;
    if (p < .5) {
      const q = p * 2, sx = 1 - q * .85, sy = 1 + q * .15;
      c.save(); c.translate(h.x, h.y - h.z); c.scale(sx, sy); c.rotate(q * .3);
      if (m.from) drawSprite(c, m.from, 0, 0, 1, h.v); else drawHeroine(c, 0, 0, .72, { t, outfit: h.outfit, glam: G.glam, flip: h.flip });
      c.restore();
    } else {
      const q = (p - .5) * 2, s = q < .7 ? q / .7 * 1.15 : 1.15 - (q - .7) / .3 * .15;
      if (m.to) drawSprite(c, m.to, h.x, h.y - h.z, 1, h.v, { sx: Math.max(.05, s), sy: Math.max(.05, 2 - s) * s });
      else { c.save(); c.translate(h.x, h.y); c.scale(Math.max(.05, s), 1); drawHeroine(c, 0, 0, .72, { t, outfit: h.outfit, glam: G.glam, flip: h.flip }); c.restore(); }
    }
    c.save(); c.globalAlpha = .7 * (1 - Math.abs(p - .5) * 2);
    for (let i = 0; i < 3; i++) { const yy = h.y - 10 - ((p * 3 + i / 3) % 1) * 80; E(c, h.x, yy, 30, 7); stk(c, '#8ff8ff', 2); }
    c.restore();
    return;
  }
  if (h.form) {
    const hop = h.moving ? -Math.abs(Math.sin(h.walk * .8)) * 9 : 0;
    const R = G.round, nervous = R && R.type === 'hide' && R.S > 55 ? Math.sin(t * 40) * .03 * (R.S / 100) : 0;
    if (!h.noMarker) {
      c.save(); c.globalAlpha = .55 + .2 * Math.sin(t * 4); c.setLineDash([4, 4]); c.lineDashOffset = -t * 12;
      E(c, h.x, h.y - h.z + 2, PROPS[h.form].w * .45 + 6, 7); stk(c, '#7ff6ff', 1.6); c.setLineDash([]);
      c.fillStyle = '#7ff6ff'; const ty = h.y - h.z - PROPS[h.form].h - 12 + Math.sin(t * 4) * 2; poly(c, [[h.x - 5, ty - 6], [h.x + 5, ty - 6], [h.x, ty]]); c.fill();
      c.restore();
    }
    drawSprite(c, h.form, h.x, h.y - h.z + hop, 1, h.v, { rot: nervous, sy: 1 + Math.sin(t * 2.2) * .012 });
    return;
  }
  drawHeroine(c, h.x, h.y, .72, { t, outfit: h.outfit, moving: h.moving, walk: h.walk, flip: h.flip, glam: G.glam, blink: h.blink, glass: h.glass, pick: h.pick, mouth: h.mouth, look: h.look });
}
function drawHunter(c, hn) {
  const o = { t: hn.t, moving: hn.state === 'walk' && !hn.pose, walk: hn.walk, flip: hn.flip, blink: hn.blink, mouth: hn.mouth, lens: hn.lens, jump: hn.jump };
  if (hn.pose === 'armsUp') o.armsUp = true; if (hn.pose === 'point') o.point = true;
  if (hn.who === 'emma') drawEmma(c, hn.x, hn.y, .85, { t: hn.t, moving: o.moving, walk: hn.walk, flip: hn.flip, blink: hn.blink, sniff: hn.sniff, bark: hn.bark > 0, tongue: hn.state === 'walk', wagFast: hn.rush || hn.happy });
  else drawKid(c, hn.x, hn.y, .8, hn.who, o);
}
function drawSecretTells(c, p) {
  const s = p.secret, t = G.t, ph = (t + p.seed) % 4.2, on = ph < 1.3;
  const sp = sprite(p.kind, p.s, p.v), top = p.y - p.z - PROPS[p.kind].h * p.s;
  if (s.who === 'dima') { // blond curl
    c.save(); c.translate(p.x + 3, top + 2); c.rotate(Math.sin(t * 3) * .2);
    C(c, 0, -3, 3.4, '#f4d57f'); C(c, 3, -6, 2.6, '#eec866'); C(c, -1, -4, 1.2, 'rgba(255,252,225,.9)'); c.restore();
    if (on) { const bl = (ph % 1.3) > 1.1; C(c, p.x - 4, top + 16, 2.2, '#fff'); C(c, p.x + 4, top + 16, 2.2, '#fff'); if (!bl) { C(c, p.x - 4, top + 16.4, 1.3, '#2a1b0f'); C(c, p.x + 4, top + 16.4, 1.3, '#2a1b0f'); } }
  } else if (s.who === 'emma') {
    const wag = Math.sin(t * (on ? 20 : 6)) * .5;
    c.save(); c.translate(p.x + PROPS[p.kind].w * p.s * .38, p.y - p.z - 8); c.rotate(-.9 + wag);
    for (let k = 0; k < 4; k++) C(c, k * 1.6, -k * 3.4, 4 - k * .5, k % 2 ? EM.l : EM.b); c.restore();
  } else if (s.who === 'danya') {
    E(c, p.x - 9, p.y - p.z - 1, 5, 2.6, '#d7363b'); E(c, p.x + 9, p.y - p.z - 1, 5, 2.6, '#d7363b');
    if (on) { C(c, p.x - 5, top + 18, 2.4, '#fff'); C(c, p.x + 5, top + 18, 2.4, '#fff'); C(c, p.x - 5 + Math.sin(t * 3) * 1, top + 18.3, 1.4, '#2a1b0f'); C(c, p.x + 5 + Math.sin(t * 3), top + 18.3, 1.4, '#2a1b0f'); }
  } else if (s.who === 'paraffin') {
    if (on) twinkle(c, p.x - 8 + (ph * 12), top + 14, 4, Math.sin(ph / 1.3 * Math.PI));
  }
}
function render() {
  const sc = G.scene;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!sc) { ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, cv.width, cv.height); return; }
  if (!bgCache) {
    bgCache = document.createElement('canvas'); bgCache.width = cv.width; bgCache.height = cv.height;
    const b = bgCache.getContext('2d'); b.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY); BG[sc.bg](b, VB);
  }
  ctx.drawImage(bgCache, 0, 0);
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
  const c = ctx, t = G.t;
  if (ANIM[sc.bg]) ANIM[sc.bg](c, t);
  if (sc.under) sc.under(c, t);
  // rings (hints)
  for (const r of G.rings) { const a = clamp(r.life / r.max, 0, 1); c.save(); c.globalAlpha = a; E(c, r.x, r.y, r.r * (1.3 - a * .3), r.r * .45 * (1.3 - a * .3)); stk(c, r.col || '#ffcf5a', 3); c.restore(); }
  // drawables
  const list = [];
  for (const p of sc.props) if (!p.hidden) list.push({ y: p.y + (p.z ? .5 : 0), p });
  if (G.hero && G.hero.visible) list.push({ y: G.hero.y + (G.hero.z ? .6 : 0) + .1, hero: G.hero });
  for (const hn of G.hunters) if (!hn.out) list.push({ y: hn.y + .2, hn });
  for (const a of G.actors) list.push({ y: a.y + .3, a });
  list.sort((a, b) => a.y - b.y);
  for (const it of list) {
    if (it.p) {
      const p = it.p; let o = {};
      if (p.shake > 0) o.rot = Math.sin(p.shake * 40) * .12 * p.shake;
      if (p.secret && !p.secret.done) { const ph = (t + p.seed) % 4.2; o.sy = 1 + Math.sin(t * 3 + p.seed) * .018; if (ph < 1.3) o.rot = (o.rot || 0) + Math.sin(ph * 18) * .07; }
      if (p.scaleAnim) { o.sx = p.scaleAnim; o.sy = p.scaleAnim; }
      if (p.glow) { c.save(); c.globalAlpha = .5 + .3 * Math.sin(t * 4); C(c, p.x, p.y - p.z - PROPS[p.kind].h * .5, 40, RG(c, p.x, p.y - p.z - PROPS[p.kind].h * .5, 40, 'rgba(255,220,120,.55)', 'rgba(255,220,120,0)')); c.restore(); }
      if (p.draw) p.draw(c, p, t); else drawSprite(c, p.kind, p.x, p.y - p.z, p.s, p.v, o);
      if (p.secret && !p.secret.done) drawSecretTells(c, p);
    } else if (it.hero) drawHeroActor(c, it.hero);
    else if (it.hn) drawHunter(c, it.hn);
    else if (it.a) it.a.draw(c, it.a, t);
  }
  if (sc.over) sc.over(c, t);
  drawFx(c);
  for (const b of G.bubbles) {
    const a = b.a, x = a.x != null ? a.x : b.x, y = (a.x != null ? actorTop(a) : b.y) - 2;
    const al = b.t < .15 ? b.t / .15 : (b.t > b.dur - .3 ? (b.dur - b.t) / .3 : 1);
    drawBubble(c, x, y, b.text, { alpha: clamp(al, 0, 1), bg: b.bg, color: b.color, size: b.size });
  }
  if (G.cine) G.cine.draw(c, G.cine.t);
}

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  let dt = Math.min(.05, (now - last) / 1000); last = now;
  dt *= G.ts;
  if (!G.paused) step(dt);
  render();
  requestAnimationFrame(frame);
}
function step(dt) {
  G.t += dt;
  if (G.cine) { G.cine.t += dt; if (G.cine.update) G.cine.update(dt); if (G.cine.t >= G.cine.dur) { const cc = G.cine; G.cine = null; cc.done(); } }
  else {
    updHero(dt);
    for (const hn of G.hunters) { updActorAnim(hn, dt); }
    if (G.round && (G.round.type === 'hide' || G.round.ownMove)) G.round.update(dt);
    else {
      for (const hn of G.hunters) if (hn.state === 'walk') { if (updHunterMove(hn, dt)) { hn.state = 'idle'; if (hn.onArrive) { const f = hn.onArrive; hn.onArrive = null; f(); } } }
      if (G.round && G.round.update) G.round.update(dt);
    }
    if (G.scene && G.scene.update) G.scene.update(dt);
  }
  for (const p of G.scene ? G.scene.props : []) if (p.shake > 0) p.shake = Math.max(0, p.shake - dt * 2);
  for (const r of G.rings) r.life -= dt; G.rings = G.rings.filter(r => r.life > 0);
  for (const b of G.bubbles) b.t += dt; G.bubbles = G.bubbles.filter(b => b.t < b.dur);
  updFx(dt);
  if (G.waiters.length) { const keep = []; for (const w of G.waiters) { if (w.cond()) w.r(); else keep.push(w); } G.waiters = keep; }
}

/* ---------- input ---------- */
cv.addEventListener('pointerdown', e => {
  AU.init();
  if (G.cine && G.cine.onTap) { G.cine.onTap(); return; }
  if (!G.onTap) return;
  const x = (e.clientX - OX) / SC, y = (e.clientY - OY) / SC;
  G.onTap(x, y);
});

/* ---------- UI helpers ---------- */
function hud(on, chap, name) { $('hud').classList.toggle('off', !on); if (chap != null) { $('lvl').querySelector('b').textContent = chap; $('lvl').querySelector('span').textContent = name; } }
let tickV = -1;
function setTimer(s) { const el = $('timer'); if (s != null) { const tv = Math.ceil(Math.max(0, s)); if (tv !== tickV) { if (tickV > 0 && tv <= 5 && G.round && G.round.phase === 'hunt') AU.sfx(tv === 0 ? 'tock' : 'tick'); tickV = tv; } } else tickV = -1; if (s == null) { el.textContent = ''; el.classList.remove('warn'); return; } const v = Math.max(0, Math.ceil(s)); el.textContent = '0:' + String(v).padStart(2, '0'); el.classList.toggle('warn', v <= 5 && v > 0); }
function stat(on, which) {
  $('stat').classList.toggle('off', !on);
  $('detm').style.display = which === 'blend' ? 'none' : ''; $('blendm').style.display = which === 'det' ? 'none' : '';
}
function setMeter(id, v, label) { const m = $(id); m.querySelector('i').style.width = clamp(v, 0, 100) + '%'; m.querySelector('i').style.backgroundPosition = (id === 'detm' ? -clamp(v, 0, 100) * 3 : -(100 - clamp(v, 0, 100)) * 3) + 'px 0'; m.querySelector('.v').textContent = label != null ? label : Math.round(v) + '%'; }
let tipTO = 0;
function tip(text, ms, hi) { const el = $('tip'); clearTimeout(tipTO); if (!text) { el.classList.add('off'); return; } el.textContent = text; el.classList.remove('off'); el.classList.toggle('hi', !!hi); layoutOverlay(); if (ms) tipTO = setTimeout(() => el.classList.add('off'), ms); }
/* keep tips & toasts off the play field: find free space above/below the action */
function contentBounds() {
  const sc = G.scene; if (!sc) return null;
  let top = 1e9, bot = -1e9;
  for (const p of sc.props) { if (p.hidden) continue; const d = PROPS[p.kind]; if (!d) continue; top = Math.min(top, p.y - (p.z || 0) - d.h * (p.s || 1) - 6); bot = Math.max(bot, p.y + 6); }
  const h = G.hero; if (h && h.visible) { top = Math.min(top, h.form ? h.y - PROPS[h.form].h - 26 : h.y - 120); bot = Math.max(bot, h.y + 8); }
  for (const hn of G.hunters) if (!hn.out) { top = Math.min(top, actorTop(hn) - 24); bot = Math.max(bot, hn.y + 8); }
  for (const a of G.actors) if (a.x != null) { top = Math.min(top, a.y - 40); bot = Math.max(bot, a.y + 8); }
  if (G.round && sc.walk && (G.round.type === 'hide' || G.round.type === 'prosecco')) { top = Math.min(top, sc.walk[1] - 40); bot = Math.max(bot, sc.walk[3] + 6); }
  if (top > 1e8) return null;
  return { top: OY + top * SC, bot: OY + bot * SC };
}
function overlayZones() {
  const vis = id => { const e = $(id); return e && !e.classList.contains('off') && getComputedStyle(e).visibility !== 'hidden' ? e.getBoundingClientRect() : null; };
  let upper = 8; for (const id of ['hud', 'stat']) { const r = vis(id); if (r && r.height) upper = Math.max(upper, r.bottom + 6); }
  const br = vis('bar'); const lower = br && br.height ? br.top - 6 : innerHeight - 8;
  const cb = contentBounds() || { top: upper + 200, bot: lower };
  return { upper, lower, top: cb.top, bot: cb.bot };
}
function placeBox(el, z) {
  el.classList.remove('sm');
  const fit = () => { const h = el.offsetHeight, a = z.top - z.upper, b = z.lower - z.bot; if (h <= a) return z.upper + Math.max(0, Math.min(10, (a - h) / 2)); if (h <= b) return z.bot + (b - h) / 2; return null; };
  let y = fit(); if (y == null) { el.classList.add('sm'); y = fit(); }
  if (y == null) { const h = el.offsetHeight; y = (z.top - z.upper) >= (z.lower - z.bot) ? z.upper : Math.max(z.upper, z.lower - h); }
  el.style.top = Math.round(y) + 'px';
}
function layoutOverlay() {
  const z = overlayZones(), t = $('tip'), o = $('toast');
  if (!t.classList.contains('off')) placeBox(t, z);
  if (o.classList.contains('on')) { const tr = !t.classList.contains('off') ? t.getBoundingClientRect() : null; const z2 = Object.assign({}, z); if (tr && tr.top < z.top) z2.upper = tr.bottom + 6; else if (tr) z2.lower = tr.top - 6; placeBox(o, z2); }
}
setInterval(() => { if (!$('tip').classList.contains('off') || $('toast').classList.contains('on')) layoutOverlay(); }, 400);
addEventListener('resize', () => setTimeout(layoutOverlay, 50));
let toastTO = 0;
function toast(html, ms) { const el = $('toast'); el.innerHTML = html; el.classList.add('on'); layoutOverlay(); clearTimeout(toastTO); toastTO = setTimeout(() => el.classList.remove('on'), ms || 1800); }
function bar(on) { $('bar').classList.toggle('off', !on); }
function tiles(kinds, onPick, active) {
  const el = $('tiles'); el.innerHTML = '';
  (kinds || []).forEach(k => {
    const b = document.createElement('button'); b.className = 'tile glass' + (k === active ? ' on' : ''); b.dataset.k = k;
    b.appendChild(iconCanvas(k, nearestVariantSafe(k))); const s = document.createElement('span'); s.textContent = PROPS[k].name; b.appendChild(s);
    b.onclick = () => { AU.init(); onPick(k); };
    el.appendChild(b);
  });
}
function nearestVariantSafe(k) { try { return G.scene ? nearestVariant(k, 200, 450) : 0; } catch (e) { return 0; } }
function markTile(k) { document.querySelectorAll('.tile').forEach(t => t.classList.toggle('on', t.dataset.k === k)); }
function acts(list) {
  const el = $('acts'); el.innerHTML = '';
  (list || []).forEach(a => {
    const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.innerHTML = a.label + (a.small ? `<small>${a.small}</small>` : ''); if (a.id) b.id = a.id; b.disabled = !!a.disabled;
    b.onclick = () => { AU.init(); AU.sfx('ui'); a.on(b); }; el.appendChild(b);
  });
}
function portrait(who, o) {
  const cnv = document.createElement('canvas'); const k = 2; cnv.width = 92 * k; cnv.height = 92 * k; const c = cnv.getContext('2d'); c.scale(k, k);
  o = o || {};
  if (who === 'hero') drawHeroine(c, 46, 46 + 84 * 1.55 + 6, 1.55, { outfit: o.outfit || 'captain', glam: o.glam != null ? o.glam : G.glam, t: 1, noShadow: true, towel: o.towel, mouth: o.mouth });
  else if (who === 'danya') drawKid(c, 46, 46 + 61 * 1.75 + 4, 1.75, 'danya', { t: 0 });
  else if (who === 'dima') drawKid(c, 46, 46 + 48 * 1.9 + 4, 1.9, 'dima', { t: 0 });
  else if (who === 'emma') drawEmma(c, 22, 62 + 27 * 1.9 - 8, 1.9, { t: .3, tongue: true });
  else if (who === 'paraffin') { c.translate(46, 64); c.scale(1.5, 1.5); PROPS.paraffin.draw(c, 0); }
  else if (who === 'cheese') { c.translate(46, 64); c.scale(1.4, 1.4); PROPS.wedge.draw(c, 0); }
  else if (who === 'currant') { c.translate(46, 76); c.scale(1.2, 1.2); PROPS.currant.draw(c, 3); }
  return cnv;
}
let typeTimer = 0;
function dialog(o) {
  return new Promise(res => {
    const d = $('dlg'), card = d.querySelector('.card');
    card.querySelector('.tag').textContent = o.tag || '';
    card.querySelector('.tag').style.display = o.tag ? '' : 'none';
    const h2 = card.querySelector('h2'); h2.textContent = o.title || ''; h2.style.display = o.title ? '' : 'none'; h2.className = o.tone || '';
    const ports = card.querySelector('.ports'); ports.innerHTML = ''; ports.className = 'ports' + (o.ports && o.ports.length > 2 ? ' three' : '');
    (o.ports || []).forEach(p => { const el = document.createElement('div'); el.className = 'port'; el.appendChild(portrait(p.who, p)); if (p.name) { const n = document.createElement('div'); n.innerHTML = `<b>${p.name}</b>${p.sub ? '<br>' + p.sub : ''}`; el.appendChild(n); } ports.appendChild(el); });
    ports.style.display = (o.ports && o.ports.length) ? '' : 'none';
    const txt = card.querySelector('.txt'), full = o.text || ''; txt.textContent = ''; let i = 0; clearInterval(typeTimer);
    const finish = () => { clearInterval(typeTimer); txt.textContent = full; i = full.length; };
    typeTimer = setInterval(() => { i += 2; txt.textContent = full.slice(0, i); if (i % 6 === 0) AU.sfx('type'); if (i >= full.length) finish(); }, 22);
    txt.onclick = finish;
    const bt = card.querySelector('.btns'); bt.innerHTML = '';
    (o.btns || [{ t: o.btn || 'Далее', v: 1 }]).forEach(b => {
      const e = document.createElement('button'); e.className = 'btn ' + (b.cls || ''); e.textContent = b.t;
      e.onclick = () => { AU.init(); AU.sfx('ui'); if (i < full.length) { finish(); return; } d.classList.remove('on'); setTimeout(() => res(b.v), 250); };
      bt.appendChild(e);
    });
    d.classList.add('on'); card.scrollTop = 0; AU.sfx('open');
  });
}
function levelCard(n, t, s) {
  return new Promise(res => {
    const el = $('lcard'); el.querySelector('.n').textContent = n; el.querySelector('.t').textContent = t; el.querySelector('.s').textContent = s || '';
    const tt = el.querySelector('.t'); tt.style.animation = 'none'; void tt.offsetWidth; tt.style.animation = '';
    el.classList.add('on'); AU.sfx('boom'); AU.sfx('whoosh');
    setTimeout(() => { el.classList.remove('on'); setTimeout(res, 350); }, 2100);
  });
}
function clearUI() { bar(false); tiles([]); acts([]); tip(''); stat(false); setTimer(null); }
function cine(dur, draw, o) { return new Promise(res => { G.cine = Object.assign({ t: 0, dur, draw, done: res }, o || {}); }); }

/* ================= HIDE ROUND (prop hunt) ================= */
function hideRound(cfg) {
  return new Promise(res => {
    const h = G.hero, R = { type: 'hide', cfg, phase: 'prep', t: cfg.prep, S: 0, charges: cfg.charges || 2, relocating: false, blend: 0, intuit: rnd(5, 8), res, over: false, warned: false, spoke: 0 };
    G.round = R; h.visible = true; h.noMarker = false;
    hud(true); stat(true, 'both'); setMeter('detm', 0); setMeter('blendm', 0, '—'); setTimer(R.t); bar(true);
    const pickForm = k => {
      if (R.over || h.morph) return;
      if (R.phase === 'hunt') {
        const near = G.hunters.find(hn => !hn.out && dist(hn.x, hn.y, h.x, h.y) < 150);
        if (near) { R.S += 38; say(near, near.who === 'emma' ? 'Р-р-р?!' : near.who === 'dima' ? 'Ой! Волшебство!' : 'Эй! Оно превратилось!', 2); AU.sfx('alert'); hunterGo(near, h.x + 22, h.y + 8, { hero: true, x: h.x, y: h.y }); near.rush = true; }
      }
      if (h.moving) { h.moving = false; h.tx = h.x; h.ty = h.y; }
      morphHero(k); markTile(k);
      setTimeout(() => { if (!R.over && h.form) snapHero(); }, 400);
      if (R.phase === 'prep') $('hidebtn') && ($('hidebtn').disabled = false);
    };
    tiles(cfg.kinds, pickForm, null);
    const prepActs = () => acts([{ id: 'hidebtn', label: 'СПРЯТАТЬСЯ', small: 'охотники выйдут сразу', disabled: true, on: () => startHunt() }]);
    prepActs();
    tip(cfg.tip || 'Нажми на пол — капитан пойдёт туда. Выбери предмет внизу — она превратится в него. Прячься рядом с похожими вещами!');
    const relocBtn = () => acts([{ id: 'reloc', label: R.relocating ? 'Куда? Нажми на место' : 'СМЕНИТЬ МЕСТО', small: R.relocating ? 'или нажми ещё раз для отмены' : `осталось: ${R.charges}`, cls: R.relocating ? 'coral' : 'alt', disabled: R.charges <= 0 && !R.relocating, on: () => { R.relocating = !R.relocating; relocBtn(); } }]);
    function startHunt() {
      if (R.phase !== 'prep') return;
      if (!h.form) { const k = cfg.kinds[0]; morphHero(k); markTile(k); }
      if (h.moving) { h.moving = false; h.tx = h.x; h.ty = h.y; snapHero(); }
      R.phase = 'hunt'; R.t = cfg.survive; setTimer(R.t); tip('Охотники вышли на поиски! Не шевелись… или смени место, если рядом опасно.', 3500);
      AU.sfx('alert'); AU.sfx('whoosh'); toast('ОНИ ИДУТ!<small>Продержись ' + cfg.survive + ' секунд</small>', 1800);
      relocBtn();
      (cfg.hunters || ['danya', 'dima', 'emma']).forEach((w, i) => {
        const sp = cfg.spawn || { x: -40, y: 470 };
        const hn = mkHunter(w, sp.x - i * 26, sp.y + i * 30);
        hn.delay = i * .9;
        hunterGo(hn, 70 + i * 40, sp.y + i * 30 - 10, null);
        setTimeout(() => say(hn, { danya: 'Мама, ты где?', dima: 'Мама-а-а!', emma: 'Гав!' }[w], 2), 500 + i * 700);
      });
    }
    G.onTap = (x, y) => {
      if (R.over) return;
      if (R.phase === 'prep') {
        const dp = cfg.dryer && hitProp(x, y, p => p.kind === 'dryer');
        if (dp) { dryerCine().then(() => { R.charges++; toast('+1 смена места<small>Охотники ослеплены красотой</small>', 2200); }); return; }
        heroMoveTo(x, y);
      } else if (R.phase === 'hunt') {
        if (R.relocating) {
          R.relocating = false; R.charges--; heroMoveTo(x, y); relocBtn(); AU.sfx('whoosh');
          const seen = G.hunters.filter(hn => !hn.out && dist(hn.x, hn.y, h.x, h.y) < 120);
          if (seen.length) { R.S += 22 * seen.length; say(seen[0], seen[0].who === 'emma' ? 'Гав?!' : 'Оно шевелится!', 1.8); }
          else R.S = Math.max(0, R.S - 25);
        } else { tip('Не шевелись! Чтобы перебежать, нажми «Сменить место».', 2200); }
      }
    };
    R.update = dt => {
      if (R.over) { for (const hn of G.hunters) if (hn.state === 'walk') { if (updHunterMove(hn, dt)) { hn.state = 'idle'; if (hn.onArrive) { const f = hn.onArrive; hn.onArrive = null; f(); } } } return; }
      R.t -= dt; setTimer(R.t);
      R.blend = h.form ? blendAt(h.form, h.x, h.y) : 0;
      setMeter('blendm', R.blend * 100, h.form ? Math.round(R.blend * 100) + '%' : '—');
      if (R.phase === 'prep') {
        if (R.t <= 0) startHunt();
        return;
      }
      // hunters
      let near = false;
      for (const hn of G.hunters) {
        if (hn.delay > 0) { hn.delay -= dt; continue; }
        const P = HUNTER[hn.who];
        if (hn.state === 'walk') { if (updHunterMove(hn, dt)) { hn.state = 'inspect'; hn.timer = P.inspect * (hn.target && hn.target.hero ? 1.25 : 1); hn.rush = false; startInspect(hn); } }
        else if (hn.state === 'inspect') { hn.timer -= dt; if (hn.timer <= 0) { endInspect(hn); nextTarget(hn); } }
        else nextTarget(hn);
        const d = dist(hn.x, hn.y, h.x, h.y), Rr = 105;
        if (d < Rr && !h.morph) { near = true; R.S += dt * P.rate * (1 - R.blend * .85) * (1 - d / Rr); }
        if (h.moving && d < 150) R.S += dt * 45;
      }
      if (!near) R.S = Math.max(0, R.S - dt * 8);
      R.hb = (R.hb || 0) - dt; if (R.S > 45 && R.hb <= 0) { AU.sfx('heart'); R.hb = 1.15 - Math.min(1, R.S / 100) * .6; }
      R.intuit -= dt;
      if (R.intuit <= 0) {
        R.intuit = rnd(8, 11);
        const dm = G.hunters.find(x => x.who === 'dima');
        if (dm && Math.random() < .25 && !(dm.target && dm.target.hero)) { hunterGo(dm, h.x + 20, h.y + 8, { hero: true, x: h.x, y: h.y }); dm.rush = true; say(dm, 'Мама тут!', 1.8); }
      }
      setMeter('detm', R.S);
      if (R.S > 60 && !R.warned) { R.warned = true; tip('Опасно! Тебя почти нашли — смени место!', 2500); AU.sfx('alert'); }
      if (R.S < 40) R.warned = false;
      if (R.S >= 100) caught();
      else if (R.t <= 0) survived();
    };
    function heroTarget() { return { hero: true, x: h.x, y: h.y }; }
    function nextTarget(hn) {
      const cand = G.scene.props.filter(p => !p.hidden && cfg.kinds.concat(cfg.extra || []).includes(p.kind) && !hn.last.includes(p.id));
      const wHero = .8 + R.S / 30;
      const total = cand.length + wHero;
      let r = Math.random() * total, tgt = null;
      if (r < wHero) tgt = heroTarget(); else tgt = cand[Math.floor(r - wHero)] || pick(cand);
      if (!tgt) tgt = heroTarget();
      const side = Math.random() < .5 ? -1 : 1, w = tgt.hero ? (h.form ? PROPS[h.form].w : 30) : PROPS[tgt.kind].w * (tgt.s || 1);
      hunterGo(hn, tgt.x + side * (w / 2 + 10), tgt.y + 6, tgt);
      if (!tgt.hero) { hn.last.push(tgt.id); if (hn.last.length > 3) hn.last.shift(); }
      if (Math.random() < .25 && R.spoke <= 0) { R.spoke = 1; say(hn, pick({ danya: ['Мам, можно мультики?', 'Где же мама?..', 'Я всё равно найду!', 'Мама, я тебя слышу!'], dima: ['Мама?', 'Ням-ням!', 'Би-би!', 'Ма-ма!'], emma: ['Нюх-нюх', 'Гав!', '*чих*'] }[hn.who]), 1.8); setTimeout(() => R.spoke = 0, 2500); }
    }
    function startInspect(hn) {
      hn.flip = (hn.target ? hn.target.x : hn.x) < hn.x;
      if (hn.who === 'danya') hn.lens = true;
      if (hn.who === 'emma') { hn.sniff = true; AU.sfx('sniff'); }
      if (hn.who === 'dima') hn.pose = 'point';
    }
    function endInspect(hn) {
      hn.lens = false; hn.sniff = false; hn.pose = null;
      const tg = hn.target; if (!tg) return;
      const isHero = tg.hero && dist(tg.x, tg.y, h.x, h.y) < 40 && !h.moving;
      if (isHero) {
        const b = R.blend;
        if (hn.who === 'danya') { const add = 8 + 78 * (1 - b); R.S += add; say(hn, add > 30 ? 'Хм… очень подозрительно!' : 'Хм… вроде обычный ' + PROPS[h.form].name.toLowerCase() + '…', 2); }
        else if (hn.who === 'emma') {
          if (Math.random() < .22 + .55 * (1 - b)) { R.S += 25; hn.bark = 1; AU.sfx('bark'); say(hn, 'ГАВ! ГАВ!', 1.6, { bg: '#ffcf5a' }); floatText(h.x, h.y - 60, 'Эмма что-то учуяла!', '#ffcf5a');
            setTimeout(() => { if (R.over) return; G.hunters.filter(x => x !== hn).forEach(o => { if (Math.random() < .8) { hunterGo(o, h.x + (o.who === 'danya' ? -24 : 24), h.y + 8, heroTarget()); o.rush = true; } }); tip('Эмма лает! Сейчас сюда прибегут — смени место!', 2500); }, 700); }
          else { R.S += 6; say(hn, '*чих*', 1.4); }
        } else { const add = 6 + Math.random() * 22 + 40 * (1 - b); R.S += add; say(hn, add > 40 ? 'Мама?.. Мама!' : 'Хи-хи', 1.6); }
      } else if (tg.kind && Math.random() < .35) {
        say(hn, hn.who === 'emma' ? 'нюх…' : hn.who === 'dima' ? 'Не мама.' : 'Просто ' + PROPS[tg.kind].name.toLowerCase() + '.', 1.4);
      }
    }
    async function caught() {
      R.over = true; tip(''); acts([]); setMeter('detm', 100); AU.sfx('alert');
      G.hunters.forEach((hn, i) => { hn.lens = false; hn.sniff = false; hn.pose = null; hunterGo(hn, h.x + [-30, 30, 0][i % 3], h.y + [10, 10, 22][i % 3], null); hn.rush = true; });
      toast('МАМА ОБНАРУЖЕНА!', 1600);
      await wait(1300);
      morphHero(null); AU.sfx('poof'); poof(h.x, h.y - 30, 20);
      await wait(700);
      G.hunters.forEach(hn => { hn.state = 'idle'; hn.flip = hn.x > h.x; hn.pose = 'armsUp'; hn.happy = true; hn.jump = true; hn.mouth = 'open'; });
      const d = G.hunters.find(x => x.who === 'danya'), m = G.hunters.find(x => x.who === 'dima'), e = G.hunters.find(x => x.who === 'emma');
      if (d) say(d, 'Нашёл! Мам, поиграй со мной!', 2.6); setTimeout(() => m && say(m, 'Мама! Хочу кушать!', 2.4), 500); setTimeout(() => { if (e) { say(e, 'Гав-гав!', 2); e.bark = .6; } }, 900);
      h.mouth = 'o'; for (let i = 0; i < 6; i++) G.fx.push({ type: 'heart', x: h.x + rnd(-30, 30), y: h.y - 70, vx: rnd(-10, 10), vy: -40, life: 1.4, max: 1.4 });
      AU.sfx('fail');
      await wait(2400);
      G.hunters.forEach(hn => { hn.jump = false; hn.pose = null; hn.mouth = null; hn.happy = false; });
      clearUI(); G.round = null; G.onTap = null; res({ win: false });
    }
    async function survived() {
      R.over = true; tip(''); acts([]); setTimer(0);
      G.hunters.forEach((hn, i) => { hn.lens = false; hn.sniff = false; hn.pose = null; });
      const d = G.hunters.find(x => x.who === 'danya'), m = G.hunters.find(x => x.who === 'dima');
      if (d) say(d, 'Наверное, мама ушла в магазин…', 2.6); setTimeout(() => m && say(m, 'Мультики!', 2), 700);
      await wait(1200);
      G.hunters.forEach((hn, i) => { hunterGo(hn, -60 - i * 20, hn.y, null); hn.onArrive = () => { hn.out = true; }; });
      await wait(1800);
      morphHero(null); await wait(800);
      h.glass = true; h.mouth = 'laugh'; AU.sfx('win'); confetti(h.x, h.y - 80, 50); toast('НЕВЕРОЯТНО!', 1800);
      await wait(2000);
      h.mouth = null;
      clearUI(); G.round = null; G.onTap = null; res({ win: true });
    }
  });
}

/* ================= SEEK ROUND ================= */
function seekRound(cfg) {
  return new Promise(res => {
    const R = { type: 'seek', found: 0, total: cfg.hidden.length, t: cfg.time || 0, wi: 0, hintCD: cfg.hintAfter || 10, res, over: false, wrongs: 0 };
    G.round = R;
    const secrets = cfg.hidden.map(hd => addProp(hd.kind, hd.x, hd.y, { s: hd.s || 1, v: hd.v || 0, z: hd.z || 0, secret: hd }));
    hud(true); bar(true); tiles([]); stat(false);
    const upd = () => acts([{ id: 'hintb', label: cfg.hintLabel || 'ПОДСКАЗКА', small: R.hintCD > 0 ? `через ${Math.ceil(R.hintCD)} с` : 'готова', cls: 'alt', disabled: R.hintCD > 0, on: hint }]);
    upd();
    setTimer(null);
    const counter = () => { $('timer').textContent = R.found + '/' + R.total; };
    counter();
    tip(cfg.tip || 'Нажимай на подозрительные предметы!');
    function hint() {
      const s = secrets.filter(p => !p.secret.done); if (!s.length) return;
      const p = pick(s);
      if (cfg.onHint) cfg.onHint(p); else { G.rings.push({ x: p.x + rnd(-25, 25), y: p.y + 2, r: 70, life: 1.6, max: 1.6 }); AU.sfx('sparkle'); tip('Где-то здесь…', 1600); }
      R.hintCD = 9; upd();
    }
    let lastLbl = '';
    R.update = dt => {
      if (R.hintCD > 0) { R.hintCD -= dt; const l = Math.ceil(Math.max(0, R.hintCD)) + ''; if (l !== lastLbl) { lastLbl = l; upd(); } }
      for (const p of secrets) {
        if (p.secret.done) continue;
        const ph = (G.t + p.seed) % 4.2;
        if (ph < .02 && Math.random() < .5) { if (p.secret.who === 'dima' || p.secret.who === 'danya') { AU.sfx('giggle'); G.bubbles.push({ a: {}, x: p.x, y: p.y - PROPS[p.kind].h - 4, text: p.secret.who === 'dima' ? 'хи-хи' : 'тсс…', t: 0, dur: 1.2, size: 10 }); } else if (p.secret.who === 'emma') { G.bubbles.push({ a: {}, x: p.x, y: p.y - PROPS[p.kind].h - 4, text: '*нюх*', t: 0, dur: 1.2, size: 10 }); } }
      }
      if (cfg.update) cfg.update(dt, R);
    };
    G.onTap = (x, y) => {
      if (R.over) return;
      const p = hitProp(x, y, p => !p.hidden && !(p.secret && p.secret.done) && (cfg.tappable ? cfg.tappable(p) : true));
      if (!p) return;
      if (p.secret) {
        p.secret.done = true; R.found++; counter(); AU.sfx('found'); poof(p.x, p.y - PROPS[p.kind].h / 2, 16, ['#fff', '#ffe9a8', '#bff6ff']);
        if (cfg.onFound) cfg.onFound(p, R); else revealKid(p);
        if (R.found >= R.total) { R.over = true; setTimeout(() => { clearUI(); G.round = null; G.onTap = null; res({ wrongs: R.wrongs }); }, cfg.endDelay || 2200); }
      } else {
        p.shake = 1; AU.sfx('knock'); setTimeout(() => AU.sfx('wrong'), 90); R.wrongs++;
        const line = cfg.wrong ? cfg.wrong[R.wi++ % cfg.wrong.length] : ('Просто ' + PROPS[p.kind].name.toLowerCase() + '.');
        G.bubbles = G.bubbles.filter(b => !b.wrong);
        G.bubbles.push({ a: {}, x: p.x, y: p.y - p.z - PROPS[p.kind].h * p.s - 2, text: line, t: 0, dur: 2.2, wrong: true, size: 12 });
        if (cfg.onWrong) cfg.onWrong(p, R);
      }
    };
  });
}
function revealKid(p) {
  const who = p.secret.who; p.hidden = true;
  const hn = mkHunter(who, p.x, p.y); hn.state = 'idle'; hn.jump = true; hn.mouth = 'open'; hn.pose = 'armsUp'; hn.happy = true;
  say(hn, { danya: 'Эх! Нашла меня!', dima: 'Ку-ку! Мама!', emma: 'Гав-гав!' }[who], 2.2);
  if (who === 'emma') hn.bark = .8; else AU.sfx('giggle');
  floatText(p.x, p.y - 80, HUNTER[who].name + ' найден' + (who === 'danya' || who === 'dima' ? '!' : 'а!'), '#ffcf5a');
  setTimeout(() => { hn.jump = false; hn.pose = null; hn.mouth = null; }, 1400);
}

/* ================= DRYER SUPERPOWER CINEMATIC ================= */
function cineHero(c, x, y, s, o) {
  if (typeof GL !== 'undefined' && GL) { G.stage3d = { x, y, scale: s / .72, outfit: o.outfit, glam: !!o.glam, towel: !!o.towel, blink: o.blink, mouth: o.mouth, bg: '#140e2e' }; return; }
  drawHeroine(c, x, y, s, o);
}
async function dryerCine() {
  const prevRound = G.round; const keepTap = G.onTap; G.onTap = null;
  $('bar').classList.add('off'); tip(''); const statWas = !$('stat').classList.contains('off'); $('stat').classList.add('off');
  AU.dryer(false);
  let bubbles = [];
  const draw = (c, t) => {
    const cx = 200, cy = 330;
    c.save(); if (!GL) { c.fillStyle = 'rgba(8,6,24,.82)'; c.fillRect(VB.x0, VB.y0, VB.x1 - VB.x0, VB.y1 - VB.y0); }
    C(c, cx, cy - 20, 220, RG(c, cx, cy - 20, 220, t < 2 ? 'rgba(120,200,255,.35)' : t < 4 ? 'rgba(255,170,220,.35)' : 'rgba(255,215,140,.5)', 'rgba(0,0,0,0)'));
    const stage = t < 1.9 ? 0 : t < 4 ? 1 : 2;
    c.font = '900 17px Unbounded, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    c.fillText(['Этап 1: мытьё головы', 'Этап 2: укладка феном', 'Этап 3: …'][stage], cx, 150);
    if (stage === 0) {
      cineHero(c, cx, cy + 150, 2.1, { outfit: 'casual', towel: true, t, blink: (t % 1.6) < .15 ? 1 : 0, mouth: 'smile' });
      for (let i = 0; i < 16; i++) { const a = i * 1.7 + t, r = 70 + (i % 4) * 14; const bx = cx + Math.cos(a) * r, by = cy - 160 + Math.sin(a * 1.3) * 40 - (t * 30 + i * 13) % 60; C(c, bx, by, 6 + (i % 3) * 3, 'rgba(255,255,255,.18)'); c.beginPath(); c.arc(bx, by, 6 + (i % 3) * 3, 0, TAU); stk(c, 'rgba(255,255,255,.7)', 1.2); C(c, bx - 2, by - 2, 1.6, '#fff'); }
    } else if (stage === 1) {
      const q = (t - 1.9) / 2.1;
      cineHero(c, cx, cy + 150, 2.1, { outfit: 'casual', t: t * 3, glam: q > .6, mouth: 'smile' });
      drawDryer(c, cx + 105, cy - 150 + Math.sin(t * 8) * 6, 2.2, .5 + Math.sin(t * 5) * .12);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
      for (let i = 0; i < 7; i++) { const p = (t * 1.8 + i / 7) % 1, x = cx + 70 - p * 120, y = cy - 160 + (i - 3) * 9 + Math.sin(p * 9 + i) * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 12, y - 6, x - 24, y); c.stroke(); }
    } else {
      const q = Math.min(1, (t - 4) / .6);
      c.globalAlpha = q;
      C(c, cx, cy - 40, 170, RG(c, cx, cy - 40, 170, 'rgba(255,240,200,.55)', 'rgba(255,200,120,0)'));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .5; c.save(); c.translate(cx, cy - 40); c.rotate(a); c.fillStyle = 'rgba(255,230,160,.12)'; poly(c, [[0, 0], [220, -12], [220, 12]]); c.fill(); c.restore(); }
      cineHero(c, cx, cy + 150, 2.1 + .05 * Math.sin(t * 2), { outfit: 'villa', glam: true, t, blink: (t % 2.4) < .14 ? 1 : 0, mouth: 'smile' });
      c.font = '900 40px Unbounded, sans-serif'; c.fillStyle = '#ffcf5a'; c.fillText('+300%', cx, cy + 210);
    }
    c.restore();
  };
  AU.sfx('sparkle'); AU.sfx('bubbles');
  setTimeout(() => AU.dryer(true), 1900 / (G.ts || 1)); setTimeout(() => { AU.dryer(false); AU.sfx('sparkle'); AU.sfx('win'); }, 4000 / (G.ts || 1));
  await cine(6.2, draw, { onTap() { if (G.cine && G.cine.t > 4.4) G.cine.t = G.cine.dur; } });
  G.stage3d = null;
  AU.dryer(false);
  G.glam = true; try { localStorage.setItem('m37glam', '1'); } catch (e) { }
  const dp = G.scene.props.find(p => p.kind === 'dryer'); if (dp) dp.glow = false;
  G.paused = true;
  await dialog({ tag: 'Внимание!', title: 'Обнаружена редкая суперспособность', tone: 'good', ports: [{ who: 'hero', outfit: G.hero ? G.hero.outfit : 'villa', glam: true }], text: 'После мытья волос уровень привлекательности капитана увеличивается на 300%.\nУчёные не могут объяснить данное явление.\nРекомендуется не приближаться без защитных очков.', btn: 'Понятно, сияем дальше' });
  G.paused = false;
  if (statWas) $('stat').classList.remove('off');
  if (prevRound && !prevRound.over) $('bar').classList.remove('off');
  G.onTap = keepTap;
}
