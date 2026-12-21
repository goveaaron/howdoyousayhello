/* Murmuration: a world of dots that flies together to write each hello. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const app = $('app'), canvas = $('flock'), ctx = canvas.getContext('2d'), hovertip = $('hovertip'), drawer = $('drawer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHIPS = ['hello', 'thank_you', 'please', 'goodbye', 'one_coffee', 'how_much', 'cheers', 'yes', 'no'];

  const guide = H.guide({});
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything'] });
  H.sheet($('sheet'), guide);
  H.finder($('finder'), guide, { placeholder: 'Find a country' });

  let W = 0, HT = 0, dpr = 1, phone = false;
  let band = { x: 0, y: 0, w: 0, h: 0 }, mapBox = { x: 0, y: 0, w: 0, h: 0 };
  let dots = [], ids = null, idW = 0, idH = 0, codes = [], geo = null;
  let selected = null, hover = null, wordText = '', pointer = { x: -999, y: -999, on: false }, running = false;

  /* ---------------------------------------------------------------- build the flock from the map */
  function layout() {
    const r = app.getBoundingClientRect();
    W = r.width; HT = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2); phone = W < 700;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    const top = phone ? 58 : 60, bandH = HT * (phone ? 0.19 : 0.2);
    band = { x: W * 0.06, y: top, w: W * 0.88, h: bandH };
    const capH = phone ? 116 : 98, bottom = phone ? 128 : 112;
    const my = top + bandH + capH, mh = HT - my - bottom;
    const mw = Math.min(W - (phone ? 16 : 60), mh * 2.05);
    mapBox = { x: (W - mw) / 2, y: my + Math.max(0, (mh - mw / 2.05) / 2), w: mw, h: mw / 2.05 };
    app.style.setProperty('--cap-y', (top + bandH + 6) + 'px');
  }
  function build() {
    if (!geo) return;
    layout();
    const proj = d3.geoEqualEarth().fitExtent([[mapBox.x, mapBox.y], [mapBox.x + mapBox.w, mapBox.y + mapBox.h]], { type: 'Sphere' });
    // paint every country in its own colour on a hidden canvas: that is both the dot sampler and the hit test
    idW = Math.ceil(W); idH = Math.ceil(HT);
    const off = document.createElement('canvas'); off.width = idW; off.height = idH;
    const o = off.getContext('2d', { willReadFrequently: true }), path = d3.geoPath(proj, o);
    codes = [null];
    geo.features.forEach((f) => {
      if (f.properties.kind === 'antarctica') return;
      const id = codes.length; codes.push(f.properties.code);
      o.fillStyle = 'rgb(' + (id & 255) + ',' + (id >> 8) + ',200)';
      o.beginPath(); path(f); o.fill();
    });
    ids = o.getImageData(0, 0, idW, idH).data;
    const idAt = (x, y) => {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= idW || y >= idH) return 0;
      const i = (y * idW + x) * 4;
      return ids[i + 3] > 250 && ids[i + 2] === 200 ? ids[i] + (ids[i + 1] << 8) : 0;
    };
    build.idAt = idAt;
    const old = dots; dots = [];
    const pitch = phone ? 3.5 : Math.max(4, Math.min(5.2, W / 330));
    let row = 0;
    for (let y = mapBox.y; y < mapBox.y + mapBox.h; y += pitch * 0.866, row++) {
      for (let x = mapBox.x + (row % 2 ? pitch / 2 : 0); x < mapBox.x + mapBox.w; x += pitch) {
        const id = idAt(x, y);
        if (id && id < codes.length) dots.push(mk(x, y, codes[id]));
      }
    }
    H.countries.filter((c) => c.micro).forEach((c) => {           // small countries are promised three dots each
      const p = proj([c.lng, c.lat]), s = pitch * 0.55;
      [[0, -s], [-s, s * 0.7], [s, s * 0.7]].forEach((d) => dots.push(mk(p[0] + d[0], p[1] + d[1], c.code)));
      build.micro = build.micro || {}; build.micro[c.code] = p;
    });
    build.microPts = H.countries.filter((c) => c.micro).map((c) => ({ code: c.code, p: proj([c.lng, c.lat]) }));
    if (old.length) dots.forEach((d, i) => { const a = old[i % old.length]; d.x = a.x; d.y = a.y; });
    wordText = ''; setWord(guide.last);
    wake();
  }
  function mk(x, y, code) { return { hx: x, hy: y, x: x, y: y, vx: 0, vy: 0, tx: 0, ty: 0, k: 0.012 + Math.random() * 0.02, code: code, word: false }; }

  function codeAt(x, y) {
    if (!build.idAt) return null;
    let best = null, bd = phone ? 16 : 12;
    (build.microPts || []).forEach((m) => { const d = Math.hypot(m.p[0] - x, m.p[1] - y); if (d < bd) { bd = d; best = m.code; } });
    if (best) return best;
    const id = build.idAt(x, y);
    return id && id < codes.length ? codes[id] : null;
  }

  /* ---------------------------------------------------------------- the word the dots write */
  function setWord(ph) {
    if (!ph || !dots.length) return;
    if (ph.t === wordText && setWord.sel === selected) return;
    wordText = ph.t; setWord.sel = selected;
    const tw = Math.ceil(band.w), th = Math.ceil(band.h);
    const off = document.createElement('canvas'); off.width = tw; off.height = th;
    const o = off.getContext('2d', { willReadFrequently: true });
    const font = (s) => '700 ' + s + 'px "Space Grotesk", system-ui, "Noto Sans", "Segoe UI", sans-serif';
    o.font = font(200);
    const m = o.measureText(ph.t), size = Math.min(200 * (tw * 0.94) / Math.max(1, m.width), th * 0.78, phone ? 96 : 190);
    o.font = font(size); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#000';
    o.direction = ph.dir === 'rtl' ? 'rtl' : 'ltr';
    o.fillText(ph.t, tw / 2, th / 2 + size * 0.04);
    const px = o.getImageData(0, 0, tw, th).data;
    const free = dots.filter((d) => d.code !== selected);
    let targets = [], q = phone ? 3 : 4;
    for (;;) {
      targets = [];
      let r = 0;
      for (let y = 1; y < th; y += q * 0.866, r++) for (let x = (r % 2 ? q / 2 : 0); x < tw; x += q) {
        if (px[((y | 0) * tw + (x | 0)) * 4 + 3] > 120) targets.push([band.x + x, band.y + y]);
      }
      if (targets.length <= free.length * 0.4 || q > 14) break;
      q += 0.5;
    }
    for (let i = targets.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = targets[i]; targets[i] = targets[j]; targets[j] = t; }
    // dots already in the old word are reused first, so one word melts into the next
    const pool = free.filter((d) => d.word).concat(free.filter((d) => !d.word).sort(() => Math.random() - 0.5));
    dots.forEach((d) => { if (d.code === selected) d.word = false; });
    pool.forEach((d, i) => {
      if (i < targets.length) { d.word = true; d.tx = targets[i][0]; d.ty = targets[i][1]; if (reduce) { d.x = d.tx; d.y = d.ty; } }
      else { d.word = false; if (reduce) { d.x = d.hx; d.y = d.hy; } }
    });
    wake();
  }

  /* ---------------------------------------------------------------- flight */
  function step() {
    let energy = 0;
    const px = pointer.x, py = pointer.y, R2 = 52 * 52;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i], gx = d.word ? d.tx : d.hx, gy = d.word ? d.ty : d.hy;
      let ax = (gx - d.x) * d.k, ay = (gy - d.y) * d.k;
      if (pointer.on && !d.word) {                               // the hawk: dots near the pointer scatter
        const dx = d.x - px, dy = d.y - py, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) { const f = (1 - d2 / R2) * 1.6 / Math.sqrt(d2); ax += dx * f; ay += dy * f; }
      }
      d.vx = (d.vx + ax) * 0.87; d.vy = (d.vy + ay) * 0.87;
      d.x += d.vx; d.y += d.vy;
      energy += Math.abs(d.vx) + Math.abs(d.vy);
    }
    return energy;
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);
    const r0 = phone ? 1 : 1.3;
    const pass = (test, r, fill) => {
      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) { const d = dots[i]; if (test(d)) { ctx.moveTo(d.x + r, d.y); ctx.arc(d.x, d.y, r, 0, 6.3); } }
      ctx.fillStyle = fill; ctx.fill();
    };
    pass((d) => !d.word && d.code !== selected && d.code !== hover, r0, 'rgba(35,33,30,.5)');
    if (hover && hover !== selected) pass((d) => !d.word && d.code === hover, r0 * 1.15, 'rgba(242,84,45,.6)');
    pass((d) => !d.word && d.code === selected, r0 * 1.3, '#f2542d');
    pass((d) => d.word, phone ? 1.35 : 1.8, '#23211e');
    // a ring around the chosen country, so even a three-dot island can be found
    let n = 0, mx = 0, my = 0;
    for (let i = 0; i < dots.length; i++) { const d = dots[i]; if (d.code === selected) { n++; mx += d.hx; my += d.hy; } }
    if (n) {
      ctx.beginPath(); ctx.arc(mx / n, my / n, Math.max(13, Math.sqrt(n) * 3.4), 0, 6.3);
      ctx.strokeStyle = 'rgba(242,84,45,.75)'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  function frame() {
    const e = step(); draw();
    if (e > 0.6 || pointer.on) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

  /* ---------------------------------------------------------------- hands */
  function at(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e); pointer.x = p[0]; pointer.y = p[1]; pointer.on = e.pointerType === 'mouse' || e.buttons > 0;
    const code = codeAt(p[0], p[1]);
    if (code !== hover) {
      hover = code; canvas.style.cursor = code ? 'pointer' : 'default';
      const c = H.country(code);
      hovertip.classList.toggle('is-on', !!c);
      if (c) hovertip.innerHTML = c.flag + ' ' + H.esc(c.name) + '<b lang="' + (c.hello.lang || 'und') + '">' + H.esc(c.hello.t) + '</b>';
    }
    if (hover) { hovertip.style.left = Math.max(90, Math.min(W - 90, p[0])) + 'px'; hovertip.style.top = p[1] + 'px'; }
    wake();
  });
  canvas.addEventListener('pointerleave', () => { pointer.on = false; hover = null; hovertip.classList.remove('is-on'); wake(); });
  canvas.addEventListener('pointerdown', (e) => { H.audio(); const p = at(e); pointer.x = p[0]; pointer.y = p[1]; pointer.on = true; wake(); });
  canvas.addEventListener('pointerup', (e) => {
    const p = at(e), code = codeAt(p[0], p[1]);
    if (e.pointerType !== 'mouse') pointer.on = false;
    if (code) { H.blip({ f: 520, to: 980, d: 0.16, v: 0.05 }); guide.go(code); }
    else if (p[1] < band.y + band.h) guide.repeat();
  });

  /* ---------------------------------------------------------------- caption and chips */
  const chips = $('chips');
  function drawChips(c, lang) {
    chips.innerHTML = CHIPS.map((id) => { const p = H.phraseList.find((x) => x.id === id); return '<button type="button" data-phrase="' + id + '"' + (guide.phrase(id) ? '' : ' disabled') + '>' + H.esc(p.en.replace(', please', '').replace('?', '').replace('!', '')) + '</button>'; }).join('') +
      '<span class="sep"></span>' +
      (c.langs.length > 1 ? c.langs.map((id) => '<button type="button" class="ghost' + (id === lang ? ' is-on' : '') + '" data-lang="' + id + '">' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') + '<span class="sep"></span>' : '') +
      '<button type="button" class="act" data-act="tour">Teach me all</button><button type="button" data-act="practice">My turn</button><button type="button" data-act="more">All phrases</button>';
  }
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.phrase) guide.say(b.dataset.phrase);
    else if (b.dataset.lang) guide.setLang(b.dataset.lang);
    else if (b.dataset.act === 'more') openDrawer(true);
    else guide[b.dataset.act]();
  });
  function caption(ph, c) {
    $('word').textContent = ph.t; $('word').lang = ph.lang || 'und';
    $('capEn').textContent = (ph.id === 'local' ? 'Only' : ph.en.replace(' ...', '')) + ' in ' + c.name + (ph.lang !== c.langs[0] ? ' · ' + ph.langName.split(' (')[0] : '');
    $('capR').innerHTML = H.esc(ph.r || ph.t) + (ph.p ? '<span>' + H.esc(ph.p) + '</span>' : '');
    const g = H.gestures[c.gesture];
    $('capTip').textContent = ph.id === 'local' ? ph.means : ph.id === 'hello' ? g.emoji + ' ' + c.tip : (ph.n || g.emoji + ' ' + c.tip);
    chips.querySelectorAll('[data-phrase]').forEach((b) => b.classList.toggle('is-on', b.dataset.phrase === ph.id));
  }
  $('capR').addEventListener('click', () => guide.repeat());
  function openDrawer(open) {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.toggle('is-open', open));
    if (!open) setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 360);
  }
  $('drawerX').addEventListener('click', () => openDrawer(false));

  guide.on('country', (c, info) => {
    selected = c.code;
    drawChips(c, info.lang); caption(info.phrase, c); setWord(info.phrase);
    document.title = c.hello.t + ' · ' + c.name + ' · Murmuration';
  });
  guide.on('phrase', (ph, on) => { if (on && guide.current) { caption(ph, guide.current); setWord(ph); } });
  guide.keys((e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) { openDrawer(false); return true; }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  const deep = !!H.fromHash();
  layout();
  guide.start();
  if (!deep) guide.attract(5600);
  let rt = null;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
  H.geo('110m').then((g) => { geo = g; build(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { wordText = ''; setWord(guide.last); }); });
})();
