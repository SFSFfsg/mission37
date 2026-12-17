'use strict';
/* ================= CONFIG: texts you may edit ================= */
const CONFIG = {
  greetingTitle: 'С днём рождения, наша космическая красотка!',
  greeting: 'Желаем тебе, чтобы впереди было ещё столько невероятных приключений, сколько звёзд во Вселенной.\n\nЧтобы всегда находилось время на себя, на красивые волосы, любимые занятия, путешествия, вкусное просекко и людей, рядом с которыми можно смеяться до слёз.\n\nЧтобы твои грядки давали невероятный урожай, дети радовали, Эмма не выдавала твои укрытия, а иногда всё-таки находилось время спокойно посидеть.\n\nЧтобы жизнь была красивой, насыщенной, немного безумной и обязательно с хорошим чувством юмора.\n\nИ помни: даже если однажды ты снова натрёшь парафин вместе с сыром, мы всё равно будем тебя любить.\n\nС 37-летием!',
  signature: 'Твоя подруга ❤️',
  achievements: [
    '36 лет — пройдены. Курс на 37 — взят.',
    'Два маленьких охотника — временно нейтрализованы.',
    'Эмма — обманута.',
    'Сыр с парафином — рассекречен.',
    'Смородина — посажена.',
    'Просекко — заслужено.',
    'Красота после мытья головы — подтверждена.',
    'Способность оставаться прекрасной в любых обстоятельствах — бесконечная.'
  ]
};

/* ================= SCENES ================= */
function sceneSpace() {
  setScene({ bg: 'space', props: [], walk: [30, 320, 370, 545], zones: [] });
  [['lamp', 40, 342], ['lamp', 362, 350], ['painting', 205, 336], ['crate', 118, 330], ['crate', 298, 332],
   ['chair', 100, 420], ['chair', 328, 535], ['vase', 168, 505, 0], ['vase', 262, 425, 1], ['vase', 46, 535, 2],
   ['suitcase', 352, 445, 0], ['suitcase', 206, 548, 1], ['splant', 376, 500], ['splant', 28, 470]].forEach(a => addProp(a[0], a[1], a[2], { v: a[3] || 0 }));
}
function sceneVilla() {
  setScene({ bg: 'villa', props: [], walk: [18, 352, 382, 548], zones: [] });
  const sc = G.scene, LX = [62, 152, 248, 338];
  LX.forEach(x => addProp('lounger', x, 378));
  addProp('cushion', LX[0] - 24, 379, { z: 13, v: 0 }); addProp('cushion', LX[3] - 24, 379, { z: 13, v: 1 });
  sc.zones.push({ kind: 'cushion', r: [16, 358, 386, 398], b: .96, snaps: LX.flatMap(x => [{ x: x - 24, y: 379, z: 13 }, { x: x + 14, y: 379.5, z: 9 }]) });
  addProp('table', 300, 470); addProp('bottle', 286, 471, { z: 30 });
  sc.zones.push({ kind: 'bottle', r: [262, 446, 340, 488], b: .96, snaps: [{ x: 312, y: 471, z: 30 }, { x: 300, y: 472, z: 30 }] });
  addProp('amph', 34, 364); addProp('amph', 368, 366);
  addProp('pot', 30, 432, { v: 0 }); addProp('pot', 372, 432, { v: 1 }); addProp('pot', 374, 505, { v: 2 });
  addProp('palm', 26, 500); addProp('palm', 372, 548);
  addProp('gnome', 60, 532, { v: 0 }); addProp('gnome', 140, 540, { v: 1 });
  sc.zones.push({ kind: 'gnome', r: [25, 505, 170, 548], b: .95 });
  addProp('otree', 100, 455);
  const d = addProp('dryer', 196, 438, { glow: true });
  if (G.glam) d.glow = false;
}
function sceneGarden() {
  setScene({ bg: 'garden', props: [], walk: [18, 302, 382, 548], zones: [] });
  [[255, 332], [336, 348], [368, 430], [292, 415]].forEach((p, i) => addProp('currant', p[0], p[1], { v: 3 + i * 4, bush: true }));
  addProp('fpot', 160, 338, { v: 0 }); addProp('fpot', 104, 540, { v: 1 }); addProp('fpot', 356, 538, { v: 2 });
  addProp('can', 205, 316); addProp('soil', 36, 320); addProp('soil', 74, 336);
  addProp('gnome', 40, 460, { v: 1 }); addProp('gnome', 232, 530, { v: 0 }); addProp('basket', 248, 462);
}
function sceneCheese() { setScene({ bg: 'cheese', props: [], walk: [30, 320, 370, 545], zones: [] }); }

/* ================= LEVEL 1 ================= */
async function level1() {
  save(1);
  await levelCard('Уровень 1', 'SPACE ANOMALY', 'Interstellar · орбита возраста');
  sceneSpace(); AU.music('space');
  mkHero(200, 490, 'captain');
  hud(true, 'Уровень 1 · обучение', 'Interstellar — Space Anomaly'); setTimer(null);
  await dialog({ tag: 'Входящее сообщение · ЦУП', ports: [{ who: 'hero', outfit: 'captain', name: 'Капитан', sub: 'именинница' }], text: 'Капитан, срочное сообщение.\nОбнаружена пространственно-временная аномалия.\nОбъекту исполнилось 37 лет, но система отказывается принимать этот показатель.\nДля восстановления Вселенной необходимо пройти несколько испытаний.\nПриступайте к миссии.', btn: 'Приступить' });
  // tutorial: move
  tip('Обучение. Нажми на пол — капитан пойдёт туда.');
  G.onTap = (x, y) => heroMoveTo(x, y);
  await Promise.race([waitFor(() => G.hero.moved && !G.hero.moving), wait(15000)]);
  // tutorial: morph
  bar(true);
  tip('Отлично! Теперь выбери предмет внизу — капитан превратится в него.');
  let picked = false;
  tiles(['chair', 'lamp', 'painting', 'vase', 'suitcase'], k => { picked = true; morphHero(k); markTile(k); setTimeout(snapHero, 400); });
  await Promise.race([waitFor(() => picked && G.hero.form && !G.hero.morph), wait(20000)]);
  if (!G.hero.form) { morphHero('lamp'); markTile('lamp'); await wait(800); }
  stat(true, 'blend');
  G.scene.update = () => { const b = blendAt(G.hero.form, G.hero.x, G.hero.y); setMeter('blendm', b * 100, G.hero.form ? Math.round(b * 100) + '%' : '—'); };
  tip('Маскировка — это превращение! Встань рядом с похожими предметами: шкала «Маскировка» покажет, насколько ты незаметна. Попробуй разные предметы и места.');
  acts([{ label: 'ПОНЯТНО, ДАЛЬШЕ', on: () => { picked = 'go'; } }]);
  await waitFor(() => picked === 'go');
  G.scene.update = null; stat(false); acts([]); tiles([]); tip('');
  morphHero(null); await wait(800);
  // seek
  await dialog({ tag: 'Тревога на борту', ports: [{ who: 'danya', name: 'Даня', sub: '5 лет' }, { who: 'dima', name: 'Дима', sub: '2 года' }, { who: 'emma', name: 'Эмма', sub: 'мальтипу' }], text: 'На борт пробрались трое безбилетников и тоже освоили маскировку!\nНайди Даню, Диму и Эмму — они превратились в предметы.\nСмотри внимательно: замаскированные предметы иногда шевелятся, хихикают… или виляют хвостом.', btn: 'Искать' });
  G.hero.visible = false;
  hud(true, 'Уровень 1 · режим SEEK', 'Найди троих замаскированных');
  await seekRound({
    hidden: [{ who: 'danya', kind: 'chair', x: 238, y: 478 }, { who: 'dima', kind: 'vase', x: 112, y: 540, v: 0 }, { who: 'emma', kind: 'suitcase', x: 292, y: 512, v: 0 }],
    tip: 'Нажимай на подозрительные предметы. Ищи: золотой локон, красные кроссовки, коричневый хвостик.', hintAfter: 12
  });
  await dialog({ tag: 'Отчёт системы', title: 'Уровень пройден', tone: 'good', text: 'Маскировка освоена.\nВозраст не подтверждён.\nКрасота подтверждена.\nПродолжаем.', btn: 'Дальше' });
}

