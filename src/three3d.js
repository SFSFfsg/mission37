'use strict';
/* ================= 3D LAYER (three.js, procedural models) =================
   Oblique orthographic camera tuned so that the floor point (x, y) of the old
   2D world lands on exactly the same screen spot. Game logic, hit boxes, bubbles
   and particles keep working in 2D coordinates; the 3D layer only renders. */
let GL = null;
(function () {
  if (!window.THREE) return;
  const TH = THREE, PHI = Math.PI / 6, SN = Math.sin(PHI), CS = Math.cos(PHI);
  const glc = document.getElementById('gl');
  let R;
  try { R = new TH.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  if (!R || !R.getContext()) return;
  R.outputColorSpace = TH.SRGBColorSpace; R.toneMapping = TH.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = TH.PCFSoftShadowMap;
  const Zof = y => (y - 450) / SN;
  const V = (x, y, h) => new TH.Vector3(x - 200, (h || 0) / CS, Zof(y));

  /* ---------- caches & helpers ---------- */
  const MC = new Map();
  function M(color, o) {
    o = o || {}; const k = color + '|' + Object.keys(o).map(q => q + ':' + (o[q] && o[q].isTexture ? o[q].uuid : o[q])).join(',');
    let m = MC.get(k); if (m) return m;
    m = new TH.MeshStandardMaterial(Object.assign({ color, roughness: .72, metalness: 0 }, o)); MC.set(k, m); return m;
  }
  const GC = new Map();
  const geo = (k, f) => { let g = GC.get(k); if (!g) { g = f(); GC.set(k, g); } return g; };
  const SPH = geo('sph', () => new TH.SphereGeometry(1, 22, 14));
  const SPHL = geo('sphl', () => new TH.SphereGeometry(1, 12, 8));
  const BOX = geo('box', () => new TH.BoxGeometry(1, 1, 1));
  function mk(g, m, par) { const o = new TH.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; if (par) par.add(o); return o; }
  function S(par, r, x, y, z, m, sx, sy, sz, lo) { const o = mk(lo ? SPHL : SPH, m, par); o.position.set(x, y, z); o.scale.set(r * (sx || 1), r * (sy || sx || 1), r * (sz || sx || 1)); return o; }
  function B(par, w, h, d, x, y, z, m) { const o = mk(BOX, m, par); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); return o; }
  function Cy(par, rt, rb, h, x, y, z, m, seg, open) { const o = mk(geo('cy' + rt + ',' + rb + ',' + (seg || 28) + (open ? 'o' : ''), () => new TH.CylinderGeometry(rt, rb, 1, seg || 28, 1, !!open)), m, par); o.scale.y = h; o.position.set(x, y + h / 2, z); return o; }
  function Cap(par, r, len, x, y, z, m) { const o = mk(geo('cap' + r + ',' + len, () => new TH.CapsuleGeometry(r, len, 6, 14)), m, par); o.position.set(x, y, z); return o; }
  function Lathe(par, pts, m, x, y, z, seg) { const o = mk(geo('la' + pts.join(';') + (seg || 32), () => new TH.LatheGeometry(pts.map(p => new TH.Vector2(p[0], p[1])), seg || 32)), m, par); o.position.set(x || 0, y || 0, z || 0); return o; }
  function Tor(par, r, tube, x, y, z, m, arc) { const o = mk(geo('to' + r + ',' + tube + ',' + (arc || 7), () => new TH.TorusGeometry(r, tube, 10, 28, arc || Math.PI * 2)), m, par); o.position.set(x, y, z); return o; }
  function RB(par, w, h, d, r, x, y, z, m) {
    const g = geo('rb' + [w, h, d, r], () => {
      const s = new TH.Shape(), a = w / 2 - r, b = h / 2 - r;
      s.moveTo(-a, -h / 2); s.lineTo(a, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -b); s.lineTo(w / 2, b); s.quadraticCurveTo(w / 2, h / 2, a, h / 2);
      s.lineTo(-a, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, b); s.lineTo(-w / 2, -b); s.quadraticCurveTo(-w / 2, -h / 2, -a, -h / 2);
      const e = new TH.ExtrudeGeometry(s, { depth: Math.max(.1, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r * .9, bevelSegments: 3, curveSegments: 6 });
      e.translate(0, h / 2, -(d - 2 * r) / 2); return e;
    });
    const o = mk(g, m, par); o.position.set(x, y, z); return o;
  }
  function ctex(w, h, paint, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); paint(g, w, h);
    const t = new TH.CanvasTexture(c); t.colorSpace = TH.SRGBColorSpace; t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = TH.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  const rr = mulberry(77);
  const TX = {};
  const tex = (k, f) => TX[k] || (TX[k] = f());
  const leafTex = (cols, k) => tex('leaf' + k, () => ctex(128, 128, (g, w, h) => { g.fillStyle = cols[0]; g.fillRect(0, 0, w, h); const r = mulberry(k.length * 7 + 3); for (let i = 0; i < 520; i++) { g.fillStyle = cols[1 + Math.floor(r() * (cols.length - 1))]; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 4, 1.4 + r() * 2.4, r() * 3, 0, TAU); g.fill(); } }, [2, 2]));
  const LEAFM = () => M('#ffffff', { map: leafTex(['#2f5a24', '#4f8a3a', '#6aa84f', '#3c7030', '#88b860'], 'g'), roughness: .9 });
  const DLEAFM = () => M('#ffffff', { map: leafTex(['#1e3a18', '#2f5a24', '#3f6e2c', '#4f7a3a'], 'd'), roughness: .9 });
  const woodTex = (base, k) => tex('wood' + k, () => ctex(128, 128, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = mulberry(5); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(60,30,10,${.08 + r() * .15})`; g.lineWidth = .6 + r() * 1.4; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + r() * 6 - 3, w * .6, y + r() * 6 - 3, w, y + r() * 4 - 2); g.stroke(); } }, [1, 1]));
  const SKIN = '#f3c2a2';

  /* ---------- glass / liquid ---------- */
  const GLASSM = () => M('#e8f6ff', { roughness: .05, metalness: .1, transparent: true, opacity: .35 });
  function coupe(par, x, y, z, s) {
    const g = new TH.Group(); g.position.set(x, y, z); g.scale.setScalar(s || 1); par.add(g);
    Cy(g, 3.2, 3.6, .8, 0, 0, 0, GLASSM()); Cy(g, .5, .6, 9, 0, .8, 0, GLASSM());
    Lathe(g, [[0, 9.6], [2, 9.8], [6.2, 12.4], [7.4, 15.2], [7.1, 15.4], [1, 10.6]], GLASSM());
    Lathe(g, [[0, 10.2], [2.4, 10.6], [6.1, 13.2], [6.8, 14.4], [0, 14.4]], M('#f2c95a', { roughness: .15, emissive: '#5a3a00', transparent: true, opacity: .88 }));
    return g;
  }

  /* ================= CHARACTERS ================= */
  function eyes(head, P, r, sp, y, z, iris, lash) {
    P.eyes = [-1, 1].map(sd => {
      const e = new TH.Group(); e.position.set(sd * sp, y, z); head.add(e);
      S(e, r, 0, 0, 0, M('#ffffff', { roughness: .25 }), 1, 1.08, .6);
      S(e, r * .66, 0, -r * .05, r * .42, M(iris, { roughness: .2 }), 1, 1.05, .5);
      S(e, r * .34, 0, -r * .05, r * .6, M('#160a04', { roughness: .1 }), 1, 1, .4);
      S(e, r * .2, r * .25, r * .3, r * .8, M('#ffffff', { emissive: '#ffffff', roughness: .1 }), 1, 1, .3);
      if (lash) { const l = B(e, r * 2.3, r * .32, r * .5, 0, r * .9, r * .2, M('#24120a')); l.rotation.z = -sd * .12; }
      return e;
    });
  }
  function mouthParts(head, P, y, z, w, col) {
    const sm = Tor(head, w, w * .26, 0, y, z, M(col || '#b04450', { roughness: .4 }), Math.PI); sm.rotation.z = Math.PI; sm.scale.z = .6; sm.castShadow = false;
    const op = S(head, w * .95, 0, y - w * .2, z - .4, M('#6a1e2a', { roughness: .5 }), 1, .85, .45); op.visible = false; op.castShadow = false;
    const ln = B(head, w * 1.2, w * .22, w * .3, 0, y - w * .1, z, M('#9a4040')); ln.visible = false; ln.castShadow = false;
    P.mouth = { sm, op, ln };
  }
  function setMouth(P, mo) { if (!P.mouth) return; const m = P.mouth; m.sm.visible = !mo || mo === 'smile' || mo === 'smirk'; m.op.visible = mo === 'open' || mo === 'laugh' || mo === 'o'; m.ln.visible = mo === 'sleep'; if (m.op.visible) m.op.scale.y = (mo === 'o' ? 1.1 : .85) * m.op.scale.x; }
  const HAIRM = glam => M(glam ? '#4a2616' : '#5e3420', { roughness: glam ? .32 : .55, metalness: glam ? .05 : 0 });

  function mkHeroine(outfit, glam) {
    const of = OUTFITS[outfit] || OUTFITS.casual, g = new TH.Group(), P = { g, kind: 'hero' };
    const body = new TH.Group(); g.add(body); P.body = body;
    const skin = M(SKIN, { roughness: .55 }), hair = HAIRM(glam);
    const topM = of.dress ? M(of.dress[0], { roughness: .6 }) : M(of.top[0], { roughness: .7 });
    const legM = of.dress ? skin : M(of.legs, { roughness: .8 }), shoeM = M(of.shoe, { roughness: .5 });
    P.legs = [-1, 1].map(sd => { const L = new TH.Group(); L.position.set(sd * 5.4, 46, 0); body.add(L); Cap(L, 4.1, 32, 0, -20, 0, legM); S(L, 1, 0, -41.5, 2.6, shoeM, 4.6, 3.2, 7.2); return L; });
    if (of.dress) {
      Lathe(body, [[0, 38], [20, 38], [18.5, 48], [14, 62], [11.5, 74], [12.6, 88], [11, 96], [6, 99], [0, 99]], topM);
      Tor(body, 11.2, .9, 0, 74, 0, M('#ffffff', { roughness: .5 })).rotation.x = Math.PI / 2;
    } else {
      Lathe(body, [[0, 40], [12.4, 40], [12.8, 50], [0, 50]], legM);
      Lathe(body, of.coat ? [[0, 30], [17, 30], [14.5, 52], [12, 70], [13, 88], [11, 96], [6, 99], [0, 99]] : [[0, 48], [13, 48], [12, 62], [11.4, 74], [12.8, 88], [11, 96], [6, 99], [0, 99]], topM);
    }
    if (of.apron) { RB(body, 19, 36, 2, .8, 0, 50, 11, M(of.apron[0])); B(body, 9, 6, 1, 0, 62, 12.6, M(of.apron[1])); }
    if (of.captain) { [-1, 1].forEach(sd => S(body, 1.2, sd * 3.6, 80, 11.6, M('#f2c95a', { metalness: .7, roughness: .3 }))); S(body, 1.2, 3.6, 70, 11.6, M('#f2c95a', { metalness: .7, roughness: .3 })); B(body, 6, 3, 1, -6, 88, 10.8, M('#f2c95a', { metalness: .7, roughness: .3 })); }
    if (of.coat) { B(body, 1, 50, 1, 0, 42, 13.4, M('#c8d0da')); }
    Cy(body, 4, 4.4, 8, 0, 95, 0, skin);
    const sleeve = of.dress ? skin : M(of.sleeve || of.top[0], { roughness: .7 });
    P.arms = [-1, 1].map(sd => {
      const A = new TH.Group(); A.position.set(sd * 13, 93, 0); body.add(A);
      Cap(A, 3.5, 24, 0, -15, 0, sleeve); if (of.captain) Tor(A, 3.6, .55, 0, -24, 0, M('#f2c95a', { metalness: .7, roughness: .3 })).rotation.x = Math.PI / 2;
      S(A, 3.4, 0, -31, .5, of.glove ? M(of.glove) : skin); return A;
    });
    P.glass = coupe(P.arms[1], 0, -33, 4, .9); P.glass.rotation.x = 0; P.glass.visible = false;
    const head = new TH.Group(); head.position.set(0, 117, 0); body.add(head); P.head = head;
    S(head, 15.5, 0, 0, 0, skin, 1, 1.04, .98);
    [-1, 1].forEach(sd => S(head, 3, sd * 15, -1, -1, skin, .6, 1, .8));
    eyes(head, P, 3.4, 5.6, 1, 12.6, '#7b4320', true);
    [-1, 1].forEach(sd => { const b = B(head, 6.4, 1.2, 1.4, sd * 5.8, 5.6, 13.6, M('#3a2010')); b.rotation.z = sd * -.1; });
    S(head, 1.5, 0, -3.2, 15.2, skin, 1, 1, .9);
    [-1, 1].forEach(sd => { const c = S(head, 3, sd * 9.4, -4.6, 11.6, M('#ff8f8f', { transparent: true, opacity: .32, roughness: .9 }), 1, .7, .4); c.castShadow = false; });
    mouthParts(head, P, -8.2, 14, 3.1, '#c0485a');
    // hair
    const cap = mk(geo('hcap', () => new TH.SphereGeometry(16.8, 28, 14, 0, TAU, 0, Math.PI * .56)), hair, head); cap.rotation.x = -.62; cap.position.set(0, 1.2, -1);
    S(head, 1, 0, -12, -6.5, hair, glam ? 20.5 : 17.5, glam ? 27 : 24, 12.5);
    const fr = S(head, 1, -6, 10.5, 9.5, hair, 11.5, 4.6, 6); fr.rotation.z = .42;
    const fr2 = S(head, 1, 7.5, 10.4, 8.8, hair, 8, 4.2, 6); fr2.rotation.z = -.5;
    [-1, 1].forEach(sd => S(head, 1, sd * 14.2, -10, 1, hair, 5, 15, 7));
    if (glam) { [-1, 1].forEach(sd => { S(head, 1, sd * 16.5, -20, -1, hair, 7, 11, 8); S(head, 1, sd * 13.5, -30, 2, hair, 6, 7, 6); }); S(head, 1, 0, 14.5, -3, hair, 14, 6, 12); }
    if (of.glasses) { [-1, 1].forEach(sd => { const l = S(head, 3.4, sd * 5.6, 14.6, 6.6, M('#1a1a1a', { roughness: .1, metalness: .4 }), 1, 1, .35); l.rotation.x = -.9; }); }
    if (of.hat) { const hb = new TH.Group(); hb.position.set(0, 9, -1); hb.rotation.x = -.18; head.add(hb); const st = M('#e8cf8a', { roughness: .9 }); Cy(hb, 24, 24, 1.4, 0, 0, 0, st); Cy(hb, 12, 14.5, 10, 0, 1.4, 0, st); Cy(hb, 14.6, 14.6, 2.6, 0, 1.6, 0, M('#4f7d3e')); }
    if (of.goggles) { [-1, 1].forEach(sd => { const t = Tor(head, 4, 1.3, sd * 5.4, 11, 12, M('#3a4a5a', { roughness: .3 })); t.rotation.x = -.6; }); B(head, 34, 1.8, 30, 0, 10.2, -1, M('#2a3442')); }
    const tw = new TH.Group(); head.add(tw); P.towel = tw; tw.visible = false;
    const twm = M('#f8f8f4', { roughness: 1 }); S(tw, 1, 0, 11, -2, twm, 18.5, 13, 18); Tor(tw, 15.5, 4.2, 0, 7, 1, twm).rotation.x = Math.PI / 2 - .25; S(tw, 1, 2, 23, -4, twm, 10, 8, 10);
    P.hairParts = [];
    return P;
  }
  function mkKid(who) {
    const D = who === 'danya', g = new TH.Group(), P = { g, kind: 'kid', who };
    const body = new TH.Group(); g.add(body); P.body = body;
    const skin = M(SKIN, { roughness: .55 });
    const legL = D ? 20 : 14, hip = D ? 24 : 18, top = D ? 50 : 39, hr = D ? 13.4 : 12.8, hy = D ? 64 : 52;
    const legM = D ? M('#cfd8e2', { roughness: .85 }) : M('#272c48', { roughness: .85 });
    P.legs = [-1, 1].map(sd => {
      const L = new TH.Group(); L.position.set(sd * (D ? 4.6 : 4.2), hip, 0); body.add(L); Cap(L, D ? 3.6 : 3.5, legL - 4, 0, -legL / 2 - 1, 0, legM);
      if (D) { S(L, 1, 0, -hip + 2.6, 2, M('#d7363b', { roughness: .4 }), 4.4, 3, 6.6); B(L, 8.6, 1.6, 12, 0, -hip, 2, M('#ffffff')); }
      else { S(L, 1, 0, -hip + 2.4, 1.6, M('#a2a9b3', { roughness: .5 }), 4, 2.8, 5.8); B(L, 7.6, 1.4, 10.6, 0, -hip, 1.6, M('#e9ecef')); }
      return L;
    });
    if (D) {
      Lathe(body, [[0, hip - 4], [13.4, hip - 4], [13, hip + 6], [11.6, top - 8], [11, top - 2], [6, top + 1], [0, top + 1]], M('#2f9a8f', { roughness: .75 }));
      Tor(body, 7.4, 2.2, 0, top - 2.5, 0, M('#2a8a80')).rotation.x = Math.PI / 2;
      B(body, .8, top - hip + 2, 1, 0, hip - 3, 12.2, M('#17524d'));
      [-1, 1].forEach(sd => B(body, 6, 4, 1.4, sd * 6, hip + 4, 11.6, M('#257a72')));
    } else {
      Lathe(body, [[0, hip - 3], [12.6, hip - 3], [12.4, hip + 4], [0, hip + 4]], M('#b87553', { roughness: .8 }));
      Lathe(body, [[0, hip + 4], [12.4, hip + 4], [11.8, hip + 8], [0, hip + 8]], M('#fbfaf2', { roughness: .8 }));
      Lathe(body, [[0, hip + 8], [11.8, hip + 8], [10.6, top - 4], [10, top - 1], [5, top + 1], [0, top + 1]], M('#f4ec9e', { roughness: .8 }));
      B(body, 1.2, top - hip + 3, 1.2, 0, hip - 3, 12, M('#ff5a2a', { roughness: .4 }));
    }
    P.arms = [-1, 1].map(sd => {
      const A = new TH.Group(); A.position.set(sd * (D ? 12 : 11), top - 3, 0); body.add(A);
      Cap(A, D ? 3.3 : 3.1, D ? 14 : 11, 0, D ? -10 : -8.5, 0, D ? M('#2c9187', { roughness: .75 }) : M('#f2eba0', { roughness: .8 }));
      S(A, 3, 0, D ? -19 : -16, .5, skin); return A;
    });
    const lens = new TH.Group(); lens.position.set(0, D ? -20 : -17, 3); P.arms[1].add(lens); lens.visible = false; P.lens = lens;
    Cy(lens, .9, .9, 8, 0, 0, 0, M('#6b4a2a')); const lr = Tor(lens, 5, 1, 0, 13, 0, M('#c9a25a', { metalness: .6, roughness: .3 })); S(lens, 4.6, 0, 13, 0, M('#bfe8ff', { transparent: true, opacity: .45, roughness: .05 }), 1, 1, .25);
    const head = new TH.Group(); head.position.set(0, hy, 0); body.add(head); P.head = head;
    S(head, hr, 0, 0, 0, skin, 1, 1, .98);
    [-1, 1].forEach(sd => S(head, 2.8, sd * hr, -1, -1, skin, .6, 1, .8));
    eyes(head, P, D ? 3.7 : 3.9, D ? 5.2 : 5, 1, hr - 2.4, '#5e4128');
    [-1, 1].forEach(sd => { const b = B(head, 5, 1.1, 1.2, sd * 5.4, 6.4, hr - 1.2, M(D ? '#8a6a3a' : '#d6b06a')); b.rotation.z = sd * -.12; });
    S(head, 1.5, 0, -2.6, hr - .2, skin);
    [-1, 1].forEach(sd => { const c = S(head, 2.8, sd * 8.4, -3.8, hr - 2.4, M('#ff8f8f', { transparent: true, opacity: .36 }), 1, .7, .4); c.castShadow = false; });
    mouthParts(head, P, -6.6, hr - .8, D ? 2.8 : 2.6, '#b04450');
    if (D) {
      const hm = M('#a7814f', { roughness: .65 });
      const cap = mk(geo('kcap', () => new TH.SphereGeometry(14.4, 26, 12, 0, TAU, 0, Math.PI * .55)), hm, head); cap.rotation.x = -.62; cap.position.set(0, 1, -.6);
      for (let i = -2; i <= 2; i++) { const f = S(head, 1, i * 3.6, 8.6 - Math.abs(i) * .5, 10.6 - Math.abs(i) * .7, hm, 3.6, 3, 3.6); f.rotation.z = i * .2; }
      S(head, 1, 0, 2, -5, hm, 14, 12, 10);
    } else {
      const cols = ['#f6dc8e', '#ebc566', '#f4d57f', '#e2b752'];
      S(head, 1, 0, 2, -4, M('#e8c062', { roughness: .6 }), 13.8, 12.6, 11);
      let i = 0;
      for (let a = 0; a < TAU; a += .5) for (const el of [.25, .75, 1.15]) { const x = Math.cos(a) * 12.6 * Math.cos(el), z = -2 + Math.sin(a) * 12.6 * Math.cos(el), y = 2 + 12.6 * Math.sin(el) * .9; if (z > 6 && y < 9) continue; S(head, 4.2 - el * .8, x, y, z, M(cols[i++ % 4], { roughness: .55 })); }
      for (let k = -2; k <= 2; k++) S(head, 3.1, k * 4.2, 9.4 - Math.abs(k) * .6, 8.8 - Math.abs(k) * 1.2, M(cols[(k + 4) % 4], { roughness: .55 }));
      [-1, 1].forEach(sd => { S(head, 3.4, sd * 12.6, 4, 0, M(cols[1])); S(head, 2.8, sd * 12.4, -2, -2, M(cols[2])); });
    }
    return P;
  }
  function mkEmma() {
    const g = new TH.Group(), P = { g, kind: 'emma' }, body = new TH.Group(); g.add(body); P.body = body;
    const fb = M('#8b5637', { roughness: .95 }), fl = M('#a8714a', { roughness: .95 }), fd = M('#5c341d', { roughness: .95 });
    S(body, 1, 0, 21, 0, fb, 17, 12, 11.5);
    const r = mulberry(9);
    for (let i = 0; i < 22; i++) { const a = r() * TAU, b = r() * Math.PI - Math.PI / 2; S(body, 4.4 + r() * 2.2, Math.cos(a) * 14 * Math.cos(b), 21 + Math.sin(b) * 9.6, Math.sin(a) * 9.4 * Math.cos(b), i % 2 ? fb : fl, 1, 1, 1, true); }
    P.legs = [[-10, -5.5], [-10, 5.5], [10, -5.5], [10, 5.5]].map(([x, z]) => { const L = new TH.Group(); L.position.set(x, 14, z); body.add(L); Cap(L, 3.4, 7, 0, -6, 0, fd); S(L, 3.6, 0, -11.4, 0, fb, 1.1, .7, 1, true); return L; });
    const head = new TH.Group(); head.position.set(15, 33, 0); body.add(head); P.head = head;
    S(head, 1, 0, 0, 0, fb, 11, 10.6, 10.4);
    for (let i = 0; i < 16; i++) { const a = r() * TAU, b = r() * 1.6 - .5; S(head, 3.4 + r() * 1.6, -2 + Math.cos(a) * 9 * Math.cos(b), Math.sin(b) * 9 + 1, Math.sin(a) * 9 * Math.cos(b), i % 2 ? fb : fl, 1, 1, 1, true); }
    S(head, 1, 8.6, -3.6, 0, fl, 6, 4.6, 5.4);
    S(head, 2.1, 14, -2.8, 0, M('#140a06', { roughness: .2 }));
    const mouth = S(head, 1, 11, -7.4, 0, M('#5a1a1a'), 3.2, 1.4, 2.6); mouth.visible = false; P.bmouth = mouth;
    const tongue = S(head, 1, 11.4, -8.4, 0, M('#ff7a8a', { roughness: .4 }), 2, 1.3, 1.8); P.tongue = tongue;
    P.eyes = [-1, 1].map(sd => { const e = new TH.Group(); e.position.set(7.2, 2.2, sd * 5.6); head.add(e); S(e, 2.3, 0, 0, 0, M('#120804', { roughness: .1 })); S(e, .7, .9, .8, sd * 1.4, M('#ffffff', { emissive: '#ffffff' })); return e; });
    P.ears = [-1, 1].map(sd => { const e = S(head, 1, -2, -3, sd * 9.6, fd, 4.6, 9, 3.4); e.rotation.x = sd * .25; return e; });
    const tail = new TH.Group(); tail.position.set(-16, 26, 0); body.add(tail); P.tail = tail;
    S(tail, 4.6, -1, 3, 0, fl, 1, 1, 1, true); S(tail, 4, -2, 8, 0, fb, 1, 1, 1, true); S(tail, 3.2, -1, 12, 0, fl, 1, 1, 1, true);
    return P;
  }

  /* ---------- character animation ---------- */
  function animBiped(P, st, t, dt) {
    const mv = !!st.moving, w = st.walk || 0;
    P.legs[0].rotation.x = st.sit ? -1.45 : mv ? Math.sin(w) * .6 : 0; P.legs[1].rotation.x = st.sit ? -1.45 : mv ? -Math.sin(w) * .6 : 0;
    P.body.position.y = st.sit ? -st.sit : mv ? Math.abs(Math.sin(w)) * 2.2 : (st.jump ? Math.abs(Math.sin(t * 8)) * 9 : Math.sin(t * 2.4) * .5);
    P.arms.forEach((A, i) => {
      const sd = i ? 1 : -1; let rx = mv ? -Math.sin(w) * .55 * sd : Math.sin(t * 2 + i) * .04, rz = sd * .12;
      if (st.armsUp) { rz = sd * 2.6; rx = 0; }
      if (i === 1 && st.point) { rx = -1.6; rz = .25; }
      if (i === 1 && st.lens) { rx = -1.35; rz = .1; }
      if (i === 1 && st.glass) { rx = -1.25; rz = -.25; }
      if (i === 1 && st.pick) { rx = -1.1; rz = .2; }
      A.rotation.x += (rx - A.rotation.x) * Math.min(1, dt * 14); A.rotation.z += (rz - A.rotation.z) * Math.min(1, dt * 14);
    });
    if (P.glass) { P.glass.visible = !!st.glass; P.glass.rotation.x = -P.arms[1].rotation.x; }
    if (P.lens) P.lens.visible = !!st.lens;
    if (P.towel) P.towel.visible = !!st.towel;
    P.eyes.forEach(e => e.scale.y = st.blink ? .1 : 1);
    setMouth(P, st.mouth);
    P.head.rotation.y = (st.look || 0) * .35; P.head.rotation.z = Math.sin(t * 1.7) * .03;
    let ry = mv ? (st.flip ? -1.0 : 1.0) : (st.flip ? -.28 : .28);
    if (st.face) ry = 0;
    P.g.rotation.y += (ry - P.g.rotation.y) * Math.min(1, dt * 8);
  }
  function animEmma(P, st, t, dt) {
    const mv = !!st.moving, w = st.walk || 0;
    P.legs.forEach((L, i) => L.rotation.z = mv ? Math.sin(w + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .55 : 0);
    P.legs.forEach(L => L.visible = !st.sleep);
    P.body.position.y = st.sleep ? -9 : (mv ? Math.abs(Math.sin(w)) * 2 : 0);
    P.tail.rotation.x = Math.sin(t * (st.sleep ? 1 : mv ? 16 : 7)) * (st.sleep ? .05 : .5);
    let hz = 0; if (st.sniff) hz = -.45 + Math.sin(t * 14) * .08; if (st.bark > 0) hz = .25;
    P.head.rotation.z += (hz - P.head.rotation.z) * Math.min(1, dt * 12);
    P.bmouth.visible = st.bark > 0; P.tongue.visible = !st.sleep && !(st.bark > 0) && !st.sniff;
    P.eyes.forEach(e => e.scale.y = (st.blink || st.sleep) ? .12 : 1);
    P.ears.forEach((e, i) => e.rotation.z = Math.sin(t * 6 + i) * (mv ? .2 : .05));
    const ry = st.flip ? Math.PI + .55 : -.55;
    let d = ry - P.g.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    P.g.rotation.y += d * Math.min(1, dt * 7);
  }

  /* ================= PROPS ================= */
  const TERRA = () => M('#c4693c', { map: tex('terra', () => ctex(64, 64, (g, w, h) => { g.fillStyle = '#c86e40'; g.fillRect(0, 0, w, h); const r = mulberry(2); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,200,160' : '90,40,20'},${r() * .15})`; g.fillRect(r() * w, r() * h, 2, 2); } }, [2, 1])), roughness: .9 });
  function pot(g, rTop, h, m) { Lathe(g, [[0, 0], [rTop * .72, 0], [rTop * .9, h * .8], [rTop, h * .82], [rTop * 1.02, h], [rTop * .9, h], [0, h * .9]], m || TERRA()); }
  function cheeseTex(kind, v) {
    return tex('ch' + kind + v, () => ctex(128, 128, (g, w, h) => {
      const base = { wedge: ['#f6d35e', '#f3c94a', '#efe0a0'], block: ['#f2dc8a', '#fbf6ea', '#f2f4ee'], wheel: ['#f4d26a', '#f6e29a', '#f7d97a'], brie: ['#fbf3dc'], paraffin: ['#f4ead6'] }[kind];
      g.fillStyle = base[v % base.length] || base[0]; g.fillRect(0, 0, w, h); const r = mulberry(kind.length * 13 + v);
      if (kind === 'wedge' && v === 0) for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h, rd = 4 + r() * 8; g.fillStyle = 'rgba(150,100,20,.55)'; g.beginPath(); g.ellipse(x, y, rd, rd * .85, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,180,.5)'; g.beginPath(); g.ellipse(x - 1, y - 1, rd * .7, rd * .55, 0, 0, TAU); g.fill(); }
      if (kind === 'wedge' && v === 1) for (let i = 0; i < 300; i++) { g.fillStyle = '#1a1208'; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
      if (kind === 'wedge' && v === 2) for (let i = 0; i < 200; i++) { g.fillStyle = r() > .5 ? '#5a8a2a' : '#c8402a'; g.fillRect(r() * w, r() * h, 2, 1.4); }
      if (kind === 'block' && v === 0) for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,240,.8)'; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
      if (kind === 'block' && v === 1) for (let i = 0; i < 40; i++) { g.fillStyle = '#b8203a'; g.beginPath(); g.ellipse(r() * w, r() * h, 2.4, 1.8, r() * 3, 0, TAU); g.fill(); }
      if (kind === 'block' && v === 2) for (let i = 0; i < 26; i++) { g.strokeStyle = r() > .4 ? 'rgba(40,80,110,.7)' : 'rgba(60,110,80,.6)'; g.lineWidth = 1 + r() * 2.4; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += r() * 16 - 8; y += r() * 16 - 8; g.lineTo(x, y); } g.stroke(); }
      if (kind === 'wheel') for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(220,170,60,.45)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 2, 0, TAU); g.fill(); }
      if (kind === 'paraffin') { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    }));
  }
  function bloom(par, x, y, z, col, r) { S(par, r || 2.6, x, y, z, M(col, { roughness: .6 }), 1, .8, 1, true); S(par, (r || 2.6) * .42, x, y + (r || 2.6) * .5, z + .4, M('#ffd84a'), 1, 1, 1, true); }
  const P3 = {
    chair(g) { const w = M('#eef1f6', { roughness: .35 }), cr = M('#b8c2d4', { metalness: .85, roughness: .25 }); Cy(g, 14, 16, 2, 0, 0, 0, cr); Cy(g, 2, 2, 20, 0, 2, 0, cr); RB(g, 54, 12, 40, 5, 0, 22, 2, w); RB(g, 46, 9, 30, 4, 0, 33, 3, M('#3a6fb0', { roughness: .8 })); const bk = RB(g, 52, 44, 10, 5, 0, 26, -16, w); bk.rotation.x = -.18; [-1, 1].forEach(sd => RB(g, 8, 8, 32, 3, sd * 28, 34, 2, w)); },
    lamp(g) { const cr = M('#c8cfdc', { metalness: .8, roughness: .25 }); Cy(g, 11, 13, 3, 0, 0, 0, cr); Cy(g, 1.4, 1.4, 78, 0, 3, 0, cr); const sh = Cy(g, 9, 18, 22, 0, 78, 0, M('#fff2cf', { emissive: '#ffcf70', emissiveIntensity: .9, roughness: .6, side: TH.DoubleSide }), 32, true); sh.castShadow = false; S(g, 4, 0, 84, 0, M('#ffffff', { emissive: '#fff2c0', emissiveIntensity: 2 })); },
    painting(g) { const wd = M('#6b4a2a', { map: woodTex('#7a5634', 'e') }); [-1, 1].forEach(sd => { const l = B(g, 3, 82, 3, sd * 14, 0, 4, wd); l.rotation.z = sd * .12; }); const l3 = B(g, 3, 70, 3, 0, 0, -12, wd); l3.rotation.x = .3; const fr = new TH.Group(); fr.position.set(0, 30, 6); fr.rotation.x = -.12; g.add(fr); B(fr, 54, 60, 4, 0, 0, 0, M('#d4a64a', { metalness: .6, roughness: .35 })); const pic = B(fr, 46, 52, 1, 0, 4, 2.2, M('#ffffff', { map: tex('pic', () => ctex(96, 108, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#3a2a70'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = mulberry(4); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + r() + ')'; c.fillRect(r() * w, r() * h, 1.4, 1.4); } c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(60, 40, 14, 0, TAU); c.fill(); c.fillStyle = '#0b1030'; c.beginPath(); c.arc(66, 36, 12, 0, TAU); c.fill(); c.fillStyle = '#7f6ad8'; c.beginPath(); c.arc(30, 80, 10, 0, TAU); c.fill(); })), roughness: .8 })); pic.castShadow = false; },
    vase(g, v) { const col = ['#3f8fd0', '#e8a33a', '#c9578a'][v % 3]; Lathe(g, [[0, 0], [9, 0], [13, 10], [14, 22], [10, 34], [6, 40], [7.4, 45], [0, 44]], M(col, { roughness: .2, metalness: .1 })); Tor(g, 9.2, .8, 0, 26, 0, M('#ffffff', { roughness: .3 })).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const s = Cy(g, .6, .6, 12, (i - 1) * 3, 44, 0, M('#4f8a3a')); s.rotation.z = (i - 1) * .3; bloom(g, (i - 1) * 6.4, 55 - Math.abs(i - 1) * 1.6, 0, ['#ff6a8a', '#ffffff', '#ffd23f'][i], 3); } },
    suitcase(g, v) { const col = ['#d64a42', '#3a74c8'][v % 2], m = M(col, { roughness: .45 }); RB(g, 40, 44, 18, 4, 0, 4, 0, m); for (const x of [-10, 0, 10]) B(g, 2, 44, 19, x, 4, 0, M(col === '#d64a42' ? '#b8322c' : '#2a5aa8', { roughness: .45 })); const h = Tor(g, 6, 1.4, 0, 49, 0, M('#2a2a30'), Math.PI); h.rotation.z = 0; [-1, 1].forEach(sd => S(g, 2.4, sd * 15, 2.4, 6, M('#222'))); B(g, 14, 9, 1, 8, 26, 9.6, M('#f2e6c0')); },
    crate(g) { const m = M('#ffffff', { map: woodTex('#c08a50', 'c'), roughness: .85 }); B(g, 46, 36, 34, 0, 0, 0, m); const d = M('#8a5a30', { roughness: .9 }); for (const y of [0, 32]) B(g, 47, 4, 35, 0, y, 0, d); [-1, 1].forEach(sd => { const s = B(g, 4, 44, 1, 0, -4, 17.4, d); s.rotation.z = sd * .86; s.position.x = 0; }); B(g, 20, 8, 1, 0, 14, 17.8, M('#2a2a2a', { roughness: 1 })); },
    splant(g) { pot(g, 11, 18, M('#e8ecf4', { roughness: .3 })); const lm = M('#3f8a3a', { roughness: .6, side: TH.DoubleSide }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = S(g, 1, Math.cos(a) * 6, 34, Math.sin(a) * 4, lm, 4, 18, 1.6); l.rotation.set(Math.sin(a) * .5, -a, Math.cos(a) * .5); } },
    lounger(g) { const wd = M('#ffffff', { map: woodTex('#b8844f', 'l'), roughness: .7 }); for (const x of [-36, 34]) for (const z of [-12, 12]) B(g, 3.4, 11, 3.4, x, 0, z, M('#6a4424')); B(g, 80, 4, 30, -2, 11, 0, wd); RB(g, 60, 6, 26, 2.6, 6, 15, 0, M('#fbf6ec', { roughness: .9 })); const bk = new TH.Group(); bk.position.set(-26, 15, 0); bk.rotation.z = .9; g.add(bk); B(bk, 3, 30, 28, 0, 0, 0, wd); RB(bk, 5, 26, 24, 2.4, 3, 2, 0, M('#fbf6ec', { roughness: .9 })); },
    cushion(g, v) { const col = v % 2 ? '#f3eee4' : '#c4303a', m = M(col, { roughness: .9 }); S(g, 1, 0, 9, 0, m, 15, 8.2, 12); Tor(g, 13.4, .9, 0, 9, 0, M(v % 2 ? '#d8cfc0' : '#9a2028')).rotation.x = Math.PI / 2; S(g, 1.4, 0, 16.6, 0, M(v % 2 ? '#d8cfc0' : '#9a2028')); },
    gnome(g, v) { const coat = v % 2 ? '#3f8a4a' : '#3a64b0'; S(g, 1, -4, 2, 3, M('#4a2e1a'), 4, 2.4, 5); S(g, 1, 4, 2, 3, M('#4a2e1a'), 4, 2.4, 5); Lathe(g, [[0, 2], [10, 2], [9, 12], [6.6, 20], [0, 20]], M(coat, { roughness: .6 })); B(g, 18, 2.4, 13, 0, 9, 0, M('#3a2414')); S(g, 6, 0, 23, 0, M(SKIN)); S(g, 1.8, 0, 22.6, 5.8, M('#f0a090')); Lathe(g, [[0, 14], [6.4, 18.4], [4.4, 21], [0, 21.4]], M('#f4f4f0', { roughness: .95 }), 0, 0, 2.6); const hat = Lathe(g, [[0, 0], [6.8, 0], [3, 10], [0, 18]], M('#d22a2a', { roughness: .5 }), 0, 26, -.5); hat.rotation.x = -.15; S(g, 1, -2.2, 24.4, 5.2, M('#111'), .9, 1, .5); S(g, 1, 2.2, 24.4, 5.2, M('#111'), .9, 1, .5); },
    pot(g, v) { pot(g, 13, 20); if (v % 3 === 0) { S(g, 14, 0, 33, 0, DLEAFM()); } else if (v % 3 === 1) { S(g, 1, 0, 25, 0, LEAFM(), 14, 8, 13); const r = mulberry(v + 3); for (let i = 0; i < 9; i++) { const a = r() * TAU; for (let k = 0; k < 4; k++) S(g, 2.2, Math.cos(a) * 8 + (r() - .5) * 4, 30 + r() * 5, Math.sin(a) * 7 + (r() - .5) * 4, M('#e02a3a', { roughness: .6 }), 1, 1, 1, true); } } else { const r = mulberry(7); for (let i = 0; i < 22; i++) { const a = r() * TAU, d = r() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d, s = Cy(g, .5, .5, 16, x, 18, z, M('#6a8a5a')); s.rotation.set((r() - .5) * .4, 0, (r() - .5) * .4); S(g, 1, x + s.rotation.z * -8, 36, z + s.rotation.x * 8, M('#8a6ad0', { roughness: .7 }), 1.6, 4, 1.6, true); } } },
    amph(g) { const m = TERRA(); Lathe(g, [[0, 0], [5, 0], [9, 8], [13, 22], [12, 36], [7, 46], [5.6, 50], [7, 54], [5, 55], [0, 52]], m); [-1, 1].forEach(sd => { const t = Tor(g, 5, 1.4, sd * 9, 44, 0, m, Math.PI); t.rotation.z = sd > 0 ? -Math.PI / 2 : Math.PI / 2; }); Tor(g, 12.6, .7, 0, 28, 0, M('#8a3a1c')).rotation.x = Math.PI / 2; },
    palm(g) { pot(g, 14, 20); const tm = M('#8a6a44', { roughness: 1 }); let x = 0; for (let i = 0; i < 7; i++) { Cy(g, 3.4 - i * .2, 3.8 - i * .2, 9, x, 18 + i * 8.6, 0, tm); x += .6; } const fm = M('#4f9a3a', { roughness: .6, side: TH.DoubleSide }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = new TH.Group(); f.position.set(x, 80, 0); f.rotation.y = a; g.add(f); const l = S(f, 1, 16, -2, 0, fm, 19, 2, 5); l.rotation.z = -.35; } },
    bottle(g) { Lathe(g, [[0, 0], [6.4, 0], [6.6, 28], [5.6, 34], [2.6, 40], [2.4, 50], [0, 50]], M('#1f3a22', { roughness: .12, metalness: .2 })); Cy(g, 2.7, 2.6, 9, 0, 41.5, 0, M('#d8b04a', { metalness: .8, roughness: .3 })); Cy(g, 6.7, 6.7, 11, 0, 12, 0, M('#ffffff', { map: tex('lab', () => ctex(128, 48, (c, w, h) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8902e'; c.fillRect(0, 2, w, 3); c.fillRect(0, h - 5, w, 3); c.fillStyle = '#3a2a10'; c.font = '700 13px Georgia,serif'; c.textAlign = 'center'; c.fillText('PROSECCO', w / 4, 26); c.font = '700 11px Georgia,serif'; c.fillText('37', w / 4, 40); })), roughness: .6 })); },
    table(g) { const cl = M('#ffffff', { map: tex('dots', () => ctex(128, 64, (c, w, h) => { c.fillStyle = '#3f8a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; for (let y = 4; y < h; y += 10) for (let x = (y / 10 % 2) * 6; x < w; x += 12) { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); } }, [3, 1])), roughness: .9 }); Cy(g, 4, 6, 20, 0, 0, 0, M('#4a3a2a')); Cy(g, 32, 33, 18, 0, 18, 0, cl, 40); Cy(g, 32.4, 32.4, 1.4, 0, 36, 0, cl, 40); coupe(g, -12, 37.4, 6, .9); coupe(g, 10, 37.4, 9, .9); grapes3(g, 2, 38, -8); },
    otree(g) { pot(g, 18, 24); const tm = M('#7a6a52', { roughness: 1 }); const t1 = Cy(g, 3.6, 5, 42, -2, 22, 0, tm); t1.rotation.z = .12; const t2 = Cy(g, 2.6, 3.4, 30, 4, 54, 0, tm); t2.rotation.z = -.3; const om = M('#ffffff', { map: leafTex(['#6a7a52', '#8a9a6a', '#a8b48a', '#5a6a44', '#c0c8a8'], 'o'), roughness: .9 }); for (const [x, y, z, r] of [[0, 88, 0, 22], [-16, 80, 4, 14], [16, 82, -2, 15], [6, 102, 2, 13], [-8, 98, -6, 12]]) S(g, r, x, y, z, om, 1, .8, 1); },
    dryer(g) { const wd = M('#ffffff', { map: woodTex('#a8784a', 'd'), roughness: .7 }); Cy(g, 14, 14, 3, 0, 20, 0, wd); Cy(g, 1.8, 2.6, 20, 0, 0, 0, M('#6a4a2a')); Cy(g, 8, 10, 1.6, 0, 0, 0, M('#6a4a2a')); const d = new TH.Group(); d.position.set(0, 30, 0); d.rotation.z = .15; g.add(d); drawDryer3(d); },
    currant(g, v) {
      const n = v & 3, r = mulberry((v >> 2) * 17 + 5), lm = LEAFM();
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(), d = i ? 10 + r() * 6 : 0; S(g, 11 + r() * 5, Math.cos(a) * d * 1.2, 22 + r() * 10 + (i ? 0 : 8), Math.sin(a) * d * .8, lm, 1, .85, 1); }
      for (let c = 0; c < n * 2 + 1; c++) { const a = -1.2 + c * .9 + r() * .3, x = Math.cos(a) * 18, z = 10 + r() * 4, y = 18 + r() * 18; for (let k = 0; k < 6; k++) S(g, 2.3, x + (k % 2) * 3.4 - 1.7, y - k * 2.6, z + (k % 3), M('#c4142e', { roughness: .25 }), 1, 1, 1, true); }
    },
    fpot(g, v) { pot(g, 13, 22); S(g, 1, 0, 26, 0, LEAFM(), 13, 7, 12); const col = ['#ff6fae', '#9a6ad8', '#ffd23f'][v % 3], r = mulberry(v + 11); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r(); bloom(g, Math.cos(a) * 8, 32 + r() * 6, Math.sin(a) * 7, col, 3.2); } bloom(g, 0, 38, 2, col, 3.6); },
    can(g) { const m = M('#5a9a6a', { metalness: .6, roughness: .35 }); Cy(g, 13, 14, 24, -4, 0, 0, m); Cy(g, 13.2, 13.2, 2, -4, 24, 0, M('#3f7a4f', { metalness: .6, roughness: .35 })); const sp = Cy(g, 1.8, 3, 30, 10, 6, 0, m); sp.rotation.z = -1.0; sp.position.set(16, 12, 0); Cy(g, 4, 2.4, 4, 28, 22, 0, m).rotation.z = -1.0; const h = Tor(g, 9, 1.6, -8, 26, 0, m, Math.PI); },
    soil(g) { const m = M('#ffffff', { map: tex('soil', () => ctex(96, 96, (c, w, h) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4f8a3a'; c.fillRect(0, 30, w, 34); c.fillStyle = '#fff'; c.font = '900 14px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText('ЗЕМЛЯ', w / 2, 52); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w / 2, 18, 6, 0, TAU); c.fill(); })), roughness: .9 }); RB(g, 38, 36, 20, 6, 0, 0, 0, m); const top = RB(g, 34, 8, 8, 3, 0, 34, 0, M('#6a4a2a', { roughness: .95 })); top.rotation.x = .2; },
    basket(g) { const m = M('#ffffff', { map: tex('wick', () => ctex(64, 32, (c, w, h) => { c.fillStyle = '#b8874f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a5428'; c.lineWidth = 1.4; for (let y = 0; y < h; y += 5) { c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, y + (x / 4 % 2) * 2.4); c.stroke(); } }, [4, 2])), roughness: .9 }); Lathe(g, [[0, 0], [14, 0], [19, 18], [18, 18], [0, 18]], m); Tor(g, 18.5, 1.6, 0, 18, 0, M('#8a5a2a')).rotation.x = Math.PI / 2; const hd = Tor(g, 15, 1.4, 0, 18, 0, M('#8a5a2a'), Math.PI); const r = mulberry(3); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * 14; S(g, 2.4, Math.cos(a) * d, 19 + r() * 3, Math.sin(a) * d * .9, M(r() > .3 ? '#c4142e' : '#2a1838', { roughness: .25 }), 1, 1, 1, true); } },
    wedge(g, v) { const tx = cheeseTex('wedge', v); const sh = new TH.Shape(); sh.moveTo(-24, 0); sh.lineTo(24, 0); sh.lineTo(-20, 28); sh.closePath(); const ge = geo('wedgeG', () => { const e = new TH.ExtrudeGeometry(sh, { depth: 24, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 1.2, bevelSegments: 2 }); e.translate(0, 0, -12); return e; }); const o = mk(ge, M('#ffffff', { map: tx, roughness: .55 }), g); o.rotation.y = .12; },
    wheel(g, v) { const rind = ['#9a5a2a', '#c4202a', '#e8b030'][v % 3]; const rm = M(rind, { roughness: v % 3 === 1 ? .22 : .55 }); const w = mk(geo('wheelG', () => new TH.CylinderGeometry(25, 25, 20, 44)), [rm, M('#ffffff', { map: cheeseTex('wheel', v), roughness: .55, color: v % 3 === 1 ? '#ffd0c0' : '#ffffff' }), rm], g); w.position.y = 11; Tor(g, 24.2, 1.6, 0, 21, 0, rm).rotation.x = Math.PI / 2; Tor(g, 24.2, 1.6, 0, 1, 0, rm).rotation.x = Math.PI / 2; },
    block(g, v) { const m = M('#ffffff', { map: cheeseTex('block', v), roughness: .6 }); RB(g, 42, 24, 26, 2, 0, 0, 0, m); if (v % 3 === 0) { RB(g, 42.4, 3, 26.4, 1.4, 0, 21.5, 0, M('#d8a84a')); } },
    brie(g) { const m = M('#ffffff', { map: tex('brie', () => ctex(64, 64, (c, w, h) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, w, h); const r = mulberry(9); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(200,185,150,${r() * .35})`; c.fillRect(r() * w, r() * h, 2, 2); } })), roughness: .95 }); const o = mk(geo('brieG', () => new TH.CylinderGeometry(22, 22.6, 12, 44)), m, g); o.position.y = 6; const sl = new TH.Group(); sl.position.set(20, 0, 12); sl.rotation.y = -.5; g.add(sl); const sh = new TH.Shape(); sh.moveTo(0, 0); sh.lineTo(14, -5); sh.lineTo(14, 5); sh.closePath(); const wg = mk(geo('brieW', () => { const e = new TH.ExtrudeGeometry(sh, { depth: 11, bevelEnabled: false }); e.rotateX(-Math.PI / 2); return e; }), [M('#f6dc90', { roughness: .4 }), m], sl); },
    paraffin(g) { RB(g, 42, 26, 26, 5, 0, 0, 0, M('#f6eedc', { map: cheeseTex('paraffin', 0), roughness: .12, metalness: 0, transparent: true, opacity: .93 })); }
  };
  function grapes3(par, x, y, z, s) { const gg = new TH.Group(); gg.position.set(x, y, z); gg.scale.setScalar(s || 1); par.add(gg); const m = M('#6a2a6a', { roughness: .2 }), m2 = M('#8a3a8a', { roughness: .2 }); let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i <= 3 - row; i++) S(gg, 2.4, (i - (3 - row) / 2) * 4.2, 2.4 + (3 - row) * 0 + row * .3, row * -3.6 + 4, k++ % 2 ? m : m2, 1, 1, 1, true); Cy(gg, .5, .5, 5, 0, 3, -10, M('#5a4a2a')); return gg; }
  function drawDryer3(d) { const m = M('#ff7aa8', { roughness: .3 }), m2 = M('#2a2a34', { roughness: .4 }); const b = Cy(d, 8, 8, 24, 0, 0, 0, m); b.rotation.z = Math.PI / 2; b.position.set(0, 10, 0); const n = Cy(d, 5, 7.4, 8, 0, 0, 0, m2); n.rotation.z = -Math.PI / 2; n.position.set(16, 10, 0); const h = Cap(d, 3.6, 12, -3, -2, 0, m); h.rotation.z = .3; Cy(d, 7.6, 7.6, 1.2, 0, 0, 0, M('#ffffff', { roughness: .2 })).rotation.z = Math.PI / 2; S(d, 1.6, -4, 18.6, 3.4, M('#7ff6ff', { emissive: '#3ad8ff', emissiveIntensity: 1.2 })); return d; }
  function propModel(kind, v) { const g = new TH.Group(); const f = P3[kind]; if (f) f(g, v || 0); else return null; return g; }

  /* ================= ENVIRONMENTS ================= */
  const sky = {};
  function paintCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
  function floorTex(x0, x1, y0, y1, res, paint) {
    const w = Math.round((x1 - x0) * res), h = Math.round((y1 - y0) * res);
    const t = ctex(Math.min(2048, w), Math.min(2048, h), (g, cw, ch) => { g.scale(cw / (x1 - x0), ch / (y1 - y0)); g.translate(-x0, -y0); paint(g); });
    return t;
  }
  function floor(root, x0, x1, y0, y1, m, h) {
    const pg = new TH.PlaneGeometry(x1 - x0, Zof(y1) - Zof(y0)); const o = new TH.Mesh(pg, m); o.rotation.x = -Math.PI / 2;
    o.position.set((x0 + x1) / 2 - 200, (h || 0) / CS, (Zof(y0) + Zof(y1)) / 2); o.receiveShadow = true; root.add(o); return o;
  }
  const at = (par, o, x, y, h) => { o.position.copy(V(x, y, h)); par.add(o); return o; };
  function lights(root, o) {
    const hemi = new TH.HemisphereLight(o.sky, o.ground, o.hemi); root.add(hemi);
    const sun = new TH.DirectionalLight(o.sun, o.sunI); sun.position.set(o.dir[0], o.dir[1], o.dir[2]); sun.target.position.set(0, 0, 80); root.add(sun); root.add(sun.target);
    sun.castShadow = true; const sm = Math.min(innerWidth, innerHeight) < 700 ? 1536 : 2048; sun.shadow.mapSize.set(sm, sm); const sc = sun.shadow.camera; sc.left = -650; sc.right = 650; sc.top = 650; sc.bottom = -650; sc.near = 10; sc.far = 3000; sun.shadow.bias = -.0006; sun.shadow.normalBias = .6; sun.shadow.radius = 3;
    if (o.amb) root.add(new TH.AmbientLight(o.amb, o.ambI || .3));
    return sun;
  }
  function stoneTex(w, h, seed, light) { return ctex(Math.min(1024, w * 2), Math.min(1024, h * 2), (g, cw, ch) => { g.scale(cw / w, ch / h); stoneWall(g, 0, 0, w, h, seed, light); }); }
  function cypress3(par, x, y, h, w) { const m = DLEAFM(); const o = S(par, 1, 0, 0, 0, m, w, h / 2, w); o.position.copy(V(x, y, h / 2 * CS)); return o; }
  function pine3(par, x, y, s) { const g = new TH.Group(); at(par, g, x, y); Cy(g, 3 * s, 4 * s, 60 * s, 0, 0, 0, M('#6a4a34')); const c1 = Cy(g, 2, 3, 30 * s, 5 * s, 50 * s, 0, M('#6a4a34')); c1.rotation.z = -.5; for (const [dx, dy, r] of [[0, 72, 34], [-24, 66, 22], [26, 64, 24], [10, 80, 22]]) S(g, r * s, dx * s, dy * s, 0, DLEAFM(), 1.3, .45, 1.1); return g; }
  function bougain3(par, x, y, h, rx, ry, n, seed) { const r = mulberry(seed), g = new TH.Group(); at(par, g, x, y, h); const cols = ['#e0338a', '#ff5fa8', '#c71f73', '#f06aa8'].map(c => M(c, { roughness: .7 })); for (let i = 0; i < n; i++) S(g, 3 + r() * 3, (r() - .5) * rx * 2, (r() - .5) * ry * 2, r() * 6, r() > .82 ? DLEAFM() : cols[i % 4], 1, 1, 1, true); return g; }
  function shutters3(par, x, yTop, w, hgt, yFloor, lit, arch) {
    const g = new TH.Group(); at(par, g, x + w / 2, yFloor, 0); g.position.y = (yFloor - yTop - hgt) / CS; g.position.z += 1;
    const H = hgt / CS, glassM = lit ? M('#ffd690', { emissive: '#ffb050', emissiveIntensity: 1.4 }) : M('#2a3440', { roughness: .15, metalness: .3 });
    B(g, w + 8, H + 6, 4, 0, -3, -1, M('#f2e8d4', { roughness: .8 })); B(g, w, H, 3, 0, 0, 1.2, glassM);
    if (arch) { const a = Cy(g, w / 2, w / 2, 3, 0, 0, 0, glassM, 24); a.rotation.x = Math.PI / 2; a.position.set(0, H, 1.2); a.scale.y = 3; }
    B(g, 1.4, H, 3.4, 0, 0, 2, M('#f2e8d4'));
    const sm = M('#ffffff', { map: tex('shut', () => ctex(32, 64, (c, cw, ch) => { c.fillStyle = '#b8322a'; c.fillRect(0, 0, cw, ch); for (let y = 2; y < ch; y += 4) { c.fillStyle = 'rgba(60,10,5,.45)'; c.fillRect(0, y, cw, 1.4); c.fillStyle = 'rgba(255,180,160,.18)'; c.fillRect(0, y + 1.4, cw, .8); } c.fillStyle = '#8a1e18'; c.fillRect(0, 0, 2, ch); c.fillRect(cw - 2, 0, 2, ch); })), roughness: .7 });
    [-1, 1].forEach(sd => { const s = new TH.Group(); s.position.set(sd * (w / 2 + 1), 0, 2.5); s.rotation.y = sd * -.5; g.add(s); B(s, w / 2, H + (arch ? w / 2 : 0), 2, sd * w / 4, 0, 0, sm); });
    B(g, w + 12, 3, 8, 0, -4, 3, M('#efe4cf'));
    return g;
  }
  function pool3(root, x0, x1, y0, y1, dusk) {
    const cm = M('#f3ead8', { roughness: .85 }), cp = 6;
    const Z0 = Zof(y0), Z1 = Zof(y1), cx = (x0 + x1) / 2 - 200, wid = x1 - x0, dep = Z1 - Z0;
    const rim = new TH.Group(); root.add(rim);
    B(rim, wid, cp, 14, cx, 0, Z0 + 7, cm); B(rim, wid, cp, 14, cx, 0, Z1 - 7, cm); B(rim, 14, cp, dep, x0 - 200 + 7, 0, (Z0 + Z1) / 2, cm); B(rim, 14, cp, dep, x1 - 200 - 7, 0, (Z0 + Z1) / 2, cm);
    const wt = ctex(256, 256, (g, w, h) => { g.fillStyle = dusk ? '#1a8ab8' : '#3cc4dc'; g.fillRect(0, 0, w, h); const r = mulberry(6); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.2; for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 22; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * .3, y - s * .3, x + s * .7, y + s * .3, x + s, y); g.stroke(); } }, [3, 2]);
    const water = new TH.Mesh(new TH.PlaneGeometry(wid - 26, dep - 26), new TH.MeshStandardMaterial({ map: wt, color: dusk ? '#7fe8ff' : '#ffffff', roughness: .08, metalness: .1, emissive: dusk ? '#0a5a8a' : '#06303a', emissiveIntensity: dusk ? .9 : .25 }));
    water.rotation.x = -Math.PI / 2; water.position.set(cx, 3.2, (Z0 + Z1) / 2); water.receiveShadow = true; root.add(water);
    return water;
  }
  function boxPot3(par, x, y) { const g = new TH.Group(); at(par, g, x, y); pot(g, 9, 14); S(g, 10, 0, 22, 0, DLEAFM()); return g; }
  function villaHouse(root, dusk) {
    const front = 236, H = 188 / CS;
    const wall = new TH.Mesh(new TH.BoxGeometry(640, H, 60), [M('#cdbb9c'), M('#cdbb9c'), M('#cdbb9c'), M('#cdbb9c'), new TH.MeshStandardMaterial({ map: stoneTex(640, 188, 23, dusk ? 30 : 62), roughness: .9, color: dusk ? '#8a7aa0' : '#ffffff' }), M('#cdbb9c')]);
    wall.position.set(232 - 320 - 200, H / 2, Zof(front) - 30); wall.castShadow = wall.receiveShadow = true; root.add(wall);
    const roof = new TH.Mesh(new TH.PlaneGeometry(660, 92), new TH.MeshStandardMaterial({ map: ctex(660, 92, (g) => roofTiles(g, 0, 660, 0, 92, dusk)), roughness: .8, side: TH.DoubleSide }));
    roof.rotation.x = -Math.PI / 2 + .62; roof.position.set(232 - 330 - 200, H + 22, Zof(front) - 30); roof.castShadow = true; root.add(roof);
    B(root, 660, 6, 8, 232 - 330 - 200, H - 4, Zof(front) + 4, M(dusk ? '#3a1a10' : '#6a2e18'));
    shutters3(root, 46 - 11, 66, 22, 32, front, dusk); shutters3(root, 150 - 11, 66, 22, 32, front, dusk);
    shutters3(root, 30 - 15, 140, 30, 94, front, dusk, true); shutters3(root, 124 - 15, 140, 30, 94, front, dusk, true);
    bougain3(root, 214, front + 2, 120, 16, 60, 90, 41); bougain3(root, 90, front + 2, 108, 26, 12, 40, 42); bougain3(root, 6, front + 2, 104, 18, 10, 30, 43);
    const garland = new TH.Group(); at(root, garland, 0, front + 3, 180); for (let x = -260; x < 232; x += 6) S(garland, 3 + Math.sin(x) * 1, x, Math.sin(x * .1) * 4, 0, x % 4 ? LEAFM() : DLEAFM(), 1, 1, 1, true);
    for (const px of [12, 82, 176]) boxPot3(root, px, front + 8);
    const low = new TH.Mesh(new TH.BoxGeometry(520, 34 / CS, 26), [M('#cdbb9c'), M('#cdbb9c'), M('#efe4cf'), M('#cdbb9c'), new TH.MeshStandardMaterial({ map: stoneTex(520, 34, 19, dusk ? 30 : 62), color: dusk ? '#8a7aa0' : '#ffffff', roughness: .9 }), M('#cdbb9c')]);
    low.position.set(226 + 260 - 200, 17 / CS, Zof(front) - 13); low.castShadow = low.receiveShadow = true; root.add(low);
    B(root, 524, 4, 30, 226 + 260 - 200, 34 / CS, Zof(front) - 13, M(dusk ? '#7a6a6a' : '#f1e7d2'));
    cypress3(root, 236, 214, 140, 15); cypress3(root, 364, 212, 118, 13); cypress3(root, 388, 216, 96, 11);
    pine3(root, 292, 214, .92);
    const hedge = new TH.Group(); at(root, hedge, 230, 222, 30); const r = mulberry(12); for (let x = 0; x < 300; x += 9) S(hedge, 8 + r() * 5, x, r() * 6, 0, r() > .5 ? LEAFM() : DLEAFM(), 1, .8, 1, true);
  }
  function travTex(dusk) {
    return floorTex(-300, 700, 230, 900, 1.1, g => {
      g.fillStyle = dusk ? '#b8a8a0' : '#eadcc0'; g.fillRect(-300, 230, 1000, 670);
      const r = mulberry(4);
      for (let y = 230, row = 0; y < 900; y += 22, row++) for (let x = -300 + (row % 2) * 22; x < 700; x += 44) { const s = r(); g.fillStyle = dusk ? `rgba(${120 + s * 30},${100 + s * 20},${110 + s * 20},.35)` : `rgba(${220 + s * 30},${200 + s * 30},${160 + s * 30},.55)`; g.fillRect(x + 1, y + 1, 42, 20); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(140,110,70,.12)'; g.fillRect(x + r() * 40, y + r() * 18, 3 + r() * 8, .8); } }
      g.strokeStyle = 'rgba(120,95,60,.25)'; g.lineWidth = .8;
      for (let y = 230, row = 0; y < 900; y += 22, row++) { g.beginPath(); g.moveTo(-300, y); g.lineTo(700, y); g.stroke(); for (let x = -300 + (row % 2) * 22; x < 700; x += 44) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 22); g.stroke(); } }
      g.fillStyle = dusk ? '#3a5a34' : '#6aa84a'; g.beginPath(); g.ellipse(98, 528, 84, 27, 0, 0, TAU); g.fill();
      const r2 = mulberry(7); for (let i = 0; i < 500; i++) { const a = r2() * TAU, d = Math.sqrt(r2()); g.fillStyle = r2() > .5 ? (dusk ? '#2a4a28' : '#4f8a34') : (dusk ? '#4a6a40' : '#88c060'); g.fillRect(98 + Math.cos(a) * d * 80, 528 + Math.sin(a) * d * 25, 1.6, 1.2); }
    });
  }
  function flowers3(root, cx, cy, rx, ry, n, seed) { const r = mulberry(seed), cols = ['#ffd23f', '#ff6fae', '#ffffff', '#b06ad8'].map(c => M(c, { roughness: .6 })); const g = new TH.Group(); root.add(g); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .9; const p = V(cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry, 0); const st = Cy(g, .4, .4, 5, p.x, 0, p.z, M('#4f8a34')); st.castShadow = false; S(g, 1.8, p.x, 6, p.z, cols[i % 4], 1, .7, 1, true); } }
  const ENV = {
    villa(root, dusk) {
      lights(root, dusk ? { sky: '#8a7ad8', ground: '#5a3a50', hemi: 1.05, sun: '#ffa070', sunI: 1.6, dir: [-520, 520, 420], amb: '#5a4a8a', ambI: .5 } : { sky: '#cfe8ff', ground: '#c8b088', hemi: .85, sun: '#fff1d6', sunI: 2.4, dir: [-460, 800, 360] });
      floor(root, -300, 700, 236, 900, new TH.MeshStandardMaterial({ map: travTex(dusk), roughness: .85 }));
      villaHouse(root, dusk);
      GL.water = pool3(root, 38, 362, 246, 338, dusk);
      flowers3(root, 98, 528, 80, 24, 70, 12);
      if (dusk) {
        for (const [x, y] of [[20, 560], [380, 560], [380, 400]]) { const g = new TH.Group(); at(root, g, x, y); B(g, 12, 18, 12, 0, 0, 0, M('#2a2a30', { metalness: .5 })); S(g, 4.4, 0, 10, 0, M('#ffd690', { emissive: '#ffb050', emissiveIntensity: 2.4 })); const pl = new TH.PointLight('#ffb060', 420, 300, 1.2); pl.position.set(0, 14, 0); g.add(pl); }
        const pl = new TH.PointLight('#5ae8ff', 500, 460, 1.1); pl.position.copy(V(200, 300, 40)); root.add(pl);
        const wl = new TH.PointLight('#ffb070', 300, 320, 1.2); wl.position.copy(V(90, 250, 90)); root.add(wl);
      }
    },
    final(root) { ENV.villa(root, true); },
    space(root) {
      lights(root, { sky: '#7a8ad8', ground: '#1a1a3a', hemi: .9, sun: '#dde6ff', sunI: 2.2, dir: [-360, 760, 520], amb: '#4a4a9a', ambI: .55 });
      const ft = floorTex(-300, 700, 300, 900, 1, g => { g.fillStyle = '#2a3150'; g.fillRect(-300, 300, 1000, 600); const r = mulberry(3); for (let y = 300, row = 0; y < 900; y += 30, row++) for (let x = -300 + (row % 2) * 30; x < 700; x += 60) { g.fillStyle = `rgba(${60 + r() * 20},${70 + r() * 20},${110 + r() * 30},1)`; g.fillRect(x + 1.5, y + 1.5, 57, 27); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 3, y + 3, 53, 3); for (const [cx, cy] of [[x + 5, y + 5], [x + 54, y + 5], [x + 5, y + 24], [x + 54, y + 24]]) { g.fillStyle = 'rgba(200,210,240,.35)'; g.beginPath(); g.arc(cx, cy, 1.2, 0, TAU); g.fill(); } } g.fillStyle = 'rgba(95,224,255,.35)'; for (let x = -300; x < 700; x += 120) g.fillRect(x, 300, 2, 600); });
      floor(root, -300, 700, 302, 900, new TH.MeshStandardMaterial({ map: ft, roughness: .35, metalness: .55 }));
      B(root, 1000, 4, 6, 0, 0, Zof(302) + 3, M('#5fe0ff', { emissive: '#5fe0ff', emissiveIntensity: 1.6 }));
      for (const sd of [-1, 1]) { const g = new TH.Group(); at(root, g, sd < 0 ? -4 : 404, 330); B(g, 30, 120, 50, 0, 0, 0, M('#2a3256', { metalness: .6, roughness: .3 })); for (let i = 0; i < 5; i++) B(g, 12, 3, 2, -sd * 2, 20 + i * 18, 25.4, M(['#5fe0ff', '#ff8a3d', '#7cff9a'][i % 3], { emissive: ['#5fe0ff', '#ff8a3d', '#7cff9a'][i % 3], emissiveIntensity: 1.5 })); }
      const pl = new TH.PointLight('#8a6aff', 300, 600, 1.1); pl.position.copy(V(200, 320, 140)); root.add(pl);
    },
    garden(root) {
      lights(root, { sky: '#d8f0ff', ground: '#8ab060', hemi: .9, sun: '#fff4d8', sunI: 2.4, dir: [-480, 800, 360] });
      const ft = floorTex(-300, 700, 206, 900, 1.1, g => {
        g.fillStyle = '#6fa84a'; g.fillRect(-300, 206, 1000, 700); const r = mulberry(9);
        for (let i = 0; i < 9000; i++) { const x = -300 + r() * 1000, y = 206 + r() * 694; g.fillStyle = ['#5c973e', '#86bd5c', '#4f8a34', '#9acb6a'][i % 4]; g.fillRect(x, y, 1.4, 2.4); }
        g.fillStyle = '#e2d3b0'; g.beginPath(); g.moveTo(176, 262); g.quadraticCurveTo(150, 420, 146, 900); g.lineTo(254, 900); g.quadraticCurveTo(232, 420, 216, 262); g.closePath(); g.fill();
        for (let i = 0; i < 2500; i++) { const y = 265 + r() * 635, w = 40 + (y - 262) * .25; g.fillStyle = r() > .5 ? 'rgba(150,130,100,.45)' : 'rgba(255,250,235,.5)'; g.beginPath(); g.arc(196 - w / 2 + r() * w, y, .8 + r() * 1.2, 0, TAU); g.fill(); }
      });
      floor(root, -300, 700, 206, 900, new TH.MeshStandardMaterial({ map: ft, roughness: .95 }));
      const wall = new TH.Mesh(new TH.BoxGeometry(1000, 46 / CS, 24), [M('#ddd0b8'), M('#ddd0b8'), M('#efe5d2'), M('#ddd0b8'), new TH.MeshStandardMaterial({ map: stoneTex(1000, 46, 5, 70), roughness: .9 }), M('#ddd0b8')]);
      wall.position.set(0, 23 / CS, Zof(206) - 12); wall.castShadow = wall.receiveShadow = true; root.add(wall);
      for (const [x, h] of [[232, 90], [254, 110], [274, 80], [334, 100]]) cypress3(root, x, 196, h, 9);
      const gh = new TH.Group(); at(root, gh, 78, 262); const gm = new TH.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: .28, roughness: .05, metalness: .1, side: TH.DoubleSide, depthWrite: false });
      const H = 96 / CS, Wd = 140, Dp = 70; const box = new TH.Mesh(new TH.BoxGeometry(Wd, H, Dp), gm); box.position.set(0, H / 2, -Dp / 2); gh.add(box);
      [-1, 1].forEach(sd => { const rf = new TH.Mesh(new TH.BoxGeometry(83, .6, Dp), gm); rf.rotation.z = -sd * .56; rf.position.set(sd * 35, H + 22, -Dp / 2); gh.add(rf); });
      const tri = new TH.Shape(); tri.moveTo(-70, 0); tri.lineTo(70, 0); tri.lineTo(0, 44); tri.closePath(); for (const z of [0, -Dp]) { const gb = new TH.Mesh(new TH.ShapeGeometry(tri), gm); gb.position.set(0, H, z); gh.add(gb); }
      const fm = M('#ffffff', { roughness: .4 });
      for (const x of [-70, -35, 0, 35, 70]) for (const z of [0, -Dp]) B(gh, 2.4, H, 2.4, x, 0, z, fm);
      for (const z of [0, -Dp]) { B(gh, Wd, 2.4, 2.4, 0, H, z, fm); B(gh, Wd, 2, 2, 0, H * .45, z, fm); [-1, 1].forEach(sd => { const b = B(gh, 82, 2.4, 2.4, sd * 35, H + 22, z, fm); b.position.y = H + 22; b.rotation.z = sd * -.56; }); }
      B(gh, 2.4, 2.4, Dp, 0, H + 44, -Dp / 2, fm);
      const r = mulberry(31); for (let i = 0; i < 12; i++) { S(gh, 10 + r() * 5, -58 + i * 10.5, 14 + r() * 14, -16 - r() * 30, r() > .5 ? LEAFM() : DLEAFM(), 1, 1.2, 1); if (i % 2) S(gh, 3.4, -58 + i * 10.5, 22 + r() * 8, -6, M('#e8333f', { roughness: .3 })); }
      for (const [x0, x1] of [[160, 262], [282, 392]]) { const g = new TH.Group(); at(root, g, (x0 + x1) / 2, 284); const wd = M('#ffffff', { map: woodTex('#8a5a34', 'b'), roughness: .85 }); B(g, x1 - x0, 22 / CS, 40, 0, 0, -20, wd); B(g, x1 - x0 - 6, 2, 34, 0, 22 / CS, -20, M('#4a3020', { roughness: 1 })); for (let x = x0 + 10; x < x1 - 6; x += 13) { S(g, 6.4, x - (x0 + x1) / 2, 22 / CS + 6, -12, LEAFM(), 1, .9, 1); S(g, 5, x - (x0 + x1) / 2 + 2, 22 / CS + 5, -28, LEAFM(), 1, .9, 1); } }
    },
    cheese(root) {
      lights(root, { sky: '#c8d4ff', ground: '#4a4070', hemi: 1.2, sun: '#ffffff', sunI: 2.4, dir: [-300, 780, 420], amb: '#5a5a8a', ambI: .6 });
      const ft = floorTex(-300, 700, 300, 900, 1, g => { g.fillStyle = '#3a4260'; g.fillRect(-300, 300, 1000, 600); const r = mulberry(5); for (let y = 300, row = 0; y < 900; y += 20, row++) for (let x = -300 + (row % 2) * 20; x < 700; x += 40) { const s = r() * 16; g.fillStyle = `rgb(${84 + s},${94 + s},${124 + s})`; g.fillRect(x + 1, y + 1, 38, 18); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 2, y + 2, 36, 3); } g.fillStyle = 'rgba(95,224,255,.25)'; for (let x = -300; x < 700; x += 160) g.fillRect(x, 300, 1.5, 600); });
      floor(root, -300, 700, 300, 900, new TH.MeshStandardMaterial({ map: ft, roughness: .3, metalness: .4 }));
      for (const y of CHEESE_ROWS) {
        const g = new TH.Group(); at(root, g, 200, y + CH_H); const steel = M('#9aa6c0', { metalness: .85, roughness: .28 });
        B(g, 352, CH_H / CS - 6, 44, 0, 0, 0, M('#3a4466', { metalness: .5, roughness: .4 }));
        B(g, 360, 3, 50, 0, CH_H / CS - 6, 0, steel);
        B(g, 354, 1.4, 1, 0, CH_H / CS * .4, 22.4, M('#5fe0ff', { emissive: '#5fe0ff', emissiveIntensity: 1.6 }));
        for (const bx of [-110, 0, 110]) { B(g, 92, 3, 34, bx, CH_H / CS - 3, -1, M('#ffffff', { map: woodTex('#b07a48', 'cb'), roughness: .7 })); }
        grapes3(g, -170, CH_H / CS, 0, .9); grapes3(g, 172, CH_H / CS, 2, .9);
      }
      const pl = new TH.PointLight('#5fe0ff', 260, 500, 1.1); pl.position.copy(V(200, 300, 160)); root.add(pl);
    }
  };
  const CHEESE_ROWS = [362, 442, 522], CH_H = 24;
  const surf = (bg) => bg === 'cheese' ? CH_H : 0;

  /* ---------- backdrops (painted far layer) ---------- */
  function skyVilla(c, b, D) {
    c.fillStyle = D ? LG(c, 0, b.y0, 0, 120, '#1c1d4a', '#5a3a78', '#d0708a', '#ffb070') : LG(c, 0, b.y0, 0, 118, '#4f9fdc', '#9fd0ef', '#e4f2f8', '#fbeedd');
    c.fillRect(b.x0, b.y0, b.x1 - b.x0, 130 - b.y0);
    if (D) { stars(c, b.x0, b.y0, b.x1, 70, 140, 21, .9); C(c, 330, 34, 11, '#fff6d8'); C(c, 335, 31, 10, '#463070'); }
    else { cloud(c, 330, 40, 140, .75); cloud(c, 60, 24, 110, .55); cloud(c, 200, 70, 90, .35); }
    const hz = 112;
    c.fillStyle = D ? LG(c, 0, hz, 0, 260, '#6a4a7a', '#2a2050') : LG(c, 0, hz, 0, 260, '#7fb6d6', '#2c7fb8', '#1a5f96'); c.fillRect(b.x0, hz, b.x1 - b.x0, 300);
    const r = mulberry(3); c.fillStyle = D ? 'rgba(255,190,130,.5)' : 'rgba(255,255,255,.55)';
    for (let i = 0; i < 90; i++) { const y = hz + 2 + r() * 110, w = 3 + r() * 10 * ((y - hz) / 60 + .3); c.fillRect(b.x0 + r() * (b.x1 - b.x0), y, w, .7); }
    if (!D) for (const [bx, by] of [[300, 128], [268, 140]]) { c.fillStyle = '#fff'; c.fillRect(bx, by, 5, 1.6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(bx - 12, by + 1, 12, .6); }
    ridge(c, 150, b.x1, 113, 16, 1, D ? '#3a2a5a' : '#9ab4c4', .015, 113);
    ridge(c, 318, b.x1, 160, 50, 4, D ? '#221a3a' : '#5f8a5a', .02);
    grain(c, b.x0, b.y0, b.x1 - b.x0, 240 - b.y0, .1);
  }
  function skyGarden(c, b) {
    c.fillStyle = LG(c, 0, b.y0, 0, 170, '#7fc4f0', '#e5f6ff'); c.fillRect(b.x0, b.y0, b.x1 - b.x0, 260 - b.y0);
    C(c, 60, 50, 70, RG(c, 60, 50, 70, 'rgba(255,250,220,.8)', 'rgba(255,250,220,0)')); cloud(c, 300, 50, 120, .6); cloud(c, 120, 30, 90, .45);
    c.fillStyle = '#a7c48a'; c.beginPath(); c.moveTo(b.x0, 150); c.quadraticCurveTo(100, 100, 220, 140); c.quadraticCurveTo(320, 110, b.x1, 140); c.lineTo(b.x1, 260); c.lineTo(b.x0, 260); c.fill();
    c.fillStyle = '#8fb070'; c.beginPath(); c.moveTo(b.x0, 170); c.quadraticCurveTo(160, 140, b.x1, 165); c.lineTo(b.x1, 260); c.lineTo(b.x0, 260); c.fill();
    grain(c, b.x0, b.y0, b.x1 - b.x0, 260 - b.y0, .1);
  }
  const SKY = {
    villa(c, b) { skyVilla(c, b, false); },
    final(c, b) { skyVilla(c, b, true); },
    space(c, b) { BG.space(c, b); },
    garden(c, b) { skyGarden(c, b); },
    cheese(c, b) { BG.cheese(c, b); }
  };

  /* ================= SCENE SYNC ================= */
  const world = new TH.Scene();
  const cam = new TH.OrthographicCamera(-200, 200, 450, -310, 1, 8000);
  cam.position.set(0, 3000 * SN, 3000 * CS); cam.lookAt(0, 0, 0);
  let envRoot = null, curBg = null, curSceneObj = null, bgTex = null;
  const propM = new Map(), hunterM = new Map(), actorM = new Map();
  let heroP = null, heroKey = '', heroForm = null, heroFormKind = null, heroFormV = null;
  const dynRoot = new TH.Group(); world.add(dynRoot);
  function disposeTree(o) { o.traverse(n => { if (n.geometry && !GC_has(n.geometry)) n.geometry.dispose(); }); }
  const GC_has = g => { for (const v of GC.values()) if (v === g) return true; return false; };
  function resizeGL() {
    const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, typeof PR !== 'undefined' ? PR[prLevel] : 2)); R.setSize(w, h, false);
    glc.style.width = w + 'px'; glc.style.height = h + 'px';
    cam.left = VB.x0 - 200; cam.right = VB.x1 - 200; cam.top = 450 - VB.y0; cam.bottom = 450 - VB.y1; cam.updateProjectionMatrix();
    curBg = null;
  }
  function paintBackdrop(bg) {
    const k = Math.min(window.devicePixelRatio || 1, 2), cw = Math.round(innerWidth * k), ch = Math.round(innerHeight * k);
    const c = paintCanvas(cw, ch, g => { g.setTransform(k * SC, 0, 0, k * SC, k * OX, k * OY); (SKY[bg] || BG[bg])(g, VB); });
    if (bgTex) bgTex.dispose(); bgTex = new TH.CanvasTexture(c); bgTex.colorSpace = TH.SRGBColorSpace; world.background = bgTex;
  }
  function buildEnv(bg) {
    if (envRoot) { world.remove(envRoot); disposeTree(envRoot); }
    envRoot = new TH.Group(); world.add(envRoot); GL.water = null;
    (ENV[bg] || ENV.space)(envRoot);
    paintBackdrop(bg); curBg = bg;
  }
  function clearDyn() { for (const m of [propM, hunterM, actorM]) { for (const o of m.values()) { dynRoot.remove(o.g || o); } m.clear(); } if (heroP) dynRoot.remove(heroP.g); if (heroForm) dynRoot.remove(heroForm); heroP = null; heroKey = ''; heroForm = null; heroFormKind = null; }
  const glowTex = ctex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,230,150,1)'); gr.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  function glowSprite() { const s = new TH.Sprite(new TH.SpriteMaterial({ map: glowTex, blending: TH.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(90, 90, 1); s.renderOrder = 5; return s; }
  function placeProp(o, p, bg) {
    const h = surf(bg);
    o.position.set(p.x - 200, ((p.z || 0) + h) / CS, Zof(p.y + h));
  }
  function syncProps(sc, t) {
    const seen = new Set();
    for (const p of sc.props) {
      if (!P3[p.kind]) continue;
      let o = propM.get(p);
      if (!o || o.userData.v !== p.v) { if (o) dynRoot.remove(o); o = propModel(p.kind, p.v); o.userData.v = p.v; const gs = glowSprite(); gs.visible = false; o.add(gs); o.userData.glow = gs; gs.position.y = PROPS[p.kind].h * .5; dynRoot.add(o); propM.set(p, o); }
      seen.add(p);
      o.visible = !p.hidden; placeProp(o, p, sc.bg);
      const s = (p.s || 1) * (p.scaleAnim || 1); o.scale.set(s, s, s);
      let rz = 0, sy = 1; if (p.shake > 0) rz = Math.sin(p.shake * 40) * .12 * p.shake;
      if (p.secret && !p.secret.done) { const ph = (t + p.seed) % 4.2; sy = 1 + Math.sin(t * 3 + p.seed) * .02; if (ph < 1.3) rz += Math.sin(ph * 18) * .08; }
      o.rotation.z = rz; o.scale.y = s * sy;
      o.userData.glow.visible = !!p.glow; if (p.glow) { const a = .6 + .3 * Math.sin(t * 4); o.userData.glow.material.opacity = a; }
    }
    for (const [p, o] of propM) if (!seen.has(p)) { dynRoot.remove(o); propM.delete(p); }
  }
  function syncHero(t, dt) {
    const h = G.hero;
    if (!h || !h.visible) { if (heroP) heroP.g.visible = false; if (heroForm) heroForm.visible = false; return; }
    const key = h.outfit + '|' + (G.glam ? 1 : 0);
    if (key !== heroKey) { if (heroP) dynRoot.remove(heroP.g); heroP = mkHeroine(h.outfit, G.glam); dynRoot.add(heroP.g); heroKey = key; heroP.g.rotation.y = .28; }
    const formNow = h.morph ? (h.morph.t < .5 ? h.morph.from : h.morph.to) : h.form;
    const fv = formNow ? h.v : null;
    if (formNow !== heroFormKind || fv !== heroFormV) { if (heroForm) dynRoot.remove(heroForm); heroForm = formNow ? propModel(formNow, h.v) : null; if (heroForm) dynRoot.add(heroForm); heroFormKind = formNow; heroFormV = fv; }
    const base = new TH.Vector3(h.x - 200, (h.z || 0) / CS, Zof(h.y));
    let sx = 1, sy = 1;
    if (h.morph) { const p = h.morph.t; if (p < .5) { const q = p * 2; sx = 1 - q * .85; sy = 1 + q * .15; } else { const q = (p - .5) * 2, s = q < .7 ? q / .7 * 1.15 : 1.15 - (q - .7) / .3 * .15; sx = Math.max(.05, s); sy = Math.max(.05, 2 - s) * s; } }
    heroP.g.visible = !formNow; if (heroForm) heroForm.visible = !!formNow;
    if (!formNow) {
      heroP.g.position.copy(base); heroP.g.scale.set(sx, sy, sx);
      animBiped(heroP, { moving: h.moving, walk: h.walk, flip: h.flip, blink: h.blink, glass: h.glass, pick: h.pick, mouth: h.mouth || 'smile', look: h.look }, t, dt);
    } else {
      const hop = h.moving ? Math.abs(Math.sin(h.walk * .8)) * 9 : 0;
      heroForm.position.copy(base); heroForm.position.y += hop / CS; heroForm.scale.set(sx, sy * (1 + Math.sin(t * 2.2) * .012), sx);
      const Rr = G.round; heroForm.rotation.z = Rr && Rr.type === 'hide' && Rr.S > 55 ? Math.sin(t * 40) * .03 * (Rr.S / 100) : 0;
    }
  }
  function syncHunters(t, dt) {
    const seen = new Set();
    for (const hn of G.hunters) {
      let P = hunterM.get(hn);
      if (!P) { P = hn.who === 'emma' ? mkEmma() : mkKid(hn.who); dynRoot.add(P.g); hunterM.set(hn, P); P.g.rotation.y = hn.who === 'emma' ? -.55 : .28; }
      seen.add(hn); P.g.visible = !hn.out;
      P.g.position.set(hn.x - 200, 0, Zof(hn.y));
      const moving = hn.state === 'walk' && !hn.pose;
      if (hn.who === 'emma') animEmma(P, { moving, walk: hn.walk, flip: hn.flip, blink: hn.blink, sniff: hn.sniff, bark: hn.bark, sleep: hn.sleep }, t, dt);
      else animBiped(P, { moving, walk: hn.walk, flip: hn.flip, blink: hn.blink, mouth: hn.mouth || (hn.who === 'danya' ? 'smirk' : 'smile'), lens: hn.lens, point: hn.pose === 'point', armsUp: hn.pose === 'armsUp', jump: hn.jump }, t, dt);
    }
    for (const [hn, P] of hunterM) if (!seen.has(hn)) { dynRoot.remove(P.g); hunterM.delete(hn); }
  }
  function syncActors(t, dt) {
    const seen = new Set();
    for (const a of G.actors) {
      if (!a.three) continue;
      let o = actorM.get(a);
      if (!o) { o = a.three(API); dynRoot.add(o.g || o); actorM.set(a, o); }
      seen.add(a); if (a.upd3) a.upd3(o, t, dt, API);
    }
    for (const [a, o] of actorM) if (!seen.has(a)) { dynRoot.remove(o.g || o); actorM.delete(a); }
  }

  /* ---------- cinematic stage (dryer) ---------- */
  const stage = new TH.Scene(); let stageHero = null, stageKey = '';
  (function () { stage.add(new TH.HemisphereLight('#dfe8ff', '#3a2a50', 1.1)); const d = new TH.DirectionalLight('#fff4e0', 2.2); d.position.set(-300, 600, 900); stage.add(d); const p = new TH.PointLight('#ff9ad8', 1.2, 900, 1); p.position.set(260, 400, 300); stage.add(p); })();
  function renderStage(st, t, dt) {
    const key = st.outfit + '|' + (st.glam ? 1 : 0);
    if (key !== stageKey) { if (stageHero) stage.remove(stageHero.g); stageHero = mkHeroine(st.outfit, st.glam); stage.add(stageHero.g); stageKey = key; }
    stage.background = new TH.Color(st.bg || '#120c2a');
    const g = stageHero.g; g.position.set(st.x - 200, 0, Zof(st.y)); g.scale.setScalar(st.scale);
    animBiped(stageHero, { blink: st.blink, mouth: st.mouth, towel: st.towel, face: true, glass: st.glass }, t, dt);
    R.render(stage, cam);
  }

  /* ---------- snapshots for portraits & tiles ---------- */
  let snapR = null;
  const snapScene = new TH.Scene(); snapScene.add(new TH.HemisphereLight('#ffffff', '#806a5a', 1.25)); const sd = new TH.DirectionalLight('#fff6ea', 1.8); sd.position.set(-200, 400, 600); snapScene.add(sd);
  function snapshot(obj, w, h, frame) {
    try {
      if (!snapR) { snapR = new TH.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); snapR.outputColorSpace = TH.SRGBColorSpace; snapR.toneMapping = TH.ACESFilmicToneMapping; }
      const k = Math.min(window.devicePixelRatio || 1, 2); snapR.setPixelRatio(k); snapR.setSize(w, h, false);
      const c = new TH.OrthographicCamera(frame[0], frame[1], frame[2], frame[3], 1, 4000); c.position.set(0, 2000 * Math.sin(.18), 2000 * Math.cos(.18)); c.lookAt(0, 0, 0);
      snapScene.add(obj); snapR.render(snapScene, c); snapScene.remove(obj);
      const out = document.createElement('canvas'); out.width = w * k; out.height = h * k; out.getContext('2d').drawImage(snapR.domElement, 0, 0); return out;
    } catch (e) { return null; }
  }
  function portrait3(who, o) {
    o = o || {}; let P, fr;
    if (who === 'hero') { P = mkHeroine(o.outfit || 'captain', o.glam != null ? o.glam : G.glam); animBiped(P, { face: true, mouth: o.mouth || 'smile', towel: o.towel }, 1, 1); P.g.rotation.y = .25; fr = [-40, 40, 152, 72]; }
    else if (who === 'danya' || who === 'dima') { P = mkKid(who); animBiped(P, { face: true, mouth: who === 'danya' ? 'smirk' : 'smile' }, 0, 1); P.g.rotation.y = .25; fr = who === 'danya' ? [-34, 34, 90, 22] : [-32, 32, 76, 12]; }
    else if (who === 'emma') { P = mkEmma(); animEmma(P, { }, .3, 1); P.g.rotation.y = -.75; fr = [-36, 36, 64, -8]; }
    else { const kind = { paraffin: 'paraffin', cheese: 'wedge', currant: 'currant' }[who]; if (!kind) return null; const g = propModel(kind, who === 'currant' ? 3 : 0); const hh = PROPS[kind].h * 1.1 + 8; return snapshot(g, 92, 92, [-hh / 2 - 4, hh / 2 + 4, hh - 6, -10]); }
    return snapshot(P.g, 92, 92, fr);
  }
  function icon3(kind, v) { const g = propModel(kind, v); if (!g) return null; const d = PROPS[kind], hh = Math.max(d.w, d.h * 1.15) + 10; return snapshot(g, 54, 54, [-hh / 2, hh / 2, hh * .86, -hh * .14]); }

  /* ---------- main frame ---------- */
  let lastT = performance.now(), perfAcc = 0, perfN = 0, prLevel = 0;
  const PR = [2, 1.5, 1.2, 1];
  function adapt(ms) {
    if (document.hidden || ms > 200) return; perfAcc += ms; perfN++;
    if (perfN >= 90) { const avg = perfAcc / perfN; perfAcc = 0; perfN = 0; if (avg > 26 && prLevel < PR.length - 1) { prLevel++; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, PR[prLevel])); R.setSize(innerWidth, innerHeight, false); } }
  }
  function frame3() {
    const now = performance.now(), dt = Math.min(.05, (now - lastT) / 1000); adapt(now - lastT); lastT = now; const t = G.t;
    const sc = G.scene;
    if (G.cine && G.stage3d) { renderStage(G.stage3d, t, dt); return; }
    if (!sc) { world.background = new TH.Color('#05060f'); R.render(world, cam); return; }
    if (sc !== curSceneObj) { clearDyn(); curSceneObj = sc; if (sc.bg !== curBg) buildEnv(sc.bg); }
    if (sc.bg !== curBg) buildEnv(sc.bg);
    if (GL.water) GL.water.material.map.offset.set(Math.sin(t * .3) * .05, t * .02);
    syncProps(sc, t); syncHero(t, dt); syncHunters(t, dt); syncActors(t, dt);
    R.render(world, cam);
  }
  const API = { TH, M, S, B, Cy, Cap, Lathe, Tor, RB, coupe, grapes3, glowSprite, P3, mkHeroine, mkKid, mkEmma, animBiped, animEmma, propModel, V, Zof, CS, SN, drawDryer3, LEAFM, woodTex };
  GL = { frame: frame3, resize: resizeGL, portrait: portrait3, icon: icon3, api: API, water: null, renderer: R };
  resizeGL();
})();

/* ---------- hook the 2D engine ---------- */
if (GL) {
  document.body.classList.add('gl3d');
  const _resize = resize;
  resize = function () { _resize(); GL.resize(); };
  addEventListener('resize', () => GL.resize());
  const _portrait = portrait;
  portrait = function (who, o) { return GL.portrait(who, o) || _portrait(who, o); };
  const _icon = iconCanvas;
  iconCanvas = function (kind, v) { return GL.icon(kind, v) || _icon(kind, v); };
  render = function () {
    GL.frame();
    const sc = G.scene;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!sc) return;
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, DPR * OX, DPR * OY);
    const c = ctx, t = G.t;
    if (G.cine && G.stage3d) { G.cine.draw(c, G.cine.t); return; }
    if (sc.under) sc.under(c, t);
    for (const r of G.rings) { const a = clamp(r.life / r.max, 0, 1); c.save(); c.globalAlpha = a; E(c, r.x, r.y, r.r * (1.3 - a * .3), r.r * .45 * (1.3 - a * .3)); stk(c, r.col || '#ffcf5a', 3); c.restore(); }
    const h = G.hero;
    if (h && h.visible && h.form && !h.morph && !h.noMarker) {
      c.save(); c.globalAlpha = .55 + .2 * Math.sin(t * 4); c.setLineDash([4, 4]); c.lineDashOffset = -t * 12;
      E(c, h.x, h.y - h.z + 2, PROPS[h.form].w * .45 + 6, 7); stk(c, '#7ff6ff', 1.6); c.setLineDash([]);
      c.fillStyle = '#7ff6ff'; const ty = h.y - h.z - PROPS[h.form].h - 12 + Math.sin(t * 4) * 2; poly(c, [[h.x - 5, ty - 6], [h.x + 5, ty - 6], [h.x, ty]]); c.fill(); c.restore();
    }
    if (h && h.visible && h.morph) { c.save(); const p = h.morph.t; c.globalAlpha = .7 * (1 - Math.abs(p - .5) * 2); for (let i = 0; i < 3; i++) { const yy = h.y - 10 - ((p * 3 + i / 3) % 1) * 80; E(c, h.x, yy, 30, 7); stk(c, '#8ff8ff', 2); } c.restore(); }
    for (const p of sc.props) { if (p.hidden) continue; if (p.draw) p.draw(c, p, t); if (p.secret && !p.secret.done) drawSecretTells(c, p); }
    const list = G.actors.filter(a => !a.three).sort((a, b) => a.y - b.y);
    for (const a of list) a.draw(c, a, t);
    if (sc.over) sc.over(c, t);
    drawFx(c);
    for (const b of G.bubbles) {
      const a = b.a, x = a.x != null ? a.x : b.x, y = (a.x != null ? actorTop(a) : b.y) - 2;
      const al = b.t < .15 ? b.t / .15 : (b.t > b.dur - .3 ? (b.dur - b.t) / .3 : 1);
      drawBubble(c, x, y, b.text, { alpha: clamp(al, 0, 1), bg: b.bg, color: b.color, size: b.size });
    }
    if (G.cine) G.cine.draw(c, G.cine.t);
  };
}
