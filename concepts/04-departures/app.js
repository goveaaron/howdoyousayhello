/* Departures: a split-flap board that flips to every hello. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CELLS = 20, SMALL = 15, ROWS = 7;
  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const NAMES = { VC: 'ST VINCENT', KN: 'ST KITTS & NEVIS', ST: 'SAO TOME & PRINCIPE', CF: 'CENTRAL AFRICAN REP', AE: 'UTD ARAB EMIRATES', FM: 'MICRONESIA', CD: 'DR CONGO', BA: 'BOSNIA-HERZEGOVINA' };

  let upcoming = [];
  const guide = H.guide({ order: () => (upcoming[0] ? upcoming[0].code : null) });
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything'], label: 'Announce' });
  H.finder($('finder'), guide, { placeholder: 'Find a destination' });

  /* ---------------------------------------------------------------- flaps */
  function makeFlaps(el, n) {
    el.innerHTML = '';
    for (let i = 0; i < n; i++) { const f = document.createElement('i'); f.className = 'flap'; f.innerHTML = '<span>&nbsp;</span>'; f.dataset.ch = ' '; el.appendChild(f); }
    return el;
  }
  let lastClack = 0;
  function clack() {
    const now = performance.now();
    if (now - lastClack < 26) return;
    lastClack = now;
    H.blip({ f: 700 + Math.random() * 900, to: 240, d: 0.016, v: 0.022, type: 'square' });
  }
  function flipTo(cell, ch, delay) {
    if (cell.dataset.ch === ch) return;
    cell.dataset.ch = ch;
    clearTimeout(cell._t);
    const span = cell.firstChild;
    let left = reduce ? 0 : 2 + Math.floor(Math.random() * 5);
    const tick = () => {
      const show = left > 0 ? ALPHA[Math.floor(Math.random() * ALPHA.length)] : ch;
      span.textContent = show === ' ' ? '\u00a0' : show;
      if (!reduce && span.animate) span.animate([{ transform: 'rotateX(-88deg)', opacity: 0.5 }, { transform: 'rotateX(0)', opacity: 1 }], { duration: 85, easing: 'ease-out' });
      if (sound) clack();
      if (left-- > 0) cell._t = setTimeout(tick, 52);
    };
    cell._t = setTimeout(tick, delay);
  }
  function spell(el, text, delay) {
    const cells = el.children, n = cells.length;
    const chars = Array.from(text.toUpperCase());
    for (let i = 0; i < n; i++) flipTo(cells[i], chars[i] || ' ', (delay || 0) + i * 24);
  }
  function flipWide(btn, text, lang, dir) {
    const span = btn.firstChild;
    if (span.textContent === text) return;
    const swap = () => { span.textContent = text; span.lang = lang || 'und'; span.dir = dir || 'ltr'; };
    if (reduce || !span.animate) return swap();
    span.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], { duration: 110, easing: 'ease-in' }).onfinish = () => {
      swap(); if (sound) clack();
      span.animate([{ transform: 'rotateX(-90deg)' }, { transform: 'rotateX(0)' }], { duration: 160, easing: 'ease-out' });
    };
  }
  let sound = false;
  window.addEventListener('pointerdown', () => { sound = true; H.audio(); }, { once: true });
  window.addEventListener('keydown', () => { sound = true; }, { once: true });

  function boardName(c) {
    if (NAMES[c.code]) return NAMES[c.code];
    return c.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\bSAINT\b/g, 'ST').replace(/ AND /g, ' & ').replace(/['’]/g, "'");
  }
  const latin = (ph) => !ph.r;

  /* ---------------------------------------------------------------- the hero rows */
  const dest = makeFlaps($('dest'), CELLS), hello = makeFlaps($('hello'), CELLS), native = $('native');
  function showHero(ph, c) {
    const isHello = ph.id === 'hello';
    $('heroLabel').textContent = isHello ? 'Now boarding' : ph.id === 'local' ? 'Only in ' + c.name : ph.en.replace(' ...', '');
    $('heroFlag').textContent = c.flag;
    spell(dest, boardName(c), 0);
    $('destSr').textContent = c.name + ': ' + ph.t;
    const big = latin(ph) && Array.from(ph.t).length <= CELLS;
    native.hidden = big;
    if (!big) flipWide(native, ph.t, ph.lang, ph.dir);
    spell(hello, big ? ph.t : (ph.r || '').replace(/[?!¿¡]/g, '').slice(0, CELLS), 220);
    hello.style.display = big || ph.r ? '' : 'none';
    $('say').innerHTML = (ph.p ? 'Say <b>' + H.esc(ph.p) + '</b>' : '') + '<span>' + (ph.p ? ' &nbsp;·&nbsp; ' : '') + H.esc(ph.langName.split(' (')[0]) + '</span>';
    const g = H.gestures[c.gesture];
    const tip = '<b>' + g.emoji + ' ' + H.esc(g.label.split(' (')[0]) + '.</b> ' + H.esc(c.tip);
    $('tip').innerHTML = ph.id === 'local' ? H.esc(ph.means) : isHello ? tip : (ph.n ? H.esc(ph.n) : tip);
  }
  native.addEventListener('click', () => guide.repeat());
  $('hello').addEventListener('click', () => guide.repeat());
  $('langs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) guide.setLang(b.dataset.lang); });

  /* ---------------------------------------------------------------- the phrasebook */
  const book = $('book');
  function row(ph, attr) {
    return '<button type="button" class="ph" ' + attr + '><span class="ph-en">' + H.esc(ph.id === 'local' ? 'Local' : ph.en.replace(' ...', '')) + '</span>' +
      '<span class="ph-t" lang="' + (ph.lang || 'und') + '" dir="' + ph.dir + '">' + H.esc(ph.t) + '</span>' +
      '<span class="ph-rp">' + H.esc(ph.r || ph.p || '') + (ph.r && ph.p ? '<i>' + H.esc(ph.p) + '</i>' : '') + '</span>' +
      (ph.id === 'local' ? '<span class="ph-n">' + H.esc(ph.means) + '</span>' : ph.n ? '<span class="ph-n">' + H.esc(ph.n) + '</span>' : '') + '</button>';
  }
  function showBook(c, lang) {
    let html = '';
    H.byGroup(c.code, lang).forEach((g) => { html += '<div class="grp">' + g.name + '</div>' + g.phrases.map((p) => row(p, 'data-phrase="' + p.id + '"')).join(''); });
    const local = H.local(c.code);
    if (local.length) html += '<div class="grp">Only in ' + H.esc(c.name) + '</div>' + local.map((p, i) => row(p, 'data-local="' + i + '"')).join('');
    const L = H.language(lang);
    html += '<p class="about"><b>' + H.esc(L.name.split(' (')[0]) + '</b> · ' + H.esc(L.endonym) + (L.speakers ? ' · ' + H.esc(L.speakers) : '') + '<br>' + H.esc(L.note) +
      (H.phrases(c.code, lang).length < 10 && c.langs.length > 1 ? '<br>Only a few phrases are recorded in this language so far. Switch language at the top of the board for more.' : '') + '</p>';
    book.innerHTML = html; book.scrollTop = 0;
  }
  book.addEventListener('click', (e) => {
    const b = e.target.closest('.ph');
    if (!b) return;
    if (b.dataset.phrase) guide.say(b.dataset.phrase); else guide.sayLocal(+b.dataset.local);
  });
  $('acts').innerHTML = '<button type="button" data-act="tour">Teach me all</button><button type="button" data-act="practice">My turn</button><button type="button" data-act="slower">Slower</button><button type="button" data-act="next">Next departure</button><button type="button" data-act="random">Anywhere</button>';
  $('acts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'next') guide.next({ intro: false }); else if (a === 'random') guide.random({ intro: false }); else guide[a]();
  });

  /* ---------------------------------------------------------------- next departures */
  const nextEl = $('next'), depRows = [];
  for (let i = 0; i < ROWS; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dep';
    b.innerHTML = '<time></time><span class="flaps small" aria-hidden="true"></span><span class="h"></span><span class="km"></span>';
    makeFlaps(b.children[1], SMALL);
    b.addEventListener('click', () => { if (b.dataset.code) guide.go(b.dataset.code); });
    nextEl.appendChild(b); depRows.push(b);
  }
  function showNext(c) {
    upcoming = H.countries.filter((x) => x.code !== c.code && !guide.visited[x.code]).sort((a, b) => H.distance(c, a) - H.distance(c, b)).slice(0, ROWS);
    if (upcoming.length < ROWS) upcoming = H.countries.filter((x) => x.code !== c.code).sort((a, b) => H.distance(c, a) - H.distance(c, b)).slice(0, ROWS);
    depRows.forEach((b, i) => {
      const n = upcoming[i];
      b.dataset.code = n.code;
      b.setAttribute('aria-label', n.name + ', ' + (n.hello.r || n.hello.t));
      b.children[0].textContent = n.tz ? H.localTime(n.code).text : '';
      spell(b.children[1], boardName(n).slice(0, SMALL), 500 + i * 110);
      const h = b.children[2]; h.textContent = n.hello.t; h.lang = n.hello.lang || 'und';
      b.children[3].textContent = Math.round(H.distance(c, n)).toLocaleString('en');
    });
  }

  /* ---------------------------------------------------------------- the lamp map */
  const map = $('map'), mctx = map.getContext('2d');
  const proj = d3.geoNaturalEarth1();
  let land = null, prev = null, pts = [], mw = 0, mh = 0, arcT = 1;
  function sizeMap() {
    const r = map.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    mw = r.width; mh = r.height; map.width = Math.round(mw * dpr); map.height = Math.round(mh * dpr);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    proj.fitExtent([[6, 6], [mw - 6, mh - 6]], { type: 'Sphere' });
    pts = H.countries.map((c) => ({ c: c, p: proj([c.lng, c.lat]) }));
    drawMap();
  }
  function drawMap() {
    if (!mw) return;
    const cur = guide.current;
    mctx.clearRect(0, 0, mw, mh);
    if (land) { mctx.beginPath(); d3.geoPath(proj, mctx)(land); mctx.fillStyle = '#1b1b1b'; mctx.fill(); }
    pts.forEach((o) => {
      const on = cur && o.c.code === cur.code, seen = guide.visited[o.c.code];
      mctx.beginPath(); mctx.arc(o.p[0], o.p[1], on ? 3.4 : 1.3, 0, 7);
      mctx.fillStyle = on ? '#ffb000' : seen ? '#c98a00' : '#5b5648'; mctx.fill();
    });
    if (cur && prev && prev.code !== cur.code) {
      const line = d3.geoInterpolate([prev.lng, prev.lat], [cur.lng, cur.lat]);
      mctx.beginPath();
      const steps = 40, upto = Math.round(steps * arcT);
      let last = null;
      for (let i = 0; i <= upto; i++) {
        const p = proj(line(i / steps));
        if (last && Math.abs(p[0] - last[0]) > mw / 2) mctx.moveTo(p[0], p[1]); else if (i) mctx.lineTo(p[0], p[1]); else mctx.moveTo(p[0], p[1]);
        last = p;
      }
      mctx.strokeStyle = 'rgba(255,176,0,.75)'; mctx.lineWidth = 1.2; mctx.setLineDash([3, 3]); mctx.stroke(); mctx.setLineDash([]);
    }
    if (cur) {
      const p = proj([cur.lng, cur.lat]);
      mctx.beginPath(); mctx.arc(p[0], p[1], 8, 0, 7); mctx.strokeStyle = 'rgba(255,176,0,.5)'; mctx.lineWidth = 1; mctx.stroke();
    }
  }
  function flyArc() {
    if (reduce) { arcT = 1; return drawMap(); }
    const t0 = performance.now();
    (function step(now) { arcT = Math.min(1, (now - t0) / 900); drawMap(); if (arcT < 1) requestAnimationFrame(step); })(t0);
  }
  map.addEventListener('click', (e) => {
    const r = map.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 18;
    pts.forEach((o) => { const d = Math.hypot(o.p[0] - x, o.p[1] - y); if (d < bd) { bd = d; best = o.c; } });
    if (best) guide.go(best.code);
  });
  map.addEventListener('mousemove', (e) => {
    const r = map.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 14;
    pts.forEach((o) => { const d = Math.hypot(o.p[0] - x, o.p[1] - y); if (d < bd) { bd = d; best = o.c; } });
    map.title = best ? best.name + ': ' + best.hello.t : '';
  });

  /* ---------------------------------------------------------------- wiring */
  let shown = null;
  guide.on('country', (c, info) => {
    prev = shown; shown = c;
    $('langs').innerHTML = c.langs.length > 1 ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === info.lang ? 'is-on' : '') + '">' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') : '';
    showHero(info.phrase, c);
    showBook(c, info.lang);
    showNext(c);
    flyArc();
    document.title = c.hello.t + ' · ' + c.name + ' · Departures';
  });
  guide.on('phrase', (ph, on) => {
    if (!on || !guide.current) return;
    showHero(ph, guide.current);
    book.querySelectorAll('.is-on').forEach((n) => n.classList.remove('is-on'));
    const i = ph.id === 'local' ? H.local(guide.current.code).findIndex((x) => x.t === ph.t) : -1;
    const node = i >= 0 ? book.querySelector('[data-local="' + i + '"]') : book.querySelector('[data-phrase="' + ph.id + '"]');
    if (node) { node.classList.add('is-on'); if (ph.id !== 'hello' && node.scrollIntoView && window.innerWidth > 860) node.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  guide.keys((e) => { if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; } return false; });

  function clock() { const d = new Date(); $('clock').innerHTML = String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + '<small>UTC</small>'; }
  clock(); setInterval(clock, 15000);
  const deep = !!H.fromHash();
  guide.start();
  sizeMap();
  window.addEventListener('resize', sizeMap);
  if (!deep) guide.attract(6500, () => (upcoming[0] ? upcoming[Math.floor(Math.random() * 3)].code : null));
  H.geo('110m').then((geo) => { land = { type: 'FeatureCollection', features: geo.features.filter((f) => f.properties.kind !== 'antarctica') }; drawMap(); });
})();