/* ================= LEVEL 2 ================= */
async function level2(retry) {
  save(2);
  if (!retry) await levelCard('Уровень 2', 'OPERATION: MOM ESCAPE', 'Испанская вилла · 14:00 · жарко');
  sceneVilla(); AU.music('villa');
  mkHero(200, 515, 'villa');
  hud(true, 'Уровень 2 · режим HIDE', 'Operation: Mom Escape');
  if (!retry) {
    await dialog({ tag: 'Срочно · вилла', text: 'Капитан, вы почти добрались до отдыха.\nНо обнаружены три объекта повышенной опасности:', ports: [{ who: 'danya', name: 'Даня, 5 лет', sub: 'внимательно осматривает предметы' }, { who: 'dima', name: 'Дима, 2 года', sub: 'находит маму где угодно' }, { who: 'emma', name: 'Эмма', sub: 'коричневый мальтипу, нюхает всё' }], btn: 'И что делать?' });
    await dialog({ tag: 'Инструкция', ports: [{ who: 'hero', outfit: 'villa', name: 'Капитан' }], text: 'Все трое ищут маму.\nВаша задача — спрятаться и продержаться до окончания поисков.\n\nПревратитесь в предмет и встаньте рядом с такими же: подушка — на лежак, бутылка — на стол, гном — к гномам.\n\nP.S. На столике лежит загадочный фен. Говорят, он творит чудеса.', btn: 'Прятаться!' });
  }
  const r = await hideRound({ prep: 30, survive: 40, kinds: ['cushion', 'gnome', 'pot', 'amph', 'palm', 'bottle'], extra: ['otree', 'lounger', 'table'], hunters: ['danya', 'dima', 'emma'], dryer: !G.glam, spawn: { x: -40, y: 455 },
    tip: G.glam ? null : 'Нажми на пол, чтобы идти. Выбери предмет внизу. Видишь блестящий фен на столике? Нажми на него!' });
  if (!r.win) {
    const c = await dialog({ tag: 'Отчёт службы безопасности', title: 'МАМА ОБНАРУЖЕНА!', tone: 'bad', text: 'Объект № 1 требует внимания.\nОбъект № 2 требует перекус.\nОбъект № 3 просто хотел проверить, что происходит.\nЗапрос на личное пространство отклонён.', btns: [{ t: 'Ещё раз', v: 'r' }, { t: 'Всё равно дальше', v: 'n', cls: 'alt' }] });
    if (c === 'r') return level2(true);
  } else {
    await dialog({ tag: 'Миссия выполнена', title: 'НЕВЕРОЯТНО!', tone: 'good', ports: [{ who: 'hero', outfit: 'villa', name: 'Капитан', sub: 'в тишине' }], text: 'У вас есть 30 секунд тишины.\nНаслаждайтесь. Повторение данного события не гарантируется.', btn: 'Дальше' });
  }
}

