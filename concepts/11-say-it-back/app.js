/* Say It Back.
   One country at a time: one flat colour, its name in big white letters, its phrases underneath.
   The site says a phrase, you say it back out loud, and only when it has heard you does it move
   down to the next one. Countries run in alphabetical order along the top: scroll, drag, swipe or
   use the arrow keys. Top right: the language you speak, and a flat map of the world to pick from. */
(function () {
  'use strict';
  const H = window.Hello, UI = window.SAY_UI || { en: {} };
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const short = (name) => String(name || '').split(' (')[0];
  const gap = (s) => String(s || '').replace(/\s*\.\.\.\s*/g, ' … ').trim();
  const strip = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const START = 'JP';                       // where a first-time visitor lands
  const PASS = 0.44, PASS_EARLY = 0.72;     // how close a heard phrase must be: when you stop talking, and while you are still talking
  // the basics, in the order they are taught
  const ORDER = ['hello', 'thank_you', 'goodbye', 'my_name_is', 'how_are_you', 'nice_to_meet_you', 'please', 'youre_welcome', 'yes', 'no',
    'excuse_me', 'sorry', 'good_morning', 'id_like_this', 'one_coffee', 'how_much', 'the_bill', 'delicious', 'cheers',
    'speak_english', 'dont_understand', 'where_toilet', 'help'];
  const N = H.countries.length;

  /* ---------------------------------------------------------------- a colour for every country */
  function linear(L, C, hue) {              // OKLCH to linear sRGB
    const h = hue * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
    const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }
  function oklchHex(L, hue) {
    for (;;) {
      let lo = 0, hi = 0.37;
      for (let n = 0; n < 18; n++) { const mid = (lo + hi) / 2; if (linear(L, mid, hue).every((v) => v >= -0.0005 && v <= 1.0005)) lo = mid; else hi = mid; }
      const c = linear(L, lo, hue).map((v) => clamp(v, 0, 1));
      const Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      if (1.05 / (Y + 0.05) >= 3.0 || L < 0.4) {
        return '#' + c.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)).toString(16).padStart(2, '0')).join('');
      }
      L -= 0.01;
    }
  }
  function colourFor(c) {
    // Rich 2D horizontal + vertical gradient: west-to-east sweeps from emerald/teal/blue through
    // cobalt/violet/magenta into crimson/orange/marigold/gold, while north-to-south shifts hue and lightness.
    // Muddy olive/chartreuse (83..148) is avoided so white type always pops clearly.
    if (c.code === START) return oklchHex(0.66, 40.95);
    const tx = clamp((c.lng + 150) / 315, 0, 1);
    const ty = clamp((65 - c.lat) / 115, 0, 1);
    const hue = (152 + tx * 238 + ty * 54) % 360;
    const safeHue = hue > 64 && hue < 148 ? (hue < 106 ? 64 : 148) : hue;
    let L = 0.57 + (1 - ty) * 0.07;
    if (safeHue >= 15 && safeHue <= 64) L = Math.max(L, 0.66); // keep oranges and marigolds bright, avoid mustard-olive
    return oklchHex(L, safeHue);
  }
  // A country keeps its colour whatever language the names are shown in.
  const colourOf = {};
  H.countries.forEach((c) => { colourOf[c.code] = colourFor(c); });
  // The darker tone of a colour, as a solid, so letters that touch do not show seams the way see-through ink would.
  const shade = (hex, k) => '#' + [1, 3, 5].map((n) => Math.round(parseInt(hex.substr(n, 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
  let lastPaint = 0, paintT = 0;
  function paint(code) {
    clearTimeout(paintT); paintT = 0;
    lastPaint = performance.now();
    const hex = colourOf[code];
    root.style.setProperty('--bg', hex);
    root.style.setProperty('--ghost', shade(hex, 0.27));
    root.style.setProperty('--ghost2', shade(hex, 0.42));
    theme.setAttribute('content', hex);
  }
  function paintSoon(code) {
    const gapMs = 110, waitMs = gapMs - (performance.now() - lastPaint);
    if (waitMs <= 0) { paint(code); return; }
    clearTimeout(paintT);
    paintT = setTimeout(() => paint(list[idx].code), waitMs);
  }

  /* ---------------------------------------------------------------- state */
  let list = [], at = {}, label = {};       // the countries in the visitor's alphabetical order, and their names in the visitor's language
  let names = [], firstOf = {};
  let idx = 0, aim = 0, lang = null, rows = [], rowEls = [], endEl = null, cur = -1;
  let run = false, hearing = false, denied = false, fake = false, token = 0, phase = 'idle', dirty = false;
  let locked = true;                        // true while names are being measured: the strip may not pick a country by itself
  let view = 'main';                        // 'main', 'map', 'picker' or 'finder'
  let store = {};
  try { store = JSON.parse(localStorage.getItem('hello.sayitback') || '{}') || {}; } catch (e) { /* private mode */ }
  store.done = store.done || {};
  const save = () => { try { localStorage.setItem('hello.sayitback', JSON.stringify(store)); } catch (e) { /* private mode */ } };

  const ticker = $('ticker'), track = $('track'), azEl = $('az'), langEl = $('lang'), listEl = $('list'), capEl = $('cap'), theme = $('theme');
  const caption = (text) => { capEl.textContent = text || ''; };
  const setPhase = (p) => { phase = p; root.dataset.phase = p; };

  /* ---------------------------------------------------------------- the language the visitor speaks */
  const canFrom = (id) => !!H.languages[id] && Object.keys(H.languages[id].phrases).length >= 16;
  let from = 'en', fromTag = 'en', regions = null, tongues = null;
  const t = (key) => (UI[from] && UI[from][key]) || UI.en[key] || key;
  function guessFrom() {                    // the browser's own language, if we have it
    const wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (let i = 0; i < wanted.length; i++) {
      const tag = String(wanted[i]).toLowerCase(), two = tag.split('-')[0];
      const id = /^zh-(tw|hk|mo|hant)/.test(tag) ? 'zht' : tag === 'pt-br' ? 'ptb' : two === 'nb' || two === 'nn' ? 'no' : two === 'fil' ? 'tl' : two === 'iw' ? 'he' : two;
      if (canFrom(id)) return id;
    }
    return 'en';
  }
  const guessed = guessFrom();
  function useFrom(id) {
    from = canFrom(id) ? id : 'en';
    const L = H.language(from);
    fromTag = L.bcp47;
    regions = tongues = null;
    if (from !== 'en' && window.Intl && Intl.DisplayNames) {      // the browser knows country and language names in most languages
      try {
        if (Intl.DisplayNames.supportedLocalesOf([fromTag]).length) {
          regions = new Intl.DisplayNames([fromTag], { type: 'region' });
          tongues = new Intl.DisplayNames([fromTag], { type: 'language' });
        }
      } catch (e) { /* names stay in English */ }
    }
    root.lang = fromTag;
    // tight letter-spacing suits Latin, Cyrillic and Greek; joined and stacked scripts need their letters left alone
    root.dataset.type = L.latin || /^(ru|uk|be|bg|sr|mk|kk|ky|tg|mn|el)$/.test(from) ? 'tight' : 'plain';
  }
  function localName(c) {
    if (!regions) return c.name;
    try { const n = regions.of(c.code); if (n && n !== c.code) return n.replace(/\s*[（(][^）)]*[）)]\s*$/, '') || n; } catch (e) { /* fall through */ }
    return c.name;
  }
  function langName(id) {
    const L = H.language(id), en = short(L.name);
    if (!tongues) return en;
    try {
      const tag = { zh: 'zh-Hans', zht: 'zh-Hant', yue: 'yue', ptb: 'pt-BR' }[id] || L.bcp47.split('-')[0], n = tongues.of(tag);
      if (n && n.toLowerCase() !== tag.toLowerCase()) return n;
    } catch (e) { /* fall through */ }
    return en;
  }
  // A phrase in the visitor's own language: what goes on "our" side of the page.
  function meaning(ph) {
    const src = from === 'en' ? null : H.language(from).phrases[ph.id];
    return src ? { text: gap(src.t), lang: from, dir: H.language(from).dir } : { text: gap(ph.en), lang: 'en', dir: 'ltr' };
  }
  const initial = (c) => Array.from(label[c.code].normalize('NFD'))[0].toLocaleUpperCase();
  // The strip of names, in the alphabetical order of the visitor's language.
  function buildStrip() {
    label = {};
    H.countries.forEach((c) => { label[c.code] = localName(c); });
    let cmp;
    try { cmp = new Intl.Collator(from === 'en' ? 'en' : fromTag).compare; } catch (e) { cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0); }
    list = H.countries.slice().sort((a, b) => cmp(label[a.code], label[b.code]));
    at = {};
    list.forEach((c, i) => { at[c.code] = i; });
    track.innerHTML = list.map((c, i) => '<button type="button" class="name" data-i="' + i + '" data-name="' + esc(label[c.code]) + '" tabindex="-1">' + esc(label[c.code]) + '</button>').join('');
    names = Array.from(track.children);
    firstOf = {};
    list.forEach((c, i) => { const ch = initial(c); if (firstOf[ch] == null) firstOf[ch] = i; });
    const letters = Object.keys(firstOf);
    azEl.hidden = letters.length > 34;        // an alphabet makes a row of letters; a few hundred characters do not
    azEl.innerHTML = azEl.hidden ? '' : letters.map((ch) => '<button type="button" translate="no" class="notranslate" data-l="' + esc(ch) + '">' + esc(ch) + '</button>').join('');
  }
  function words() {                        // the few words of interface, in the visitor's language
    $('goLabel').textContent = run ? t('pause') : t('start');
    $('again').textContent = t('again');
    $('skip').textContent = t('next');
    $('pickTitle').textContent = t('speak');
    $('findTitle').textContent = (UI[from] && UI[from].find) || 'Find';
    $('mapHint').textContent = t('pick');
    $('langBtnLabel').textContent = H.language(from).endonym;
  }

  /* ---------------------------------------------------------------- sound */
  let ac = null, audioPrimed = false, celebrations = 0;
  function unlockAudio() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      if (!audioPrimed) {
        audioPrimed = true;
        const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource();
        s.buffer = b; s.connect(ac.destination); s.start(0);
      }
    } catch (e) { /* audio not available */ }
    if (H && H.unlockSpeech) H.unlockSpeech();
  }
  ['pointerdown', 'touchend', 'touchstart', 'keydown', 'click', 'wheel'].forEach((ev) => window.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
  function audio() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    } catch (e) { return null; }
  }
  function blip(f, to, d, v, type) {
    const a = audio();
    if (!a || a.state !== 'running') return;
    const at0 = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, at0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at0 + d);
    g.gain.setValueAtTime(0.0001, at0); g.gain.exponentialRampToValueAtTime(v, at0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at0 + d);
    o.connect(g).connect(a.destination); o.start(at0); o.stop(at0 + d + 0.02);
  }
  function clickSound(a) {
    const at0 = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1400, at0);
    o.frequency.exponentialRampToValueAtTime(520, at0 + 0.028);
    g.gain.setValueAtTime(0.0001, at0);
    g.gain.exponentialRampToValueAtTime(0.16, at0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at0 + 0.028);
    o.connect(g).connect(a.destination);
    o.start(at0);
    o.stop(at0 + 0.04);
  }
  function softClickSound(a) {
    const at0 = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(2100, at0);
    o.frequency.exponentialRampToValueAtTime(1150, at0 + 0.018);
    g.gain.setValueAtTime(0.0001, at0);
    g.gain.exponentialRampToValueAtTime(0.075, at0 + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at0 + 0.018);
    o.connect(g).connect(a.destination);
    o.start(at0);
    o.stop(at0 + 0.03);
  }
  let lastTick = 0, lastSoftTick = 0;
  function tick() {
    const now = performance.now();
    if (now - lastTick < 28) return;
    lastTick = now;
    const a = audio();
    if (!a) return;
    if (a.state === 'running') clickSound(a);
    else if (a.state === 'suspended') a.resume().then(() => { if (a.state === 'running' && performance.now() - now < 120) clickSound(a); }).catch(() => {});
  }
  function softTick() {
    const now = performance.now();
    if (now - lastSoftTick < 35) return;
    lastSoftTick = now;
    const a = audio();
    if (!a) return;
    if (a.state === 'running') softClickSound(a);
    else if (a.state === 'suspended') a.resume().then(() => { if (a.state === 'running' && performance.now() - now < 120) softClickSound(a); }).catch(() => {});
  }
  // A small bell: a note with its octave and a little shimmer on top, struck and left to ring.
  function bing(a, f, delay) {
    const at0 = a.currentTime + delay;
    [[1, 0.2, 0.9], [2, 0.07, 0.5], [3.01, 0.025, 0.3]].forEach((part) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = f * part[0];
      g.gain.setValueAtTime(0.0001, at0); g.gain.exponentialRampToValueAtTime(part[1], at0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at0 + part[2]);
      o.connect(g).connect(a.destination); o.start(at0); o.stop(at0 + part[2] + 0.05);
    });
  }
  // "Bing bing": two bells, the second a fourth higher. Played when a country's list is finished.
  function bells(a) { bing(a, 1318.5, 0); bing(a, 1760, 0.17); }
  let burstCanvas = null, burstRaf = 0;
  function stopBurst() {
    if (burstRaf) { cancelAnimationFrame(burstRaf); burstRaf = 0; }
    if (burstCanvas) { burstCanvas.remove(); burstCanvas = null; }
  }
  // A crisp flat white geometric confetti burst for finishing a country.
  function burst() {
    if (reduce) return;
    stopBurst();
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    document.body.appendChild(cv);
    burstCanvas = cv;
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    const parts = Array.from({ length: 28 }, (_, i) => {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const spd = 280 + Math.random() * 440;
      return {
        x: w * 0.5 + (Math.random() - 0.5) * 80, y: h * 0.36 + (Math.random() - 0.5) * 30,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        sz: 7 + Math.random() * 8, rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9,
        shape: i % 3,
      };
    });
    const t0 = performance.now(), dur = 1600;
    let prev = t0;
    (function frame(now) {
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      const p = (now - t0) / dur;
      if (p >= 1 || burstCanvas !== cv) { stopBurst(); return; }
      ctx.clearRect(0, 0, w, h);
      const alpha = p < 0.55 ? 0.96 : Math.max(0, 0.96 * (1 - (p - 0.55) / 0.45));
      ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
      parts.forEach((pt) => {
        pt.vy += 680 * dt; pt.vx *= 0.985;
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += pt.vr * dt;
        ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
        if (pt.shape === 0) { ctx.beginPath(); ctx.arc(0, 0, pt.sz * 0.48, 0, Math.PI * 2); ctx.fill(); }
        else if (pt.shape === 1) { ctx.fillRect(-pt.sz * 0.7, -pt.sz * 0.28, pt.sz * 1.4, pt.sz * 0.56); }
        else { ctx.rotate(Math.PI / 4); ctx.fillRect(-pt.sz * 0.42, -pt.sz * 0.42, pt.sz * 0.84, pt.sz * 0.84); }
        ctx.restore();
      });
      burstRaf = requestAnimationFrame(frame);
    })(t0);
  }
  function celebrate() { celebrations++; const a = audio(); if (a) bells(a); burst(); }

  /* ---------------------------------------------------------------- sizes */
  let W = 0, HT = 0, phone = false, margin = 48, base = 160, offsets = [], S = 110, colW = 700, LINES = 2;
  const pen = document.createElement('canvas').getContext('2d');
  const letters = (s) => (window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), (x) => x.segment) : Array.from(s));
  function layout() {
    W = document.documentElement.clientWidth || window.innerWidth;
    HT = document.documentElement.clientHeight || window.innerHeight;
    phone = W <= 720;
    margin = Math.round(clamp(W * 0.06, 20, 96));
    base = Math.round(Math.max(48, Math.min(W * (phone ? 0.175 : 0.115), HT * (phone ? 0.13 : 0.18))));
    root.style.setProperty('--m', margin + 'px');
    root.style.setProperty('--base', base + 'px');
    // every name is as big as it can be: full size if it fits, smaller or on two lines if it does not
    const avail = W - margin * 2;
    names.forEach((el) => { el.style.fontSize = ''; el.textContent = el.dataset.name; });
    const widths = names.map((el) => el.offsetWidth);
    const long = [];
    names.forEach((el, i) => {
      const k = avail / widths[i];
      if (k >= 1) return;
      const raw = el.dataset.name, parts = raw.split(' ');
      let a = '', b = '';
      if (k < 0.62 && parts.length > 1) {                           // break between words, as evenly as possible
        let cutAt = 1, longest = 1e9;
        for (let s = 1; s < parts.length; s++) {
          const m = Math.max(parts.slice(0, s).join(' ').length, parts.slice(s).join(' ').length);
          if (m < longest) { longest = m; cutAt = s; }
        }
        a = parts.slice(0, cutAt).join(' '); b = parts.slice(cutAt).join(' ');
      } else if (k < 0.62 && !/[A-Za-z]/.test(raw)) {               // scripts written without spaces break in the middle
        const ch = letters(raw);
        if (ch.length >= 8) { a = ch.slice(0, Math.ceil(ch.length / 2)).join(''); b = ch.slice(Math.ceil(ch.length / 2)).join(''); }
      }
      if (!a) { el.style.fontSize = Math.floor(base * k) + 'px'; return; }
      el.innerHTML = esc(a) + '<br>' + esc(b);
      el.style.fontSize = Math.floor(Math.min(base * 0.5, base * k * raw.length / Math.max(a.length, b.length) * 0.94)) + 'px';
      long.push(el);
    });
    long.forEach((el) => { const w = el.offsetWidth; if (w > avail) el.style.fontSize = Math.floor(parseFloat(el.style.fontSize) * avail / w) + 'px'; });
    offsets = names.map((el) => el.offsetLeft);
    colW = phone ? avail : (avail - W * 0.05) * (1.72 / 2.72);
    LINES = phone ? 3 : 2;
    S = phone ? Math.min(W * 0.155, HT * 0.085) : Math.min(W * 0.086, HT * 0.155);
    pen.font = '900 100px ' + getComputedStyle(document.body).fontFamily;
  }
  // the biggest size at which a phrase sits in its column in two lines (three on a phone)
  function fitPhrase(text) {
    const em = (s) => pen.measureText(s).width / 100;
    const parts = text.split(/\s+/).filter(Boolean), whole = em(text);
    // Thai, Lao, Burmese, Khmer, Japanese and Chinese can break a line inside a run of characters
    const breakable = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF]/.test(text);
    const longest = breakable ? whole / LINES : Math.max.apply(0, parts.map(em));
    return Math.round(clamp(Math.min(S, colW / (longest * 1.1), (LINES * colW * 0.88) / whole), phone ? 24 : 32, S));
  }

  /* ---------------------------------------------------------------- the phrases of one country */
  const doneKey = () => list[idx].code + (lang === list[idx].langs[0] ? '' : ':' + lang);
  const doneOf = () => store.done[doneKey()] || [];
  const allDone = () => rows.length > 0 && rows.every((p) => doneOf().indexOf(p.id) >= 0);

  // Split a phrase into word spans (preserving cursive joining inside every word) with character offsets for speech sync.
  function renderWords(text, langId) {
    const bits = text.split('…');
    let out = '', off = 0;
    const pushPart = (part) => {
      const trimmed = part.trim();
      if (!trimmed) return;
      if (/\s/.test(trimmed)) {
        const re = /(\S+)(\s*)/g;
        let m;
        while ((m = re.exec(trimmed)) !== null) {
          const w = m[1], sp = m[2];
          out += '<span class="w" data-s="' + off + '" data-e="' + (off + w.length) + '">' + esc(w) + '</span>' + sp;
          off += w.length + sp.length;
        }
      } else if (/[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF]/.test(trimmed) && window.Intl && Intl.Segmenter) {
        let segs;
        try { segs = Array.from(new Intl.Segmenter(langId || undefined, { granularity: 'word' }).segment(trimmed)); }
        catch (e) { segs = [{ segment: trimmed, isWordLike: true }]; }
        segs.forEach((seg) => {
          const w = seg.segment;
          if (!w.trim()) { out += esc(w); }
          else { out += '<span class="w" data-s="' + off + '" data-e="' + (off + w.length) + '">' + esc(w) + '</span>'; }
          off += w.length;
        });
      } else {
        out += '<span class="w" data-s="' + off + '" data-e="' + (off + trimmed.length) + '">' + esc(trimmed) + '</span>';
        off += trimmed.length;
      }
    };
    bits.forEach((part, i) => {
      if (i > 0) {
        out += (bits[i - 1].trim() ? '&nbsp;' : '') + '<i class="blank"></i>' + (part.trim() ? ' ' : '');
        off += 1;
      }
      pushPart(part);
    });
    return out;
  }
  function rowHtml(ph, k, isDone) {
    const text = gap(ph.t), attrs = 'lang="' + esc(ph.lang || 'und') + '" dir="' + ph.dir + '"', ours = meaning(ph);
    return '<button type="button" class="row' + (isDone ? ' is-done' : '') + (ph.r ? '' : ' is-latin') + '" data-k="' + k + '" data-dir="' + ph.dir + '" aria-label="' + esc(ours.text + ': ' + (ph.r || ph.t)) + '">' +
      '<span class="en" lang="' + ours.lang + '" dir="' + ours.dir + '">' + esc(ours.text) + '</span>' +
      '<span class="t" translate="no" ' + attrs + ' style="font-size:' + fitPhrase(text.replace('…', 'mmm')) + 'px">' + renderWords(text, ph.lang) + '</span>' +
      (ph.r ? '<span class="r">' + esc(gap(ph.r)) + '</span>' : '') +
      (ph.p ? '<span class="p">' + esc(gap(ph.p)) + '</span>' : '') + '</button>';
  }
  function isCountryDone(code) {
    const had = store.done[code];
    if (!had || !had.length) return false;
    const c = H.country(code);
    if (!c) return false;
    const needed = ORDER.map((id) => H.phrase(code, id, c.langs[0])).filter(Boolean);
    return needed.length > 0 && needed.every((p) => had.indexOf(p.id) >= 0);
  }
  function doneCountriesCount() {
    let n = 0;
    H.countries.forEach((c) => { if (isCountryDone(c.code)) n++; });
    return n;
  }
  function paintMapDone() {
    if (!elsByCode || !elsByCode.size) return;
    elsByCode.forEach((els, code) => {
      const done = isCountryDone(code);
      for (let i = 0; i < els.length; i++) els[i].classList.toggle('is-done', done);
    });
  }
  function pickRandom() {
    if (N < 2) return 0;
    let r = idx;
    while (r === idx) r = Math.floor(Math.random() * N);
    return r;
  }
  function endHtml(c) {
    const nx = list[(idx + 1) % N], other = c.langs.find((id) => id !== lang), thin = rows.length < 10 && other;
    return '<section class="end"><h2></h2><p class="end-stat"></p>' +
      '<div class="end-btns"><button type="button" class="pill" data-act="next">' + esc(label[nx.code]) + ' →</button>' +
      '<button type="button" class="line" data-act="random">' + esc(t('surprise')) + '</button>' +
      (thin ? '<button type="button" class="line" data-lang="' + other + '">' + esc(langName(other)) + '</button>' : '') +
      '<button type="button" class="line" data-act="again">' + esc(t('again')) + '</button></div></section>';
  }
  function endMark() {
    if (!endEl) return;
    endEl.querySelector('h2').textContent = label[list[idx].code] + (allDone() ? ' ✓' : '');
    const st = endEl.querySelector('.end-stat'), total = doneCountriesCount();
    if (st) st.textContent = total > 0 ? total + ' / ' + N : '';
  }
  function langHtml(c) {
    const L = H.language(lang);
    const who = c.langs.length > 1
      ? c.langs.map((id) => '<button type="button" data-lang="' + id + '" class="' + (id === lang ? 'is-on' : '') + '" aria-pressed="' + (id === lang) + '">' + esc(langName(id)) + '</button>').join('')
      : '<b>' + esc(langName(lang)) + '</b>';
    const own = L.endonym && H.fold(L.endonym) !== H.fold(langName(lang));
    return who + (own ? '<span class="endo" lang="' + L.id + '" dir="' + L.dir + '">' + esc(L.endonym) + '</span>' : '');
  }

  // Highlight words in reading order with smooth per-word liquid fill (LTR 90deg, RTL 270deg).
  function paintFill(el, f) {
    if (!el) return;
    const ws = el.querySelectorAll('.t .w');
    if (!ws.length) return;
    const v = clamp(f, 0, 1);
    el._fillF = v;
    if (v <= 0.001) {
      for (let i = 0; i < ws.length; i++) ws[i].classList.remove('is-lit', 'is-sweep');
      return;
    }
    if (v >= 0.999) {
      for (let i = 0; i < ws.length; i++) { ws[i].classList.remove('is-sweep'); ws[i].classList.add('is-lit'); }
      return;
    }
    const pos = v * ws.length, full = Math.floor(pos), frac = pos - full;
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i];
      if (i < full) { w.classList.remove('is-sweep'); w.classList.add('is-lit'); }
      else if (i === full && frac > 0.01) {
        w.classList.remove('is-lit');
        w.classList.add('is-sweep');
        w.style.setProperty('--p', (frac * 100).toFixed(1) + '%');
      } else {
        w.classList.remove('is-lit', 'is-sweep');
      }
    }
  }
  function stopFillAnim(el) {
    if (el && el._fillRaf) { cancelAnimationFrame(el._fillRaf); el._fillRaf = 0; }
  }
  function fill(el, f, ms) {
    if (!el) return;
    if (ms && !reduce) return smoothFill(el, f, ms);
    stopFillAnim(el);
    paintFill(el, f);
  }
  function smoothFill(el, targetF, ms) {
    if (!el) return;
    stopFillAnim(el);
    const to = clamp(targetF, 0, 1);
    if (reduce || !ms) { paintFill(el, to); return; }
    const from = typeof el._fillF === 'number' ? el._fillF : 0;
    if (Math.abs(to - from) < 0.005) { paintFill(el, to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / ms, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      paintFill(el, from + (to - from) * ease);
      if (p < 1) el._fillRaf = requestAnimationFrame(step);
      else el._fillRaf = 0;
    };
    el._fillRaf = requestAnimationFrame(step);
  }
  // Smoothly fill each word left-to-right (or right-to-left for RTL) locked to utterstart + boundary events.
  function sweepSpeech(el, ph, rate) {
    const ws = el ? Array.from(el.querySelectorAll('.t .w')) : [];
    fill(el, 0);
    if (!ws.length) return () => {};
    if (reduce) { fill(el, 1); return () => {}; }
    const sp = Math.max(0.55, rate || 0.9);
    const durs = [], pauses = [];
    ws.forEach((w) => {
      const txt = w.textContent || '';
      const chars = Array.from(txt).length;
      const pause = /[,،、;；]/.test(txt) ? 180 : /[.!?。！？]/.test(txt) ? 220 : 0;
      durs.push(clamp((90 + chars * 62) / sp, 110, 820));
      pauses.push(pause / sp);
    });
    let stopped = false, started = false, gotBoundary = false, rafId = 0;
    let activeIdx = 0, wordStart = 0, lastBAt = 0, lastBIdx = -1, speedScale = 1;
    const setWordStates = (idxNow, pct) => {
      el._fillF = clamp((idxNow + pct / 100) / ws.length, 0, 1);
      for (let i = 0; i < ws.length; i++) {
        const w = ws[i];
        if (i < idxNow) { w.classList.remove('is-sweep'); w.classList.add('is-lit'); }
        else if (i === idxNow) {
          if (pct >= 99.5) { w.classList.remove('is-sweep'); w.classList.add('is-lit'); }
          else { w.classList.remove('is-lit'); w.classList.add('is-sweep'); w.style.setProperty('--p', pct.toFixed(1) + '%'); }
        } else {
          w.classList.remove('is-lit', 'is-sweep');
        }
      }
    };
    const startT = setTimeout(() => {
      if (!stopped && !started) { started = true; wordStart = performance.now(); }
    }, 420);
    const offStart = H.on('utterstart', () => {
      if (stopped || started) return;
      clearTimeout(startT);
      started = true;
      wordStart = performance.now();
    });
    const offBoundary = H.on('boundary', (e) => {
      if (stopped) return;
      const ci = e.charIndex || 0, now = performance.now();
      if (!started) { clearTimeout(startT); started = true; }
      let wi = 0;
      for (let i = 0; i < ws.length; i++) { if ((+ws[i].dataset.s) <= ci) wi = i; }
      if (gotBoundary && wi > lastBIdx && lastBAt > 0) {
        const actual = now - lastBAt;
        let expected = 0;
        for (let k = lastBIdx; k < wi; k++) expected += durs[k] + pauses[k];
        if (expected > 80 && actual > 80 && actual < 2500) {
          const ratio = clamp(actual / expected, 0.5, 2.0);
          speedScale += (ratio - speedScale) * 0.6;
        }
      }
      gotBoundary = true;
      lastBIdx = wi; lastBAt = now;
      activeIdx = wi; wordStart = now;
      setWordStates(activeIdx, 0);
    });
    function frame(now) {
      if (stopped) return;
      if (started && now >= wordStart) {
        const dur = durs[activeIdx] * speedScale;
        const elapsed = now - wordStart;
        const pct = clamp((elapsed / Math.max(1, dur)) * 100, 0, 100);
        setWordStates(activeIdx, pct);
        if (!gotBoundary && elapsed >= dur + pauses[activeIdx] * speedScale && activeIdx < ws.length - 1) {
          activeIdx++;
          wordStart = now;
        }
      }
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
    return () => {
      stopped = true;
      clearTimeout(startT);
      if (rafId) cancelAnimationFrame(rafId);
      offStart();
      offBoundary();
    };
  }
  function progress() {
    const had = doneOf(), n = rows.filter((p) => had.indexOf(p.id) >= 0).length;
    $('prog').style.width = (rows.length ? (n / rows.length) * 100 : 0) + '%';
    endMark();
  }
  // Make one row the current one and bring it to the top of the list.
  let listLockUntil = 0, scrolledRow = 0, spokeRow = -1;
  function setCur(k, o) {
    k = clamp(k, 0, rows.length);
    if (cur >= 0 && cur < rows.length && cur !== k) {
      const was = rowEls[cur];
      was.classList.remove('is-cur', 'is-miss'); was.removeAttribute('aria-current');
      fill(was, was.classList.contains('is-done') ? 1 : 0);
    }
    cur = k;
    scrolledRow = k;
    endEl.classList.toggle('is-cur', k === rows.length);
    const el = k < rows.length ? rowEls[k] : endEl;
    if (k < rows.length) { el.classList.add('is-cur'); el.setAttribute('aria-current', 'true'); fill(el, 1); }
    if (!o || o.scroll !== false) {
      const instant = reduce || (o && o.jump);
      if (!instant) listLockUntil = performance.now() + 550;
      listEl.scrollTo({ top: el.offsetTop - parseFloat(getComputedStyle(listEl).paddingTop), behavior: instant ? 'auto' : 'smooth' });
    }
    $('count').textContent = Math.min(k + 1, rows.length) + ' / ' + rows.length;
  }
  function render() {
    const c = list[idx];
    rows = ORDER.map((id) => H.phrase(c.code, id, lang)).filter(Boolean);
    const had = doneOf();
    langEl.innerHTML = langHtml(c);
    listEl.innerHTML = rows.map((ph, k) => rowHtml(ph, k, had.indexOf(ph.id) >= 0)).join('') + endHtml(c);
    rowEls = Array.from(listEl.querySelectorAll('.row'));
    endEl = listEl.querySelector('.end');
    rowEls.forEach((el) => fill(el, el.classList.contains('is-done') ? 1 : 0));
    cur = -1;
    setCur(0, { jump: true });
    setPhase(run ? 'wait' : 'idle');
    caption(run ? '' : t('intro'));
    progress();
  }

  /* ---------------------------------------------------------------- hearing you */
  // the best match of a short piece against any stretch of a longer text
  function within(part, text) {
    if (!part || text.indexOf(part) >= 0) return 1;
    let best = 0;
    const n = part.length;
    for (let i = 0; i < text.length; i++) for (let len = Math.max(1, n - 1); len <= n + 1 && i + len <= text.length; len++) best = Math.max(best, H.similarity(part, text.substr(i, len)));
    return best;
  }
  // How close is what was heard to the phrase, from 0 to 1.
  function match(said, ph) {
    const target = ph.t.replace(/\.\.\./g, ' ');
    let s = Math.max(H.voice.score(said, ph), H.similarity(strip(said), strip(target)));
    if (ph.t.indexOf('...') >= 0) {           // "My name is ...": the fixed words have to be in there, whatever the name
      const heard = strip(said), parts = ph.t.split('...').map(strip).filter(Boolean);
      if (parts.length) s = Math.max(s, Math.min.apply(0, parts.map((p) => within(p, heard))));
    }
    return s;
  }
  // What a spoken command means at the end of a list: "next", "again" or a country, in the visitor's own language.
  function command(text) {
    if (from === 'en') return H.voice.parse(text);
    const said = strip(text);
    if (said) {
      if (said.indexOf(strip(t('next'))) >= 0) return { type: 'next', text: text };
      if (said.indexOf(strip(t('again'))) >= 0 || said.indexOf(strip(t('more'))) >= 0) return { type: 'repeat', text: text };
      let best = null, score = 0;                                   // the longest country name inside what was said, or a near miss
      list.forEach((c) => {
        const n = strip(label[c.code]);
        if (!n) return;
        const s = said.indexOf(n) >= 0 ? 1 + n.length / 100 : H.similarity(n, said);
        if (s > score) { score = s; best = c; }
      });
      if (best && score >= 0.75) return { type: 'country', country: best.code, text: text };
    }
    return H.voice.parse(text);                                     // English still works
  }

  let meterOn = null;
  function meter() {                          // a live loudness value, so the page moves with your voice before a word is understood
    if (meterOn || fake || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    if (/Android|iPhone|iPad|iPod/.test(navigator.userAgent)) return;      // phones cannot share the microphone with recognition
    const me = meterOn = { on: true };
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser(), buf = new Uint8Array(512);
      an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
      let smooth = 0, heardMs = 0, quietMs = 0, lastT = performance.now();
      (function loop() {
        if (!me.on) { stream.getTracks().forEach((tr) => tr.stop()); ctx.close(); root.style.setProperty('--lvl', 0); return; }
        const now = performance.now(), dt = Math.min(80, Math.max(0, now - lastT));
        lastT = now;
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        const lvl = phase === 'listening' ? Math.min(1, Math.sqrt(sum / buf.length) * 4.5) : 0;
        smooth += (lvl - smooth) * (lvl > smooth ? 0.5 : 0.12);
        root.style.setProperty('--lvl', smooth.toFixed(3));
        // Catch short syllables in lenient languages (e.g. Kiribati "Eng") when Chrome sees sound but emits no final transcript
        if (phase === 'listening' && ear.mode === 'phrase' && ear.lenient && ear.done && (now - ear.listenAt > 300)) {
          if (lvl > 0.22) { heardMs += dt; quietMs = 0; }
          else if (heardMs >= 120 && lvl < 0.08) {
            quietMs += dt;
            if (quietMs >= 550) { heardMs = 0; quietMs = 0; ear.finish({ ok: true, heard: ear.lastHeard || '', score: 0 }); }
          }
        } else {
          heardMs = 0; quietMs = 0;
        }
        requestAnimationFrame(loop);
      })();
    }).catch(() => { if (meterOn === me) meterOn = null; });
  }
  function stopMeter() { if (meterOn) { meterOn.on = false; meterOn = null; } }

  function blocked() {
    denied = true; hearing = false;
    stopMeter(); token++; ear.cancel(); ear.kill();
    if (cur >= 0 && cur < rows.length) fill(rowEls[cur], 1);
    setPhase('manual');
    caption(t('blocked') + ' ' + t('manual'));
  }

  // One listener at a time: stopped completely while the site speaks so it can never hear its own voice.
  const ear = {
    rec: null, done: null, mode: '', ph: null, strict: false, lenient: false, spoke: false, got: false, onLive: null, speechEndT: 0, lastHeard: '', listenAt: 0,
    phrase: function (ph, lenient, onLive) {
      return new Promise((res) => {
        this.cancel();
        this.done = res; this.mode = 'phrase'; this.ph = ph; this.onLive = onLive || null;
        this.strict = H.voice.canHear(ph);            // can the browser recognise this language at all?
        this.lenient = !!lenient || !this.strict || ph.lang === 'yue';
        this.open(this.strict ? ph.tag : 'en-US');
      });
    },
    command: function () {
      return new Promise((res) => {
        this.cancel();
        this.done = res; this.mode = 'command'; this.onLive = null;
        this.open(from !== 'en' && H.voice.canHear({ tag: fromTag }) ? fromTag : 'en-US');
      });
    },
    open: function (tag) {
      this.spoke = false; this.got = false; this.lastHeard = '';
      const live = () => {
        if (!this.done) return;
        this.listenAt = performance.now();
        this.lastHeard = '';
        setPhase('listening');
        if (this.mode === 'phrase') caption(t('turn'));
        if (this.onLive) { const fn = this.onLive; this.onLive = null; fn(); }
      };
      if (fake || !SR) { live(); return; }
      const r = new SR();
      this.rec = r;
      r.lang = tag; r.continuous = true; r.interimResults = true; r.maxAlternatives = 5;
      r.onstart = () => { live(); meter(); };
      r.onspeechstart = () => { clearTimeout(this.speechEndT); this.speechEndT = 0; this.spoke = true; root.classList.add('is-sound'); };
      r.onspeechend = () => {
        root.classList.remove('is-sound');
        if (this.mode === 'phrase' && this.lenient && this.spoke && this.done) {
          clearTimeout(this.speechEndT);
          this.speechEndT = setTimeout(() => {
            if (this.done && this.mode === 'phrase' && this.lenient) this.finish({ ok: true, heard: this.lastHeard, score: 0 });
          }, 650);
        }
      };
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length && this.done; i++) {
          const res = e.results[i], alts = [];
          for (let k = 0; k < res.length; k++) alts.push(res[k].transcript.trim());
          this.hear(alts, res.isFinal);
        }
      };
      r.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') blocked();
        else if (e.error === 'language-not-supported') { if (this.mode === 'phrase') { this.strict = false; this.lenient = true; } tag = 'en-US'; }
      };
      r.onend = () => {
        if (this.rec !== r) return;
        this.rec = null; root.classList.remove('is-sound');
        if (!this.done) return;
        // you spoke, but the recogniser made nothing of it
        if (this.mode === 'phrase' && this.spoke && !this.got) return this.finish({ ok: this.lenient, heard: '', score: 0 });
        setTimeout(() => { if (this.done && !this.rec) this.open(tag); }, 180);       // silence: keep waiting
      };
      try { r.start(); } catch (err) { this.rec = null; setTimeout(() => { if (this.done && !this.rec) this.open(tag); }, 350); }
    },
    hear: function (alts, final) {
      alts = alts.filter(Boolean);
      if (!alts.length || !this.done) return;
      this.got = true;
      clearTimeout(this.speechEndT); this.speechEndT = 0;
      if (this.mode === 'command') {
        caption('“' + alts[0] + '”');
        if (!final) return;
        for (let i = 0; i < alts.length; i++) { const intent = command(alts[i]); if (intent.type !== 'unknown') return this.finish({ intent: intent }); }
        return this.finish({ intent: { type: 'unknown', text: alts[0] } });
      }
      let best = { heard: alts[0], score: 0 };
      alts.forEach((a) => { const s = match(a, this.ph); if (s > best.score) best = { heard: a, score: s }; });
      const badCantonese = this.ph && this.ph.lang === 'yue' && best.score < 0.25 && /^[A-Za-z\s'.,!?-]+$/.test(best.heard);
      this.lastHeard = badCantonese ? '' : best.heard;
      caption(badCantonese ? t('turn') : '“' + best.heard + '”');
      const curRow = rowEls[cur];
      const targetWords = Math.max(1, curRow ? curRow.querySelectorAll('.t .w').length : 1);
      const heardWords = this.lastHeard ? this.lastHeard.trim().split(/\s+/).filter(Boolean).length : 0;
      const wordRatio = heardWords > 0 ? clamp(heardWords / targetWords, 0, 0.96) : 0;
      const rawNext = badCantonese ? 0.35 : Math.max(best.score, wordRatio * 0.92);
      const nextF = clamp(Math.max(curRow && typeof curRow._fillF === 'number' ? curRow._fillF : 0, rawNext), 0.08, 0.96);
      smoothFill(curRow, nextF, 120);        // your voice smoothly fills the words in
      if (best.score >= PASS_EARLY || (final && (best.score >= PASS || this.lenient))) this.finish({ ok: true, heard: this.lastHeard, score: best.score, exact: best.score >= PASS });
      else if (final) this.finish({ ok: false, heard: this.lastHeard, score: best.score });
      else if (this.lenient) {
        this.speechEndT = setTimeout(() => {
          if (this.done && this.mode === 'phrase' && this.lenient) this.finish({ ok: true, heard: this.lastHeard, score: 0 });
        }, 900);
      }
    },
    finish: function (r) { const d = this.done; this.done = null; this.onLive = null; this.kill(); if (d) d(r); },
    cancel: function () { const d = this.done; this.done = null; this.onLive = null; this.kill(); if (d) d({ cancel: true }); },
    kill: function () {
      clearTimeout(this.speechEndT); this.speechEndT = 0;
      const r = this.rec;
      this.rec = null; root.classList.remove('is-sound');
      if (r) { r.onstart = r.onresult = r.onerror = r.onend = r.onspeechstart = r.onspeechend = null; try { r.abort(); } catch (e) { /* already stopped */ } }
    },
  };

  /* ---------------------------------------------------------------- the lesson */
  function markDone(k) {
    const key = doneKey(), had = store.done[key] || (store.done[key] = []);
    if (had.indexOf(rows[k].id) < 0) had.push(rows[k].id);
    rowEls[k].classList.add('is-done');
    save(); progress(); paintMapDone();
  }

  // Say one phrase, then wait until the visitor has said it back. Only then go on to the next.
  async function teach(k, slow) {
    const tk = ++token, was = cur;
    ear.cancel();
    setCur(k);
    spokeRow = cur;
    if (cur >= rows.length) { H.stop(); return finale(tk, was === rows.length - 1); }      // stepping past the last phrase is finishing
    const ph = rows[cur], el = rowEls[cur];
    let misses = 0;
    for (;;) {
      ear.cancel(); ear.kill();                                          // never listen while the site is speaking
      setPhase('saying');
      const isApprox = H.voiceFor(ph).approx;
      caption((misses ? t('more') + ' ' + t('listen') : t('listen')) + (isApprox ? ' (' + t('approx') + ')' : ''));
      const rate = slow || misses ? 0.68 : 0.9;
      const stopSweep = sweepSpeech(el, ph, rate);
      const said = await H.speak(ph, { rate: rate });
      stopSweep();
      if (tk !== token) return;
      if (said.approx) caption(t('listen') + ' (' + t('approx') + ')');   // no voice for this language here: an English voice reads the pronunciation
      if (!said.ok) { await wait(500); if (tk !== token) return; }      // no voice at all: the pronunciation is on screen
      fill(el, 1);
      if (!run || !hearing) {                                            // not started, or no microphone: the visitor moves on by hand
        setPhase(run ? 'manual' : 'idle');
        if (run) caption((denied ? t('blocked') + ' ' : !SR ? t('nolisten') + ' ' : '') + t('manual'));
        else if (!said.approx) caption(t('intro'));
        return;
      }
      await wait(160);                                                   // brief speaker-tail guard before opening the mic
      if (tk !== token) return;
      const easyAfter = H.language(lang).latin ? 2 : 1;
      const r = await ear.phrase(ph, misses >= easyAfter, () => fill(el, 0, 140)); // drain white only once the mic is actually live
      if (tk !== token || r.cancel) return;
      if (r.ok) {
        smoothFill(el, 1, 140);
        el.classList.remove('is-pop'); void el.offsetWidth; el.classList.add('is-pop');
        markDone(cur);
        blip(660, 0, 0.09, 0.07); setTimeout(() => blip(990, 0, 0.14, 0.07), 90);
        setPhase('good');
        caption(r.exact ? t('yes') + ' “' + r.heard + '”' : t('heard'));
        break;
      }
      misses++;
      el.classList.remove('is-miss'); void el.offsetWidth; el.classList.add('is-miss');
      fill(el, 0, 140);
      blip(200, 130, 0.14, 0.06);
      setPhase('miss');
      caption(r.heard ? '“' + r.heard + '”  ' + t('more') : t('more'));
      await wait(480);
      if (tk !== token) return;
    }
    await wait(380);
    if (tk !== token) return;
    teach(cur + 1);
  }

  // The end of a country's list: bing bing. With the microphone on it then listens for "next", "again" or a country.
  async function finale(tk, earned) {
    const c = list[idx], nx = list[(idx + 1) % N];
    setPhase('end');
    caption('');
    if (earned) celebrate();
    if (!run || !hearing) return;
    await wait(earned ? 800 : 200);                                      // let the bells ring before the microphone opens
    if (tk !== token) return;
    if (from === 'en') { await H.narrate(['That is ' + c.name + '. Say next, for ' + nx.name + '.']); if (tk !== token) return; }
    for (;;) {
      caption('“' + t('next') + '” → ' + label[nx.code]);
      const r = await ear.command();
      if (tk !== token || r.cancel) return;
      if (act(r.intent)) return;
      caption('“' + (r.intent.text || '') + '”');
      await wait(1400);
      if (tk !== token) return;
    }
  }
  function act(i) {
    switch (i.type) {
      case 'next': case 'more': case 'neighbour': go(idx + 1); return true;
      case 'back': go(idx - 1); return true;
      case 'random': go(pickRandom()); return true;
      case 'country': case 'language': case 'region': go(at[i.country]); return true;
      case 'repeat': case 'tour': case 'practice': teach(0); return true;
      case 'phrase': { const k = rows.findIndex((p) => p.id === i.phraseId); if (k < 0) return false; teach(k); return true; }
      case 'home': openMap(); return true;
      case 'stop': pause(); return true;
      default: return false;
    }
  }

  function start(k) {
    run = true; denied = false;
    hearing = fake || !!SR;
    root.dataset.run = '1'; $('goLabel').textContent = t('pause');
    teach(k != null ? k : (cur < 0 ? 0 : cur));
  }
  function pause() {
    run = false;
    root.dataset.run = '0'; $('goLabel').textContent = t('start');
    token++; ear.cancel(); ear.kill(); H.stop(); stopMeter();
    if (cur >= 0 && cur < rows.length) fill(rowEls[cur], 1);
    setPhase('idle');
    caption(t('paused'));
  }
  // Stop talking and listening for a moment (a panel is opening) without ending the lesson.
  function hush() { token++; ear.cancel(); ear.kill(); H.stop(); }

  /* ---------------------------------------------------------------- moving between countries */
  function nearest(x) {                       // the country whose name sits closest to the left margin
    x += margin;
    let lo = 0, hi = N - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (offsets[mid] < x) lo = mid + 1; else hi = mid; }
    return lo > 0 && x - offsets[lo - 1] < offsets[lo] - x ? lo - 1 : lo;
  }
  // A country takes the stage: its colour, its name, its language and its phrases.
  function show(i, defer) {
    const prev = idx, c = list[i];
    idx = i;
    hush(); stopBurst();
    if (defer) paintSoon(c.code); else paint(c.code);
    if (names[prev]) { names[prev].classList.remove('is-on'); names[prev].removeAttribute('aria-current'); names[prev].tabIndex = -1; }
    names[i].classList.add('is-on'); names[i].setAttribute('aria-current', 'true'); names[i].tabIndex = 0;
    azEl.querySelectorAll('.is-on').forEach((b) => b.classList.remove('is-on'));
    const ch = initial(c);
    azEl.querySelectorAll('button').forEach((b) => { if (b.dataset.l === ch) b.classList.add('is-on'); });
    lang = c.langs[0];
    render();
    document.title = label[c.code] + ' · How Do You Say Hello?';
    dirty = true;
  }
  function commit() {                         // remember where we are, and carry the lesson on if it is running
    dirty = false;
    H.setHash(list[idx].code);
    store.last = list[idx].code; save();
    if (run && view === 'main') teach(0);
  }
  // The strip has come to rest on a country.
  let glideRaf = 0, glideToIdx = -1, glidePreviewIdx = -1;
  function stopGlide() {
    if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = 0; }
    if (glidePreviewIdx >= 0 && glidePreviewIdx !== idx && names[glidePreviewIdx]) names[glidePreviewIdx].classList.remove('is-on');
    glidePreviewIdx = -1;
    glideToIdx = -1;
  }
  function settle() {
    if (locked || glideRaf) return;
    ticker.style.scrollSnapType = '';
    const i = nearest(ticker.scrollLeft);
    if (i !== idx) show(i);
    aim = idx;
    if (dirty) commit();
    else paint(list[idx].code);
  }
  // Put the strip exactly on the current country, with no animation and without it counting as a move.
  function park() {
    stopGlide();
    locked = true;
    ticker.style.scrollSnapType = 'none';
    ticker.scrollLeft = offsets[idx] - margin;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      ticker.scrollLeft = offsets[idx] - margin;
      ticker.style.scrollSnapType = '';
      locked = false;
    }));
  }
  function go(i) {
    if (locked) return;
    stopGlide();
    i = ((i % N) + N) % N;
    aim = i;
    const to = offsets[i] - margin;
    if (Math.abs(ticker.scrollLeft - to) < 2) {
      if (i !== idx) { show(i); tick(); }
      dirty = true; settle(); return;
    }
    if (reduce) {
      locked = true;
      ticker.style.scrollSnapType = 'none';
      ticker.scrollLeft = to;
      locked = false;
      show(i); tick();
      ticker.style.scrollSnapType = '';
      commit();
      return;
    }
    glideToIdx = i;
    clearTimeout(settleT);
    ticker.style.scrollSnapType = 'none';
    let from = ticker.scrollLeft;
    if (Math.abs(i - idx) > 5) {
      const pre = i > idx ? Math.max(0, i - 3) : Math.min(N - 1, i + 3);
      from = offsets[pre] - margin;
      locked = true;
      ticker.scrollLeft = from;
      locked = false;
    }
    const dist = Math.abs(to - from);
    const dur = clamp(200 + dist * 0.06, 220, 320);
    const t0 = performance.now();
    glidePreviewIdx = idx;
    const step = (now) => {
      if (glideToIdx !== i) return;
      const p = clamp((now - t0) / dur, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      locked = true;
      ticker.scrollLeft = from + (to - from) * ease;
      locked = false;
      if (p < 1) {
        const curI = nearest(ticker.scrollLeft);
        if (curI !== glidePreviewIdx) {
          if (names[glidePreviewIdx]) names[glidePreviewIdx].classList.remove('is-on');
          if (names[curI]) names[curI].classList.add('is-on');
          glidePreviewIdx = curI;
          paintSoon(list[curI].code);
          tick();
        }
        glideRaf = requestAnimationFrame(step);
      } else {
        glideRaf = 0;
        glideToIdx = -1;
        if (names[glidePreviewIdx] && glidePreviewIdx !== i) names[glidePreviewIdx].classList.remove('is-on');
        glidePreviewIdx = -1;
        locked = true;
        ticker.scrollLeft = to;
        locked = false;
        show(i); tick();
        ticker.style.scrollSnapType = '';
        aim = idx;
        commit();
      }
    };
    glideRaf = requestAnimationFrame(step);
  }
  // Straight to a country with no travelling in between (from the map).
  function jumpTo(i) {
    show(i);
    aim = i;
    park();
    commit();
  }
  function setLang(id) {
    lang = id;
    hush();
    render();
    if (run) teach(0);
  }
  // Switch the language the visitor speaks: names, order, the words on "our" side and the interface all follow.
  function setFrom(id) {
    const code = list[idx].code, keep = Math.max(0, cur);
    useFrom(id);
    store.from = from; save();
    try {
      const u = new URL(location.href);
      if (from === guessed) u.searchParams.delete('from'); else u.searchParams.set('from', from);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* the address stays as it was */ }
    hush();
    locked = true;
    buildStrip(); words();
    idx = aim = at[code];
    layout();
    show(idx);
    park();
    setCur(keep, { jump: true });
    dirty = false;
    if (run && view === 'main') teach(keep);
  }

  let raf = 0, settleT = 0, wheeling = false, wheelSnapT = 0;
  ticker.addEventListener('scroll', () => {
    if (locked || glideRaf) return;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (locked || glideRaf) return; const i = nearest(ticker.scrollLeft); if (i !== idx) { show(i, true); tick(); } });
    if (wheeling) return;
    clearTimeout(settleT);
    settleT = setTimeout(settle, 80);
  }, { passive: true });

  // drag the strip with a mouse (a finger scrolls it natively)
  let drag = null, justDragged = false;
  ticker.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button) { stopGlide(); drag = { x: e.clientX, left: ticker.scrollLeft, moved: false, last: e.clientX, t: performance.now(), v: 0 }; } });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) { drag.moved = true; ticker.style.scrollSnapType = 'none'; ticker.classList.add('is-drag'); }
    const now = performance.now();
    drag.v = (e.clientX - drag.last) / Math.max(1, now - drag.t); drag.last = e.clientX; drag.t = now;
    ticker.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const d = drag;
    drag = null; ticker.classList.remove('is-drag');
    if (!d.moved) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    go(nearest(ticker.scrollLeft - (performance.now() - d.t > 80 ? 0 : d.v) * 280));      // a flick carries on
  });
  track.addEventListener('click', (e) => { const b = e.target.closest('.name'); if (b && !justDragged) go(+b.dataset.i); });
  azEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(firstOf[b.dataset.l]); });
  $('prev').addEventListener('click', () => go(aim - 1));
  $('next').addEventListener('click', () => go(aim + 1));

  // a sideways scroll anywhere, or any scroll over the strip, moves the strip 1:1 so ticks and motion stay locked
  window.addEventListener('wheel', (e) => {
    if (view !== 'main') return;
    const over = e.target.closest && e.target.closest('#ticker'), sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (over && sideways) return;             // the strip scrolls and snaps by itself
    if (!over && !sideways) return;           // the phrase list scrolls by itself
    e.preventDefault();
    if (locked) return;
    clearTimeout(settleT);
    stopGlide();
    wheeling = true;
    ticker.style.scrollSnapType = 'none';
    const d = (sideways ? e.deltaX : e.deltaY) * (e.deltaMode ? 32 : 1.15);
    const maxLeft = Math.max(0, offsets[N - 1] - margin);
    ticker.scrollLeft = clamp(ticker.scrollLeft + d, 0, maxLeft);
    clearTimeout(wheelSnapT);
    wheelSnapT = setTimeout(() => {
      wheeling = false;
      go(nearest(ticker.scrollLeft));
    }, 95);
  }, { passive: false });

  // swipe left or right over the phrases for the next or the previous country
  let sw = null, swiped = false;
  listEl.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  listEl.addEventListener('pointercancel', () => { sw = null; });
  listEl.addEventListener('pointerup', (e) => {
    if (!sw) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, quick = performance.now() - sw.t < 800;
    sw = null;
    if (quick && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) { swiped = true; setTimeout(() => { swiped = false; }, 0); go(aim + (dx < 0 ? 1 : -1)); }
  });
  listEl.addEventListener('click', (e) => {
    if (swiped) return;
    const b = e.target.closest('.row, [data-act], [data-lang]');
    if (!b) return;
    if (b.dataset.lang) setLang(b.dataset.lang);
    else if (b.dataset.act === 'next') go(idx + 1);
    else if (b.dataset.act === 'random') go(pickRandom());
    else if (b.dataset.act === 'again') teach(0);
    else if (run) teach(+b.dataset.k);
    else start(+b.dataset.k);
  });
  // scrolling the list by hand highlights and ticks right away, then speaks once scrolling settles
  let listT = 0, listRaf = 0;
  function topRow() {
    const top = listEl.scrollTop + parseFloat(getComputedStyle(listEl).paddingTop);
    let k = 0, bd = 1e9;
    rowEls.concat(endEl).forEach((el, i) => { const d = Math.abs(el.offsetTop - top); if (d < bd) { bd = d; k = i; } });
    return k;
  }
  listEl.addEventListener('scroll', () => {
    clearTimeout(listT);
    if (performance.now() < listLockUntil) return;
    if (!listRaf) {
      listRaf = requestAnimationFrame(() => {
        listRaf = 0;
        if (performance.now() < listLockUntil || view !== 'main') return;
        const k = topRow();
        if (k !== scrolledRow) { scrolledRow = k; softTick(); }
        if (k !== cur) setCur(k, { scroll: false });
      });
    }
    listT = setTimeout(() => {
      if (performance.now() < listLockUntil || view !== 'main') return;
      const k = topRow();
      if (k !== cur) setCur(k, { scroll: false });
      if (run && k !== spokeRow) teach(k);
    }, 140);
  }, { passive: true });
  langEl.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== lang) setLang(b.dataset.lang); });

  $('go').addEventListener('click', () => { if (run) pause(); else start(); });
  $('again').addEventListener('click', () => teach(cur < rows.length ? cur : 0, true));
  function onward() {                         // the Next button, and the down arrow
    if (cur >= rows.length) return go(aim + 1);
    if (run && !hearing) markDone(cur);       // with no microphone we take your word for it
    teach(cur + 1);
  }
  $('skip').addEventListener('click', onward);

  /* ---------------------------------------------------------------- the language picker */
  const pickEl = $('picker'), pickList = $('pickList'), pickSearch = $('pickSearch');
  // the most spoken first, then the rest by name
  const TOP = ['en', 'zh', 'hi', 'es', 'fr', 'ar', 'ptb', 'pt', 'ru', 'ja', 'de', 'id', 'tr', 'ko', 'vi', 'it', 'th', 'pl', 'uk', 'nl', 'sv', 'zht', 'yue'];
  const choices = Object.keys(H.languages).filter(canFrom).sort((a, b) => {
    const ra = TOP.indexOf(a) < 0 ? 999 : TOP.indexOf(a), rb = TOP.indexOf(b) < 0 ? 999 : TOP.indexOf(b);
    return ra - rb || H.language(a).name.localeCompare(H.language(b).name);
  });
  function drawPicker() {
    const q = H.fold(pickSearch.value);
    // each language under its own name, with its name in the language you are reading now underneath
    const sub = (L) => (from === 'en' ? L.name : langName(L.id));
    const hit = (L) => !q || [L.name, L.endonym, L.endonymRoman || '', sub(L)].some((n) => H.fold(n).indexOf(q) >= 0);
    pickList.innerHTML = choices.map((id) => H.language(id)).filter(hit).map((L) =>
      '<button type="button" data-from="' + L.id + '" class="' + (L.id === from ? 'is-on' : '') + '"><b lang="' + L.id + '" dir="' + L.dir + '">' + esc(L.endonym) + '</b><span>' + esc(sub(L)) + '</span></button>').join('') || '<p>…</p>';
  }
  function openPicker() {
    if (view === 'map') closeMap();
    if (view === 'finder') closeFinder(false);
    if (view !== 'main') return;
    view = 'picker'; root.dataset.view = 'picker'; $('langBtn').setAttribute('aria-expanded', 'true');
    hush();
    pickSearch.value = '';
    drawPicker();
    pickEl.hidden = false; pickList.scrollTop = 0;
    requestAnimationFrame(() => pickEl.classList.add('is-open'));
    if (matchMedia('(hover: hover)').matches) pickSearch.focus();
  }
  function closePicker(resume, returnFocus) {
    if (view !== 'picker') return;
    view = 'main'; root.dataset.view = 'main'; $('langBtn').setAttribute('aria-expanded', 'false');
    pickEl.classList.remove('is-open');
    setTimeout(() => { if (view !== 'picker') pickEl.hidden = true; }, 340);
    if (returnFocus) $('langBtn').focus();
    if (resume !== false && run) teach(cur < 0 ? 0 : cur);
  }
  $('langBtn').addEventListener('click', () => { if (view === 'picker') closePicker(); else openPicker(); });
  pickSearch.addEventListener('input', drawPicker);
  pickSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const b = pickList.querySelector('[data-from]'); if (b) b.click(); }
    if (e.key !== 'Escape') e.stopPropagation();
  });
  pickList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-from]');
    if (!b) return;
    closePicker(false);
    setFrom(b.dataset.from);
  });

  /* ---------------------------------------------------------------- country & language search */
  const findEl = $('finder'), findList = $('findList'), findSearch = $('findSearch');
  let findMatches = [];
  function drawFinder() {
    const q = H.fold(findSearch.value.trim());
    const out = [];
    list.forEach((c) => {
      const local = label[c.code];
      const langHits = c.langs.map((id) => ({ id: id, L: H.language(id), ln: langName(id) }));
      const matchedLang = q ? langHits.find((x) => [x.ln, x.L.name, x.L.endonym, x.L.endonymRoman || ''].some((n) => H.fold(n).indexOf(q) >= 0)) : null;
      const h = H.hello(c.code);
      const nameHit = !q || [local, c.name, c.code, c.capital || '', h.t || '', h.r || ''].some((n) => H.fold(n).indexOf(q) >= 0);
      if (!nameHit && !matchedLang) return;
      const score = !q ? 0 : (H.fold(local).indexOf(q) === 0 || H.fold(c.name).indexOf(q) === 0 ? 0 : H.fold(local).indexOf(q) > 0 || H.fold(c.name).indexOf(q) > 0 ? 1 : matchedLang && c.langs[0] === matchedLang.id ? 2 : matchedLang && H.fold(matchedLang.ln).indexOf(q) === 0 ? 3 : 4);
      const pickLang = matchedLang ? matchedLang.id : c.langs[0];
      const ph = H.phrase(c.code, 'hello', pickLang) || h;
      out.push({ c: c, local: local, score: score, lang: pickLang, langLabel: matchedLang ? matchedLang.ln : langName(c.langs[0]), hello: ph.t });
    });
    out.sort((a, b) => a.score - b.score || a.local.localeCompare(b.local));
    findMatches = out;
    findList.innerHTML = out.map((m) =>
      '<button type="button" data-code="' + m.c.code + '" data-lang="' + esc(m.lang) + '" class="' + (m.c.code === list[idx].code ? 'is-on' : '') + '">' +
      '<b>' + esc(m.local) + '</b><span>' + esc(m.langLabel) + (m.hello ? ' · ' + esc(m.hello) : '') + '</span></button>'
    ).join('') || '<p class="finder-empty">No countries or languages matched.</p>';
  }
  function openFinder() {
    if (view === 'map') closeMap();
    if (view === 'picker') closePicker(false);
    if (view !== 'main') return;
    view = 'finder'; root.dataset.view = 'finder'; $('searchBtn').setAttribute('aria-expanded', 'true');
    hush();
    findSearch.value = '';
    drawFinder();
    findEl.hidden = false; findList.scrollTop = 0;
    requestAnimationFrame(() => findEl.classList.add('is-open'));
    if (matchMedia('(hover: hover)').matches) findSearch.focus();
  }
  function closeFinder(resume, returnFocus) {
    if (view !== 'finder') return;
    view = 'main'; root.dataset.view = 'main'; $('searchBtn').setAttribute('aria-expanded', 'false');
    findEl.classList.remove('is-open');
    paint(list[idx].code);
    setTimeout(() => { if (view !== 'finder') findEl.hidden = true; }, 340);
    if (returnFocus) $('searchBtn').focus();
    if (resume !== false && run) teach(cur < 0 ? 0 : cur);
  }
  $('searchBtn').addEventListener('click', () => { if (view === 'finder') closeFinder(); else openFinder(); });
  findSearch.addEventListener('input', () => { drawFinder(); findList.scrollTop = 0; });
  findSearch.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const b = findList.querySelector('[data-code]'); if (b) b.click(); }
    if (e.key !== 'Escape') e.stopPropagation();
  });
  findList.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = e.target.closest('[data-code]');
    if (b && colourOf[b.dataset.code]) paint(b.dataset.code);
  });
  findList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-code]');
    if (!b) return;
    const code = b.dataset.code, pickedLang = b.dataset.lang;
    closeFinder(false);
    jumpTo(at[code]);
    if (pickedLang && pickedLang !== lang) setLang(pickedLang);
  });

  /* ---------------------------------------------------------------- the map: the whole world, flat */
  const mapEl = $('map'), svg = $('world'), land = $('land'), mapName = $('mapName'), mapHello = $('mapHello');
  const TERRITORY = {
    'Greenland': 'DK',
    'Puerto Rico': 'US',
    'Falkland Is.': 'GB',
    'New Caledonia': 'FR',
    'Fr. S. Antarctic Lands': 'FR',
    'W. Sahara': 'MA',
  };
  const MAPW = 1000, UNIT = MAPW / (2 * Math.PI);
  const Y_TOP = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * 84 * Math.PI / 180));
  const Y_BOT = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * (-57) * Math.PI / 180));
  const MAPH = Math.ceil((Y_TOP - Y_BOT) * UNIT);
  function project(lng, lat) {              // Miller Cylindrical: familiar proportions, un-stretched across latitudes
    const clat = clamp(lat, -57, 84) * Math.PI / 180;
    const x = (lng * Math.PI / 180 + Math.PI) * UNIT;
    const y = (Y_TOP - 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * clat))) * UNIT;
    return [x, y];
  }
  let mapReady = null, dots = [], elsByCode = new Map(), hotEls = [], k = 1, tx = 0, ty = 0, k0 = 1, hot = null, hotTerr = '';
  function buildMap() {
    if (mapReady) return mapReady;
    mapReady = H.geo('110m').then((geo) => {
      let html = '';
      geo.features.forEach((f) => {
        if (f.properties.kind === 'antarctica') return;
        const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
        let d = '';
        polys.forEach((poly) => poly.forEach((ring) => {
          // A shape that crosses the date line (Russia, Fiji) is kept in one piece: it runs on past the edge
          // of the map instead of jumping to the other side and drawing a streak across the world.
          let turn = 0, sum = 0;
          const lngs = ring.map((pt, i) => {
            if (i) { const step = pt[0] - ring[i - 1][0]; if (step > 180) turn -= 360; else if (step < -180) turn += 360; }
            sum += pt[0] + turn;
            return pt[0] + turn;
          });
          const mean = sum / ring.length, home = mean > 180 ? -360 : mean < -180 ? 360 : 0;
          ring.forEach((pt, i) => { const p = project(lngs[i] + home, pt[1]); d += (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); });
          d += 'Z';
        }));
        const rawCode = f.properties.code;
        const terr = !rawCode && TERRITORY[f.properties.name] ? f.properties.name : null;
        const code = rawCode || (terr ? TERRITORY[terr] : null);
        const attrs = code && colourOf[code]
          ? ' data-code="' + code + '"' + (terr ? ' data-terr="' + esc(terr) + '"' : '')
          : ' class="is-inert"';
        html += '<path d="' + d + '"' + attrs + '/>';
      });
      // countries too small to have a shape at this scale are dots
      H.countries.filter((c) => c.micro).forEach((c) => { const p = project(c.lng, c.lat); html += '<circle cx="' + p[0].toFixed(2) + '" cy="' + p[1].toFixed(2) + '" r="3" data-code="' + c.code + '"/>'; });
      land.innerHTML = html;
      dots = Array.from(land.querySelectorAll('circle'));
      elsByCode = new Map();
      land.querySelectorAll('[data-code]').forEach((el) => {
        const c = el.dataset.code;
        if (!elsByCode.has(c)) elsByCode.set(c, []);
        elsByCode.get(c).push(el);
      });
      paintMapDone();
    });
    return mapReady;
  }
  const mapPads = () => {
    const shortH = HT <= 520;
    return { top: shortH ? 48 : phone ? 62 : 76, bot: shortH ? 68 : phone ? 115 : 132, x: 34 };
  };
  // Fit the whole world cleanly between the top bar and bottom label on desktop; allow panning on narrow phones.
  const sizeMap = () => {
    const p = mapPads();
    k0 = phone
      ? Math.max((W / MAPW) * 1.15, ((HT - p.top - p.bot) * 0.65) / MAPH)
      : Math.min((W - p.x * 2) / (MAPW * 1.03), (HT - p.top - p.bot) / MAPH);
  };
  const centre = (pt) => { const p = mapPads(); tx = W / 2 - pt[0] * k; ty = (p.top + HT - p.bot) / 2 - pt[1] * k; };
  function clampView() {                      // the map can be moved around, never trapped behind the bar or bottom label
    const p = mapPads(), w = MAPW * k, h = MAPH * k, availH = HT - p.top - p.bot;
    tx = w + p.x * 2 <= W ? (W - w) / 2 : clamp(tx, W - w - p.x, p.x);
    ty = h <= availH ? p.top + (availH - h) / 2 : clamp(ty, HT - p.bot - h, p.top);
  }
  function apply(ms) {
    land.style.transition = ms && !reduce ? 'transform ' + ms + 'ms cubic-bezier(.16, 1, .3, 1)' : 'none';
    land.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    const r = ((phone ? 6.5 : 5.2) / k).toFixed(2);
    dots.forEach((c) => c.setAttribute('r', r));
  }
  function zoomAt(px, py, factor, ms) {
    const p = mapPads(), nk = clamp(k * factor, Math.min(k0, (W - p.x * 2) / MAPW), k0 * 14), f = nk / k;
    tx = px - (px - tx) * f; ty = py - (py - ty) * f; k = nk;
    clampView(); apply(ms);
  }
  // One country at a time is lit: its shape goes white, the screen takes its colour, its name and hello appear.
  function setHot(code, quiet, terr) {
    terr = terr || '';
    if (!code || (code === hot && terr === hotTerr)) return;
    const sameCode = code === hot;
    hot = code; hotTerr = terr;
    if (!sameCode) {
      for (let i = 0; i < hotEls.length; i++) hotEls[i].classList.remove('is-hot');
      hotEls = elsByCode.get(code) || [];
      for (let i = 0; i < hotEls.length; i++) hotEls[i].classList.add('is-hot');
      const h = H.hello(code);
      mapHello.innerHTML = '<span lang="' + esc(h.lang || 'und') + '" dir="' + h.dir + '">' + esc(h.t) + '</span>' + (h.r ? '<i>' + esc(h.r) + '</i>' : '');
      if (!reduce || quiet) paint(code);
      if (!quiet) tick();
    }
    mapName.textContent = terr ? terr + ' · ' + label[code] : label[code];
  }
  const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]];
  function exactHit(x, y) {
    const el = document.elementFromPoint(x, y), n = el && el.closest ? el.closest('[data-code]') : null;
    return n && land.contains(n) ? { code: n.dataset.code, terr: n.dataset.terr || '' } : null;
  }
  function hitAt(x, y) {
    const direct = exactHit(x, y);
    if (direct) return direct;
    // Pointer is over empty ocean: gently snap to nearby islands and small-country dots.
    for (const r of [7, 14]) {
      for (let i = 0; i < DIRS8.length; i++) {
        const hit = exactHit(x + DIRS8[i][0] * r, y + DIRS8[i][1] * r);
        if (hit) return hit;
      }
    }
    const maxR = phone ? 24 : 18;
    let best = null, bestD = maxR * maxR;
    for (let i = 0; i < dots.length; i++) {
      const c = dots[i], sx = tx + (+c.getAttribute('cx')) * k, sy = ty + (+c.getAttribute('cy')) * k;
      const dx = x - sx, dy = y - sy, d2 = dx * dx + dy * dy;
      if (d2 <= bestD) { bestD = d2; best = c; }
    }
    return best ? { code: best.dataset.code, terr: best.dataset.terr || '' } : null;
  }
  function openMap() {
    if (view === 'picker') closePicker(false);
    if (view === 'finder') closeFinder(false);
    if (view !== 'main') return;
    view = 'map'; root.dataset.view = 'map'; $('mapBtn').setAttribute('aria-expanded', 'true');
    hush();
    mapEl.hidden = false;
    buildMap().then(() => {
      if (view !== 'map') return;
      const c = list[idx], pt = project(c.lng, c.lat);
      sizeMap();
      paintMapDone();
      hot = null; hotTerr = ''; setHot(c.code, true);
      k = k0 * 3.5; centre(pt); apply(0);                  // begin close in on where you are...
      void land.getBoundingClientRect();
      mapEl.classList.add('is-open');
      k = k0;
      const p = mapPads(), availH = HT - p.top - p.bot;
      if (MAPW * k0 <= W - p.x * 2 && MAPH * k0 <= availH) {
        tx = (W - MAPW * k0) / 2;
        ty = p.top + (availH - MAPH * k0) / 2;
      } else centre(pt);
      clampView(); apply(340);                             // ...and pull back briskly to the full world
    });
  }
  function closeMap(code, returnFocus) {
    if (view !== 'map') return;
    view = 'main'; root.dataset.view = 'main'; $('mapBtn').setAttribute('aria-expanded', 'false');
    const i = code && at[code] != null ? at[code] : idx, c = list[i];
    if (code) { k = Math.max(k0 * 4, k * 1.5); centre(project(c.lng, c.lat)); apply(240); }       // dive into the country that was picked
    mapEl.classList.remove('is-open');
    setTimeout(() => { if (view !== 'map') mapEl.hidden = true; }, 260);
    if (returnFocus) $('mapBtn').focus();
    if (i !== idx) jumpTo(i);
    else { paint(c.code); if (run) teach(cur < 0 ? 0 : cur); }
  }
  $('mapBtn').addEventListener('click', () => { if (view === 'map') closeMap(); else openMap(); });
  $('zoomIn').addEventListener('click', () => zoomAt(W / 2, HT / 2, 1.7, 220));
  $('zoomOut').addEventListener('click', () => zoomAt(W / 2, HT / 2, 1 / 1.7, 220));

  // drag to move around, pinch or scroll to zoom, hover to look, click to go
  const pts = new Map();
  let travelled = 0, pinch = 0;
  const spread = () => { const p = Array.from(pts.values()); return Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); };
  svg.addEventListener('pointerdown', (e) => {
    svg.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) travelled = 0;
    if (pts.size === 2) pinch = spread();
    unlockAudio();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) {                          // nothing pressed: just looking, instant highlight
      if (e.pointerType !== 'mouse') return;
      const hit = hitAt(e.clientX, e.clientY);
      svg.classList.toggle('is-near', !!hit);
      if (hit && (hit.code !== hot || hit.terr !== hotTerr)) setHot(hit.code, false, hit.terr);
      return;
    }
    const was = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) {
      travelled += Math.abs(e.clientX - was[0]) + Math.abs(e.clientY - was[1]);
      if (travelled > 5) { tx += e.clientX - was[0]; ty += e.clientY - was[1]; clampView(); apply(0); svg.classList.add('is-drag'); }
    } else if (pts.size === 2) {
      const p = Array.from(pts.values()), d = spread();
      if (pinch) zoomAt((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, d / pinch, 0);
      pinch = d; travelled = 99;
    }
  });
  function lift(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    svg.classList.remove('is-drag');
    if (pts.size || travelled > 5 || e.type !== 'pointerup') return;
    const hit = hitAt(e.clientX, e.clientY);              // a click, not a drag: go there
    if (hit) { setHot(hit.code, true, hit.terr); closeMap(hit.code); }
  }
  svg.addEventListener('pointerup', lift);
  svg.addEventListener('pointercancel', lift);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0018)), 0); }, { passive: false });

  /* ---------------------------------------------------------------- keys */
  let typed = '', typedAt = 0;
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (view === 'finder') closeFinder(true, true); else openFinder(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key, onButton = e.target.tagName === 'BUTTON' || e.target.tagName === 'A';
    if (view !== 'main') {
      if (key === 'Escape') {
        if (view === 'map') closeMap(undefined, true);
        else if (view === 'finder') closeFinder(true, true);
        else closePicker(true, true);
      }
      else if (view === 'map' && (key === '+' || key === '=')) { e.preventDefault(); zoomAt(W / 2, HT / 2, 1.7, 220); }
      else if (view === 'map' && (key === '-' || key === '_')) { e.preventDefault(); zoomAt(W / 2, HT / 2, 1 / 1.7, 220); }
      return;
    }
    if (key === '/' && !onButton) { e.preventDefault(); openFinder(); return; }
    if (key === 'ArrowRight') { e.preventDefault(); go(aim + 1); }
    else if (key === 'ArrowLeft') { e.preventDefault(); go(aim - 1); }
    else if (key === 'ArrowDown') { e.preventDefault(); if (cur < rows.length) softTick(); onward(); }
    else if (key === 'ArrowUp') { e.preventDefault(); if (cur > 0) softTick(); teach(cur - 1); }
    else if (key === 'Home') { e.preventDefault(); go(0); }
    else if (key === 'End') { e.preventDefault(); go(N - 1); }
    else if (key === 'Escape') { if (run) pause(); }
    else if (key === ' ' && !onButton) { e.preventDefault(); if (run) pause(); else start(); }
    else if (key === 'Enter' && !onButton) { e.preventDefault(); teach(cur < rows.length ? cur : 0, true); }
    else if (e.shiftKey && key.toLowerCase() === 'r' && !onButton) { e.preventDefault(); go(pickRandom()); }
    else if (key.length === 1 && /\p{L}/u.test(key)) {         // type a few letters to jump: "bra" goes to Brazil
      const now = Date.now();
      typed = (now - typedAt < 900 ? typed : '') + H.fold(key); typedAt = now;
      const i = list.findIndex((c) => H.fold(label[c.code]).indexOf(typed) === 0);
      if (i >= 0) go(i);
    }
  });

  window.addEventListener('hashchange', () => { const c = H.fromHash(); if (c && at[c.code] !== idx) { if (view === 'main') go(at[c.code]); else jumpTo(at[c.code]); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden && run) pause(); });
  let lastW = 0, lastH = 0, sizeT = 0;
  function resized() {
    const cw = document.documentElement.clientWidth || window.innerWidth;
    const ch = document.documentElement.clientHeight || window.innerHeight;
    if (cw === lastW && Math.abs(ch - lastH) < 80) return;
    lastW = cw; lastH = ch;
    const keep = Math.max(0, cur);
    hush();
    locked = true;
    layout();
    park();
    render();
    setCur(keep, { jump: true });
    if (view === 'map') { sizeMap(); k = Math.max(k, Math.min(k0, (W - mapPads().x * 2) / MAPW)); clampView(); apply(0); }
    else if (run && view === 'main') teach(keep);
  }
  window.addEventListener('resize', () => { clearTimeout(sizeT); sizeT = setTimeout(resized, 160); });
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(sizeT); sizeT = setTimeout(resized, 80); }).observe(root);

  /* ---------------------------------------------------------------- go */
  let asked = null;
  try { asked = new URLSearchParams(location.search).get('from'); } catch (e) { /* no address to read */ }
  useFrom(asked || store.from || guessed);
  buildStrip(); words();
  const hashed = H.fromHash();
  const first = at[hashed ? hashed.code : store.last] != null ? at[hashed ? hashed.code : store.last] : at[START];
  lastW = document.documentElement.clientWidth || window.innerWidth;
  lastH = document.documentElement.clientHeight || window.innerHeight;
  idx = aim = first;
  layout();
  show(first);
  ticker.style.scrollSnapType = 'none';
  ticker.scrollLeft = offsets[first] - margin;
  // the web font changes every width, so measure again once it is in, then let the strip move
  const fontsIn = document.fonts ? document.fonts.ready : Promise.resolve();
  function playEntrance() {
    root.classList.remove('is-ready');
    void root.offsetWidth;
    requestAnimationFrame(() => root.classList.add('is-ready'));
  }
  Promise.race([fontsIn, wait(220)]).then(() => {
    const keep = Math.max(0, cur);
    layout();
    park();
    if (!run) { render(); setCur(keep, { jump: true }); }
    dirty = false;
    H.setHash(list[idx].code);
    playEntrance();
  });
  fontsIn.then(() => {
    if (view === 'main' && !drag) { layout(); park(); }
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) playEntrance(); });
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', () => {
      if (view === 'main' && !drag) { layout(); park(); }
    });
  }
  setTimeout(buildMap, 250);                // have the map ready almost immediately after load

  // for tests: mic.fake() pretends a microphone is there, mic.simulate('こんにちは') pretends that was heard
  window.mic = {
    fake: function () { fake = true; return true; },
    simulate: function (text, final) { ear.hear([text], final !== false); return phase; },
    get active() { return !!ear.rec; },
    get state() { return phase; },
  };
  window.sayItBack = {
    go: go, teach: teach, start: start, pause: pause, colours: colourOf, setFrom: setFrom,
    openMap: openMap, closeMap: closeMap, openPicker: openPicker, openFinder: openFinder, closeFinder: closeFinder, fill: fill,
    index: (code) => at[code],
    get row() { return cur; }, get running() { return run; }, get from() { return from; }, get view() { return view; }, get celebrations() { return celebrations; },
    // renders the scroll clicks without playing them and measures peak level, for tests
    tick: function () {
      const off = new OfflineAudioContext(1, 44100 * 0.1, 44100);
      clickSound(off);
      return off.startRendering().then((buf) => {
        const d = buf.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
        return { peak: +peak.toFixed(3) };
      });
    },
    softTick: function () {
      const off = new OfflineAudioContext(1, 44100 * 0.1, 44100);
      softClickSound(off);
      return off.startRendering().then((buf) => {
        const d = buf.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
        return { peak: +peak.toFixed(3) };
      });
    },
    // renders the finishing bells without playing them and measures the result, for tests (there is no way to listen in a test browser)
    bells: function () {
      const off = new OfflineAudioContext(1, 44100 * 1.3, 44100);
      bells(off);
      return off.startRendering().then((buf) => {
        const d = buf.getChannelData(0);
        let peak = 0, last = 0, first = -1;
        for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; if (v > 0.005) { last = i; if (first < 0) first = i; } }
        let second = 0;                                   // how loud it is where the second bell should be striking
        for (let i = Math.round(0.17 * 44100); i < Math.round(0.21 * 44100); i++) second = Math.max(second, Math.abs(d[i]));
        return { peak: +peak.toFixed(3), starts: +(first / 44100).toFixed(3), audibleFor: +((last - first) / 44100).toFixed(2), secondBell: +second.toFixed(3) };
      });
    },
    // resolves when the lesson reaches a phase ('listening', 'end', 'manual'...), for tests
    when: function (p, ms) { return new Promise((res) => { const t0 = Date.now(), iv = setInterval(() => { if (phase === p || Date.now() - t0 > (ms || 9000)) { clearInterval(iv); res(phase + ' row ' + cur + ' | ' + capEl.textContent); } }, 40); }); },
  };
  // the same handle the other concepts expose, so the shared smoke test can read where this one is
  window.guide = { get current() { return list[idx]; }, get last() { return rows[Math.min(Math.max(cur, 0), rows.length - 1)] || null; } };
})();
