/* First Light: the world split by the real edge of night. It opens wherever the sun is rising. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const canvas = $('map'), ctx = canvas.getContext('2d'), card = $('card'), drawer = $('drawer');
  const RAD = Math.PI / 180;
  const CHIPS = ['hello', 'good_morning', 'thank_you', 'please', 'goodbye', 'one_coffee'];

  let offset = 0;                                             // dragging moves time; this is how far from now, in ms
  const when = () => new Date(Date.now() + offset);

  // hours until the next sunrise at a country's centre (null where the sun does not rise today)
  function sunriseIn(c, s) {
    const x = -Math.tan(c.lat * RAD) * Math.tan(s.lat * RAD);
    if (x < -1 || x > 1) return null;
    const rise = -Math.acos(x) / RAD, ha = ((c.lng - s.lng + 540) % 360) - 180;
    return ((rise - ha + 360) % 360) / 15;
  }
  function schedule() {
    const s = H.sun(when());
    return H.countries.map((c) => ({ c: c, h: sunriseIn(c, s) })).filter((o) => o.h != null).sort((a, b) => a.h - b.h);
  }
  // the country whose sun came up most recently
  function firstLight() { const list = schedule(); return list[list.length - 1].c; }

  const guide = H.guide({
    // "next" walks west ahead of the sun: whoever wakes up next
    order: (cur) => {
      const list = schedule(), i = list.findIndex((o) => cur && o.c.code === cur.code);
      if (i < 0 || list[i].h > 23) return list[0].c.code;
      return list[(i + 1) % list.length].c.code;
    },
  });
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['next', 'Japan', 'good morning in Peru', 'surprise me', 'teach me everything'], idle: H.voice.supported ? 'Tap the microphone and say “next” to follow the sunrise, or name a country.' : 'Tap a country, or a phrase to hear it. Voice works in Chrome, Edge and Safari.' });
  H.sheet($('sheet'), guide);
  H.finder($('finder'), guide, { placeholder: 'Find a country' });

  /* ---------------------------------------------------------------- the map */
  let W = 0, HT = 0, dpr = 1, land = null, feats = [], shape = {}, dirty = true, hover = null;
  const proj = d3.geoEqualEarth(), path = d3.geoPath(proj, ctx), circle = d3.geoCircle();
  let box = [0, 0, 0, 0];
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; HT = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    const phone = W < 760, padX = phone ? 6 : 26;
    let mw = W - padX * 2, mh = mw / 2.055;
    const top = phone ? 4 : 62, room = HT - top - (phone ? 4 : 30);
    if (mh > room) { mh = room; mw = mh * 2.055; }
    box = [(W - mw) / 2, top + Math.max(0, (room - mh) * (phone ? 0.5 : 0.28)), mw, mh];
    dirty = true;
  }
  function draw() {
    dirty = false;
    const s = H.sun(when()), anti = [((s.lng + 360) % 360) - 180, -s.lat];
    proj.rotate([-s.lng, 0]).fitExtent([[box[0], box[1]], [box[0] + box[2], box[1] + box[3]]], { type: 'Sphere' });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);
    const sphere = { type: 'Sphere' };
    // day
    ctx.beginPath(); path(sphere); ctx.fillStyle = '#f7ebd3'; ctx.fill();
    if (land) { ctx.beginPath(); path(land); ctx.fillStyle = '#e6c88f'; ctx.fill(); ctx.strokeStyle = 'rgba(120,84,30,.42)'; ctx.lineWidth = 0.6; ctx.stroke(); }
    // night, in four steps of dusk: the sun 0, 6, 12 and 18 degrees below the horizon
    [[90, 0.34], [84, 0.42], [78, 0.55], [72, 1]].forEach((step) => {
      ctx.save();
      ctx.beginPath(); path(circle.center(anti).radius(step[0])()); ctx.clip();
      ctx.globalAlpha = step[1];
      ctx.beginPath(); path(sphere); ctx.fillStyle = '#171a45'; ctx.fill();
      if (land) { ctx.beginPath(); path(land); ctx.fillStyle = '#2d3273'; ctx.fill(); ctx.strokeStyle = 'rgba(160,170,255,.28)'; ctx.lineWidth = 0.6; ctx.stroke(); }
      ctx.restore();
    });
    // the edge of night: peach where the sun is rising, rose where it is setting
    const ring = circle.center(anti).radius(90)().coordinates[0];
    [['#ffb26b', 3, 1], ['#e46a8e', 1.6, -1]].forEach((side) => {
      const pts = ring.filter((p) => ((((p[0] - anti[0] + 540) % 360) - 180) * side[2]) > 0);
      pts.sort((a, b) => a[1] - b[1]);
      ctx.save(); ctx.beginPath(); path(sphere); ctx.clip();
      ctx.beginPath(); path({ type: 'LineString', coordinates: pts });
      ctx.strokeStyle = side[0]; ctx.lineWidth = side[1]; ctx.shadowColor = side[0]; ctx.shadowBlur = side[2] > 0 ? 22 : 10; ctx.lineCap = 'round'; ctx.stroke();
      ctx.restore();
    });
    // the sun itself, overhead somewhere
    const sp = proj([s.lng, s.lat]), glow = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], 70);
    glow.addColorStop(0, 'rgba(255,214,140,.85)'); glow.addColorStop(0.18, 'rgba(255,200,120,.4)'); glow.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sp[0], sp[1], 70, 0, 7); ctx.fill();
    // countries without a shape are dots
    H.countries.forEach((c) => { if (!c.micro) return; const p = proj([c.lng, c.lat]); ctx.beginPath(); ctx.arc(p[0], p[1], 1.8, 0, 7); ctx.fillStyle = 'rgba(190,120,60,.9)'; ctx.fill(); });
    // hover and the chosen country
    const mark = (code, fill, stroke, w) => {
      const c = H.country(code);
      if (!c) return;
      if (shape[code]) { ctx.beginPath(); path(shape[code]); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
      const p = proj([c.lng, c.lat]);
      if (c.micro || w > 1.5) { ctx.beginPath(); ctx.arc(p[0], p[1], c.micro ? 5 : 3, 0, 7); ctx.fillStyle = stroke; ctx.fill(); }
      if (w > 1.5) { ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, 7); ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
    };
    if (hover && (!guide.current || hover !== guide.current.code)) mark(hover, 'rgba(255,120,80,.3)', 'rgba(255,120,80,.9)', 1);
    if (guide.current) mark(guide.current.code, 'rgba(255,107,61,.82)', '#ff6b3d', 2);
  }
  function loop() { if (dirty) draw(); requestAnimationFrame(loop); }
  function find(x, y) {
    const ll = proj.invert([x, y]);
    if (!ll) return null;
    for (let i = 0; i < feats.length; i++) { const f = feats[i], b = f.b; if (b[0][0] <= b[1][0] && (ll[0] < b[0][0] || ll[0] > b[1][0] || ll[1] < b[0][1] || ll[1] > b[1][1])) continue; if (d3.geoContains(f, ll)) return f.properties.code; }
    let best = null, bd = 14;
    H.countries.forEach((c) => { if (!c.micro) return; const p = proj([c.lng, c.lat]), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = c.code; } });
    return best;
  }

  /* ---------------------------------------------------------------- the card */
  function partOf(c) { const h = H.localTime(c.code, when()).hours; return h >= 5 && h < 11 ? 'morning' : h < 5 || h >= 21 ? 'night' : h >= 17 ? 'evening' : 'day'; }
  function showPhrase(ph, c) {
    const w = $('word');
    w.textContent = ph.t; w.lang = ph.lang || 'und'; w.dir = ph.dir; w.classList.toggle('is-long', Array.from(ph.t).length > 14);
    $('r').textContent = ph.r || ''; $('p').textContent = ph.p || '';
    const hello = H.hello(c.code);
    $('also').innerHTML = ph.id === 'good_morning' && hello.t !== ph.t ? 'At any hour, hello is <b lang="' + (hello.lang || 'und') + '">' + H.esc(hello.t) + '</b>' : ph.id !== 'hello' && ph.id !== 'good_morning' ? H.esc(ph.id === 'local' ? ph.means : ph.en.replace(' ...', '')) + (ph.n ? '. ' + H.esc(ph.n) : '') : (ph.n ? H.esc(ph.n) : '');
    $('chips').querySelectorAll('[data-phrase]').forEach((b) => b.classList.toggle('is-on', b.dataset.phrase === ph.id));
  }
  function showCountry(c, lang, ph) {
    const t = H.localTime(c.code, when()), part = partOf(c), until = sunriseIn(c, H.sun(when()));
    card.className = 'card is-' + part;
    const justUp = until != null && until > 23.2;
    $('kicker').textContent = justUp ? 'The sun is just rising in' : part === 'morning' ? 'It is morning, ' + t.text + ', in' : part === 'night' ? 'It is night, ' + t.text + ', in' : part === 'evening' ? 'It is evening, ' + t.text + ', in' : 'It is ' + t.text + ' in';
    $('flag').textContent = c.flag; $('name').textContent = c.name;
    $('langs').innerHTML = c.langs.length > 1 ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === lang ? 'is-on' : '') + '">' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') : '';
    const g = H.gestures[c.gesture];
    $('tip').textContent = g.emoji + ' ' + c.tip;
    $('chips').innerHTML = CHIPS.map((id) => { const p = H.phraseList.find((x) => x.id === id); return '<button type="button" data-phrase="' + id + '"' + (guide.phrase(id) ? '' : ' disabled') + '>' + H.esc(p.en.replace(', please', '')) + '</button>'; }).join('') +
      '<button type="button" class="hot" data-act="tour">Teach me all</button><button type="button" data-act="practice">My turn</button><button type="button" data-act="more">All phrases</button>';
    showPhrase(ph, c);
  }
  // in the morning the right thing to say is good morning
  function greeting(c) { return partOf(c) === 'morning' && guide.phrase('good_morning') ? 'good_morning' : 'hello'; }
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.phrase) guide.say(b.dataset.phrase);
    else if (b.dataset.act === 'more') openDrawer(true);
    else guide[b.dataset.act]();
  });
  $('word').addEventListener('click', () => guide.repeat());
  $('also').addEventListener('click', () => { if (guide.last && guide.last.id === 'good_morning') guide.say('hello'); });
  $('langs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) guide.setLang(b.dataset.lang); });

  function drawRise() {
    $('rise').innerHTML = schedule().slice(0, 5).map((o) => {
      const m = Math.round(o.h * 60), gm = H.phrase(o.c.code, 'good_morning') || H.hello(o.c.code);
      return '<li><button type="button" data-go="' + o.c.code + '"><time>' + (m < 60 ? 'in ' + m + ' min' : 'in ' + (m / 60).toFixed(1) + ' h') + '</time><span><b>' + o.c.flag + ' ' + H.esc(o.c.name) + '</b><i lang="' + (gm.lang || 'und') + '">' + H.esc(gm.t) + '</i></span></button></li>';
    }).join('');
    const mins = Math.round(offset / 60000);
    $('clockText').textContent = !mins ? 'The world right now' : (mins > 0 ? '+' : '−') + Math.floor(Math.abs(mins) / 60) + ' h ' + String(Math.abs(mins) % 60).padStart(2, '0') + ' min';
    $('nowBtn').hidden = !mins;
  }
  $('rise').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  $('nowBtn').addEventListener('click', () => { offset = 0; dirty = true; drawRise(); if (guide.current) showCountry(guide.current, guide.lang, guide.last); });
  function go(code) { const c = H.country(code); guide.go(code, { speak: false }); guide.say(greeting(c)); }

  /* ---------------------------------------------------------------- hands: tap a country, drag to move time */
  let drag = null;
  function at(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); H.audio(); drag = { x: e.clientX, off: offset, moved: 0 }; });
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e);
    if (drag) {
      drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (drag.moved > 6) {
        canvas.classList.add('is-dragging');
        const before = firstLight().code;
        offset = drag.off + ((e.clientX - drag.x) / box[2]) * 864e5;      // the whole width of the map is one day
        offset = Math.max(-432e5, Math.min(432e5, offset));
        if (firstLight().code !== before) H.blip({ f: 1320, to: 880, d: 0.05, v: 0.03 });    // a soft chime each time the dawn reaches a new country
        dirty = true; drawRise();
      }
      return;
    }
    const code = find(p[0], p[1]);
    if (code !== hover) { hover = code; canvas.style.cursor = code ? 'pointer' : 'grab'; canvas.title = code ? H.country(code).name + ': ' + H.country(code).hello.t : ''; dirty = true; }
  });
  canvas.addEventListener('pointerup', (e) => {
    const d = drag; drag = null; canvas.classList.remove('is-dragging');
    if (!d) return;
    if (d.moved <= 6) { const p = at(e), code = find(p[0], p[1]); if (code) go(code); return; }
    go(firstLight().code);                                              // let go, and whoever the dawn has reached says good morning
  });
  canvas.addEventListener('pointercancel', () => { drag = null; canvas.classList.remove('is-dragging'); });
  canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; dirty = true; } });

  function openDrawer(open) {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.toggle('is-open', open));
    if (!open) setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 380);
  }
  $('drawerX').addEventListener('click', () => openDrawer(false));

  guide.on('country', (c, info) => {
    // when a country is opened by voice or search with no phrase asked for, and it is morning there, lead with good morning
    showCountry(c, info.lang, info.phrase);
    if (info.via === 'start' || info.via === 'attract' || info.via === 'address') { const id = greeting(c); if (id === 'good_morning') showPhrase(guide.phrase('good_morning'), c); }
    document.title = c.hello.t + ' · ' + c.name + ' · First Light';
    dirty = true;
  });
  guide.on('phrase', (ph, on) => { if (on && guide.current) showPhrase(ph, guide.current); });
  guide.keys((e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) { openDrawer(false); return true; }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  resize();
  window.addEventListener('resize', resize);
  const deep = !!H.fromHash();
  guide.start(firstLight().code);
  drawRise();
  requestAnimationFrame(loop);
  // left alone, it follows the sunrise: every few seconds, the next country to wake
  if (!deep) guide.attract(6000, (cur) => { const list = schedule(), i = list.findIndex((o) => o.c.code === cur.code); return list[i < 0 || list[i].h > 23 ? 0 : (i + 1) % list.length].c.code; });
  setInterval(() => { if (!drag) { dirty = true; drawRise(); } }, 30000);
  H.geo('110m').then((geo) => {
    feats = geo.features.filter((f) => f.properties.kind !== 'antarctica');
    feats.forEach((f) => { f.b = d3.geoBounds(f); if (f.properties.code) shape[f.properties.code] = f; });
    land = { type: 'FeatureCollection', features: geo.features };
    dirty = true;
  });
})();
