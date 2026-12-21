/* Next Door: 197 beads joined wherever two countries share a border. Sling your bead across. */
(function () {
  'use strict';
  const H = window.Hello;
  const stage = document.getElementById('stage'), canvas = document.getElementById('sky'), ctx = canvas.getContext('2d');
  const countEl = document.getElementById('count'), how = document.getElementById('how');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHALK = '243,238,221', YELLOW = '#ffd23f';

  /* ---------------------------------------------------------------- the constellation */
  const proj = d3.geoEqualEarth().fitSize([2000, 1000], { type: 'Sphere' });
  const node = {};
  const nodes = H.countries.map((c) => { const p = proj([c.lng, c.lat]); return (node[c.code] = { c: c, x: p[0], y: p[1], links: [] }); });
  for (let pass = 0; pass < 60; pass++) {                      // ease crowded beads apart
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = 13;
      if (d < min) { const push = (min - d) / 2 / d; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push; }
    }
  }
  const edges = [], has = {};
  function link(a, b, sea) {
    const key = a < b ? a + b : b + a;
    if (a === b || has[key]) return;
    has[key] = true;
    edges.push({ a: node[a], b: node[b], sea: !!sea, key: key });
    node[a].links.push(b); node[b].links.push(a);
  }
  H.countries.forEach((c) => c.borders.forEach((b) => { if (node[b]) link(c.code, b, false); }));
  // islands hang on dotted sea threads to their two nearest countries
  H.countries.filter((c) => !node[c.code].links.length).forEach((c) => {
    H.nearest(c.lat, c.lng, 3).filter((n) => n.code !== c.code).slice(0, 2).forEach((n) => link(c.code, n.code, true));
  });
  // and the separate landmasses are tied together by their closest pair, so you can walk the whole world
  for (;;) {
    const comp = {}; let n = 0;
    nodes.forEach((s) => {
      if (comp[s.c.code] != null) return;
      const stack = [s.c.code]; comp[s.c.code] = n;
      while (stack.length) node[stack.pop()].links.forEach((l) => { if (comp[l] == null) { comp[l] = n; stack.push(l); } });
      n++;
    });
    if (n < 2) break;
    let best = null, bd = 1e9;
    nodes.forEach((a) => { if (comp[a.c.code] !== 0) return; nodes.forEach((b) => { if (comp[b.c.code] === 0) return; const d = H.distance(a.c, b.c); if (d < bd) { bd = d; best = [a.c.code, b.c.code]; } }); });
    link(best[0], best[1], true);
  }

  const guide = H.guide({
    // "next" hops to a neighbour you have not met yet
    order: (cur) => { if (!cur) return null; const l = node[cur.code].links, fresh = l.filter((x) => !guide.visited[x]); const pool = fresh.length ? fresh : l; return pool[Math.floor(Math.random() * pool.length)]; },
  });
  window.guide = guide; window.mic = guide.mic;
  H.dock(document.getElementById('dock'), guide, { hints: ['next door', 'Japan', 'thank you', 'surprise me', 'teach me everything'] });
  H.sheet(document.getElementById('sheet'), guide, { near: 0 });
  H.finder(document.getElementById('finder'), guide, { placeholder: 'Find a country' });

  /* ---------------------------------------------------------------- camera and drawing */
  let W = 0, HT = 0, dpr = 1, dirty = true;
  const cam = { x: 1000, y: 500, k: 1 }; let camAnim = null;
  let cur = null, bead = { x: 1000, y: 500 }, beadAnim = null, hover = null, sling = null, pan = null, wide = false;
  const walked = {}; let crossed = 0;

  function resize() {
    const r = stage.getBoundingClientRect();
    W = r.width; HT = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    if (wide) { cam.k = fitK(); } dirty = true;
  }
  const fitK = () => Math.min(W / 2060, HT / 1060);
  const sx = (x) => (x - cam.x) * cam.k + W / 2, sy = (y) => (y - cam.y) * cam.k + HT / 2;
  function moveCam(x, y, k, ms) {
    if (reduce || !ms) { cam.x = x; cam.y = y; cam.k = k; dirty = true; return; }
    camAnim = { fx: cam.x, fy: cam.y, fk: cam.k, x: x, y: y, k: k, t0: performance.now(), ms: ms };
  }
  function frameOn(n, ms) {
    wide = false;
    let reach = 70;
    n.links.forEach((l) => { reach = Math.max(reach, Math.hypot(node[l].x - n.x, node[l].y - n.y)); });
    const k = Math.max(fitK() * 1.6, Math.min(9, Math.min(W, HT) * 0.36 / reach));
    moveCam(n.x, n.y, k, ms);
  }
  function label(n, strong, withHello) {
    const x = sx(n.x), y = sy(n.y), from = cur ? node[cur] : n;
    const right = n === from ? true : n.x >= from.x;
    ctx.textAlign = right ? 'left' : 'right'; ctx.textBaseline = 'middle';
    const tx = x + (right ? 12 : -12);
    ctx.font = (strong ? '700 15px' : '500 13px') + ' "DM Sans", system-ui, sans-serif';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15,59,46,.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(n.c.name, tx, y - (withHello ? 7 : 0));
    ctx.fillStyle = 'rgba(' + CHALK + ',' + (strong ? 1 : 0.92) + ')'; ctx.fillText(n.c.name, tx, y - (withHello ? 7 : 0));
    if (withHello) {
      ctx.font = '400 12.5px "DM Sans", system-ui, sans-serif';
      ctx.strokeText(n.c.hello.t, tx, y + 9);
      ctx.fillStyle = YELLOW; ctx.fillText(n.c.hello.t, tx, y + 9);
    }
  }
  function draw(now) {
    dirty = false;
    if (camAnim) {
      const k = Math.min(1, (now - camAnim.t0) / camAnim.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      cam.x = camAnim.fx + (camAnim.x - camAnim.fx) * e; cam.y = camAnim.fy + (camAnim.y - camAnim.fy) * e;
      cam.k = Math.exp(Math.log(camAnim.fk) + (Math.log(camAnim.k) - Math.log(camAnim.fk)) * e);
      if (k >= 1) camAnim = null; dirty = true;
    }
    if (beadAnim) {
      const k = Math.min(1, (now - beadAnim.t0) / beadAnim.ms), e = 1 - Math.pow(1 - k, 3), over = Math.sin(k * Math.PI) * 0.06;
      bead.x = beadAnim.fx + (beadAnim.x - beadAnim.fx) * (e + over); bead.y = beadAnim.fy + (beadAnim.y - beadAnim.fy) * (e + over);
      if (k >= 1) { beadAnim = null; bead.x = node[cur].x; bead.y = node[cur].y; } dirty = true;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);
    const me = cur ? node[cur] : null;
    const mine = {}; if (me) me.links.forEach((l) => { mine[l] = true; });

    // threads
    edges.forEach((e) => {
      const near = me && (e.a === me || e.b === me), done = walked[e.key];
      ctx.beginPath(); ctx.moveTo(sx(e.a.x), sy(e.a.y)); ctx.lineTo(sx(e.b.x), sy(e.b.y));
      ctx.setLineDash(e.sea ? [2, 5] : []);
      ctx.lineWidth = near ? 1.8 : done ? 1.6 : 1;
      ctx.strokeStyle = done ? 'rgba(255,210,63,' + (near ? 0.95 : 0.6) + ')' : 'rgba(' + CHALK + ',' + (near ? 0.85 : e.sea ? 0.2 : 0.26) + ')';
      ctx.stroke();
    });
    ctx.setLineDash([]);
    // the sling
    if (sling && sling.len > 6) {
      const bx = sx(bead.x), by = sy(bead.y);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sling.x, sling.y); ctx.strokeStyle = 'rgba(255,210,63,.55)'; ctx.lineWidth = 2; ctx.stroke();
      if (sling.to) { const t = node[sling.to]; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sx(t.x), sy(t.y)); ctx.strokeStyle = YELLOW; ctx.lineWidth = 3; ctx.stroke(); }
    }
    // beads
    nodes.forEach((n) => {
      const x = sx(n.x), y = sy(n.y);
      if (x < -20 || y < -20 || x > W + 20 || y > HT + 20) return;
      const nb = mine[n.c.code], seen = guide.visited[n.c.code], target = sling && sling.to === n.c.code;
      ctx.beginPath(); ctx.arc(x, y, target ? 9 : nb ? 5.5 : n === hover ? 5 : cam.k > 2 ? 3 : 2.2, 0, 7);
      ctx.fillStyle = target ? YELLOW : seen ? 'rgba(255,210,63,.9)' : 'rgba(' + CHALK + ',' + (nb ? 1 : 0.7) + ')'; ctx.fill();
    });
    if (me) {
      const x = sx(bead.x), y = sy(bead.y);
      ctx.save(); ctx.shadowColor = 'rgba(255,210,63,.9)'; ctx.shadowBlur = 26;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fillStyle = YELLOW; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, 15 + Math.sin(now / 420) * 2, 0, 7); ctx.strokeStyle = 'rgba(255,210,63,.4)'; ctx.lineWidth = 1; ctx.stroke();
      if (!reduce) dirty = true;
      if (!wide) {
        const few = me.links.length <= 7;
        me.links.forEach((l) => label(node[l], false, few));
        if (!beadAnim) { ctx.textAlign = 'center'; ctx.font = '700 15px "DM Sans", system-ui, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15,59,46,.85)'; ctx.strokeText(me.c.name, x, y - 28); ctx.fillStyle = YELLOW; ctx.fillText(me.c.name, x, y - 28); }
      }
    }
    if (hover && (!me || (hover !== me && !mine[hover.c.code] || wide))) label(hover, true, true);
  }
  function loop(now) { if (dirty || camAnim || beadAnim) draw(now); requestAnimationFrame(loop); }

  /* ---------------------------------------------------------------- hands */
  function at(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function hit(p, reach) {
    let best = null, bd = reach || 20;
    nodes.forEach((n) => { const d = Math.hypot(sx(n.x) - p[0], sy(n.y) - p[1]); if (d < bd) { bd = d; best = n; } });
    return best;
  }
  function aim(p) {                                            // which neighbour is the drag pointing at
    const me = node[cur], bx = sx(bead.x), by = sy(bead.y), dx = p[0] - bx, dy = p[1] - by, len = Math.hypot(dx, dy);
    let best = null, bc = 0.55;
    me.links.forEach((l) => { const t = node[l], tx = sx(t.x) - bx, ty = sy(t.y) - by, c = (dx * tx + dy * ty) / (len * Math.hypot(tx, ty) || 1); if (c > bc) { bc = c; best = l; } });
    return { x: p[0], y: p[1], len: len, to: len > 22 ? best : null };
  }
  canvas.addEventListener('pointerdown', (e) => {
    const p = at(e); canvas.setPointerCapture(e.pointerId); H.audio(); how.classList.add('is-gone');
    if (cur && Math.hypot(sx(bead.x) - p[0], sy(bead.y) - p[1]) < 30) sling = aim(p);
    else pan = { p: p, x: cam.x, y: cam.y, moved: 0 };
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e);
    if (sling) { sling = aim(p); dirty = true; return; }
    if (pan) { pan.moved += Math.abs(e.movementX) + Math.abs(e.movementY); camAnim = null; cam.x = pan.x - (p[0] - pan.p[0]) / cam.k; cam.y = pan.y - (p[1] - pan.p[1]) / cam.k; dirty = true; return; }
    const h = hit(p, 16);
    if (h !== hover) { hover = h; canvas.style.cursor = h ? 'pointer' : 'grab'; dirty = true; }
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = at(e);
    if (sling) { const to = sling.to; sling = null; dirty = true; if (to) guide.go(to, { via: 'hop' }); else guide.repeat(); return; }
    if (pan) { const tap = pan.moved < 6; pan = null; if (tap) { const h = hit(p, 22); if (h) guide.go(h.c.code, { via: node[cur] && node[cur].links.indexOf(h.c.code) >= 0 ? 'hop' : 'click' }); } }
  });
  canvas.addEventListener('pointercancel', () => { sling = null; pan = null; dirty = true; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); camAnim = null;
    const p = at(e), wx = (p[0] - W / 2) / cam.k + cam.x, wy = (p[1] - HT / 2) / cam.k + cam.y;
    cam.k = Math.max(fitK() * 0.9, Math.min(14, cam.k * Math.exp(-e.deltaY * 0.0016)));
    cam.x = wx - (p[0] - W / 2) / cam.k; cam.y = wy - (p[1] - HT / 2) / cam.k; dirty = true;
  }, { passive: false });
  document.getElementById('world').addEventListener('click', () => guide.home());
  guide.keys((e) => {                                           // arrows walk to the neighbour in that direction
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir && cur) {
      e.preventDefault();
      const me = node[cur]; let best = null, bc = 0.3;
      me.links.forEach((l) => { const t = node[l], dx = t.x - me.x, dy = t.y - me.y, c = (dx * dir[0] + dy * dir[1]) / (Math.hypot(dx, dy) || 1); if (c > bc) { bc = c; best = l; } });
      if (best) guide.go(best, { via: 'hop' });
      return true;
    }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  /* ---------------------------------------------------------------- the guide moves the bead */
  guide.on('country', (c, info) => {
    const from = cur ? node[cur] : null, to = node[c.code];
    if (from && from !== to) {
      const key = from.c.code < c.code ? from.c.code + c.code : c.code + from.c.code;
      if (has[key]) { if (!walked[key] && !info.auto) crossed++; walked[key] = true; }
      const d = H.distance(from.c, c);
      if (!info.auto) H.blip({ f: 196 + 700 * Math.max(0, 1 - d / 3500), d: 0.5, v: 0.09, type: 'triangle' });   // a plucked thread: short borders ring higher
      beadAnim = { fx: bead.x, fy: bead.y, x: to.x, y: to.y, t0: performance.now(), ms: reduce ? 1 : has[key] ? 520 : 900 };
    } else { bead.x = to.x; bead.y = to.y; }
    cur = c.code;
    frameOn(to, from ? (has[(from.c.code < c.code ? from.c.code + c.code : c.code + from.c.code)] ? 620 : 1100) : 0);
    const met = Object.keys(guide.visited).length;
    countEl.innerHTML = '<b>' + crossed + '</b>' + (crossed === 1 ? 'border crossed' : 'borders crossed') + '<br>' + met + ' of 197 met';
    document.title = c.hello.t + ' · ' + c.name + ' · Next Door';
    dirty = true;
  });
  guide.on('home', () => { wide = true; moveCam(1000, 500, fitK(), 900); });

  resize();
  window.addEventListener('resize', () => { resize(); if (cur && !wide) frameOn(node[cur], 0); });
  const deep = !!H.fromHash();
  guide.start();
  requestAnimationFrame(loop);
  if (!deep) guide.attract(5200, (c) => { const l = node[c.code].links; return l[Math.floor(Math.random() * l.length)]; });
  document.fonts && document.fonts.ready.then(() => { dirty = true; });
})();
