/* Meridian: the world from above the North Pole as a 24 hour clock face. Noon is at the top and the
   map turns under the hours in real time. One red hand points at a country. */
(function () {
  'use strict';
  const H = window.Hello;
  const stage = document.getElementById('stage'), canvas = document.getElementById('dial'), ctx = canvas.getContext('2d');
  const nowEl = document.getElementById('now');
  const RAD = Math.PI / 180, SOUTH = 148;                 // the dial reaches from the pole to 58 degrees south
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '26,24,20', RED = '#d9381e';

  const guide = H.guide({
    // "next" follows the turning of the Earth: the next country to the west
    order: (cur) => { const i = ring.indexOf(cur ? cur.code : ''); return ring[(i + 1) % ring.length]; },
  });
  window.guide = guide; window.mic = guide.mic;
  const ring = H.countries.slice().sort((a, b) => b.lng - a.lng).map((c) => c.code);
  H.dock(document.getElementById('dock'), guide, { hints: ['Japan', 'good morning in Peru', 'next', 'surprise me', 'teach me everything'] });
  H.sheet(document.getElementById('sheet'), guide);
  H.finder(document.getElementById('finder'), guide, { placeholder: 'Find a country' });

  let W = 0, HT = 0, dpr = 1, cx = 0, cy = 0, RM = 100, RO = 120;
  let sun = H.sun().lng;                                   // longitude where it is solar noon
  let land = null, shapes = {}, feats = [], micro = H.countries.filter((c) => c.micro);
  let selected = null, hover = null, dirty = true;
  const hand = { a: 0, r: 0.5, fromA: 0, fromR: 0.5, toA: 0, toR: 0.5, t0: 0, ms: 0 };

  function resize() {
    const b = stage.getBoundingClientRect();
    W = b.width; HT = b.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    RO = Math.min(W, HT) / 2 - (W < 600 ? 8 : 26);
    RM = RO - (W < 600 ? 30 : 46);
    cx = W / 2; cy = HT / 2;
    dirty = true;
  }
  // dial position of a place: its angle is its solar hour, its distance from the centre its latitude
  const polar = (lng, lat) => ({ a: (lng - sun) * RAD, r: Math.max(0, (90 - lat) / SOUTH) });
  const xy = (a, r) => [cx - r * RM * Math.sin(a), cy - r * RM * Math.cos(a)];
  function inv(x, y) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) / RM;
    if (r > 1.02) return null;
    let lng = Math.atan2(-dx, -dy) / RAD + sun;
    lng = ((lng + 540) % 360) - 180;
    return [lng, 90 - r * SOUTH];
  }

  function build(geo) {
    feats = geo.features.filter((f) => f.properties.kind !== 'antarctica');
    land = new Path2D();
    feats.forEach((f) => {
      const p = new Path2D();
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      polys.forEach((poly) => poly.forEach((ringPts) => {
        ringPts.forEach((pt, i) => {
          const r = (90 - pt[1]) / SOUTH, a = pt[0] * RAD, x = -r * Math.sin(a), y = -r * Math.cos(a);
          if (i) p.lineTo(x, y); else p.moveTo(x, y);
        });
        p.closePath();
      }));
      land.addPath(p);
      f.b = d3.geoBounds(f);
      if (f.properties.code) shapes[f.properties.code] = p;
    });
    dirty = true;
  }
  function find(lng, lat) {
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i], b = f.b;
      if (b[0][0] <= b[1][0] && (lng < b[0][0] || lng > b[1][0] || lat < b[0][1] || lat > b[1][1])) continue;
      if (d3.geoContains(f, [lng, lat])) return f.properties.code;
    }
    return null;
  }
  // the country under a point, or failing that the nearest one on the dial
  function pick(x, y, reach) {
    const ll = inv(x, y);
    if (!ll) return null;
    const hit = find(ll[0], ll[1]);
    if (hit) return hit;
    let best = null, bd = reach || 46;
    H.countries.forEach((c) => {
      const p = polar(c.lng, c.lat), q = xy(p.a, p.r), d = Math.hypot(q[0] - x, q[1] - y);
      if (d < bd) { bd = d; best = c.code; }
    });
    return best;
  }

  /* ---------------------------------------------------------------- drawing */
  function draw(now) {
    dirty = false;
    if (hand.ms) {
      const k = Math.min(1, (now - hand.t0) / hand.ms), e = 1 - Math.pow(1 - k, 3);
      hand.a = hand.fromA + (hand.toA - hand.fromA) * e; hand.r = hand.fromR + (hand.toR - hand.fromR) * e;
      if (k < 1) dirty = true; else hand.ms = 0;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);
    const small = W < 600;

    // night: the lower half of the dial, between the 18 and the 6
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, RM, 0, 7); ctx.clip();
    const night = ctx.createLinearGradient(0, cy - RM * 0.12, 0, cy + RM);
    night.addColorStop(0, 'rgba(' + INK + ',0)'); night.addColorStop(0.35, 'rgba(' + INK + ',.055)'); night.addColorStop(1, 'rgba(' + INK + ',.13)');
    ctx.fillStyle = night; ctx.fillRect(cx - RM, cy - RM, RM * 2, RM * 2);
    ctx.restore();

    // latitude circles and hour lines
    ctx.lineWidth = 1;
    [60, 30, 0, -30].forEach((lat) => {
      ctx.beginPath(); ctx.arc(cx, cy, (90 - lat) / SOUTH * RM, 0, 7);
      ctx.strokeStyle = 'rgba(' + INK + ',' + (lat === 0 ? 0.2 : 0.08) + ')'; ctx.stroke();
    });
    ctx.beginPath();
    for (let h = 0; h < 24; h++) { const a = h * 15 * RAD; ctx.moveTo(cx - 14 * Math.sin(a), cy - 14 * Math.cos(a)); ctx.lineTo(cx - RM * Math.sin(a), cy - RM * Math.cos(a)); }
    ctx.strokeStyle = 'rgba(' + INK + ',.05)'; ctx.stroke();

    // the world, turned to the hour
    if (land) {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(sun * RAD); ctx.scale(RM, RM);
      ctx.fillStyle = 'rgba(255,252,244,.72)'; ctx.fill(land);
      ctx.lineWidth = 0.7 / RM; ctx.strokeStyle = 'rgba(' + INK + ',.5)'; ctx.stroke(land);
      if (hover && hover !== selected && shapes[hover]) { ctx.fillStyle = 'rgba(217,56,30,.2)'; ctx.fill(shapes[hover]); }
      if (selected && shapes[selected]) { ctx.fillStyle = RED; ctx.fill(shapes[selected]); ctx.strokeStyle = RED; ctx.stroke(shapes[selected]); }
      ctx.restore();
    }
    micro.forEach((c) => {
      const p = polar(c.lng, c.lat), q = xy(p.a, p.r), on = c.code === selected;
      ctx.beginPath(); ctx.arc(q[0], q[1], on ? 3.2 : c.code === hover ? 3 : 1.5, 0, 7);
      ctx.fillStyle = on || c.code === hover ? RED : 'rgba(' + INK + ',.6)'; ctx.fill();
    });

    // the rim, the minute track and the 24 hours
    ctx.beginPath(); ctx.arc(cx, cy, RM, 0, 7); ctx.strokeStyle = 'rgba(' + INK + ',.75)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, RO, 0, 7); ctx.strokeStyle = 'rgba(' + INK + ',.22)'; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 96; i++) {
      const a = i * 3.75 * RAD, len = i % 4 === 0 ? 7 : 3;
      ctx.moveTo(cx - (RM + 1) * Math.sin(a), cy - (RM + 1) * Math.cos(a)); ctx.lineTo(cx - (RM + 1 + len) * Math.sin(a), cy - (RM + 1 + len) * Math.cos(a));
    }
    ctx.strokeStyle = 'rgba(' + INK + ',.5)'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let h = 1; h <= 24; h++) {
      if (small && h % 2) continue;
      const a = (h - 12) * 15 * RAD, rr = RM + (small ? 19 : 27), big = h % 6 === 0;
      ctx.font = (big ? '600 ' : '400 ') + (small ? (big ? 15 : 12) : (big ? 22 : 16)) + 'px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = h === 12 ? RED : 'rgba(' + INK + ',' + (big ? 0.95 : 0.62) + ')';
      ctx.fillText(String(h), cx - rr * Math.sin(a), cy - rr * Math.cos(a) + 1);
    }

    // the hand
    const tip = xy(hand.a, 1), bead = xy(hand.a, hand.r), tail = xy(hand.a + Math.PI, 0.06);
    ctx.beginPath(); ctx.moveTo(tail[0], tail[1]); ctx.lineTo(tip[0], tip[1]);
    ctx.strokeStyle = RED; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(bead[0], bead[1], 7, 0, 7); ctx.fillStyle = '#f5f0e4'; ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(bead[0], bead[1], 2.2, 0, 7); ctx.fillStyle = RED; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fillStyle = 'rgb(' + INK + ')'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, 7); ctx.fillStyle = '#f5f0e4'; ctx.fill();

    // the country's name rides beside the bead
    const c = H.country(selected);
    if (c && !hand.ms) {
      const left = bead[0] > cx;
      ctx.font = '500 ' + (small ? 11 : 13) + 'px "Cormorant Garamond", Georgia, serif';
      const text = c.name.toUpperCase().split('').join('\u200a');
      const w = ctx.measureText(text).width + 14, tx = left ? bead[0] - 14 - w : bead[0] + 14;
      ctx.fillStyle = 'rgba(245,240,228,.92)'; ctx.fillRect(tx, bead[1] - 10, w, 20);
      ctx.fillStyle = 'rgb(' + INK + ')'; ctx.textAlign = 'left'; ctx.fillText(text, tx + 7, bead[1] + 1);
    }
  }
  function loop(now) { if (dirty) draw(now); requestAnimationFrame(loop); }

  function pointHand(c, ms) {
    const p = polar(c.lng, c.lat);
    let da = p.a - hand.a;
    da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;       // the short way round
    hand.fromA = hand.a; hand.fromR = hand.r; hand.toA = hand.a + da; hand.toR = p.r;
    hand.t0 = performance.now(); hand.ms = reduce ? 1 : ms;
    dirty = true;
  }

  /* ---------------------------------------------------------------- the line of time above the phrases */
  function part(h) { return h < 5 ? 'the middle of the night' : h < 12 ? 'morning' : h < 14 ? 'midday' : h < 18 ? 'afternoon' : h < 22 ? 'evening' : 'night'; }
  let greet = null;
  function tell(c) {
    const t = H.localTime(c.code);
    greet = H.greetingNow(c.code);
    const morning = greet && greet.id === 'good_morning';
    const word = '<em lang="' + (greet.lang || 'und') + '">' + H.esc(greet.t) + '</em>';
    nowEl.innerHTML = '<b>' + t.text + '</b>in ' + H.esc(c.capital || c.name) + '. ' +
      (morning ? 'It is morning there, so say ' + word + ', good morning.' : 'It is ' + part(t.hours) + ' there. Hello is ' + word + '.');
    nowEl.setAttribute('aria-label', 'Hear it: ' + (greet.r || greet.t));
  }
  nowEl.addEventListener('click', () => { if (greet) guide.say(greet.id); });

  /* ---------------------------------------------------------------- hands */
  let dragging = false;
  function at(e) { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function sweep(e, speak) {
    const p = at(e), code = pick(p[0], p[1], dragging ? 90 : 40);
    if (!code) return;
    if (code !== selected) {
      H.blip({ f: 2400, to: 1700, d: 0.014, v: 0.04, type: 'square' });
      guide.go(code, { speak: false, via: 'hand' });
    }
    if (speak) { const g = H.greetingNow(code); guide.say(g.id); }
  }
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); dragging = true; H.audio(); sweep(e, false); });
  canvas.addEventListener('pointermove', (e) => {
    if (dragging) return sweep(e, false);
    const p = at(e), code = pick(p[0], p[1], 14);
    if (code !== hover) { hover = code; dirty = true; }
  });
  canvas.addEventListener('pointerup', (e) => { if (dragging) { sweep(e, true); dragging = false; } });
  canvas.addEventListener('pointercancel', () => { dragging = false; });
  canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; dirty = true; } });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const i = ring.indexOf(selected), n = ring.length;
    const code = ring[(i + (e.deltaY > 0 ? 1 : -1) + n) % n];
    H.blip({ f: 2400, to: 1700, d: 0.014, v: 0.04, type: 'square' });
    guide.go(code, { speak: false, via: 'hand' });
  }, { passive: false });
  guide.keys((e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {            // north and south along the hand
      e.preventDefault();
      const cur = guide.current, dir = e.key === 'ArrowUp' ? 1 : -1;
      const pool = H.countries.filter((c) => (c.lat - cur.lat) * dir > 1.5);
      if (pool.length) guide.go(pool.reduce((a, b) => (H.distance(cur, a) < H.distance(cur, b) ? a : b)).code);
      return true;
    }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  guide.on('country', (c, info) => {
    selected = c.code;
    pointHand(c, info.via === 'hand' ? 150 : info.via === 'start' ? 1 : 700);
    tell(c);
    document.title = c.hello.t + ' · ' + c.name + ' · Meridian';
  });

  resize();
  window.addEventListener('resize', resize);
  const deep = !!H.fromHash();
  guide.start();
  requestAnimationFrame(loop);
  // left alone, the hand walks west with the day, one country every few seconds
  if (!deep) guide.attract(5000, (cur) => { const i = ring.indexOf(cur.code); return ring[(i + 3 + Math.floor(Math.random() * 9)) % ring.length]; });
  setInterval(() => {                                               // the Earth keeps turning
    sun = H.sun().lng;
    if (guide.current && !hand.ms) { const p = polar(guide.current.lng, guide.current.lat); hand.a = p.a; hand.r = p.r; tell(guide.current); }
    dirty = true;
  }, 30000);
  H.geo('110m').then(build);
  document.fonts && document.fonts.ready.then(() => { dirty = true; });
})();
