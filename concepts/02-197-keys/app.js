/* 197 Keys: every country is one equal key, laid out as the world. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const board = $('board'), wrap = $('boardWrap'), pop = $('pop'), fn = $('fn'), drawer = $('drawer');
  const COLS = 31, ROWS = 16;
  // col, row, width, height of each continent's block on the board
  const BOX = { na: [0, 0, 9, 8], sa: [4, 9, 5, 7], eu: [11, 0, 9, 6], af: [11, 7, 9, 9], as: [21, 0, 10, 9], oc: [23, 10, 8, 6] };
  const SHORT = { hello: 'hello', good_morning: 'morning', how_are_you: 'how are you', my_name_is: 'my name', nice_to_meet_you: 'nice to meet', goodbye: 'goodbye',
    please: 'please', thank_you: 'thanks', youre_welcome: 'welcome', excuse_me: 'excuse me', sorry: 'sorry', id_like_this: 'this one', one_coffee: 'coffee',
    the_bill: 'the bill', how_much: 'how much', delicious: 'delicious', cheers: 'cheers', yes: 'yes', no: 'no', speak_english: 'English?',
    dont_understand: "don't get it", where_toilet: 'toilet?', help: 'help!' };

  const guide = H.guide({});
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything'], label: 'Talk' });
  H.sheet($('sheet'), guide);
  H.finder($('finder'), guide, { placeholder: 'find a country' });

  /* ---------------------------------------------------------------- lay the world out as keys */
  function layout() {
    const cell = {};
    Object.keys(BOX).forEach((reg) => {
      const [c0, r0, w, h] = BOX[reg];
      const list = H.inRegion(reg).map((c) => {
        let lng = c.lng, lat = c.lat;
        if (reg === 'oc' && lng < 0) lng += 360;
        if (c.code === 'RU') { lng = 48; lat = 58; }          // keep Russia at the east edge of Europe
        if (c.code === 'US') { lat = 40; lng = -98; }
        return { c: c, lng: lng, lat: lat };
      });
      const n = list.length;
      const mix = Math.min(0.65, (n / (w * h)) * 0.75);   // crowded continents lean on rank order, sparse ones on true position
      const ext = (k) => [Math.min.apply(0, list.map((o) => o[k])), Math.max.apply(0, list.map((o) => o[k]))];
      const ex = ext('lng'), ey = ext('lat');
      list.slice().sort((a, b) => a.lng - b.lng).forEach((o, i) => { o.rx = i / (n - 1); });
      list.slice().sort((a, b) => b.lat - a.lat).forEach((o, i) => { o.ry = i / (n - 1); });
      list.forEach((o) => {
        const lx = (o.lng - ex[0]) / (ex[1] - ex[0]), ly = (ey[1] - o.lat) / (ey[1] - ey[0]);
        o.x = (lx * (1 - mix) + o.rx * mix) * (w - 1);
        o.y = (ly * (1 - mix) + o.ry * mix) * (h - 1);
      });
      const taken = {};
      const d2 = (o, cx, cy) => (o.x - cx) * (o.x - cx) + (o.y - cy) * (o.y - cy);
      list.forEach((o) => {
        let best = null, bd = 1e9;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (taken[x + ',' + y]) continue;
          const d = d2(o, x, y);
          if (d < bd) { bd = d; best = [x, y]; }
        }
        o.cx = best[0]; o.cy = best[1]; taken[best.join(',')] = o;
      });
      // tidy: swap pairs, or move into a free cell, whenever that brings keys closer to home
      for (let pass = 0; pass < 40; pass++) {
        let changed = false;
        for (let i = 0; i < n; i++) {
          const a = list[i];
          for (let j = i + 1; j < n; j++) {
            const b = list[j];
            if (d2(a, b.cx, b.cy) + d2(b, a.cx, a.cy) + 1e-9 < d2(a, a.cx, a.cy) + d2(b, b.cx, b.cy)) {
              const t = [a.cx, a.cy]; a.cx = b.cx; a.cy = b.cy; b.cx = t[0]; b.cy = t[1];
              taken[a.cx + ',' + a.cy] = a; taken[b.cx + ',' + b.cy] = b; changed = true;
            }
          }
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (taken[x + ',' + y]) continue;
            if (d2(a, x, y) + 1e-9 < d2(a, a.cx, a.cy)) { delete taken[a.cx + ',' + a.cy]; a.cx = x; a.cy = y; taken[x + ',' + y] = a; changed = true; }
          }
        }
        if (!changed) break;
      }
      list.forEach((o) => { cell[o.c.code] = [c0 + o.cx, r0 + o.cy]; });
    });
    return cell;
  }
  const cell = layout();
  const keys = {};
  H.countries.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'key'; b.dataset.code = c.code; b.dataset.r = c.region; b.textContent = c.code;
    b.style.gridColumn = cell[c.code][0] + 1; b.style.gridRow = cell[c.code][1] + 1;
    b.setAttribute('aria-label', c.name + ': ' + (c.hello.r || c.hello.t)); b.tabIndex = -1;
    if (guide.visited[c.code]) b.classList.add('seen');
    board.appendChild(b); keys[c.code] = b;
  });
  const legend = document.createElement('div');
  legend.className = 'legend';
  legend.innerHTML = [['na', 'N. America'], ['sa', 'S. America'], ['eu', 'Europe'], ['af', 'Africa'], ['as', 'Asia'], ['oc', 'Oceania']].map((r) => '<span><i style="--c:var(--' + r[0] + ')"></i>' + r[1] + '</span>').join('');
  board.appendChild(legend);

  function fit() {
    const phone = window.innerWidth <= 860;
    const r = wrap.getBoundingClientRect();
    const pitch = phone ? 38 : Math.max(20, Math.floor(Math.min((r.width - 8) / (COLS + 0.6), (r.height - 4) / (ROWS + 0.6))));
    document.documentElement.style.setProperty('--pitch', pitch + 'px');
  }

  /* ---------------------------------------------------------------- phrase keys */
  let fnHtml = '';
  H.groups.forEach((g) => {
    fnHtml += '<div class="fn-group" data-name="' + g.name + '">' + H.phraseList.filter((p) => p.group === g.id).map((p) =>
      '<button type="button" class="key" data-phrase="' + p.id + '" title="' + H.esc(p.en) + '">' + SHORT[p.id] + '</button>').join('') + '</div>';
  });
  fnHtml += '<div class="fn-group" data-name="Do">' +
    '<button type="button" class="key act rec" data-act="tour" title="Hands-off lesson">teach me</button>' +
    '<button type="button" class="key act" data-act="practice" title="Say it yourself and get a score">my turn</button>' +
    '<button type="button" class="key act" data-act="repeat" id="again" title="Space bar">again</button>' +
    '<button type="button" class="key act" data-act="slower">slower</button>' +
    '<button type="button" class="key act" data-act="random" title="A random country">?</button>' +
    '<button type="button" class="key act" data-act="more" title="Local expressions, the language, neighbours">more</button></div>';
  fn.innerHTML = fnHtml;
  fn.addEventListener('click', (e) => {
    const k = e.target.closest('.key');
    if (!k || k.disabled) return;
    click(true);
    if (k.dataset.phrase) guide.say(k.dataset.phrase);
    else if (k.dataset.act === 'more') openDrawer(!drawer.classList.contains('is-open'));
    else if (k.dataset.act === 'random') guide.random({ intro: false });
    else guide[k.dataset.act]();
  });

  /* ---------------------------------------------------------------- the display */
  function showPhrase(ph, c) {
    $('dEn').textContent = ph.id === 'local' ? 'Only in ' + c.name : ph.en.replace(' ...', '') + (ph.lang !== c.langs[0] ? ' · ' + ph.langName.split(' (')[0] : '');
    const t = $('dT');
    t.textContent = ph.t; t.lang = ph.lang || 'und'; t.dir = ph.dir;
    t.classList.toggle('is-long', ph.t.length > 16);
    $('dR').textContent = ph.r || ''; $('dP').textContent = ph.p || '';
    const g = H.gestures[c.gesture];
    const tip = '<b>' + g.emoji + ' ' + H.esc(g.label.split(' (')[0]) + '.</b> ' + H.esc(c.tip);
    $('dTip').innerHTML = ph.id === 'local' ? H.esc(ph.means) : ph.id === 'hello' ? tip : (ph.n ? H.esc(ph.n) : tip);
    const d = document.querySelector('.display');
    d.classList.remove('is-flash'); void d.offsetWidth; d.classList.add('is-flash');
    fn.querySelectorAll('[data-phrase]').forEach((k) => k.classList.toggle('is-on', k.dataset.phrase === ph.id));
  }
  $('dWord').addEventListener('click', () => guide.repeat());
  $('dLangs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) guide.setLang(b.dataset.lang); });

  let current = null;
  guide.on('country', (c, info) => {
    if (current && keys[current]) { keys[current].classList.remove('is-on'); keys[current].tabIndex = -1; }
    current = c.code;
    const k = keys[c.code];
    k.classList.add('is-on'); k.tabIndex = 0;
    if (!info.auto) k.classList.add('seen');
    if (info.via !== 'click' && info.via !== 'start') { k.classList.add('is-down'); setTimeout(() => k.classList.remove('is-down'), 160); if (info.via !== 'attract') click(true); }
    if (window.innerWidth <= 860 && k.scrollIntoView) k.scrollIntoView({ block: 'center', inline: 'center', behavior: info.via === 'start' ? 'auto' : 'smooth' });
    $('dFlag').textContent = c.flag; $('dName').textContent = c.name;
    $('dMeta').textContent = c.capital + (c.tz ? ' · ' + H.localTime(c.code).text : '');
    $('dLangs').innerHTML = c.langs.length > 1 ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === info.lang ? 'is-on' : '') + '">' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') : '';
    fn.querySelectorAll('[data-phrase]').forEach((b) => { b.disabled = !guide.phrase(b.dataset.phrase); });
    showPhrase(info.phrase, c);
    document.title = c.hello.t + ' · ' + c.name + ' · 197 Keys';
  });
  guide.on('phrase', (ph, on) => { if (on && guide.current) showPhrase(ph, guide.current); });

  /* ---------------------------------------------------------------- pressing keys */
  function click(down) { H.blip(down ? { f: 300, to: 130, d: 0.045, v: 0.09, type: 'triangle' } : { f: 520, to: 300, d: 0.03, v: 0.04, type: 'triangle' }); }
  function showPop(k, big) {
    const c = H.country(k.dataset.code);
    if (!c) return hidePop();
    const kr = k.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    pop.innerHTML = '<b lang="' + (c.hello.lang || 'und') + '">' + H.esc(c.hello.t) + '</b><span>' + c.flag + ' ' + H.esc(c.name) + '</span>';
    pop.style.left = Math.max(70, Math.min(wr.width - 70, kr.left + kr.width / 2 - wr.left + wrap.scrollLeft)) + 'px';
    pop.style.top = (kr.top - wr.top + wrap.scrollTop - 9) + 'px';
    pop.classList.add('is-on'); pop.classList.toggle('is-big', !!big);
  }
  function hidePop() { pop.classList.remove('is-on', 'is-big'); }

  let downKey = null, startXY = null, slid = false;
  board.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('.key');
    if (!k) return;
    downKey = k; startXY = [e.clientX, e.clientY]; slid = false;
    k.classList.add('is-down'); click(true);
    if (k.dataset.code) showPop(k, true);
  });
  window.addEventListener('pointermove', (e) => {
    if (!downKey) {
      const k = e.target.closest && e.target.closest('.board .key[data-code]');
      if (k && e.pointerType === 'mouse') showPop(k, false); else if (e.pointerType === 'mouse') hidePop();
      return;
    }
    if (e.pointerType !== 'mouse' && !slid && Math.abs(e.clientX - startXY[0]) + Math.abs(e.clientY - startXY[1]) > 14 && window.innerWidth <= 860) {
      downKey.classList.remove('is-down'); downKey = null; hidePop(); return;      // on a phone, a drag is a scroll
    }
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const k = el && el.closest && el.closest('.board .key');
    if (k && k !== downKey) {                                                     // slide across keys with the button held
      downKey.classList.remove('is-down'); downKey = k; slid = true;
      k.classList.add('is-down'); click(true);
      if (k.dataset.code) showPop(k, true); else hidePop();
    }
  });
  window.addEventListener('pointerup', () => {
    if (!downKey) return;
    const k = downKey; downKey = null;
    k.classList.remove('is-down'); click(false); hidePop();
    if (k.dataset.code === current && !guide.attracting && guide.visited[current]) { guide.say('hello'); }
    else if (k.dataset.code) guide.go(k.dataset.code);
  });
  window.addEventListener('pointercancel', () => { if (downKey) { downKey.classList.remove('is-down'); downKey = null; hidePop(); } });
  board.addEventListener('pointerleave', () => { if (!downKey) hidePop(); });

  /* ---------------------------------------------------------------- the real keyboard */
  function step(dx, dy) {
    const from = cell[current]; let best = null, bd = 1e9;
    H.countries.forEach((c) => {
      const p = cell[c.code], x = p[0] - from[0], y = p[1] - from[1];
      const main = dx ? x * dx : y * dy, off = dx ? Math.abs(y) : Math.abs(x);
      if (main <= 0) return;
      const d = main + off * 2.2;
      if (d < bd) { bd = d; best = c.code; }
    });
    if (best) { guide.go(best); keys[best].focus({ preventScroll: true }); }
  }
  let typed = '', typedAt = 0;
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input') return;
    const k = e.key;
    if (k === 'Escape') { if (drawer.classList.contains('is-open')) openDrawer(false); else guide.stop(); }
    else if (k === 'ArrowRight') { e.preventDefault(); step(1, 0); }
    else if (k === 'ArrowLeft') { e.preventDefault(); step(-1, 0); }
    else if (k === 'ArrowDown') { e.preventDefault(); step(0, 1); }
    else if (k === 'ArrowUp') { e.preventDefault(); step(0, -1); }
    else if (k === ' ') { e.preventDefault(); const a = $('again'); a.classList.add('is-down'); setTimeout(() => a.classList.remove('is-down'), 140); click(true); guide.repeat(); }
    else if (k === 'Enter' && tag !== 'button') guide.repeat();
    else if (k === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); }
    else if (/^[a-zA-Z]$/.test(k)) {
      const now = Date.now();
      typed = (now - typedAt < 900 ? typed : '') + k.toUpperCase(); typedAt = now;
      if (typed.length === 2) { if (keys[typed]) { keys[typed].classList.add('is-down'); const kk = keys[typed]; setTimeout(() => kk.classList.remove('is-down'), 160); click(true); guide.go(typed); } typed = ''; }
    }
  });

  function openDrawer(open) {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.toggle('is-open', open));
    if (!open) setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 340);
  }
  $('drawerX').addEventListener('click', () => openDrawer(false));
  guide.on('help', () => openDrawer(false));

  fit();
  window.addEventListener('resize', fit);
  const deep = !!H.fromHash();
  guide.start();
  if (!deep) guide.attract(4600);
})();
