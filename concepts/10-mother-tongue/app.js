/* Mother Tongue: a world map woven out of hellos. Every country's shape is filled with its own
   greeting, repeated in its own script. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), canvas = $('map'), ctx = canvas.getContext('2d'), hovertip = $('hovertip');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GREY = '#6c6c6c', INK = '#111', RED = '#e10600';
  const FONT = '"Archivo", "Helvetica Neue", Arial, system-ui, "Noto Sans", sans-serif';

  const guide = H.guide({});
  window.guide = guide; window.mic = guide.mic;
  // the whole bottom bar is the microphone
  const dock = H.dock($('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything'], label: 'Tap to talk' });
  dock.el.addEventListener('click', (e) => { if (!e.target.closest('button')) guide.toggleMic(); });
  H.sheet($('sheet'), guide);
  H.finder($('finder'), guide, { placeholder: 'Find a country' });
  const alphabet = H.countries.map((c) => c.code);

  let W = 0, HT = 0, dpr = 1;
  const proj = d3.geoEqualEarth(), layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  let feats = [], shape = {}, micro = H.countries.filter((c) => c.micro), T = d3.zoomIdentity, layerT = null, sharpTimer = null, ready = false;
  let hover = null, weaveText = null;                         // weaveText: what the chosen country is currently written in

  const size = (k) => Math.max(5, 6 * Math.pow(k, 0.6));  // text size on screen: a texture from afar, readable up close

  function resize() {
    const r = stage.getBoundingClientRect();
    W = r.width; HT = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = layer.width = Math.round(W * dpr); canvas.height = layer.height = Math.round(HT * dpr);
    const top = W < 700 ? 40 : 52;
    proj.fitExtent([[14, top], [W - 14, HT - 14]], { type: 'Sphere' });
    feats.forEach((f) => { f.box = d3.geoPath(proj).bounds(f); });
    layerT = null; paint();
  }

  /* ---------------------------------------------------------------- weaving */
  function weave(g, f, text, color, k, dir) {
    const b = f.box;
    g.save();
    g.beginPath(); d3.geoPath(proj, g)(f); g.clip();
    const fs = size(k) / k, lh = fs * 1.16;
    g.font = '600 ' + fs + 'px ' + FONT; g.fillStyle = color; g.textBaseline = 'top'; g.direction = dir === 'rtl' ? 'rtl' : 'ltr'; g.textAlign = 'left';
    const unit = text + '  ', w = Math.max(fs, g.measureText(unit).width);
    const row = unit.repeat(Math.min(400, Math.ceil((b[1][0] - b[0][0]) / w) + 2));
    let i = 0;
    for (let y = Math.floor(b[0][1] / lh) * lh; y < b[1][1]; y += lh, i++) g.fillText(row, b[0][0] - (i % 2 ? w * 0.5 : 0) - w * 0.15, y);
    g.restore();
  }
  function visible(f, t) { const b = f.box; return !(b[1][0] * t.k + t.x < 0 || b[0][0] * t.k + t.x > W || b[1][1] * t.k + t.y < 0 || b[0][1] * t.k + t.y > HT); }
  function word(g, c, color, k, bold) {                        // a country too small for a shape is its hello, set once
    const p = proj([c.lng, c.lat]), fs = (bold ? size(k) * 1.5 : Math.max(5.5, size(k) * 0.95)) / k;
    g.font = (bold ? '800 ' : '600 ') + fs + 'px ' + FONT; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center'; g.direction = 'ltr';
    if (bold) { const w = g.measureText(c.hello.t).width; g.save(); g.fillStyle = '#fff'; g.fillRect(p[0] - w / 2 - fs * 0.2, p[1] - fs * 0.62, w + fs * 0.4, fs * 1.24); g.restore(); g.fillStyle = color; }
    g.fillText(bold && weaveText && guide.current && c.code === guide.current.code ? weaveText : c.hello.t, p[0], p[1]);
  }
  // the grey world, cached: redrawn sharp only when the view comes to rest
  function renderLayer() {
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
    lctx.setTransform(dpr * T.k, 0, 0, dpr * T.k, dpr * T.x, dpr * T.y);
    feats.forEach((f) => { if (f.c && visible(f, T)) weave(lctx, f, f.c.hello.t, GREY, T.k, H.language(f.c.hello.lang) ? H.language(f.c.hello.lang).dir : 'ltr'); });
    micro.forEach((c) => word(lctx, c, GREY, T.k, false));
    layerT = T;
  }
  function paint() {
    if (!ready) return;
    if (!layerT) renderLayer();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    const r = T.k / layerT.k;                                 // while moving, the cached world is simply stretched
    ctx.setTransform(r, 0, 0, r, dpr * (T.x - layerT.x * r), dpr * (T.y - layerT.y * r));
    ctx.drawImage(layer, 0, 0);
    ctx.setTransform(dpr * T.k, 0, 0, dpr * T.k, dpr * T.x, dpr * T.y);
    const over = (code, color) => {
      const c = H.country(code);
      if (!c) return;
      const f = shape[code];
      if (f) {
        ctx.save(); ctx.beginPath(); d3.geoPath(proj, ctx)(f); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
        const sel = guide.current && code === guide.current.code;
        const ph = sel && guide.last && guide.last.country === code ? guide.last : null;
        weave(ctx, f, sel && weaveText ? weaveText : c.hello.t, color, T.k, ph ? ph.dir : (H.language(c.hello.lang) || {}).dir);
      } else word(ctx, c, color, T.k, true);
    };
    if (hover && (!guide.current || hover !== guide.current.code)) over(hover, INK);
    if (guide.current) over(guide.current.code, RED);
    clearTimeout(sharpTimer);
    if (layerT !== T) sharpTimer = setTimeout(() => { renderLayer(); paint(); }, 160);
  }

  /* ---------------------------------------------------------------- zoom, pan, pick */
  const zoom = d3.zoom().scaleExtent([1, 16]).on('zoom', (e) => { T = e.transform; paint(); });
  const sel = d3.select(canvas).call(zoom).on('dblclick.zoom', null);
  function flyTo(c, ms) {
    const f = shape[c.code], p = proj([c.lng, c.lat]);
    let k = 9, x = p[0], y = p[1];
    if (f) { const b = f.box; k = Math.max(1.8, Math.min(12, 0.55 * Math.min(W / (b[1][0] - b[0][0]), HT / (b[1][1] - b[0][1])))); x = (b[0][0] + b[1][0]) / 2; y = (b[0][1] + b[1][1]) / 2; }
    const t = d3.zoomIdentity.translate(W / 2 - x * k, HT / 2 - y * k).scale(k);
    if (reduce || !ms) sel.call(zoom.transform, t); else sel.transition().duration(ms).ease(d3.easeCubicInOut).call(zoom.transform, t);
  }
  function home(ms) { if (reduce || !ms) sel.call(zoom.transform, d3.zoomIdentity); else sel.transition().duration(ms).ease(d3.easeCubicInOut).call(zoom.transform, d3.zoomIdentity); }
  function find(px, py) {
    const x = (px - T.x) / T.k, y = (py - T.y) / T.k;
    let best = null, bd = 16 / T.k;
    micro.forEach((c) => { const p = proj([c.lng, c.lat]), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = c.code; } });
    if (best) return best;
    const ll = proj.invert([x, y]);
    if (!ll) return null;
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i], b = f.box;
      if (!f.c || x < b[0][0] || x > b[1][0] || y < b[0][1] || y > b[1][1]) continue;
      if (d3.geoContains(f, ll)) return f.c.code;
    }
    return null;
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; H.audio(); });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect(), code = find(e.clientX - r.left, e.clientY - r.top);
    if (code) guide.go(code);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) return;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, code = find(x, y);
    if (code !== hover) {
      hover = code; canvas.style.cursor = code ? 'pointer' : 'grab';
      const c = H.country(code);
      hovertip.classList.toggle('is-on', !!c);
      if (c) hovertip.innerHTML = H.esc(c.name) + '<b lang="' + (c.hello.lang || 'und') + '">' + H.esc(c.hello.t) + '</b>';
      paint();
    }
    hovertip.style.left = Math.min(W - 160, x) + 'px'; hovertip.style.top = y + 'px';
  });
  canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; hovertip.classList.remove('is-on'); paint(); } });
  $('world').addEventListener('click', () => guide.home());

  /* ---------------------------------------------------------------- the guide */
  guide.on('country', (c, info) => {
    weaveText = info.phrase && info.phrase.id !== 'hello' ? info.phrase.t : null;
    $('index').textContent = 'No. ' + String(alphabet.indexOf(c.code) + 1).padStart(3, '0') + ' / 197';
    document.title = c.hello.t + ' · ' + c.name + ' · Mother Tongue';
    if (!ready) return;
    if (info.via === 'attract' || info.via === 'start') paint(); else flyTo(c, 950);
  });
  // choosing a phrase re-weaves the country with it
  guide.on('phrase', (ph, on) => { if (on && guide.current && ph.country === guide.current.code) { weaveText = ph.id === 'hello' ? null : ph.t; paint(); } });
  guide.on('home', () => home(900));
  guide.keys((e) => {
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    if (e.key === '0' || e.key === 'h') { guide.home(); return true; }
    return false;
  });

  const deep = !!H.fromHash();
  guide.start();
  if (!deep) guide.attract(4800);
  window.addEventListener('resize', resize);
  H.geo('110m').then((geo) => {
    feats = geo.features.filter((f) => f.properties.kind !== 'antarctica');
    feats.forEach((f) => { f.c = H.country(f.properties.code); if (f.c) shape[f.c.code] = f; });
    ready = true;
    resize();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { layerT = null; paint(); if (deep && guide.current) flyTo(guide.current, 0); });
  });
})();