/* ================= LEVEL 3 ================= */
function harvest() {
  return new Promise(res => {
    const bushes = G.scene.props.filter(p => p.bush), basket = G.scene.props.find(p => p.kind === 'basket');
    let got = 0; const need = bushes.reduce((a, p) => a + (p.v & 3), 0);
    hud(true); bar(false); $('timer').textContent = '0/' + need;
    tip('Собери смородину: нажимай на кусты с ягодами!');
    bushes.forEach(b => b.glow = true);
    G.onTap = (x, y) => {
      const p = hitProp(x, y, p => p.bush && (p.v & 3) > 0);
      if (!p) { heroMoveTo(x, y); return; }
      const h = G.hero; heroMoveTo(p.x + (p.x > h.x ? -34 : 34), p.y + 6);
      p.v = (p.v & ~3) | ((p.v & 3) - 1); p.shake = .6; if ((p.v & 3) === 0) p.glow = false;
      for (let i = 0; i < 6; i++) G.fx.push({ type: 'berry', sx: p.x + rnd(-14, 14), sy: p.y - 30 + rnd(-8, 8), ex: basket.x + rnd(-8, 8), ey: basket.y - 16, x: p.x, y: p.y, life: .7 + i * .06, max: .7 + i * .06, col: i % 3 ? '#d8213a' : '#2a1838' });
      AU.sfx('rustle'); AU.sfx('berry'); setTimeout(() => AU.sfx('berry'), 120);
      got++; $('timer').textContent = got + '/' + need; floatText(p.x, p.y - 60, '+1 гроздь', '#ff8aa0');
      h.pick = true; setTimeout(() => { h.pick = false; }, 600);
      if (got >= need) { G.onTap = null; AU.sfx('win'); confetti(basket.x, basket.y - 30, 30); setTimeout(() => { tip(''); res(); }, 1400); }
    };
  });
}
async function level3() {
  save(3);
  await levelCard('Уровень 3', 'GARDEN OF DREAMS', 'Личная территория капитана');
  sceneGarden(); AU.music('garden');
  mkHero(200, 505, 'garden');
  hud(true, 'Уровень 3 · сад', 'Garden of Dreams');
  await dialog({ tag: 'Сад капитана', ports: [{ who: 'hero', outfit: 'garden', name: 'Капитан', sub: 'садовница' }, { who: 'currant', name: 'Смородина', sub: 'сорт «Испанская»' }], text: 'Это ваше личное пространство: грядки, цветы, теплица и любимая смородина.\nСначала — урожай!', btn: 'Собирать' });
  await harvest();
  await dialog({ tag: 'Система наблюдения', text: 'Система обнаружила необычную активность. Капитан выращивает смородину даже в Испании.\nПредполагается, что урожай будет собран раньше, чем мама найдёт свободное время.', btn: 'Логично' });
  await dialog({ tag: 'Время просекко', ports: [{ who: 'hero', outfit: 'garden', name: 'Капитан', sub: 'заслужила' }, { who: 'danya', name: 'Даня' }, { who: 'dima', name: 'Дима' }], text: 'Урожай собран — капитан заслужила бокал просекко!\nВ саду расставлено 7 бокалов. Но дети уже бегут: «Мама, а что ты там пьёшь?»\n\nНажимай на бокалы и успей выпить все, пока тебя не схватили. Догоняют — превратись в куст, горшок, гнома или корзину: так они потеряют тебя из виду.', btn: 'Поехали!' });
  for (;;) {
    G.hero.x = G.hero.tx = 200; G.hero.y = G.hero.ty = 505; G.hero.moving = false;
    const r = await proseccoRun();
    if (r.win) { await dialog({ tag: 'Отчёт сомелье', title: 'ПРОСЕККО СПАСЕНО!', tone: 'good', ports: [{ who: 'hero', outfit: 'garden', name: 'Капитан', sub: '7 из 7' }], text: 'Выпито бокалов: 7 из 7.\nДетям не досталось ни капли.\nЭмма понюхала бокал и осталась при своём мнении.', btn: 'Дальше' }); break; }
    const c = await dialog({ tag: 'Отчёт сомелье', title: r.timeout ? 'ВРЕМЯ ВЫШЛО!' : 'МАМУ ПОЙМАЛИ!', tone: 'bad', text: 'Выпито бокалов: ' + r.got + ' из ' + r.need + '.\nОстальное Дима конфисковал «для сока».\nЕщё попытка?', btns: [{ t: 'Ещё раз', v: 'r' }, { t: 'Дальше', v: 'n', cls: 'alt' }] });
    if (c !== 'r') break;
  }
  G.hunters = []; G.bubbles = []; G.hero.glass = false; G.hero.form = null;
  await dialog({ tag: 'Смена ролей', ports: [{ who: 'hero', outfit: 'garden', name: 'Капитан', sub: 'теперь водит' }], text: 'Теперь ваша очередь водить!\nДаня, Дима и Эмма замаскировались в саду. Найдите их.', btn: 'Искать' });
  G.hero.visible = false;
  hud(true, 'Уровень 3 · режим SEEK', 'Найди троих в саду');
  await seekRound({
    hidden: [{ who: 'danya', kind: 'soil', x: 112, y: 352 }, { who: 'dima', kind: 'fpot', x: 300, y: 535, v: 1 }, { who: 'emma', kind: 'currant', x: 318, y: 382, v: 16 }],
    tip: 'Кто-то из садовых предметов ведёт себя подозрительно…', hintAfter: 12
  });
  await dialog({ tag: 'Отчёт садовой службы', title: 'Урожай собран!', tone: 'good', text: 'Смородина посажена.\nСад прекрасен.\nПросекко выпито.\nДети найдены и даже почти не обижены.', btn: 'Дальше' });
}

