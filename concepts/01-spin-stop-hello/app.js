/* Spin, Stop, Hello: a globe with momentum. Whatever lands under the needle says hello. */
(function () {
  'use strict';
  const H = window.Hello;
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('globe');
  const ctx = canvas.getContext('2d');
  const readout = document.getElementById('readout');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAD = Math.PI / 180;

  const guide = H.guide({});
  window.guide = guide; window.mic = guide.mic;
  H.dock(document.getElementById('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'surprise me', 'next', 'teach me everything', 'my turn'] });
  H.sheet(document.getElementById('sheet'), guide);
  H.finder(document.getElementById('finder'), guide, { placeholder: 'Find any of 197 countries' });

  let W = 0, HT = 0, R = 0, cx = 0, cy = 0, dpr = 1;
  const proj = d3.geoOrthographic().clipAngle(90).precision(0.5);
  const path = d3.geoPath(proj, ctx);
  const graticule = d3.geoGraticule10();
  let rot = [-20, -18], vel = [0, 0];
  let world = null, feats = [], shape = {}, micro = H.countries.filter((c) => c.micro);
  let selected = null, under = null, fly = null, dragging = false, spinning = false, hover = null, dirty = true, lastTick = 0;

  function resize() {
    const r = stage.getBoundingClientRect();
    W = r.width; HT = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    const phone = W < 620;
    R = phone ? Math.min(W * 0.62, HT * 0.5) : Math.min(W * 0.46, HT * 0.52);
    cx = W / 2;
    cy = phone ? HT * 0.47 : HT - R * 0.9;
    stage.style.setProperty('--cx', cx + 'px');
    stage.style.setProperty('--cy', cy + 'px');
    dirty = true;
  }

  /* ---------------------------------------------------------------- drawing */
  function draw() {
    dirty = false;
    proj.translate([cx, cy]).scale(R).rotate([rot[0], rot[1], 0]);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);

    // soft halo, then the sea
    const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.25);
    halo.addColorStop(0, 'rgba(120,150,255,.28)'); halo.addColorStop(1, 'rgba(120,150,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, 7); ctx.fill();
    const sea = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.5, R * 0.05, cx, cy, R);
    sea.addColorStop(0, '#4a69ff'); sea.addColorStop(0.6, '#2d4bf0'); sea.addColorStop(1, '#1b2fc0');
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();

    ctx.beginPath(); path(graticule);
    ctx.strokeStyle = 'rgba(255,244,220,.09)'; ctx.lineWidth = 1; ctx.stroke();

    if (world) {
      ctx.beginPath(); path(world);
      ctx.fillStyle = '#fff4dc'; ctx.fill();
      ctx.strokeStyle = 'rgba(35,64,232,.5)'; ctx.lineWidth = 0.7; ctx.stroke();
      const paint = (code, fill) => {
        const f = shape[code];
        if (!f) return;
        ctx.beginPath(); path(f); ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = 'rgba(35,64,232,.5)'; ctx.stroke();
      };
      if (hover && hover !== selected) paint(hover, '#ffd9b0');
      if (under && under !== selected) paint(under, '#ffc2a6');
      if (selected) paint(selected, '#ff5a4e');
    }

    // the 29 countries too small for a shape: dots
    const centre = [-rot[0], -rot[1]];
    micro.forEach((c) => {
      if (d3.geoDistance([c.lng, c.lat], centre) > 1.45) return;
      const p = proj([c.lng, c.lat]);
      const on = c.code === selected, near = c.code === under || c.code === hover;
      ctx.beginPath(); ctx.arc(p[0], p[1], on ? 5.5 : near ? 4.5 : 2.6, 0, 7);
      ctx.fillStyle = on ? '#ff5a4e' : near ? '#ffc2a6' : '#fff4dc'; ctx.fill();
      ctx.strokeStyle = 'rgba(27,47,192,.8)'; ctx.lineWidth = 1; ctx.stroke();
    });

    // shade the rim so it reads as a ball
    const shade = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.55, cx, cy, R);
    shade.addColorStop(0, 'rgba(8,14,90,0)'); shade.addColorStop(1, 'rgba(8,14,90,.42)');
    ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  }

  /* ---------------------------------------------------------------- which country is where */
  function find(lon, lat) {
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i], b = f.b;
      if (b[0][0] <= b[1][0] && (lon < b[0][0] || lon > b[1][0] || lat < b[0][1] || lat > b[1][1])) continue;
      if (d3.geoContains(f, [lon, lat])) return f.properties.code;
    }
    let best = null, bd = 1.8;
    micro.forEach((c) => {
      const d = Math.hypot((c.lng - lon) * Math.cos(lat * RAD), c.lat - lat);
      if (d < bd) { bd = d; best = c.code; }
    });
    return best;
  }
  function label(code) {
    const c = H.country(code);
    readout.textContent = c ? c.flag + ' ' + c.name : '';
  }
  function tick() {
    const now = performance.now();
    if (now - lastTick < 45) return;
    lastTick = now;
    H.blip({ f: 1500, to: 900, d: 0.03, v: 0.035, type: 'square' });
    stage.classList.add('is-ticking');
    setTimeout(() => stage.classList.remove('is-ticking'), 70);
  }

  /* ---------------------------------------------------------------- motion */
  function target(c) { return [-c.lng, Math.max(-62, Math.min(62, -c.lat))]; }
  function flyTo(c, ms, done) {
    const to = target(c);
    let dl = ((to[0] - rot[0] + 540) % 360) - 180;
    vel = [0, 0]; spinning = false; stage.classList.remove('is-spinning');
    if (reduce || !ms) { rot = to; fly = null; dirty = true; if (done) done(); return; }
    fly = { from: rot.slice(), dl: dl, dp: to[1] - rot[1], t0: performance.now(), ms: ms, done: done };
  }
  function settle() {
    spinning = false; stage.classList.remove('is-spinning');
    const lon = -rot[0], lat = -rot[1];
    const code = find(lon, lat) || H.nearest(lat, ((lon + 540) % 360) - 180).code;
    const c = H.country(code);
    under = null;
    H.blip({ f: 220, to: 120, d: 0.12, v: 0.09 });
    flyTo(c, 520, () => guide.go(c.code, { intro: true, via: 'spin' }));
  }
  function spin() {
    fly = null;
    const dir = Math.random() < 0.5 ? -1 : 1;
    vel = [dir * (9 + Math.random() * 7), (Math.random() - 0.5) * 2.4];
    spinning = true; stage.classList.add('is-spinning');
    H.stop();
  }

  function frame(now) {
    if (fly) {
      const k = Math.min(1, (now - fly.t0) / fly.ms), e = 1 - Math.pow(1 - k, 3);
      rot = [fly.from[0] + fly.dl * e, fly.from[1] + fly.dp * e];
      dirty = true;
      if (k >= 1) { const done = fly.done; fly = null; if (done) done(); }
    } else if (!dragging && (Math.abs(vel[0]) > 0.001 || Math.abs(vel[1]) > 0.001)) {
      rot[0] += vel[0];
      rot[1] = Math.max(-62, Math.min(62, rot[1] + vel[1]));
      vel[0] *= 0.974; vel[1] *= 0.93;
      dirty = true;
      const code = find(-rot[0], -rot[1]);
      if (code && code !== under) { under = code; label(code); tick(); }
      if (Math.abs(vel[0]) < 0.07 && Math.abs(vel[1]) < 0.07) { vel = [0, 0]; if (spinning) settle(); }
    }
    if (dirty) draw();
    requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------------- hands */
  let last = null, trail = [], moved = 0;
  function local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener('pointerdown', (e) => {
    const p = local(e);
    if (Math.hypot(p[0] - cx, p[1] - cy) > R * 1.08) return;
    canvas.setPointerCapture(e.pointerId);
    dragging = true; fly = null; vel = [0, 0]; moved = 0; last = p; trail = [{ p: p, t: performance.now() }];
    canvas.classList.add('is-dragging');
    H.audio();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    if (!dragging) {
      const ll = Math.hypot(p[0] - cx, p[1] - cy) < R ? proj.invert(p) : null;
      const code = ll ? find(ll[0], ll[1]) : null;
      if (code !== hover) { hover = code; dirty = true; canvas.title = code ? H.country(code).name : ''; }
      return;
    }
    const k = 57.3 / R;
    const dx = p[0] - last[0], dy = p[1] - last[1];
    moved += Math.abs(dx) + Math.abs(dy);
    rot[0] += dx * k; rot[1] = Math.max(-62, Math.min(62, rot[1] - dy * k));
    last = p; trail.push({ p: p, t: performance.now() });
    if (trail.length > 6) trail.shift();
    const code = find(-rot[0], -rot[1]);
    if (code && code !== under) { under = code; label(code); if (moved > 8) tick(); }
    dirty = true;
  });
  function release(e) {
    if (!dragging) return;
    dragging = false; canvas.classList.remove('is-dragging');
    const p = local(e);
    if (moved < 6) {                       // a tap: go to the country under the finger
      const ll = proj.invert(p), code = ll && find(ll[0], ll[1]);
      under = null;
      if (code) guide.go(code);
      else label(selected);
      return;
    }
    const a = trail[0], b = trail[trail.length - 1], dt = Math.max(16, b.t - a.t), k = 57.3 / R;
    vel = [(b.p[0] - a.p[0]) / dt * 16.7 * k, -(b.p[1] - a.p[1]) / dt * 16.7 * k];
    if (performance.now() - b.t > 90) vel = [0, 0];
    vel[0] = Math.max(-22, Math.min(22, vel[0])); vel[1] = Math.max(-6, Math.min(6, vel[1]));
    spinning = true;
    if (Math.abs(vel[0]) > 1.5) stage.classList.add('is-spinning');
    if (Math.abs(vel[0]) < 0.07 && Math.abs(vel[1]) < 0.07) settle();
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; dirty = true; } });
  let wheelT = null;
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    fly = null; vel = [0, 0];
    rot[0] -= (e.deltaX + e.deltaY) * 0.12;
    const code = find(-rot[0], -rot[1]);
    if (code && code !== under) { under = code; label(code); tick(); }
    dirty = true;
    clearTimeout(wheelT); wheelT = setTimeout(settle, 280);
  }, { passive: false });
  document.getElementById('spin').addEventListener('click', spin);

  guide.keys((e) => {
    if (e.key === ' ' || e.key === 'Enter') { if (e.target === document.body) { e.preventDefault(); spin(); return true; } }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); spin(); return true; }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  /* ---------------------------------------------------------------- the guide moves the globe */
  guide.on('country', (c, info) => {
    selected = c.code; under = null; label(c.code);
    document.title = c.hello.t + ' · ' + c.name + ' · How do you say hello?';
    if (info.via === 'spin') { dirty = true; return; }
    // voice, search, random: travel there. "Surprise me" gets an extra turn of the globe for the fun of it.
    const extra = info.via === 'random' && !reduce ? 360 * (Math.random() < 0.5 ? -1 : 1) : 0;
    flyTo(c, info.via === 'start' ? 0 : extra ? 1700 : 950);
    if (extra && fly) { fly.dl += extra; stage.classList.add('is-spinning'); setTimeout(() => stage.classList.remove('is-spinning'), 1700); }
  });
  guide.on('home', () => { selected = null; label(null); dirty = true; });

  /* ---------------------------------------------------------------- go */
  resize();
  window.addEventListener('resize', resize);
  const deep = !!H.fromHash();
  guide.start();
  requestAnimationFrame(frame);
  if (!deep) guide.attract(5200);
  H.geo('110m').then((geo) => {
    feats = geo.features.filter((f) => f.properties.kind !== 'antarctica');
    feats.forEach((f) => { f.b = d3.geoBounds(f); if (f.properties.code) shape[f.properties.code] = f; });
    world = { type: 'FeatureCollection', features: geo.features };
    dirty = true;
  });
})();
