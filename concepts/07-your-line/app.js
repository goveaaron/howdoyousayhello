/* Your Line: three tiny scenes per country. The site plays the other part; the next line is yours. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const sceneEl = $('scene'), playBtn = $('play');

  // who speaks, which phrase (first one the language has), and a stage direction
  const SCENES = [
    { title: 'Meeting someone', who: 'A stranger', set: (c, t) => c.capital + ', ' + t.text + '. ' + c.tip,
      lines: [['them', 'hello'], ['you', 'hello'], ['them', 'how_are_you'], ['you', 'my_name_is', 'a hand on your chest'], ['them', 'nice_to_meet_you'], ['you', 'nice_to_meet_you'], ['you', 'goodbye', 'leaving']] },
    { title: 'At the café', who: 'The waiter', set: (c) => 'A small café in ' + c.capital + '. You have not had a coffee yet today.',
      lines: [['them', 'GREET'], ['you', 'excuse_me', 'raising a hand'], ['you', 'one_coffee'], ['them', 'yes', 'nodding'], ['you', 'thank_you', 'as it arrives'], ['them', 'youre_welcome'], ['you', 'delicious', 'after the first sip'], ['you', 'the_bill'], ['you', 'how_much'], ['you', 'goodbye', 'at the door']] },
    { title: 'Finding your way', who: 'A passer-by', set: (c) => 'A corner of ' + c.capital + ' you do not recognise. Your phone is dead and you need a toilet.',
      lines: [['you', 'excuse_me', 'stopping someone'], ['you', 'speak_english'], ['them', 'no', 'smiling'], ['you', 'where_toilet', 'trying anyway'], ['you', 'dont_understand', 'after a long answer'], ['you', 'sorry'], ['you', 'thank_you', 'when they simply walk you there'], ['them', 'goodbye'], ['you', 'goodbye']] },
  ];
  const ORD = ['one', 'two', 'three'];

  let scenes = [], si = 0, at = 0, token = 0, playing = false, country = null;

  const guide = H.guide({
    intercept: function (i) {
      if (i.type === 'tour') { play(0, true); return true; }
      if (i.type === 'practice') { tryLine(); return true; }
      if (i.type === 'next') { nextScene(true); return true; }
      if (i.type === 'back') { if (si > 0) { showScene(si - 1); play(0, true); } else guide.back({ speak: false }); return true; }
      if (i.type === 'home') { openGlobe(); return true; }
      if (i.type === 'stop') { stopPlay(); return false; }
      if (i.type === 'repeat') { stopPlay(); guide.say(scenes[si].lines[at].ph.id); return true; }
      if ((i.type === 'country' || i.type === 'language' || i.type === 'region') && !i.phraseId) {   // hands-off: say a country and the curtain goes up
        guide.go(i.country, { lang: i.lang, speak: false, via: 'voice' }); play(0, true); return true;
      }
      stopPlay();
      return false;
    },
  });
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['Japan', 'start', 'my turn', 'next', 'how do you say cheers'], idle: H.voice.supported ? 'Tap the microphone, then say a country. The play begins.' : 'Tap a line to hear it. Voice works in Chrome, Edge and Safari.' });
  H.finder($('finder'), guide, { placeholder: 'Set the play in...' });

  /* ---------------------------------------------------------------- building the script */
  function build(c, lang) {
    const t = H.localTime(c.code), main = lang === c.langs[0];
    const get = (id) => (id === 'hello' && main ? H.hello(c.code) : guide.phrase(id, lang));
    scenes = SCENES.map((s) => {
      const lines = [];
      s.lines.forEach((l) => {
        const ph = l[1] === 'GREET' ? ((t.part === 'morning' && get('good_morning')) || get('hello')) : get(l[1]);
        if (ph) lines.push({ who: l[0], ph: ph, dir: l[2] || '' });
      });
      return { title: s.title, who: s.who, set: s.set(c, t), lines: lines };
    }).filter((s) => s.lines.length >= 2);
    if (!scenes.length) scenes = [{ title: SCENES[0].title, who: SCENES[0].who, set: SCENES[0].set(c, t), lines: [{ who: 'them', ph: H.hello(c.code), dir: '' }, { who: 'you', ph: H.hello(c.code), dir: '' }] }];
    $('scenes').innerHTML = scenes.map((s, i) => '<button type="button" data-s="' + i + '">Scene ' + ORD[i] + ': ' + H.esc(s.title) + '</button>').join('');
  }
  function showScene(i) {
    si = Math.max(0, Math.min(scenes.length - 1, i)); at = 0;
    const s = scenes[si];
    $('scenes').querySelectorAll('button').forEach((b, k) => b.classList.toggle('is-on', k === si));
    const noted = {};
    sceneEl.innerHTML = '<p class="slug">Scene ' + ORD[si] + '. ' + H.esc(s.title) + '</p><p class="direction">(' + H.esc(s.set) + ')</p>' +
      s.lines.map((l, k) => {
        const ph = l.ph, you = l.who === 'you';
        return '<button type="button" class="line' + (you ? ' is-you' : '') + '" data-i="' + k + '"><span class="mark"></span>' +
          '<span class="who">' + (you ? 'You' : H.esc(s.who)) + (l.dir ? ' <i>(' + H.esc(l.dir) + ')</i>' : '') + '</span>' +
          '<span class="t" lang="' + (ph.lang || 'und') + '" dir="' + ph.dir + '">' + H.esc(ph.t) + '</span>' +
          (ph.r ? '<span class="r">' + H.esc(ph.r) + '</span>' : '') + (ph.p ? '<span class="p">' + H.esc(ph.p) + '</span>' : '') +
          '<span class="en">' + H.esc(ph.en) + (ph.lang !== guide.lang ? ' (in ' + H.esc(ph.langName.split(' (')[0]) + ')' : '') + '</span>' +
          (ph.n && !noted[ph.id] && (noted[ph.id] = true) ? '<span class="note">' + H.esc(ph.n) + '</span>' : '') + '</button>';
      }).join('') + '<p class="curtain">Curtain</p>';
    $('nextScene').textContent = si < scenes.length - 1 ? 'Next scene →' : 'Next country →';
    setNow(0, true);
  }
  function setNow(i, quiet) {
    at = i;
    const s = scenes[si];
    sceneEl.querySelectorAll('.line').forEach((n, k) => {
      n.classList.toggle('is-now', k === i); n.classList.toggle('is-later', k > i); n.classList.remove('is-saying');
      const m = n.firstChild;
      if (k === i) m.textContent = s.lines[k].who === 'you' ? 'your line ▸' : '▸';
      else if (k > i) m.textContent = '';
      else if (!n.classList.contains('is-done')) { n.classList.add('is-done'); m.textContent = '✓'; }
      if (k >= i) n.classList.remove('is-done');
      if (k === i && !quiet && n.scrollIntoView) n.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }
  function mark(i, r) {
    const n = sceneEl.querySelector('.line[data-i="' + i + '"]');
    if (!n) return;
    n.classList.add('is-done');
    n.firstChild.textContent = !r.heard ? '✓' : r.ok ? Math.round(r.score * 100) + '% ✓' : 'again?';
  }

  /* ---------------------------------------------------------------- playing it */
  function stopPlay() { token++; if (playing) { playing = false; playBtn.textContent = '▶ Play the scene'; } }
  async function play(from, intro) {
    stopPlay();
    const tk = ++token, s = scenes[si];
    playing = true; playBtn.textContent = '■ Stop';
    if (intro) {
      setNow(from, true); window.scrollTo({ top: 0, behavior: 'smooth' });
      guide.caption(country.name + '. Scene ' + ORD[si] + ': ' + s.title + '.', 'say');
      const r = await H.narrate([country.name + '. Scene ' + ORD[si] + '. ' + s.title + '.']);
      if (!r.ok) await wait(700);
    }
    for (let i = from; i < s.lines.length; i++) {
      if (tk !== token) return;
      setNow(i);
      const l = s.lines[i];
      if (l.who === 'them') {
        const r = await guide.say(l.ph.id);
        if (tk !== token) return;
        if (!r.ok) await wait(1300);
      } else {
        const r = await guide.say(l.ph.id, { rate: 0.8 });            // the prompter whispers your line, then it is yours
        if (tk !== token) return;
        if (guide.mic.active && H.voice.canHear(l.ph)) {
          guide.caption('Your line. Say it now: ' + (l.ph.r || l.ph.t), 'hint');
          const heard = await H.voice.hear(l.ph, { timeout: 6000, onInterim: (t) => guide.caption(t, 'interim') });
          if (tk !== token) return;
          mark(i, heard);
          if (heard.heard) guide.caption(heard.ok ? 'Good: ' + Math.round(heard.score * 100) + '% match' : 'Not quite. Once more, listen:', 'score');
          if (heard.heard && !heard.ok) { await guide.say(l.ph.id, { rate: 0.7 }); if (tk !== token) return; }
        } else await wait(r.ok ? 2400 : 1300);
      }
      await wait(380);
    }
    if (tk !== token) return;
    setNow(s.lines.length);
    playing = false; playBtn.textContent = '▶ Play the scene';
    const more = si < scenes.length - 1;
    guide.caption('Curtain. ' + (more ? 'Say “next” for scene ' + ORD[si + 1] + '.' : 'Say “next” for another country.'), 'hint');
    H.narrate(['Curtain.', more ? 'Say next for the next scene.' : 'Say next for another country.']);
  }
  async function tryLine() {
    stopPlay();
    const s = scenes[si];
    let i = Math.min(at, s.lines.length - 1);
    while (i < s.lines.length && s.lines[i].who !== 'you') i++;
    if (i >= s.lines.length) i = s.lines.findIndex((l) => l.who === 'you');
    if (i < 0) return;
    setNow(i);
    const ph = s.lines[i].ph;
    if (!H.voice.canHear(ph)) { guide.caption('Listen, then say it out loud: ' + (ph.r || ph.t), 'hint'); return guide.say(ph.id, { rate: 0.8 }); }
    guide.caption('Your line. Say it now: ' + (ph.r || ph.t), 'hint');
    const r = await H.voice.hear(ph, { onInterim: (t) => guide.caption(t, 'interim') });
    mark(i, r);
    guide.caption(!r.heard ? 'Did not hear you. Tap the line to listen, then try again.' : (r.ok ? 'Good: ' : 'Not quite: ') + '“' + r.heard + '” · ' + Math.round(r.score * 100) + '% match', r.heard ? 'score' : 'hint');
    if (r.heard && !r.ok) guide.say(ph.id, { rate: 0.7 });
    else if (r.ok && i + 1 < s.lines.length) setTimeout(() => setNow(i + 1), 900);
  }
  function nextScene(auto) {
    stopPlay();
    if (si < scenes.length - 1) { showScene(si + 1); if (auto) play(0, true); else window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else { guide.next({ speak: false }); if (auto) play(0, true); }
  }

  sceneEl.addEventListener('click', (e) => {
    const b = e.target.closest('.line');
    if (!b) return;
    stopPlay(); setNow(+b.dataset.i, true); guide.say(scenes[si].lines[+b.dataset.i].ph.id);
  });
  $('scenes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stopPlay(); showScene(+b.dataset.s); } });
  playBtn.addEventListener('click', () => { if (playing) { stopPlay(); H.stop(); } else play(at < scenes[si].lines.length ? at : 0, false); });
  $('mine').addEventListener('click', tryLine);
  $('slower').addEventListener('click', () => { stopPlay(); guide.slower(); });
  $('nextScene').addEventListener('click', () => nextScene(false));
  $('langs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stopPlay(); guide.setLang(b.dataset.lang); } });
  $('notes').addEventListener('click', (e) => { const b = e.target.closest('.ex'); if (b) { stopPlay(); guide.sayLocal(+b.dataset.local); } });

  guide.on('country', (c, info) => {
    stopPlay(); country = c;
    $('flag').textContent = c.flag; $('country').textContent = c.name;
    $('langs').innerHTML = c.langs.length > 1 ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === info.lang ? 'is-on' : '') + '">in ' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') : '';
    build(c, info.lang); showScene(0);
    const L = H.language(info.lang), local = H.local(c.code);
    $('notes').innerHTML = (local.length ? '<h2>Ad libs, only in ' + H.esc(c.name) + '</h2>' + local.map((p, i) => '<button type="button" class="ex" data-local="' + i + '"><b lang="' + (p.lang || 'und') + '">' + H.esc(p.t) + '</b>' + H.esc(p.r || p.p || '') + ' <span>' + H.esc(p.means) + '</span></button>').join('') : '') +
      '<p><b>' + H.esc(L.name.split(' (')[0]) + '</b>, ' + H.esc(L.endonym) + (L.speakers ? ', ' + H.esc(L.speakers) : '') + '. ' + H.esc(L.note) + (L.confidence === 'low' ? ' Only a few lines are recorded in this language so far.' : '') + '</p>';
    drawMini(c);
    document.title = c.hello.t + ' · ' + c.name + ' · Your Line';
    if (info.via !== 'start' && info.via !== 'attract') window.scrollTo({ top: 0 });
  });
  guide.on('phrase', (ph, on) => {
    sceneEl.querySelectorAll('.is-saying').forEach((n) => n.classList.remove('is-saying'));
    if (!on || ph.id === 'local') return;
    let k = scenes[si].lines.findIndex((l, i) => l.ph.id === ph.id && i >= at);
    if (k < 0) k = scenes[si].lines.findIndex((l) => l.ph.id === ph.id);
    if (k < 0 && !playing) {                                             // asked for a line from another scene
      const s2 = scenes.findIndex((s) => s.lines.some((l) => l.ph.id === ph.id));
      if (s2 >= 0) { showScene(s2); k = scenes[si].lines.findIndex((l) => l.ph.id === ph.id); }
    }
    const n = sceneEl.querySelector('.line[data-i="' + k + '"]');
    if (n) { if (!playing) setNow(k); n.classList.add('is-saying'); }
  });
  guide.keys((e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); stopPlay(); const n = scenes[si].lines.length; const k = Math.max(0, Math.min(n - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); setNow(k); guide.say(scenes[si].lines[k].ph.id); return true; }
    if (e.key === 'Enter' && e.target === document.body) { playBtn.click(); return true; }
    if (e.key === 'Escape' && !$('modal').hidden) { $('modal').hidden = true; return true; }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  /* ---------------------------------------------------------------- the globe that is the full stop */
  let land = null, feats = [], rot = [0, -20], modalOpen = false;
  function globe(cv, px, rotation, big) {
    const ctx = cv.getContext('2d');
    const proj = d3.geoOrthographic().translate([px / 2, px / 2]).scale(px / 2 - (big ? 6 : 1)).rotate(rotation).clipAngle(90).precision(0.6);
    const path = d3.geoPath(proj, ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, px);
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = big ? '#fbf8f1' : '#1c1a17'; ctx.fill();
    if (big) { ctx.strokeStyle = '#1c1a17'; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = 'rgba(28,26,23,.1)'; ctx.lineWidth = 1; ctx.stroke(); }
    if (land) {
      ctx.beginPath(); path(land); ctx.fillStyle = big ? '#e9e1d0' : '#f6f1e7'; ctx.fill();
      if (big) { ctx.strokeStyle = 'rgba(28,26,23,.7)'; ctx.lineWidth = 1; ctx.stroke(); }
      const f = country && feats.find((x) => x.properties.code === country.code);
      if (f) { ctx.beginPath(); path(f); ctx.fillStyle = '#c8372d'; ctx.fill(); }
    }
    if (country && (country.micro || !big)) {
      const p = proj([country.lng, country.lat]);
      ctx.beginPath(); ctx.arc(p[0], p[1], big ? 7 : 9, 0, 7); ctx.fillStyle = '#c8372d'; ctx.fill();
    }
    return proj;
  }
  function drawMini(c) { globe($('mini'), 72, [-c.lng, -c.lat * 0.7], false); }
  let bigProj = null;
  function drawBig() { const cv = $('globe'), px = cv.width; bigProj = globe(cv, px, rot, true); }
  function openGlobe() {
    stopPlay(); $('modal').hidden = false; modalOpen = true;
    const cv = $('globe'), w = cv.getBoundingClientRect().width, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = cv.height = Math.round(w * dpr);
    if (country) rot = [-country.lng, -country.lat * 0.8];
    drawBig();
  }
  $('dot').addEventListener('click', openGlobe);
  $('modalX').addEventListener('click', () => { $('modal').hidden = true; });
  (function () {
    const cv = $('globe'); let drag = null;
    const where = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; const ll = bigProj && bigProj.invert([(e.clientX - r.left) * k, (e.clientY - r.top) * k]); if (!ll) return null; const f = feats.find((x) => x.properties.code && d3.geoContains(x, ll)); return f ? H.country(f.properties.code) : H.countries.filter((c) => c.micro).find((c) => d3.geoDistance([c.lng, c.lat], ll) < 0.03) || null; };
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, r: rot.slice(), moved: 0 }; });
    cv.addEventListener('pointermove', (e) => {
      if (drag) { drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY); rot = [drag.r[0] + (e.clientX - drag.x) * 0.4, Math.max(-80, Math.min(80, drag.r[1] - (e.clientY - drag.y) * 0.4))]; drawBig(); return; }
      const c = where(e);
      $('globeName').innerHTML = c ? c.flag + ' <b>' + H.esc(c.name) + '</b><i lang="' + (c.hello.lang || 'und') + '">' + H.esc(c.hello.t) + '</i>' : 'Drag to turn. Tap a country.';
    });
    cv.addEventListener('pointerup', (e) => { const tap = drag && drag.moved < 6; drag = null; if (tap) { const c = where(e); if (c) { $('modal').hidden = true; guide.go(c.code); } } });
  })();

  const deep = !!H.fromHash();
  guide.start();
  if (!deep) guide.attract(7000);
  H.geo('110m').then((g) => { feats = g.features.filter((f) => f.properties.kind !== 'antarctica'); land = { type: 'FeatureCollection', features: feats }; if (country) drawMini(country); });
})();