/* ================= PROSECCO RUN (level 3) ================= */
function proseccoRun() {
  return new Promise(res => {
    const h = G.hero, spots = [[70, 398], [150, 462], [205, 410], [182, 540], [300, 505], [348, 472], [122, 330]], need = spots.length, W = G.scene.walk;
    const R = { type: 'prosecco', ownMove: true, phase: 'prep', t: 60, got: 0, hearts: 3, inv: 0, over: false, drinking: 0, goal: null, intuit: 8 };
    G.round = R; h.spd = 1.2; h.form = null; h.glass = false; h.mouth = null; h.visible = true; h.noMarker = false;
    const glasses = spots.map(([x, y], i) => {
      const g = { x, y, taken: false, draw(c, a, t) {
        if (g.taken) return; const p = .5 + .5 * Math.sin(t * 4 + i * 1.3);
        c.save(); c.globalAlpha = .3 + .35 * p; C(c, x, y - 14, 30, RG(c, x, y - 14, 30, 'rgba(255,225,140,.75)', 'rgba(255,225,140,0)')); c.restore();
        E(c, x, y + 3, 9, 3, 'rgba(30,40,10,.3)'); drawFlute(c, x, y, 1.75);
        if (p > .85) { c.save(); c.globalAlpha = (p - .85) / .15; C(c, x + 6, y - 24, 1.8, '#fff'); c.beginPath(); c.moveTo(x + 6, y - 29); c.lineTo(x + 6, y - 19); c.moveTo(x + 1, y - 24); c.lineTo(x + 11, y - 24); stk(c, '#fff', .8); c.restore(); }
      },
      three(A) { const g = new A.TH.Group(); A.coupe(g, 0, 0, 0, 2); const gs = A.glowSprite(); gs.position.y = 16; gs.scale.set(70, 70, 1); g.add(gs); g.userData.gs = gs; g.position.copy(A.V(x, y)); return g; },
      upd3(o, t) { o.visible = !g.taken; o.rotation.y = t * .8 + i; o.position.y = Math.abs(Math.sin(t * 3 + i)) * 3; o.userData.gs.material.opacity = .45 + .3 * Math.sin(t * 4 + i * 1.3); } };
      G.actors.push(g); return g;
    });
    const upd = () => hud(true, 'Уровень 3 · просекко-забег', '🥂 ' + R.got + '/' + need + '  ' + '❤️'.repeat(Math.max(0, R.hearts)));
    upd(); stat(false); setTimer(R.t); bar(true); acts([]);
    const kinds = ['currant', 'fpot', 'gnome', 'basket'];
    tiles(kinds, k => {
      if (R.over || R.drinking > 0 || h.morph) return;
      if (h.moving) { h.moving = false; h.tx = h.x; h.ty = h.y; }
      R.goal = null; morphHero(k); markTile(k);
    }, null);
    tip('Нажми на бокал — капитан побежит и выпьет его. Дети догоняют? Превратись в предмет внизу, и они потеряют тебя из виду!', 6500);
    G.onTap = (x, y) => {
      if (R.over || R.drinking > 0 || h.morph) return;
      const g = glasses.find(g => !g.taken && Math.abs(x - g.x) < 26 && y > g.y - 46 && y < g.y + 14);
      if (h.form) { morphHero(null, true); AU.sfx('poof'); markTile(null); R.surprise = 1; G.hunters.forEach(o => { if (dist(o.x, o.y, h.x, h.y) < 120) o.flip = h.x < o.x; }); }
      if (g) { R.goal = g; heroMoveTo(g.x + (h.x < g.x ? -15 : 15), g.y + 4); } else { R.goal = null; heroMoveTo(x, y); }
    };
    const SP = { danya: { chase: 70, wander: 40, sight: 125 }, dima: { chase: 52, wander: 32, sight: 100 }, emma: { chase: 80, wander: 48, sight: 140 } };
    const mv = (hn, sp, dt) => {
      const dx = hn.tx - hn.x, dy = hn.ty - hn.y, d = Math.hypot(dx, dy);
      if (d < 3) { hn.state = 'idle'; return; }
      const st = Math.min(d, sp * dt), w0 = hn.walk; hn.x += dx / d * st; hn.y += dy / d * st;
      hn.walk += dt * (hn.who === 'emma' ? 14 : 11); if (Math.floor(hn.walk / Math.PI) !== Math.floor(w0 / Math.PI)) AU.sfx(hn.who === 'emma' ? 'paw' : 'kstep');
      if (Math.abs(dx) > .5) hn.flip = dx < 0;
    };
    const wander = hn => { hn.tx = rnd(W[0] + 10, W[2] - 10); hn.ty = rnd(W[1] + 10, W[3] - 4); hn.state = 'walk'; };
    setTimeout(() => {
      if (R.over) return;
      R.phase = 'hunt'; AU.sfx('alert'); AU.sfx('whoosh'); toast('ДЕТИ БЕГУТ!<small>Выпей все бокалы, пока не схватили</small>', 1800);
      ['danya', 'dima', 'emma'].forEach((w, i) => {
        const hn = mkHunter(w, -40 - i * 30, 430 + i * 40); hn.delay = i * .8; hn.tx = 60 + i * 30; hn.ty = 430 + i * 40; hn.state = 'walk';
        setTimeout(() => { if (!R.over) say(hn, { danya: 'Мама, что ты там пьёшь?', dima: 'Мама! Дай!', emma: 'Гав-гав!' }[w], 2); }, 600 + i * 800);
      });
    }, 1600);
    function drink(g) {
      g.taken = true; R.got++; upd(); R.drinking = .6; h.glass = true; h.mouth = 'o'; h.flip = g.x < h.x;
      AU.sfx('clink'); setTimeout(() => AU.sfx('gulp'), 220);
      floatText(g.x, g.y - 50, R.got === need ? 'Последний!' : '+1 бокал', '#ffe08a');
      for (let i = 0; i < 14; i++) G.fx.push({ type: 'spark', x: h.x + rnd(-12, 12), y: h.y - 60 + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-70, -10), life: .9, max: .9, col: pick(['#ffe9a8', '#fff', '#ffd36a']), r: rnd(1.4, 2.6) });
      if (R.got >= need) end(true);
    }
    function caughtBy(hn) {
      R.hearts--; upd(); R.inv = 2.4; R.goal = null; h.moving = false; h.tx = h.x; h.ty = h.y;
      say(hn, { danya: 'Поймал! Мам, это сок?', dima: 'Мама! Моё! Дай!', emma: 'Гав! *лизь*' }[hn.who], 1.8);
      AU.sfx('poof'); poof(h.x, h.y - 30, 14); h.mouth = 'o';
      for (let i = 0; i < 5; i++) G.fx.push({ type: 'heart', x: h.x + rnd(-20, 20), y: h.y - 70, vx: rnd(-10, 10), vy: -40, life: 1.2, max: 1.2 });
      G.hunters.forEach(o => { o.stun = 1.5; o.chasing = false; o.state = 'idle'; o.pose = 'armsUp'; o.jump = true; setTimeout(() => { o.pose = null; o.jump = false; }, 1200); });
      if (R.hearts <= 0) { end(false); return; }
      toast('Поймали!<small>Беги! Осталось жизней: ' + R.hearts + '</small>', 1600);
      setTimeout(() => { if (!R.over) h.mouth = null; }, 900);
    }
    R.update = dt => {
      if (R.over) return;
      if (R.drinking > 0) { R.drinking -= dt; if (R.drinking <= 0) { h.glass = false; h.mouth = null; } }
      if (R.goal && !h.moving && !h.form && R.drinking <= 0 && dist(h.x, h.y, R.goal.x, R.goal.y) < 28) { const g = R.goal; R.goal = null; drink(g); if (R.over) return; }
      if (R.phase !== 'hunt') return;
      R.t -= dt; setTimer(R.t); if (R.inv > 0) R.inv -= dt;
      if (R.t <= 0) { end(false, true); return; }
      if (R.surprise > 0) R.surprise -= dt;
      const hidden = h.morph ? !!(h.morph.to && h.morph.t >= .3) : !!h.form, blend = hidden ? blendAt(h.form || h.morph.to, h.x, h.y) : 0;
      R.intuit -= dt;
      for (const hn of G.hunters) {
        if (hn.delay > 0) { hn.delay -= dt; if (hn.state === 'walk') mv(hn, 60, dt); continue; }
        if (hn.stun > 0) { hn.stun -= dt; continue; }
        const P = SP[hn.who], d = dist(hn.x, hn.y, h.x, h.y);
        if (hn.who === 'emma') {
          hn.distract = (hn.distract == null ? rnd(3, 5) : hn.distract) - dt;
          if (hn.sniffT > 0) { hn.sniffT -= dt; if (hn.sniffT <= 0) hn.sniff = false; continue; }
          if (hn.distract <= 0) { hn.distract = rnd(4, 6); hn.sniffT = 1.8; hn.sniff = true; hn.chasing = false; hn.state = 'idle'; AU.sfx('sniff'); say(hn, '*нюх-нюх*', 1.2, { mute: true }); continue; }
        }
        if (hidden && hn.who === 'dima' && d < 24 && blend < .25 && R.inv <= 0) { morphHero(null, true); markTile(null); say(hn, 'Это мама!', 1.4); caughtBy(hn); return; }
        const sees = !hidden && d < P.sight && !(R.surprise > 0);
        if (sees) {
          if (!hn.chasing) { hn.chasing = true; if (Math.random() < .6) say(hn, pick({ danya: ['Вижу маму!', 'Стой! Я тоже хочу!'], dima: ['Мама-а-а!', 'Дай пить!'], emma: ['Гав!', 'Гав-гав!'] }[hn.who]), 1.5); }
          hn.chaseT = (hn.chaseT || 0) + dt;
          if (hn.chaseT > 3.2) { hn.chaseT = 0; hn.chasing = false; hn.stun = 1.3; hn.state = 'idle'; say(hn, pick({ danya: ['Уф! Мама быстрая!', 'Подожди-и-и!'], dima: ['Устал…', 'Мама, стой!'], emma: ['*пых-пых*'] }[hn.who]), 1.3); continue; }
          hn.tx = h.x; hn.ty = h.y; hn.state = 'walk'; mv(hn, P.chase, dt);
        } else {
          hn.chaseT = 0;
          if (hn.chasing) { hn.chasing = false; hn.state = 'idle'; hn.wt = .8; if (hidden && Math.random() < .7) say(hn, pick({ danya: ['Куда мама делась?', 'Только что тут была!'], dima: ['Мама?', 'Ой…'], emma: ['нюх?'] }[hn.who]), 1.5); }
          if (hn.who === 'dima' && hidden && R.intuit <= 0) { R.intuit = rnd(8, 11); if (Math.random() < .35) { hn.tx = h.x + 18; hn.ty = h.y + 6; hn.state = 'walk'; say(hn, 'Мама тут!', 1.5); } }
          if (hn.state === 'walk') mv(hn, P.wander, dt);
          else { hn.wt = (hn.wt || 0) - dt; if (hn.wt <= 0) { hn.wt = rnd(.3, 1.2); wander(hn); } }
        }
        if (!hidden && d < 17 && R.inv <= 0 && !(R.surprise > 0)) { caughtBy(hn); return; }
      }
    };
    async function end(win, timeout) {
      R.over = true; G.onTap = null; tiles([]); acts([]); bar(false); tip('');
      if (h.form) { morphHero(null, true); markTile(null); }
      if (win) {
        setTimer(null); h.glass = true; h.mouth = 'laugh'; AU.sfx('win'); confetti(h.x, h.y - 80, 60); toast('ПРОСЕККО СПАСЕНО!', 2000);
        G.hunters.forEach(o => { o.state = 'idle'; o.flip = o.x > h.x; });
        const d = G.hunters.find(x => x.who === 'danya'), m = G.hunters.find(x => x.who === 'dima');
        if (d) say(d, 'Мама, ты что, всё выпила?!', 2.4); setTimeout(() => m && say(m, 'А сок?', 1.8), 900);
        await wait(2800);
      } else {
        AU.sfx('fail'); toast(timeout ? 'ВРЕМЯ ВЫШЛО!' : 'МАМУ ПОЙМАЛИ!', 1800);
        G.hunters.forEach((o, i) => { o.stun = 0; o.tx = h.x + [-28, 28, 0][i % 3]; o.ty = h.y + [8, 8, 20][i % 3]; o.state = 'walk'; o.pose = 'armsUp'; o.happy = true; });
        const t0 = performance.now(); R.update = dt => { G.hunters.forEach(o => { if (o.state === 'walk') mv(o, 90, dt); }); };
        await wait(2400);
      }
      G.hunters = []; G.bubbles = []; G.actors = G.actors.filter(a => !glasses.includes(a)); h.spd = 1; h.glass = false; h.mouth = null; h.form = null;
      clearUI(); G.round = null; G.onTap = null; res({ win, got: R.got, need, timeout: !!timeout });
    }
  });
}

