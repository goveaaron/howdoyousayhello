/* World Band: 197 stations in a row from west to east. Tune through the static until a hello locks in. */
(function () {
  'use strict';
  const H = window.Hello;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement, canvas = $('band'), ctx = canvas.getContext('2d'), knob = $('knob'), drawer = $('drawer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRESETS = ['hello', 'thank_you', 'please', 'goodbye', 'one_coffee', 'how_much', 'cheers', 'yes', 'no'];
  const LABELS = { US: 1, MX: 1, BR: 1, AR: 1, GB: 1, NG: 1, EG: 1, ZA: 1, RU: 1, IN: 1, CN: 1, JP: 1, AU: 1, NZ: 1, IS: 1, KE: 1, TH: 1 };

  // the dial: every country is a station, in order of longitude
  const stations = H.countries.slice().sort((a, b) => a.lng - b.lng || b.lat - a.lat);
  const index = {}; stations.forEach((c, i) => { index[c.code] = i; });
  const N = stations.length;

  const guide = H.guide({ order: (cur) => stations[((cur ? index[cur.code] : 0) + 1) % N].code });   // "next" is the next station east
  window.guide = guide; window.mic = guide.mic;
  H.dock($('dock'), guide, { hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything'], label: 'Talk' });
  H.sheet($('sheet'), guide);
  H.finder($('finder'), guide, { placeholder: 'find a station' });

  let pos = 0, goal = null, tuned = -1, locked = false, dragging = false, shown = null, shownCountry = null, scanning = null;
  let W = 0, HT = 0, dpr = 1, land = null, dirty = true, knobAngle = 0;

  /* ---------------------------------------------------------------- static and the tuning whistle */
  let ac = null, noiseGain = null, osc = null, oscGain = null, quiet = null;
  function audio() {
    if (ac) return;
    ac = H.audio();
    if (!ac) return;
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.5;
    noiseGain = ac.createGain(); noiseGain.gain.value = 0;
    src.connect(bp).connect(noiseGain).connect(ac.destination); src.start();
    osc = ac.createOscillator(); osc.type = 'sine'; oscGain = ac.createGain(); oscGain.gain.value = 0;
    osc.connect(oscGain).connect(ac.destination); osc.start();
  }
  function hiss(level, off) {
    if (!ac || !noiseGain) return;
    const t = ac.currentTime;
    noiseGain.gain.setTargetAtTime(level * 0.05, t, 0.04);
    oscGain.gain.setTargetAtTime(level * 0.008, t, 0.04);
    osc.frequency.setTargetAtTime(380 + off * 2600, t, 0.03);
    clearTimeout(quiet);
    if (level > 0) quiet = setTimeout(() => hiss(0, 0), 600);
  }

  /* ---------------------------------------------------------------- the screen */
  function freq(c) { return Math.abs(c.lng).toFixed(1) + '° ' + (c.lng < 0 ? 'W' : 'E'); }
  function show(ph, c) {
    shown = ph; shownCountry = c;
    $('sFlag').textContent = c.flag; $('sName').textContent = c.name; $('sFreq').textContent = freq(c);
    $('sTime').textContent = c.tz ? H.localTime(c.code).text + ' there' : '';
    $('sEn').textContent = ph.id === 'local' ? 'Only in ' + c.name : ph.en.replace(' ...', '') + (ph.lang !== c.langs[0] ? ' · ' + ph.langName.split(' (')[0] : '');
    const w = $('sWord');
    w.textContent = ph.t; w.lang = ph.lang || 'und'; w.dir = ph.dir; w.classList.toggle('is-long', Array.from(ph.t).length > 12);
    $('sR').textContent = ph.r || ''; $('sP').textContent = ph.p || '';
    const g = H.gestures[c.gesture], tip = '<b>' + g.emoji + ' ' + H.esc(g.label.split(' (')[0]) + '.</b> ' + H.esc(c.tip);
    $('sTip').innerHTML = ph.id === 'local' ? H.esc(ph.means) : ph.id === 'hello' ? tip : (ph.n ? H.esc(ph.n) : tip);
    $('presets').querySelectorAll('[data-phrase]').forEach((b) => b.classList.toggle('is-on', b.dataset.phrase === ph.id));
  }
  function drawPresets(c, lang) {
    $('presets').innerHTML = PRESETS.map((id) => { const p = H.phraseList.find((x) => x.id === id); return '<button type="button" data-phrase="' + id + '"' + (guide.phrase(id) ? '' : ' disabled') + '>' + H.esc(p.en.replace(', please', '').replace('?', '').replace('!', '')) + '</button>'; }).join('') +
      '<span class="gap"></span><button type="button" class="hot" data-act="tour">Teach me all</button><button type="button" data-act="practice">My turn</button><button type="button" data-act="slower">Slower</button><button type="button" data-act="more">All phrases</button>';
    $('sLangs').innerHTML = c.langs.length > 1 ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === lang ? 'is-on' : '') + '">' + H.esc(H.language(id).name.split(' (')[0]) + '</button>').join('') : '';
  }
  $('presets').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.phrase) guide.say(b.dataset.phrase);
    else if (b.dataset.act === 'more') openDrawer(true);
    else guide[b.dataset.act]();
  });
  $('sLangs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) guide.setLang(b.dataset.lang); });
  $('sWord').addEventListener('click', () => guide.repeat());

  /* ---------------------------------------------------------------- tuning */
  function signal() { return Math.max(0, 1 - Math.abs(pos - Math.round(pos)) * 2.4); }
  function setPos(p, noisy) {
    pos = Math.max(0, Math.min(N - 1, p));
    const near = Math.round(pos), sig = signal();
    root.style.setProperty('--sig', sig.toFixed(3));
    if (near !== tuned) {                                          // a new station is coming through the static
      tuned = near;
      const c = stations[near];
      show(H.hello(c.code), c);
      canvas.setAttribute('aria-valuenow', near + 1); canvas.setAttribute('aria-valuetext', c.name + ': ' + (c.hello.r || c.hello.t));
    }
    if (noisy) hiss(1 - sig * sig, Math.abs(pos - near));
    locked = false; $('lockLamp').textContent = 'Tuning'; $('lockLamp').classList.remove('is-on');
    dirty = true;
  }
  function lock(speak) {                                           // settle on the nearest station and let it speak
    const i = Math.round(pos), c = stations[i];
    pos = i; root.style.setProperty('--sig', 1); hiss(0, 0);
    locked = true; $('lockLamp').textContent = 'Locked'; $('lockLamp').classList.add('is-on');
    dirty = true;
    if (!guide.current || guide.current.code !== c.code || speak) guide.go(c.code, { via: 'dial', speak: speak !== false });
  }
  function tuneTo(i, done) {                                       // travel across the band to a station
    goal = { from: pos, to: i, t0: performance.now(), ms: reduce ? 1 : Math.min(1500, 420 + Math.abs(i - pos) * 14), done: done };
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    W = r.width; HT = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HT * dpr);
    dirty = true;
  }
  const PAD = 26;
  const xOf = (i) => PAD + (i / (N - 1)) * (W - PAD * 2);
  const mapX = (lng) => PAD + ((lng + 180) / 360) * (W - PAD * 2);
  const mapY = (lat, mh) => 10 + ((78 - lat) / 136) * (mh - 14);
  function draw(now) {
    if (goal) {
      const k = Math.min(1, (now - goal.t0) / goal.ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setPos(goal.from + (goal.to - goal.from) * e, k < 1);
      if (k >= 1) { const done = goal.done; goal = null; lock(false); if (done) done(); }
    }
    if (!dirty) return;
    dirty = false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HT);
    const scaleH = 46, mh = HT - scaleH, cur = stations[Math.round(pos)], sig = signal();
    // the world, glowing through the glass
    if (land) {
      ctx.beginPath();
      land.forEach((ring) => { let px = null; ring.forEach((p) => { const x = mapX(p[0]), y = mapY(p[1], mh); if (px != null && Math.abs(p[0] - px) < 170) ctx.lineTo(x, y); else ctx.moveTo(x, y); px = p[0]; }); });
      ctx.fillStyle = 'rgba(255,159,28,.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,90,.34)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
    stations.forEach((c) => {
      const on = c === cur, seen = guide.visited[c.code];
      ctx.beginPath(); ctx.arc(mapX(c.lng), mapY(c.lat, mh), on ? 2.4 : 1.4, 0, 7);
      ctx.fillStyle = on ? '#fff3d6' : seen ? 'rgba(255,205,120,.95)' : 'rgba(255,170,60,.55)'; ctx.fill();
    });
    // the scale: one tick per station
    ctx.beginPath(); ctx.moveTo(PAD, mh + 0.5); ctx.lineTo(W - PAD, mh + 0.5); ctx.strokeStyle = 'rgba(255,190,90,.5)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '10px "Share Tech Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    let lastLabel = -99;
    stations.forEach((c, i) => {
      const x = Math.round(xOf(i)) + 0.5, big = LABELS[c.code];
      ctx.beginPath(); ctx.moveTo(x, mh + 1); ctx.lineTo(x, mh + (big ? 15 : 8));
      ctx.strokeStyle = 'rgba(255,205,120,' + (big ? 0.95 : 0.5) + ')'; ctx.stroke();
      if (big && W > 700 && x - lastLabel > 30) { lastLabel = x; ctx.fillStyle = 'rgba(255,205,120,.85)'; ctx.fillText(c.code, x, mh + 19); }
    });
    // the needle, and the string from the dial up to the country it has found
    const nx = xOf(pos), cx = mapX(cur.lng), cy = mapY(cur.lat, mh);
    ctx.beginPath(); ctx.moveTo(nx, HT - 4); ctx.lineTo(nx, mh + 2); ctx.strokeStyle = '#ff4b3e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx, mh + 2); ctx.lineTo(cx, cy); ctx.strokeStyle = 'rgba(255,75,62,' + (0.25 + sig * 0.6) + ')'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 5 + sig * 5, 0, 7); ctx.strokeStyle = 'rgba(255,243,214,' + (0.3 + sig * 0.6) + ')'; ctx.lineWidth = 1.2; ctx.stroke();
    if (sig > 0.5) { ctx.save(); ctx.shadowColor = 'rgba(255,220,150,.9)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, 7); ctx.fillStyle = '#fff3d6'; ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.moveTo(nx - 6, HT - 4); ctx.lineTo(nx + 6, HT - 4); ctx.lineTo(nx, HT - 12); ctx.closePath(); ctx.fillStyle = '#ff4b3e'; ctx.fill();
    knob.style.transform = 'rotate(' + knobAngle + 'deg)';
  }
  function loop(now) { draw(now); requestAnimationFrame(loop); }

  /* ---------------------------------------------------------------- hands on the dial */
  function stopScan() { if (scanning) { clearInterval(scanning); scanning = null; $('scan').classList.remove('is-on'); } }
  function local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  canvas.addEventListener('pointerdown', (e) => {
    audio(); stopScan(); canvas.setPointerCapture(e.pointerId); goal = null;
    const p = local(e);
    if (p[1] < HT - 46) {                                          // on the map: go to the country nearest the finger
      let best = 0, bd = 1e9;
      stations.forEach((c, i) => { const d = Math.hypot(mapX(c.lng) - p[0], mapY(c.lat, HT - 46) - p[1]); if (d < bd) { bd = d; best = i; } });
      tuneTo(best, () => guide.go(stations[best].code, { via: 'dial' }));
      return;
    }
    dragging = true; H.stop();
    setPos(((p[0] - PAD) / (W - PAD * 2)) * (N - 1), true);
  });
  canvas.addEventListener('pointermove', (e) => { if (dragging) { const p = local(e); setPos(((p[0] - PAD) / (W - PAD * 2)) * (N - 1), true); knobAngle = pos * 26; } });
  const release = () => { if (dragging) { dragging = false; lock(true); } };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); audio(); stopScan(); goal = null; setPos(pos + (e.deltaY + e.deltaX) * 0.004, true); knobAngle = pos * 26; clearTimeout(canvas._w); canvas._w = setTimeout(() => lock(true), 320); }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); seek(e.key === 'ArrowRight' ? 1 : -1); }
  });
  // the knob: fine tuning, about fourteen stations to a full turn
  (function () {
    let last = null;
    const ang = (e) => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    knob.addEventListener('pointerdown', (e) => { audio(); stopScan(); knob.setPointerCapture(e.pointerId); last = ang(e); goal = null; dragging = true; H.stop(); });
    knob.addEventListener('pointermove', (e) => {
      if (last == null) return;
      let d = ang(e) - last; if (d > 180) d -= 360; if (d < -180) d += 360;
      last = ang(e); knobAngle += d; setPos(pos + d / 26, true);
    });
    const up = () => { if (last != null) { last = null; dragging = false; lock(true); } };
    knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
  })();
  function seek(dir) { audio(); stopScan(); const i = (Math.round(pos) + dir + N) % N; tuneTo(i, () => guide.go(stations[i].code, { via: 'dial' })); knobAngle += dir * 26; }
  $('seekFwd').addEventListener('click', () => seek(1));
  $('seekBack').addEventListener('click', () => seek(-1));
  $('scan').addEventListener('click', () => {                      // hands-off: drift east, pausing at a station every few seconds
    if (scanning) return stopScan();
    audio(); $('scan').classList.add('is-on');
    const hop = () => { const i = (Math.round(pos) + 2 + Math.floor(Math.random() * 6)) % N; tuneTo(i, () => guide.go(stations[i].code, { via: 'dial', intro: true })); };
    hop(); scanning = setInterval(hop, 6500);
  });

  function openDrawer(open) {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.toggle('is-open', open));
    if (!open) setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 360);
  }
  $('drawerX').addEventListener('click', () => openDrawer(false));

  /* ---------------------------------------------------------------- the guide tunes the radio */
  guide.on('country', (c, info) => {
    drawPresets(c, info.lang);
    const i = index[c.code];
    if (info.via === 'dial' || info.via === 'start') { pos = i; tuned = i; root.style.setProperty('--sig', 1); locked = true; $('lockLamp').textContent = 'Locked'; $('lockLamp').classList.add('is-on'); show(info.phrase, c); dirty = true; }
    else { if (info.via !== 'attract') audio(); tuneTo(i, () => show(guide.last || info.phrase, c)); }
    knobAngle = i * 26;
    document.title = c.hello.t + ' · ' + c.name + ' · World Band';
  });
  guide.on('phrase', (ph, on) => { if (on && guide.current && !goal) show(ph, guide.current); });
  guide.on('mic', () => stopScan());
  guide.keys((e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) { openDrawer(false); return true; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(e.key === 'ArrowRight' ? 1 : -1); return true; }
    if (e.key === '/') { e.preventDefault(); document.querySelector('.hf-input').focus(); return true; }
    return false;
  });

  resize();
  window.addEventListener('resize', resize);
  const deep = !!H.fromHash();
  guide.start();
  requestAnimationFrame(loop);
  if (!deep) guide.attract(6200, (cur) => stations[(index[cur.code] + 3 + Math.floor(Math.random() * 8)) % N].code);
  H.geo('110m').then((geo) => {
    land = [];
    geo.features.forEach((f) => {
      if (f.properties.kind === 'antarctica') return;
      (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).forEach((poly) => land.push(poly[0]));
    });
    dirty = true;
  });
  document.fonts && document.fonts.ready.then(() => { dirty = true; });
})();
