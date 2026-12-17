'use strict';
/* ================= AUDIO: synthesized, no files ================= */
const AU = {
  ctx: null, out: null, mus: null, sfxG: null, muted: false, theme: null, nextT: 0, step: 0, timer: null, dryerNode: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain(); this.out.gain.value = this.muted ? 0 : 1; this.out.connect(this.ctx.destination);
      const comp = this.ctx.createDynamicsCompressor(); comp.connect(this.out);
      this.mus = this.ctx.createGain(); this.mus.gain.value = .55; this.mus.connect(comp);
      this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = .9; this.sfxG.connect(comp);
      // tiny reverb
      const len = this.ctx.sampleRate * 1.6, buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      this.rev = this.ctx.createConvolver(); this.rev.buffer = buf; const rg = this.ctx.createGain(); rg.gain.value = .35; this.rev.connect(rg); rg.connect(comp);
      this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate); const nd = this.noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      this.ambG = this.ctx.createGain(); this.ambG.gain.value = .6; this.ambG.connect(comp);
      this.timer = setInterval(() => this.tick(), 90);
      if (this.ambName) { const n = this.ambName; this.ambName = null; this.amb(n); }
      document.addEventListener('visibilitychange', () => { if (!this.ctx) return; if (document.hidden) this.ctx.suspend(); else this.ctx.resume(); });
    } catch (e) { this.ctx = null; }
  },
  setMuted(m) { this.muted = m; if (this.out) this.out.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .05); },
  tone(f, t0, dur, o) {
    if (!this.ctx) return; o = o || {};
    const c = this.ctx, osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t0 + dur);
    const v = o.vol == null ? .2 : o.vol, a = o.a || .01;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(o.dest || this.sfxG); if (o.wet) g.connect(this.rev);
    osc.start(t0); osc.stop(t0 + dur + .05);
  },
  noise(t0, dur, o) {
    if (!this.ctx) return; o = o || {};
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t0); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + dur); f.Q.value = o.q || 1;
    const v = o.vol || .2; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(o.dest || this.sfxG); s.start(t0); s.stop(t0 + dur + .05);
  },
  sfx(name) {
    if (!this.ctx || this.muted) return; const t = this.ctx.currentTime;
    switch (name) {
      case 'tap': this.tone(880, t, .08, { type: 'triangle', vol: .12 }); break;
      case 'ui': this.tone(660, t, .06, { type: 'sine', vol: .12 }); this.tone(990, t + .05, .08, { vol: .1 }); break;
      case 'morph': this.noise(t, .55, { f: 400, f2: 5000, q: 2, vol: .25, a: .2 }); this.tone(300, t, .6, { type: 'sawtooth', slide: 1400, vol: .06, a: .2 }); this.tone(1200, t + .5, .3, { type: 'sine', vol: .15, wet: 1 }); this.tone(1800, t + .55, .35, { type: 'sine', vol: .08, wet: 1 }); break;
      case 'poof': this.noise(t, .35, { f: 900, f2: 200, q: .8, vol: .3 }); this.tone(500, t, .25, { type: 'triangle', slide: 150, vol: .12 }); break;
      case 'hop': this.tone(300, t, .15, { type: 'triangle', slide: 700, vol: .12 }); break;
      case 'step': this.noise(t, .05, { f: 2000, q: 3, vol: .04 }); break;
      case 'bark': this.lastBark = t; for (let i = 0; i < 2; i++) this.yip(t + i * .2, 1 + i * .06); break;
      case 'yip': this.lastBark = t; this.yip(t, 1.1); break;
      case 'sneeze': this.noise(t, .12, { f: 2500, f2: 3500, q: 1.5, vol: .05, a: .1 }); this.noise(t + .14, .14, { f: 4000, f2: 1500, q: .8, vol: .18 }); this.tone(900, t + .14, .1, { type: 'triangle', slide: 500, vol: .06 }); break;
      case 'kstep': this.noise(t, .045, { f: 1300 + Math.random() * 400, q: 2, vol: .1 }); break;
      case 'paw': this.noise(t, .022, { f: 3600 + Math.random() * 800, q: 3, vol: .07 }); break;
      case 'heart': this.tone(62, t, .14, { vol: .35, a: .015 }); this.tone(55, t + .2, .16, { vol: .26, a: .015 }); break;
      case 'tick': this.tone(1800, t, .03, { type: 'square', vol: .08 }); this.tone(900, t, .05, { vol: .14 }); break;
      case 'tock': this.tone(1320, t, .1, { type: 'square', vol: .07 }); this.tone(660, t, .14, { vol: .12 }); break;
      case 'whoosh': this.noise(t, .4, { f: 300, f2: 2600, q: 1.2, vol: .16, a: .18 }); break;
      case 'knock': this.tone(190, t, .09, { type: 'triangle', slide: 95, vol: .32 }); this.noise(t, .04, { f: 900, q: 2, vol: .1 }); break;
      case 'rustle': for (let i = 0; i < 4; i++) this.noise(t + i * .05, .09, { f: 2800 + Math.random() * 2500, q: 1.5, vol: .05 }); break;
      case 'open': this.tone(520, t, .14, { slide: 880, vol: .06 }); this.noise(t, .18, { f: 1500, f2: 4000, q: 1, vol: .03, a: .08 }); break;
      case 'cork': this.tone(420, t, .07, { type: 'triangle', slide: 140, vol: .3 }); this.noise(t, .05, { f: 2500, q: 1, vol: .25 }); this.noise(t + .06, 1.4, { ft: 'highpass', f: 5000, vol: .03, a: .2 }); for (let i = 0; i < 14; i++) this.tone(3000 + Math.random() * 3000, t + .1 + Math.random() * 1.2, .015, { vol: .02 }); break;
      case 'fw': this.tone(700, t, .5, { slide: 2200, vol: .025 }); this.noise(t + .45, .7, { ft: 'lowpass', f: 600, f2: 120, vol: .22 }); for (let i = 0; i < 10; i++) this.noise(t + .55 + Math.random() * .8, .02, { f: 4000 + Math.random() * 3000, q: 3, vol: .06 }); break;
      case 'bubbles': for (let i = 0; i < 9; i++) { const s = t + Math.random() * 1.6, f = 500 + Math.random() * 700; this.tone(f, s, .06, { slide: f * 2.2, vol: .05, wet: 1 }); } this.noise(t, 1.7, { ft: 'lowpass', f: 1200, vol: .05, a: .4 }); break;
      case 'gulp': for (let i = 0; i < 3; i++) { this.tone(300 - i * 20, t + i * .19, .13, { type: 'triangle', slide: 150, vol: .2 }); this.noise(t + i * .19, .1, { ft: 'lowpass', f: 700, vol: .08 }); } this.tone(1400, t + .62, .25, { slide: 2000, vol: .05, wet: 1 }); break;
      case 'drip': { const f = 900 + Math.random() * 500; this.tone(f, t, .09, { slide: f * 2, vol: .045, wet: 1, dest: this.ambG }); } break;
      case 'sniff': for (let i = 0; i < 3; i++) this.noise(t + i * .12, .08, { f: 3000, q: 4, vol: .08 }); break;
      case 'giggle': for (let i = 0; i < 4; i++) this.tone(900 + Math.random() * 300, t + i * .09, .07, { type: 'sine', vol: .1 }); break;
      case 'found': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, t + i * .08, .35, { type: 'triangle', vol: .14, wet: 1 })); break;
      case 'wrong': this.tone(260, t, .18, { type: 'square', vol: .06 }); this.tone(200, t + .1, .2, { type: 'square', vol: .06 }); break;
      case 'alert': this.tone(880, t, .12, { type: 'square', vol: .07 }); this.tone(660, t + .14, .12, { type: 'square', vol: .07 }); break;
      case 'fail': [523, 494, 466, 440].forEach((f, i) => this.tone(f, t + i * .22, .3, { type: 'sawtooth', vol: .06, slide: i === 3 ? 330 : 0 || undefined })); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, t + i * .11, .4, { type: 'triangle', vol: .14, wet: 1 })); break;
      case 'berry': this.tone(1200 + Math.random() * 400, t, .1, { type: 'sine', slide: 2400, vol: .12 }); break;
      case 'clink': this.tone(2637, t, .6, { vol: .1, wet: 1 }); this.tone(3520, t + .01, .5, { vol: .06, wet: 1 }); break;
      case 'check': this.tone(1046, t, .15, { type: 'triangle', vol: .12 }); this.tone(1568, t + .07, .2, { type: 'triangle', vol: .1, wet: 1 }); break;
      case 'sparkle': for (let i = 0; i < 6; i++) this.tone(1500 + i * 220, t + i * .05, .25, { vol: .06, wet: 1 }); break;
      case 'type': this.tone(1400 + Math.random() * 200, t, .025, { type: 'square', vol: .025 }); break;
      case 'boom': this.noise(t, .8, { f: 300, f2: 60, ft: 'lowpass', vol: .4 }); break;
    }
  },
  yip(t, k) { // small maltipoo bark
    this.tone(820 * k, t, .11, { type: 'sawtooth', slide: 500 * k, vol: .17 }); this.tone(1640 * k, t, .08, { type: 'triangle', slide: 1000 * k, vol: .05 }); this.noise(t, .07, { f: 2200, q: 2, vol: .12 });
  },
  voice(who, text) {
    if (!this.ctx || this.muted || !text) return; const c = this.ctx, t0 = c.currentTime;
    if (who === 'emma') {
      if (/чих/i.test(text)) this.sfx('sneeze'); else if (/нюх/i.test(text)) this.sfx('sniff');
      else if (/гав|р-р/i.test(text) && !(this.lastBark && t0 - this.lastBark < .5)) this.sfx(/гав.*гав/i.test(text) ? 'bark' : 'yip');
      return;
    }
    const P = { danya: [340, 1.05], dima: [440, 1.18], hero: [235, .95] }[who]; if (!P) return;
    const vw = (text.toLowerCase().match(/[аеёиоуыэюя]/g) || ['а']).slice(0, 7);
    const F = { 'а': [850, 1250], 'я': [800, 1500], 'о': [520, 900], 'ё': [520, 1100], 'у': [360, 750], 'ю': [360, 1300], 'и': [320, 2400], 'ы': [380, 1550], 'е': [520, 1950], 'э': [560, 1800] };
    const q = /\?/.test(text), ex = /!/.test(text);
    let t = t0 + .02;
    vw.forEach((v, i) => {
      const last = i === vw.length - 1, d = (last ? .17 : .085 + Math.random() * .04) * (who === 'dima' ? .9 : 1);
      let f = P[0] * (1 + Math.sin(i * 1.7) * .07) * (ex ? 1.12 : 1); const f2 = last ? (q ? f * 1.35 : f * .85) : f * (1 + (Math.random() - .5) * .1);
      const o = c.createOscillator(), g = c.createGain(), mix = c.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
      const fm = F[v] || F['а']; mix.gain.value = 1;
      fm.forEach((ff, j) => { const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff * P[1]; bp.Q.value = 6; const bg = c.createGain(); bg.gain.value = j ? .55 : 1; o.connect(bp); bp.connect(bg); bg.connect(g); });
      const vol = (ex ? .36 : .28) * (who === 'danya' ? 1.3 : 1); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .018); g.gain.setValueAtTime(vol, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      g.connect(this.sfxG); o.start(t); o.stop(t + d + .03);
      t += d + .025;
    });
  },
  amb(name) {
    if (this.ambName === name && this.ambNodes) return;
    this.ambName = name; if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    (this.ambNodes || []).forEach(n => { try { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .4); setTimeout(() => { try { n.s.stop(); n.l && n.l.stop(); } catch (e) { } }, 2000); } catch (e) { } });
    this.ambNodes = []; this.ambNext = {};
    const add = (src, v, lfo) => {
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 2); src.connect(g); g.connect(this.ambG); src.start();
      let l = null; if (lfo) { l = c.createOscillator(); l.frequency.value = lfo[0]; const lg = c.createGain(); lg.gain.value = v * lfo[1]; l.connect(lg); lg.connect(g.gain); l.start(); }
      this.ambNodes.push({ s: src, g, l });
    };
    const nz = (ft, f, q, v, lfo) => { const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; s.playbackRate.value = .5 + Math.random() * .2; const fl = c.createBiquadFilter(); fl.type = ft; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); const st = { connect: d => fl.connect(d), start: () => s.start(), stop: () => s.stop() }; add(st, v, lfo); };
    const dr = (f, type, v, lfo) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; add(o, v, lfo); };
    switch (name) {
      case 'space': dr(55, 'sine', .05); dr(55.7, 'sine', .035); dr(110.3, 'triangle', .012, [.09, .8]); nz('lowpass', 420, .7, .05); break;
      case 'villa': nz('lowpass', 520, .4, .09, [.11, .85]); nz('bandpass', 1600, .5, .012, [.07, .6]); break;
      case 'garden': nz('bandpass', 800, .4, .03, [.08, .9]); break;
      case 'cheese': dr(60, 'sine', .05); dr(120, 'sine', .02); dr(180.4, 'sine', .006, [.3, .9]); nz('highpass', 3500, .5, .008); break;
      case 'final': nz('lowpass', 420, .4, .06, [.09, .8]); break;
    }
  },
  ambTick() {
    if (!this.ambNodes || this.muted) return;
    const t = this.ctx.currentTime, n = this.ambNext, D = this.ambG;
    const due = (k, a, b) => { if (n[k] == null) n[k] = t + a + Math.random() * (b - a); if (t >= n[k]) { n[k] = t + a + Math.random() * (b - a); return true; } return false; };
    switch (this.ambName) {
      case 'space':
        if (due('beep', 4, 9)) { const f = [1568, 2093, 1760][Math.floor(Math.random() * 3)]; this.tone(f, t, .08, { vol: .03, dest: D, wet: 1 }); this.tone(f * 1.25, t + .11, .08, { vol: .025, dest: D, wet: 1 }); }
        if (due('hiss', 9, 16)) this.noise(t, 1.2, { f: 3000, f2: 900, q: .8, vol: .025, a: .4, dest: D });
        break;
      case 'villa':
        if (due('cic', 3, 7)) { const f = 4800 + Math.random() * 1200, k = 14 + Math.floor(Math.random() * 14); for (let i = 0; i < k; i++) this.noise(t + i * .045, .035, { f, q: 9, vol: .035 * Math.sin(Math.PI * (i + .5) / k), dest: D }); }
        if (due('gull', 9, 18)) { for (let i = 0; i < 3; i++) this.tone(1500 - i * 60, t + i * .28, .24, { type: 'triangle', slide: 900, vol: .018, wet: 1, dest: D }); }
        break;
      case 'garden':
        if (due('bird', 1.2, 3.5)) { const b = 2400 + Math.random() * 1800, k = 2 + Math.floor(Math.random() * 4), sp = .07 + Math.random() * .05; for (let i = 0; i < k; i++) this.tone(b * (1 + (i % 2) * .15), t + i * sp, .06, { slide: b * (1.3 + Math.random() * .4), vol: .03, dest: D, wet: 1 }); }
        if (due('bird2', 4, 9)) { this.tone(1800, t, .25, { slide: 2600, vol: .02, dest: D, wet: 1 }); this.tone(2600, t + .28, .3, { slide: 1700, vol: .02, dest: D, wet: 1 }); }
        if (due('bee', 7, 14)) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(205, t); o.frequency.linearRampToValueAtTime(240, t + .8); o.frequency.linearRampToValueAtTime(195, t + 2); lp.type = 'lowpass'; lp.frequency.value = 1100; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.02, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 2.1); o.connect(lp); lp.connect(g); g.connect(D); o.start(t); o.stop(t + 2.2); }
        break;
      case 'cheese':
        if (due('drip', 2, 5)) this.sfx('drip');
        if (due('blub', 8, 15)) for (let i = 0; i < 4; i++) { const f = 180 + Math.random() * 120; this.tone(f, t + i * .12, .1, { slide: f * 1.8, vol: .04, dest: D }); }
        break;
      case 'final':
        if (due('cr', .7, 1.4)) for (let i = 0; i < 3; i++) this.tone(4300, t + i * .06, .035, { vol: .012, dest: D });
        if (due('cr2', 1.1, 2)) for (let i = 0; i < 2; i++) this.tone(3900, t + i * .07, .03, { vol: .008, dest: D });
        if (due('owl', 14, 24)) { this.tone(420, t, .35, { type: 'sine', slide: 380, vol: .025, wet: 1, dest: D, a: .08 }); this.tone(420, t + .55, .5, { type: 'sine', slide: 360, vol: .022, wet: 1, dest: D, a: .1 }); }
        break;
    }
  },
  dryer(on) {
    if (!this.ctx) return;
    if (on && !this.dryerNode && !this.muted) {
      const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .6; g.gain.value = .12;
      s.connect(f); f.connect(g); g.connect(this.sfxG); s.start();
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, c.currentTime); o.frequency.exponentialRampToValueAtTime(185, c.currentTime + .4); og.gain.value = .018; o.connect(og); og.connect(g); o.connect(f); o.start();
      this.dryerNode = { s, g, o };
    } else if (!on && this.dryerNode) { const d = this.dryerNode; d.g.gain.setTargetAtTime(0, this.ctx.currentTime, .1); setTimeout(() => { d.s.stop(); d.o.stop(); }, 400); this.dryerNode = null; }
  },
  music(theme) { this.theme = theme; this.step = 0; if (this.ctx) this.nextT = this.ctx.currentTime + .1; },
  tick() {
    if (!this.ctx) return; this.ambTick(); if (!this.theme) return;
    const th = THEMES[this.theme]; if (!th) return;
    const ahead = this.ctx.currentTime + .35;
    while (this.nextT < ahead) { th.play(this, this.step, this.nextT); this.nextT += 60 / th.bpm / 2; this.step++; }
  }
};
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);
function organ(a, n, t, d, v) { [1, 2, 3].forEach((h, i) => a.tone(NOTE(n) * h, t, d, { type: 'sine', vol: v / (i + 1.4), a: d * .3, dest: a.mus, wet: 1 })); }
const THEMES = {
  title: { bpm: 84, play(a, s, t) { const ch = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 60], [55, 59, 62, 67]][(s >> 4) % 4]; a.tone(NOTE(ch[[0, 2, 1, 3, 2, 1, 3, 2][s % 8]] + 12), t, .5, { vol: .05, dest: a.mus, wet: 1 }); if (s % 16 === 0) organ(a, ch[0] - 12, t, 5.5, .05); } },
  space: { bpm: 72, play(a, s, t) { const ch = [[57, 64, 69, 72], [53, 60, 65, 69], [55, 62, 67, 71], [52, 59, 64, 67]][(s >> 4) % 4]; a.tone(NOTE(ch[s % 4] + 12), t, .45, { vol: .045, dest: a.mus, wet: 1 }); if (s % 16 === 0) { organ(a, ch[0] - 12, t, 6.5, .06); organ(a, ch[1] - 12, t, 6.5, .035); } } },
  villa: { bpm: 112, play(a, s, t) {
    const prog = [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 60, 64, 67]], ch = prog[(s >> 3) % 4];
    const pat = [1, 0, 0, 1, 0, 0, 1, 0]; if (pat[s % 8]) ch.slice(1).forEach(n => a.tone(NOTE(n), t, .22, { type: 'triangle', vol: .03, dest: a.mus }));
    if (s % 4 === 0) a.tone(NOTE(ch[0] - 24), t, .35, { type: 'triangle', vol: .09, dest: a.mus }); if (s % 4 === 3) a.tone(NOTE(ch[0] - 17), t, .2, { type: 'triangle', vol: .06, dest: a.mus });
    if (s % 2) a.noise(t, .04, { f: 7000, q: 1, vol: .02, dest: a.mus });
    const mel = [74, 0, 72, 69, 0, 72, 74, 0, 77, 0, 76, 72, 0, 69, 67, 0]; const m = mel[s % 16]; if (m && (s >> 4) % 2) a.tone(NOTE(m), t, .3, { type: 'sine', vol: .045, dest: a.mus, wet: 1 });
  } },
  garden: { bpm: 100, play(a, s, t) {
    const sc = [60, 62, 64, 67, 69, 72, 74, 76]; const r = Math.sin(s * 12.9898) * 43758.5453; const k = Math.floor((r - Math.floor(r)) * 8);
    if (s % 2 === 0) { a.tone(NOTE(sc[k]), t, .4, { vol: .05, dest: a.mus, wet: 1 }); a.tone(NOTE(sc[k]) * 4, t, .08, { vol: .012, dest: a.mus }); }
    if (s % 8 === 0) a.tone(NOTE([48, 53, 55, 50][(s >> 3) % 4]), t, 1.2, { type: 'triangle', vol: .07, dest: a.mus });
  } },
  cheese: { bpm: 120, play(a, s, t) {
    const b = [45, 0, 52, 0, 48, 0, 52, 47][s % 8]; if (b) a.tone(NOTE(b), t, .14, { type: 'triangle', vol: .07, dest: a.mus });
    if (s % 2 === 0) a.noise(t, .03, { f: 5000, q: 6, vol: .025, dest: a.mus });
    if (s % 16 === 12) a.tone(NOTE(76), t, .5, { vol: .03, dest: a.mus, wet: 1, slide: NOTE(75) });
  } },
  final: { bpm: 66, play(a, s, t) {
    const ch = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]][(s >> 3) % 4];
    a.tone(NOTE(ch[[0, 1, 2, 3, 2, 1, 2, 3][s % 8]] + 12), t, .9, { vol: .05, dest: a.mus, wet: 1 });
    if (s % 8 === 0) { organ(a, ch[0] - 12, t, 3.6, .05); a.tone(NOTE(ch[2] + 24), t, 2, { vol: .02, dest: a.mus, wet: 1 }); }
  } }
};