/* ================= LEVEL 4 ================= */
async function level4() {
  save(4);
  await levelCard('Уровень 4', 'THE CHEESE INCIDENT', 'Секретная сырная лаборатория');
  sceneCheese(); AU.music('cheese');
  hud(true, 'Уровень 4 · расследование', 'The Cheese Incident');
  await dialog({ tag: 'Совершенно секретно', ports: [{ who: 'hero', outfit: 'lab', name: 'Подозреваемая', sub: 'капитан' }, { who: 'paraffin', name: '???', sub: 'улика' }], text: 'Внимание! В галактическом архиве обнаружено засекреченное дело.\nДЕЛО № 37-001.\nПредмет расследования: сыр с неизвестным дополнительным компонентом.\nПодозреваемая: капитан.\nСтепень кулинарной опасности: критическая.', btn: 'Начать расследование' });
  const ys = [362, 442, 522], xs = [62, 150, 240, 330], slots = [];
  ys.forEach(y => xs.forEach(x => slots.push([x + rnd(-6, 6), y])));
  const pi = Math.floor(rnd(0, slots.length)), kinds = ['wedge', 'wheel', 'block', 'brie', 'block', 'wedge'];
  slots.forEach((s, i) => { if (i !== pi) addProp(kinds[i % kinds.length], s[0], s[1], { v: i % 3, s: 1.3 }); });
  let emma = null;
  await seekRound({
    hidden: [{ who: 'paraffin', kind: 'paraffin', x: slots[pi][0], y: slots[pi][1], s: 1.3 }],
    wrong: ['Обычный сыр. Продолжаем расследование.', 'Сыр выглядит подозрительно, но доказательств пока нет.', 'Не всё, что можно натереть, нужно добавлять в салат.'],
    tip: 'Найди среди сыров кусок парафина. Нажимай на подозрительные кусочки.', hintLabel: 'ПОЗВАТЬ ЭММУ', hintAfter: 8,
    onHint(p) {
      if (!emma) { emma = mkHunter('emma', -30, 600); }
      tip('Эмма идёт по следу… парафин не пахнет сыром!', 2500);
      emma.rush = true; hunterGo(emma, p.x + 30, p.y + 20, null); AU.sfx('sniff');
      emma.onArrive = () => { emma.sniff = true; emma.flip = true; setTimeout(() => { emma.sniff = false; say(emma, '*АПЧХИ!* Это не сыр!', 2.2); G.rings.push({ x: p.x, y: p.y + 2, r: 46, life: 2, max: 2 }); }, 900); };
    },
    onFound(p) {
      p.glow = true; floatText(p.x, p.y - 50, 'ПАРАФИН!', '#7ff6ff'); confetti(p.x, p.y - 30, 40); AU.sfx('win');
      p.scaleAnim = 1.25; setTimeout(() => p.scaleAnim = null, 900);
    }, endDelay: 1600
  });
  await dialog({ tag: 'Галактический совет', title: 'ПАРАФИН ОБНАРУЖЕН!', tone: 'good', ports: [{ who: 'paraffin', name: 'Парафин', sub: 'разоблачён' }], text: 'История не забудет этот день.\nГалактический совет официально рекомендует проверять сыр перед натиранием.', btn: 'Контрольная проверка' });
  await shuffleGame();
}
function shuffleGame() {
  return new Promise(async res => {
    G.scene.props = []; G.hunters = []; G.bubbles = []; G.rings = [];
    hud(true, 'Уровень 4 · контрольная проверка', 'Следи за парафином!'); setTimer(null); bar(false);
    const xs = [70, 135, 200, 265, 330], y = 442, items = [];
    const kinds = ['wedge', 'block', 'wheel', 'brie', 'paraffin'];
    const order = kinds.slice().sort(() => Math.random() - .5);
    order.forEach((k, i) => items.push(addProp(k, xs[i], y, { slot: i, v: i % 3, s: 1.2 })));
    const par = items.find(p => p.kind === 'paraffin');
    tip('Запомни, где парафин. Сейчас всё перемешается!');
    par.glow = true; await wait(1900); par.glow = false;
    let anim = null;
    G.scene.update = dt => {
      if (!anim) return; anim.t += dt / anim.d; const q = Math.min(1, anim.t), e = q * q * (3 - 2 * q);
      anim.a.x = anim.ax + (anim.bx - anim.ax) * e; anim.a.y = y + Math.sin(e * Math.PI) * 28;
      anim.b.x = anim.bx + (anim.ax - anim.bx) * e; anim.b.y = y - Math.sin(e * Math.PI) * 28;
      if (q >= 1) { anim.a.y = anim.b.y = y; anim.done(); anim = null; }
    };
    const swap = (a, b, d) => new Promise(r => { AU.sfx('whoosh'); anim = { a, b, ax: a.x, bx: b.x, t: 0, d, done: r }; });
    tip('');
    for (let i = 0; i < 7; i++) {
      const a = pick(items); let b = pick(items); while (b === a) b = pick(items);
      await swap(a, b, .42 - i * .02);
    }
    tip('Где парафин? Нажми на него!');
    G.onTap = async (x, yy) => {
      const p = hitProp(x, yy); if (!p) return; G.onTap = null;
      if (p === par) { AU.sfx('found'); confetti(p.x, p.y - 30, 40); p.glow = true; toast('БЕЗУПРЕЧНО!<small>Капитан больше никогда не перепутает сыр с парафином. Наверное.</small>', 2600); }
      else { AU.sfx('wrong'); p.shake = 1; par.glow = true; toast('Это был сыр!<small>Не всё, что можно натереть, нужно добавлять в салат.</small>', 2600); }
      await wait(2800); G.scene.update = null; tip(''); res();
    };
  });
}

/* ================= FINALE ================= */
function drawSleepers(c, x, y, t) {
  shade(c, x, y + 2, 78, 10, .3);
  RR(c, x - 72, y - 26, 144, 24, 8); c.fillStyle = LG(c, 0, y - 26, 0, y - 2, '#b07a4a', '#7a4e2c'); c.fill();
  RR(c, x - 68, y - 36, 136, 14, 7); c.fillStyle = '#f7f2ea'; c.fill();
  E(c, x - 50, y - 40, 22, 9, '#ffffff'); E(c, x - 50, y - 40, 22, 9); stk(c, 'rgba(0,0,0,.08)', 1);
  c.save(); c.translate(x - 4, y - 46); c.rotate(-Math.PI / 2 + .08); drawKid(c, 0, 0, .66, 'danya', { blink: 1, mouth: 'sleep', t: 0 }); c.restore();
  c.save(); c.translate(x + 4, y - 35); c.rotate(-Math.PI / 2 + .02); drawKid(c, 0, 0, .66, 'dima', { blink: 1, mouth: 'sleep', t: 0 }); c.restore();
  c.beginPath(); c.moveTo(x - 26, y - 58); c.quadraticCurveTo(x + 10, y - 66, x + 66, y - 50); c.lineTo(x + 68, y - 26); c.quadraticCurveTo(x + 10, y - 20, x - 32, y - 24); c.closePath();
  c.fillStyle = LG(c, x - 30, y - 60, x + 60, y - 24, '#6a7ad8', '#3a4aa8'); c.fill();
  c.save(); c.clip(); for (let i = 0; i < 14; i++) { const r = mulberry(i + 50); twinkle(c, x - 28 + r() * 94, y - 58 + r() * 32, 2.4, .8); } c.restore();
}
async function finale() {
  save(5);
  clearUI(); hud(false);
  if (!G.glam) {
    setScene({ bg: 'final', props: [], walk: [20, 300, 380, 600] }); AU.music('final');
    await dialog({ tag: 'Перед финалом', text: 'Минуточку! Капитан не может встречать день рождения без укладки.', btn: 'Где мой фен?' });
    mkHero(200, 500, 'villa'); G.hero.visible = false;
    await dryerCine();
  }
  setScene({ bg: 'final', props: [], walk: [20, 300, 380, 600] }); AU.music('final');
  mkHero(272, 476, 'villa'); G.hero.visible = false;
  const heroA = { y: 470, draw(c) {
    c.save(); c.translate(272, 520); c.scale(1.3, 1.3); c.translate(-272, -506);
    // chair back
    c.save(); c.translate(272, 470);
    c.beginPath(); c.moveTo(-34, -6); c.quadraticCurveTo(-40, -86, 0, -92); c.quadraticCurveTo(40, -86, 34, -6); stk(c, '#c8955a', 6);
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9, -10); c.quadraticCurveTo(i * 10, -60, i * 5, -86); stk(c, 'rgba(200,150,90,.8)', 2); }
    c.restore();
    const raise = (G.t % 7) < 2.2;
    drawHeroine(c, 272, 506, 1.04, { outfit: 'villa', glam: true, t: G.t, glass: true, blink: (G.t % 3.3) < .13 ? 1 : 0, mouth: raise ? 'laugh' : 'smile', look: -.2 });
    c.restore();
  },
  three(A) {
    const g = new A.TH.Group(); g.position.copy(A.V(272, 478)); g.scale.setScalar(1.8);
    const rat = A.M('#c8955a', { roughness: .8 }), cush = A.M('#f4eee4', { roughness: .95 });
    A.RB(g, 40, 6, 30, 3, 0, 22, 4, cush); [-1, 1].forEach(sd => [-1, 1].forEach(sz => A.Cy(g, 1.6, 1.8, 22, sd * 16, 0, 4 + sz * 11, rat)));
    const bk = A.Tor(g, 22, 2.2, 0, 44, -12, rat, Math.PI); bk.rotation.x = -.15; A.B(g, 40, 30, 3, 0, 26, -12, A.M('#d8a86a', { roughness: .9 }));
    const H = A.mkHeroine('villa', true); H.g.position.set(0, 4, 2); g.add(H.g); return { g, H };
  },
  upd3(o, t, dt, A) { const raise = (t % 7) < 2.2; A.animBiped(o.H, { face: true, sit: 18, glass: true, blink: (t % 3.3) < .13, mouth: raise ? 'laugh' : 'smile', look: -.2 }, t, dt); o.H.arms[1].rotation.x = raise ? -2.2 : -1.25; } };
  const table = { y: 522, draw(c) {
    c.save(); c.translate(272, 520); c.scale(1.3, 1.3); c.translate(-272, -506);
    shade(c, 272, 508, 56, 9, .35);
    c.beginPath(); c.moveTo(250, 506); c.lineTo(258, 470); c.moveTo(294, 506); c.lineTo(286, 470); stk(c, '#2a2030', 3);
    E(c, 272, 466, 54, 14, LG(c, 0, 452, 0, 480, '#fdf8f2', '#d8ccc4'));
    // ice bucket + bottle
    c.save(); c.translate(312, 462); PROPS.bottle.draw(c, 0); c.restore();
    RR(c, 300, 440, 26, 24, 5); c.fillStyle = LG(c, 300, 0, 326, 0, '#e8eef4', '#9aa6b4', '#e0e6ee'); c.fill();
    for (let i = 0; i < 4; i++) RR(c, 302 + i * 6, 436 - (i % 2) * 2, 6, 6, 2), c.fillStyle = 'rgba(220,245,255,.85)', c.fill();
    c.save(); c.translate(240, 463); c.scale(1.2, 1.2); PROPS.basket.draw(c, 0); c.restore();
    drawFlute(c, 286, 462, 1.2);
    c.restore();
  },
    three(A) {
      const g = new A.TH.Group(); g.position.copy(A.V(272, 532));
      A.Cy(g, 3, 5, 50, 0, 0, 0, A.M('#2a2030', { metalness: .4 })); A.Cy(g, 14, 16, 2, 0, 0, 0, A.M('#2a2030'));
      A.Cy(g, 44, 45, 3, 0, 50, 0, A.M('#fdf8f2', { roughness: .85 }), 40);
      const bk = A.Lathe(g, [[0, 0], [12, 0], [14, 26], [12.4, 26], [0, 2]], A.M('#c8d2de', { metalness: .85, roughness: .2 }), 32, 53, -6);
      for (let i = 0; i < 6; i++) A.S(g, 3.4, 26 + (i % 3) * 5, 78, -10 + (i > 2 ? 6 : 0), A.M('#e8f6ff', { transparent: true, opacity: .75, roughness: .05 }));
      const bt = A.propModel('bottle', 0); bt.position.set(32, 56, -6); bt.rotation.z = -.15; g.add(bt);
      const bs = A.propModel('basket', 0); bs.position.set(-24, 53, 4); bs.scale.setScalar(1.1); g.add(bs);
      A.coupe(g, 14, 53, 14, 1.6); return g;
    } };
  const sleepers = { y: 440, draw(c, a, t) { c.save(); c.translate(100, 440); c.scale(1.3, 1.3); drawSleepers(c, 0, 0, t); c.restore(); },
    three(A) {
      const g = new A.TH.Group(); g.position.copy(A.V(100, 446)); const wd = A.M('#ffffff', { map: A.woodTex('#a8784a', 'sl'), roughness: .75 });
      for (const x of [-84, 84]) for (const z of [-22, 22]) A.Cy(g, 2.6, 2.6, 14, x, 0, z, A.M('#6a4424'));
      A.RB(g, 186, 10, 56, 4, 0, 12, 0, wd); A.RB(g, 176, 10, 50, 5, 0, 20, 0, A.M('#f7f2ea', { roughness: .95 })); A.S(g, 1, -66, 34, 0, A.M('#ffffff', { roughness: .95 }), 18, 7, 22);
      const kids = [['danya', -4], ['dima', 22]].map(([w, z]) => { const P = A.mkKid(w); P.g.rotation.order = 'YXZ'; P.g.rotation.set(-Math.PI / 2, Math.PI / 2, 0); P.g.scale.setScalar(1.05); P.g.position.set(w === 'danya' ? 8 : 14, 30, z - 12); g.add(P.g); return P; });
      const bl = A.RB(g, 96, 12, 52, 6, 36, 28, 0, A.M('#ffffff', { map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 128, 64); gr.addColorStop(0, '#6a7ad8'); gr.addColorStop(1, '#3a4aa8'); x.fillStyle = gr; x.fillRect(0, 0, 128, 64); x.fillStyle = '#ffe9a8'; const r = mulberry(50); for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(r() * 128, r() * 64, 1.6, 0, TAU); x.fill(); } const t = new A.TH.CanvasTexture(c); t.colorSpace = A.TH.SRGBColorSpace; return t; })(), roughness: .95 }));
      return { g, kids };
    },
    upd3(o, t, dt, A) { o.kids.forEach((P, i) => { A.animBiped(P, { face: true, blink: true, mouth: 'sleep' }, 0, dt); P.g.rotation.set(-Math.PI / 2, Math.PI / 2, 0); P.body.position.y = Math.sin(t * 1.4 + i) * .6; }); } };
  const emma = { y: 540, draw(c) { drawEmma(c, 160, 540, 1.35, { sleep: true }); },
    three(A) { const P = A.mkEmma(); P.g.position.copy(A.V(160, 540)); P.g.scale.setScalar(1.6); return P; },
    upd3(P, t, dt, A) { A.animEmma(P, { sleep: true, flip: false }, t, dt); P.body.scale.y = 1 + Math.sin(t * 1.6) * .02; } };
  G.actors.push(heroA, table, sleepers, emma);
  let zt = 0, fwT = 1.5;
  G.scene.update = dt => {
    zt -= dt; if (zt < 0) { zt = 1.1; G.fx.push({ type: 'z', x: 50 + rnd(-6, 6), y: 360, vx: rnd(4, 12), vy: -18, life: 2.2, max: 2.2, r: rnd(11, 16) }); G.fx.push({ type: 'z', x: 172, y: 508, vx: 6, vy: -14, life: 1.6, max: 1.6, r: 9 }); }
    fwT -= dt; if (fwT < 0) { fwT = rnd(1.4, 2.6); const x = rnd(40, 360), y = rnd(30, 140), col = pick(['#ffcf5a', '#ff7aa8', '#7ff6ff', '#b28cff', '#9dff8a']); AU.sfx('fw'); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, sp = rnd(60, 90); G.fx.push({ type: 'fw', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rnd(1, 1.6), max: 1.6, col, r: 1.6 }); } }
  };
  await wait(600);
  toast('Наконец-то…<small>Дети спят. Эмма спит. Просекко охлаждено.</small>', 3200);
  await wait(3400); AU.sfx('cork');
  await wait(800);
  AU.sfx('clink'); for (let i = 0; i < 12; i++) G.fx.push({ type: 'spark', x: 292 + rnd(-10, 10), y: 405 + rnd(-10, 10), vx: rnd(-40, 40), vy: rnd(-60, -10), life: 1, max: 1, col: '#ffe9a8', r: 2 });
  await wait(1200);
  const fin = $('fin'), panel = $('finp');
  panel.innerHTML = '<h3>Достижения капитана</h3><ul id="ach">' + CONFIG.achievements.map(a => `<li><i>✓</i><span></span></li>`).join('') + '</ul><div class="btns"><button class="btn" id="gbtn" style="opacity:0">Открыть поздравление</button></div>';
  panel.querySelectorAll('#ach li span').forEach((s, i) => s.textContent = CONFIG.achievements[i]);
  fin.classList.add('on'); AU.sfx('win');
  $('peek').onclick = () => { AU.sfx('ui'); const on = fin.classList.toggle('peek'); $('peek').textContent = on ? 'Текст' : 'Сцена'; };
  const lis = panel.querySelectorAll('#ach li');
  for (let i = 0; i < lis.length; i++) { await wait(520); lis[i].classList.add('on'); AU.sfx('check'); }
  const gb = $('gbtn'); gb.style.transition = 'opacity .4s'; gb.style.opacity = 1;
  await new Promise(r => gb.onclick = () => { AU.sfx('ui'); r(); });
  AU.sfx('sparkle'); confetti(200, 300, 80);
  panel.innerHTML = '<div id="greet"><span class="h"></span><span class="b"></span><span class="sign"></span></div><div class="btns"><button class="btn" id="again">Сыграть ещё раз</button><button class="btn alt" id="back">Достижения</button></div>';
  panel.querySelector('.h').textContent = CONFIG.greetingTitle; panel.querySelector('.b').textContent = CONFIG.greeting; panel.querySelector('.sign').textContent = CONFIG.signature;
  fin.scrollTop = 0;
  $('again').onclick = () => { AU.sfx('ui'); fin.classList.remove('on'); save(1); setTimeout(() => runFrom(1), 500); };
  $('back').onclick = () => { AU.sfx('ui'); panel.innerHTML = '<h3>Достижения капитана</h3><ul id="ach">' + CONFIG.achievements.map(() => '<li class="on"><i>✓</i><span></span></li>').join('') + '</ul><div class="btns"><button class="btn" id="g2">Поздравление</button></div>'; panel.querySelectorAll('#ach li span').forEach((s, i) => s.textContent = CONFIG.achievements[i]); $('g2').onclick = () => { finaleGreetingOnly(); }; };
}
function finaleGreetingOnly() {
  const panel = $('finp');
  panel.innerHTML = '<div id="greet"><span class="h"></span><span class="b"></span><span class="sign"></span></div><div class="btns"><button class="btn" id="again">Сыграть ещё раз</button></div>';
  panel.querySelector('.h').textContent = CONFIG.greetingTitle; panel.querySelector('.b').textContent = CONFIG.greeting; panel.querySelector('.sign').textContent = CONFIG.signature;
  $('again').onclick = () => { AU.sfx('ui'); $('fin').classList.remove('on'); save(1); setTimeout(() => runFrom(1), 500); };
}

/* ================= FLOW / TITLE / BOOT ================= */
function save(n) { G.lvl = n; try { localStorage.setItem('m37lvl', String(n)); } catch (e) { } }
function saved() { try { return parseInt(localStorage.getItem('m37lvl') || '1', 10) || 1; } catch (e) { return 1; } }
const LEVELS = [null, level1, level2, level3, level4, finale];
let running = false;
async function runFrom(n) {
  if (running) return; running = true;
  $('title').classList.add('off');
  for (let i = n; i < LEVELS.length; i++) { clearUI(); await LEVELS[i](); }
  running = false;
}
function titleScreen() {
  setScene({ bg: 'space', props: [], walk: [0, 0, 400, 760] });
  AU.music('title');
  const line = { y: 560, draw(c) {
    const t = G.t;
    drawKid(c, 78, 590, 1.4, 'danya', { t, blink: (t % 3.7) < .12 ? 1 : 0, look: .4 });
    drawEmma(c, 330, 612, 1.45, { t, tongue: true, flip: true, blink: (t % 4.1) < .12 ? 1 : 0 });
    drawKid(c, 140, 622, 1.4, 'dima', { t: t + 1, blink: (t % 3.1) < .12 ? 1 : 0, look: .3 });
    drawHeroine(c, 232, 628, 1.65, { t, outfit: 'captain', glam: G.glam, blink: (t % 3.3) < .13 ? 1 : 0, look: -.2 });
  },
  three(A) {
    const g = new A.TH.Group(), o = { g, H: A.mkHeroine('captain', G.glam), D: A.mkKid('danya'), M: A.mkKid('dima'), E: A.mkEmma() };
    [[o.D, 78, 590, 1.75], [o.M, 140, 622, 1.75], [o.H, 232, 628, 2.29], [o.E, 330, 612, 1.7]].forEach(([P, x, y, s]) => { P.g.position.copy(A.V(x, y)); P.g.scale.setScalar(s); g.add(P.g); });
    o.E.g.rotation.y = Math.PI + .7; return o;
  },
  upd3(o, t, dt, A) {
    A.animBiped(o.H, { face: true, blink: (t % 3.3) < .13, mouth: 'smile', look: -.2 }, t, dt);
    A.animBiped(o.D, { face: true, blink: (t % 3.7) < .12, mouth: 'smirk', look: .4 }, t, dt);
    A.animBiped(o.M, { face: true, blink: (t % 3.1) < .12, mouth: 'smile', look: .3 }, t + 1, dt);
    A.animEmma(o.E, { flip: true, blink: (t % 4.1) < .12 }, t, dt);
  } };
  G.actors.push(line);
  hud(false); clearUI();
  const m = $('menu'); m.innerHTML = '';
  const s = saved();
  const mk = (label, cls, fn) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.innerHTML = label; b.onclick = () => { AU.init(); AU.sfx('ui'); fn(); }; m.appendChild(b); };
  if (s > 1 && s <= 5) { mk('Продолжить<small>с уровня ' + Math.min(s, 4) + (s === 5 ? ' (финал)' : '') + '</small>', '', () => runFrom(s)); mk('Начать сначала', 'alt', () => runFrom(1)); }
  else mk('START MISSION', '', () => runFrom(1));
  $('title').classList.remove('off');
}
// mute button
const SPK_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="#fff"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const SPK_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="#fff"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';
function syncMute() { $('mute').innerHTML = AU.muted ? SPK_OFF : SPK_ON; $('mute').setAttribute('aria-label', AU.muted ? 'Включить звук' : 'Выключить звук'); }
$('mute').onclick = () => { AU.init(); AU.setMuted(!AU.muted); try { localStorage.setItem('m37mute', AU.muted ? '1' : '0'); } catch (e) { } syncMute(); };
try { AU.muted = localStorage.getItem('m37mute') === '1'; G.glam = localStorage.getItem('m37glam') === '1'; } catch (e) { }
// a mute toggle lives on the title screen too, via the HUD button cloned there
function boot() {
  resize(); syncMute();
  const titleMute = $('mute').cloneNode(true); titleMute.id = 'mute2'; titleMute.style.cssText = 'position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:10px'; titleMute.onclick = () => { $('mute').click(); titleMute.innerHTML = $('mute').innerHTML; }; $('title').appendChild(titleMute);
  requestAnimationFrame(frame);
  const hm = /^#lvl([1-5])$/.exec(location.hash);
  if (hm) { runFrom(+hm[1]); return; }
  titleScreen();
}
window.M37 = { G, runFrom, AU, hitProp, blendAt, scr: (x, y) => [x * SC + OX, y * SC + OY], step, hideRound, sceneVilla, sceneGarden, sceneSpace, sceneCheese, setScene, addProp, mkHunter, mkHero, snapHero, morphHero, GL: () => GL };
(document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot);
