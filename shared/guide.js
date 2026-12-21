/* howdoyousayhello.com shared kit, part two: the guide.

   Load after hello.js:
     <script src="../../shared/guide.js"></script>

   Hello.guide()  the brain every concept shares: which country is open, what was said last, voice intents,
                  the hands-off tour, "my turn" practice, next / back / random. It never touches the page.
   Hello.sheet()  renders one country (hello, tip, phrases, local expressions) as plain markup with hs- class
                  names. Each concept styles it its own way, or ignores it and draws its own.
   Hello.dock()   the microphone button, the live caption and the "try saying" chips, as plain hd- markup.

   See shared/README.md. */
(function () {
  'use strict';
  const H = window.Hello;
  if (!H) return;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plain = (en) => String(en || '').replace(/[.!?]+$/, '').replace(/ \.\.\.$/, '');
  const shortLang = (name) => String(name || '').split(' (')[0];
  H.esc = esc;

  // Countries that make a good first impression: a spread of scripts and continents.
  const OPENERS = ['JP', 'FR', 'BR', 'KE', 'IN', 'EG', 'TH', 'IT', 'MX', 'KR', 'GR', 'NZ', 'MA', 'VN', 'TR', 'ET', 'GE', 'PE', 'FJ', 'SE', 'CN', 'IL', 'ES', 'DE', 'ID', 'AU', 'NG', 'IS'];
  const TOUR_OK = { stop: 1, next: 1, back: 1, home: 1, random: 1, repeat: 1, slower: 1, help: 1 };

  H.guide = function (o) {
    o = o || {};
    const subs = {};
    const g = { current: null, lang: null, last: null, history: [], visited: {}, touring: false, level: 0 };
    let tourToken = 0, attractTimer = null, greeted = false, meter = null;

    try { JSON.parse(localStorage.getItem('hello.visited') || '[]').forEach((c) => { g.visited[c] = true; }); } catch (e) { /* private mode */ }

    g.on = function (name, fn) { (subs[name] = subs[name] || []).push(fn); return g; };
    function emit(name, a, b, c) {
      const key = 'on' + name[0].toUpperCase() + name.slice(1);
      if (typeof o[key] === 'function') { try { o[key](a, b, c); } catch (e) { console.error(e); } }
      (subs[name] || []).forEach((fn) => { try { fn(a, b, c); } catch (e) { console.error(e); } });
    }
    const cap = (text, kind) => emit('caption', text, kind || 'say');
    g.caption = cap;        // a concept can put its own line in the dock: guide.caption('Curtain.', 'hint')

    // A phrase for a country in the wanted language, or failing that in another of its languages.
    function best(code, id, lang) {
      const c = H.country(code);
      if (!c) return null;
      const order = [lang || c.langs[0]].concat(c.langs);
      for (let i = 0; i < order.length; i++) {
        const p = H.phrase(c.code, id, order[i]);
        if (p) return p;
      }
      return null;
    }
    g.phrase = (id, lang) => (g.current ? best(g.current.code, id, lang || g.lang) : null);

    function show(code, info) {
      const c = H.country(code);
      if (!c) return null;
      info = info || {};
      if (g.current && g.current.code !== c.code && !info.back) {
        g.history.push({ code: g.current.code, lang: g.lang });
        if (g.history.length > 60) g.history.shift();
      }
      g.current = c;
      g.lang = info.lang && c.langs.indexOf(info.lang) >= 0 ? info.lang : c.langs[0];
      if (!info.auto) {
        g.visited[c.code] = true;
        try { localStorage.setItem('hello.visited', JSON.stringify(Object.keys(g.visited))); } catch (e) { /* private mode */ }
      }
      H.setHash(c.code);
      g.last = (info.phraseId && best(c.code, info.phraseId, g.lang)) || (g.lang === c.langs[0] ? H.hello(c.code) : best(c.code, 'hello', g.lang)) || H.hello(c.code);
      emit('country', c, { lang: g.lang, phraseId: info.phraseId || null, via: info.via || 'click', phrase: g.last, auto: !!info.auto });
      return c;
    }

    function sayParts(parts, ph, opts) {
      if (ph) { g.last = ph; emit('phrase', ph, true); }
      return H.narrate(parts, opts).then((res) => {
        if (ph) emit('phrase', ph, false, res);
        return res;
      });
    }

    // Say a phrase for the open country. intro=true adds the English narrator ("In Japan, thank you is").
    function answer(phraseId, intro, opts) {
      const c = g.current;
      if (!c) return Promise.resolve({ ok: false });
      const id = phraseId || 'hello';
      let ph = id === 'hello' && g.lang === c.langs[0] ? H.hello(c.code) : best(c.code, id, g.lang);
      if (!ph) {
        const meta = H.phraseList.find((p) => p.id === id);
        ph = H.hello(c.code);
        cap('No “' + plain(meta ? meta.en : id) + '” for ' + c.name + ' yet. Here is hello: ' + ph.t, 'hint');
        return sayParts(intro ? ['I do not have that one for ' + c.name + ' yet. Hello is', ph] : [ph], ph, opts);
      }
      const what = ph.id === 'hello' ? 'hello' : '“' + plain(ph.en) + '”';
      const inLang = ph.lang !== c.langs[0] ? ' in ' + shortLang(ph.langName) : '';
      cap('In ' + c.name + inLang + ', ' + what + ' is ' + ph.t + (ph.r ? ' (' + ph.r + ')' : ''), 'say');
      const spoken = ph.id === 'hello' ? 'hello' : '"' + plain(ph.en) + '"';
      return sayParts(intro ? ['In ' + c.name + inLang + ', ' + spoken + ' is', ph] : [ph], ph, opts);
    }

    function stopTour() {
      tourToken++;
      if (g.touring) { g.touring = false; emit('tour', false, 0, 0); }
    }
    function touched() { if (attractTimer) { clearInterval(attractTimer); attractTimer = null; emit('attract', false); } }

    /* ---- things a concept calls ---- */

    // Open a country. opts: {lang, phraseId, speak: true, intro: false, via: 'click'}
    g.go = function (code, opts) {
      opts = opts || {};
      touched(); stopTour();
      const c = show(code, opts);
      if (!c) return Promise.resolve({ ok: false });
      if (opts.speak === false) { H.stop(); return Promise.resolve({ ok: true }); }
      return answer(opts.phraseId, !!opts.intro);
    };
    // Say one phrase of the open country (tap on a phrase). opts: {intro, rate}
    g.say = function (phraseId, opts) {
      opts = opts || {};
      touched(); stopTour();
      return answer(phraseId, !!opts.intro, opts.rate ? { rate: opts.rate } : null);
    };
    // Say one of the country's local expressions by index.
    g.sayLocal = function (i) {
      touched(); stopTour();
      const ph = g.current && H.local(g.current.code)[i];
      if (!ph) return Promise.resolve({ ok: false });
      cap(ph.t + (ph.r ? ' (' + ph.r + ')' : '') + ': ' + ph.means, 'say');
      return sayParts([ph], ph);
    };
    g.setLang = function (lang) {
      if (!g.current) return;
      touched(); stopTour();
      show(g.current.code, { lang: lang, via: 'click', back: true });
      return answer('hello', false);
    };
    g.repeat = function (rate) {
      touched();
      if (!g.last) return Promise.resolve({ ok: false });
      return sayParts([g.last], g.last, rate ? { rate: rate } : null);
    };
    g.slower = () => g.repeat(0.55);
    g.stop = function () { touched(); stopTour(); H.stop(); cap('', 'hint'); };

    // The country "next" goes to: the nearest one not yet seen in this visit, so "next, next, next" is a walk.
    const seen = {};
    function pickNext() {
      const cur = g.current;
      if (typeof o.order === 'function') { const c = H.country(o.order(cur, seen)); if (c) return c; }
      if (!cur) return H.country(OPENERS[0]);
      seen[cur.code] = true;
      let pool = H.countries.filter((c) => !seen[c.code]);
      if (!pool.length) { Object.keys(seen).forEach((k) => delete seen[k]); pool = H.countries.filter((c) => c.code !== cur.code); }
      return pool.reduce((a, b) => (H.distance(cur, a) <= H.distance(cur, b) ? a : b));
    }
    g.peekNext = pickNext;
    g.next = (opts) => g.go(pickNext().code, Object.assign({ intro: true, via: 'next' }, opts));
    g.back = function (opts) {
      const prev = g.history.pop();
      if (!prev) { cap('Nothing to go back to yet.', 'hint'); return Promise.resolve({ ok: false }); }
      return g.go(prev.code, Object.assign({ lang: prev.lang, back: true, intro: true, via: 'back' }, opts));
    };
    g.random = (opts) => g.go(H.random((c) => !seen[c.code], g.current).code, Object.assign({ intro: true, via: 'random' }, opts));
    g.neighbour = function (opts) {
      if (!g.current) return g.random(opts);
      let pool = H.neighbours(g.current.code);
      const fresh = pool.filter((c) => !seen[c.code]);
      if (fresh.length) pool = fresh;
      const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)]
        : H.countries.filter((c) => c.code !== g.current.code).reduce((a, b) => (H.distance(g.current, a) <= H.distance(g.current, b) ? a : b));
      seen[g.current.code] = true;
      return g.go(pick.code, Object.assign({ intro: true, via: 'neighbour' }, opts));
    };
    // The phrase after the last one said.
    g.more = function () {
      if (!g.current) return Promise.resolve({ ok: false });
      touched(); stopTour();
      const list = H.phrases(g.current.code, g.lang);
      const at = g.last ? list.findIndex((p) => p.id === g.last.id) : -1;
      const ph = list[(at + 1) % list.length];
      return ph ? answer(ph.id, true) : Promise.resolve({ ok: false });
    };

    // Hands-off lesson: every phrase (or one group) of the open country, with a gap to repeat each one.
    g.tour = async function (group) {
      const c = g.current;
      if (!c) return;
      touched(); stopTour();
      const token = ++tourToken;
      let list = H.phrases(c.code, g.lang);
      if (group) list = list.filter((p) => p.group === group);
      if (!list.length) return;
      g.touring = true;
      emit('tour', true, 0, list.length);
      cap(shortLang(list[0].langName) + ' for ' + c.name + '. Repeat after each one. Say “stop” to end.', 'hint');
      await H.narrate([shortLang(list[0].langName) + ' for ' + c.name + '. Repeat after me.']);
      for (let k = 0; k < list.length && token === tourToken; k++) {
        const ph = list[k];
        emit('tour', true, k + 1, list.length);
        cap(plain(ph.en) + ': ' + ph.t + (ph.r ? ' (' + ph.r + ')' : ''), 'say');
        const res = await sayParts([plain(ph.en), ph], ph);
        if (token !== tourToken) return;
        await wait(res.ok ? (o.tourGap || 1900) : 1700);
      }
      if (token !== tourToken) return;
      g.touring = false;
      emit('tour', false, list.length, list.length);
      cap('That was ' + c.name + '. Say “next” for another country.', 'hint');
      await H.narrate(['That was ' + c.name + '. Say next for another country.']);
    };

    // "My turn": listen to the visitor's attempt at the last phrase and score it.
    g.practice = async function () {
      const ph = g.last || (g.current && H.hello(g.current.code));
      if (!ph) return;
      touched(); stopTour();
      if (!H.voice.canHear(ph)) {
        cap('Listen, then say it out loud: ' + ph.t + (ph.p ? ' · ' + ph.p : ''), 'hint');
        emit('practice', 'unscored', ph);
        return sayParts(['Repeat after me.', ph, { pause: 500 }, ph], ph);
      }
      await sayParts([ph, 'Your turn.'], ph);
      cap('Your turn. Say: ' + ph.t + (ph.p ? ' · ' + ph.p : ''), 'hint');
      emit('practice', 'listening', ph);
      const r = await H.voice.hear(ph, { onInterim: (t) => cap(t, 'interim') });
      emit('practice', 'result', ph, r);
      if (!r.heard) { cap('Did not hear anything. Tap the microphone and try again.', 'hint'); return r; }
      const pct = Math.round(r.score * 100);
      cap('Heard “' + r.heard + '” · ' + pct + '% match' + (r.ok ? '' : ' · listen again'), 'score');
      await H.narrate([r.score >= 0.85 ? 'Lovely.' : r.ok ? 'Good. You would be understood.' : 'Not quite. Listen again.'].concat(r.ok ? [] : [ph]));
      return r;
    };

    g.help = function () {
      touched();
      emit('help');
      cap('Say a country (“Japan”), a phrase (“thank you”), or both (“how do you say cheers in Italy?”). Also: next, back, again, slower, surprise me, teach me everything, my turn, stop.', 'hint');
      return H.narrate(['Say a country, like Japan. Or ask, how do you say thank you in Brazil. You can also say next, again, slower, surprise me, teach me everything, or my turn.']);
    };
    g.home = function () { touched(); stopTour(); H.stop(); emit('home'); cap('The whole world. Say a country, or “surprise me”.', 'hint'); };

    // Act on a voice intent (also used by the "try saying" chips).
    g.handle = function (i) {
      touched();
      // a concept may take over an intent: Hello.guide({intercept(intent) { ...; return true; }})
      if (typeof o.intercept === 'function' && o.intercept(i) === true) return null;
      if (g.touring && !TOUR_OK[i.type]) return null;
      switch (i.type) {
        case 'country': case 'language': case 'region':
          stopTour();
          show(i.country, { lang: i.lang, phraseId: i.phraseId, via: 'voice' });
          return answer(i.phraseId, true);
        case 'phrase':
          stopTour();
          if (!g.current) show(OPENERS[0], { via: 'voice' });
          return answer(i.phraseId, true);
        case 'group': return g.tour(i.group);
        case 'repeat': return g.repeat();
        case 'slower': return g.slower();
        case 'stop': return g.stop();
        case 'next': return g.next();
        case 'back': return g.back();
        case 'random': return g.random();
        case 'neighbour': return g.neighbour();
        case 'tour': return g.tour();
        case 'more': return g.more();
        case 'practice': return g.practice();
        case 'home': return g.home();
        case 'help': return g.help();
        default: return null;
      }
    };

    /* ---- microphone ---- */

    function startMeter() {
      // A live loudness value (0 to 1) so designs can react to the voice before any word is understood.
      if (meter || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return; // iOS cannot share the microphone with recognition
      meter = { on: true };
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC(), an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        let smooth = 0;
        (function tick() {
          if (!meter.on) { stream.getTracks().forEach((t) => t.stop()); ctx.close(); return; }
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          const live = g.mic.state === 'listening' || g.mic.state === 'hearing';
          const lvl = live ? Math.min(1, Math.sqrt(sum / buf.length) * 4.5) : 0;
          smooth += (lvl - smooth) * (lvl > smooth ? 0.5 : 0.12);
          g.level = smooth;
          document.documentElement.style.setProperty('--mic-level', smooth.toFixed(3));
          emit('level', smooth);
          requestAnimationFrame(tick);
        })();
      }).catch(() => { meter = null; });
    }

    g.mic = H.voice.create({
      lang: o.listenIn || 'en-US',
      onState: function (s) {
        document.documentElement.dataset.mic = s;
        emit('mic', s);
        if (s === 'denied') cap('The microphone is blocked. Allow it in the address bar, or just tap: everything works by hand.', 'hint');
        else if (s === 'unsupported') cap('This browser cannot listen. Try Chrome, Edge or Safari. Everything works by tap too.', 'hint');
        else if (s === 'error') cap('Listening stopped. Tap the microphone to start again.', 'hint');
        else if (s === 'listening') {
          if (o.meter !== false) startMeter();
          if (!greeted) { greeted = true; cap('Listening. Try “Japan”, or “how do you say thank you in Brazil?”', 'hint'); }
        }
      },
      onInterim: function (t, final) { cap(t, final ? 'heard' : 'interim'); },
      onIntent: function (i) { g.handle(i); },
      onUnknown: function (t) {
        if (g.touring) return;
        cap('Heard “' + t + '”. Try a country, or a phrase like “thank you”.', 'hint');
        emit('unknown', t);
      },
    });
    document.documentElement.dataset.mic = H.voice.supported ? 'idle' : 'unsupported';
    g.toggleMic = function () {
      touched();
      if (!H.voice.supported) { g.mic.start(); return false; }
      if (g.mic.active) { g.mic.stop(); if (meter) { meter.on = false; meter = null; } document.documentElement.style.setProperty('--mic-level', 0); }
      else g.mic.start();
      return g.mic.active;
    };

    /* ---- start-up ---- */

    // Open the country in the address bar, or a good opener. Nothing is spoken: browsers need a tap first.
    g.start = function (code) {
      const c = H.fromHash() || H.country(code) || H.country(OPENERS[Math.floor(Math.random() * OPENERS.length)]);
      show(c.code, { auto: !H.fromHash(), via: 'start' });
      window.addEventListener('hashchange', () => {
        const h = H.fromHash();
        if (h && (!g.current || h.code !== g.current.code)) g.go(h.code, { speak: false, via: 'address' });
      });
      return c;
    };
    // Until the visitor does something, move to a new hello every `ms`. pick(current) may choose the country.
    g.attract = function (ms, pick) {
      touched();
      let n = 0;
      attractTimer = setInterval(() => {
        if (document.hidden) return;
        const c = (pick && H.country(pick(g.current, ++n))) || H.country(OPENERS[Math.floor(Math.random() * OPENERS.length)]);
        if (c && (!g.current || c.code !== g.current.code)) show(c.code, { auto: true, via: 'attract' });
      }, ms || 4500);
      emit('attract', true);
      const off = () => { touched(); window.removeEventListener('pointerdown', off, true); window.removeEventListener('keydown', off, true); window.removeEventListener('wheel', off, true); };
      window.addEventListener('pointerdown', off, true);
      window.addEventListener('keydown', off, true);
      window.addEventListener('wheel', off, { capture: true, passive: true });
    };
    Object.defineProperty(g, 'attracting', { get: () => !!attractTimer });
    // Common keys: arrows for next and back, R random, M microphone, T tour, Space again, Escape stop.
    g.keys = function (extra) {
      window.addEventListener('keydown', (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = (e.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (extra && extra(e) === true) return;
        const k = e.key;
        if (k === 'ArrowRight') g.next({ intro: false });
        else if (k === 'ArrowLeft') g.back({ intro: false });
        else if (k === 'r' || k === 'R') g.random({ intro: false });
        else if (k === 'm' || k === 'M') g.toggleMic();
        else if (k === 't' || k === 'T') g.tour();
        else if (k === 'Escape') g.stop();
        else if (k === ' ' && tag !== 'button' && tag !== 'a') { e.preventDefault(); g.repeat(); }
      });
    };
    g.openers = OPENERS.slice();
    return g;
  };

  /* ------------------------------------------------------------ the country sheet */

  /* Renders a country into `el` and keeps it in step with the guide.
       const sheet = Hello.sheet(el, guide, {actions: true, near: 4, groups: true});
     Markup uses hs- class names only; a concept brings all the styling.
     The phrase being spoken gets .is-saying. */
  H.sheet = function (el, guide, opts) {
    opts = Object.assign({ actions: true, near: 4, groups: true, local: true }, opts);
    let country = null;

    function phraseBtn(ph, attr, cls) {
      return '<button type="button" class="' + (cls || 'hs-phrase') + '" ' + attr + '>' +
        '<span class="hs-en">' + esc(ph.id === 'local' ? ph.means : ph.en) + '</span>' +
        '<span class="hs-t" lang="' + esc(ph.lang || 'und') + '" dir="' + ph.dir + '">' + esc(ph.t) + '</span>' +
        (ph.r ? '<span class="hs-r">' + esc(ph.r) + '</span>' : '') +
        (ph.p ? '<span class="hs-p">' + esc(ph.p) + '</span>' : '') +
        (ph.n && ph.id !== 'local' ? '<span class="hs-n">' + esc(ph.n) + '</span>' : '') +
        '</button>';
    }

    function render(c, lang) {
      country = c;
      const L = H.language(lang) || H.language(c.langs[0]);
      const hello = lang === c.langs[0] ? H.hello(c.code) : (H.phrase(c.code, 'hello', lang) || H.hello(c.code));
      const time = c.tz ? H.localTime(c.code) : null;
      const gest = H.gestures[c.gesture] || { label: '', emoji: '' };
      let html = '<header class="hs-head"><span class="hs-flag" aria-hidden="true">' + c.flag + '</span><h2 class="hs-country">' + esc(c.name) + '</h2>' +
        '<p class="hs-meta"><span class="hs-capital">' + esc(c.capital) + '</span>' + (time ? '<span class="hs-time">' + time.text + '</span>' : '') + '</p></header>';
      if (c.langs.length > 1) {
        html += '<div class="hs-langs" role="group" aria-label="Language">' + c.langs.map((id) => {
          const l = H.language(id);
          return '<button type="button" class="hs-lang' + (id === L.id ? ' is-on' : '') + '" data-lang="' + id + '" aria-pressed="' + (id === L.id) + '">' + esc(shortLang(l.name)) + '</button>';
        }).join('') + '</div>';
      }
      html += phraseBtn(hello, 'data-phrase="hello" aria-label="Hello in ' + esc(shortLang(L.name)) + ': ' + esc(hello.r || hello.t) + '. Tap to hear it"', 'hs-phrase hs-hello');
      if (hello.n) html += '<p class="hs-note">' + esc(hello.n) + '</p>';
      if (c.tip) html += '<p class="hs-tip"><span class="hs-gesture" title="' + esc(gest.label) + '" aria-hidden="true">' + gest.emoji + '</span><span><b>' + esc(gest.label.split(' (')[0]) + '.</b> ' + esc(c.tip) + '</span></p>';
      if (opts.actions) {
        html += '<div class="hs-actions"><button type="button" data-act="tour">Teach me all</button><button type="button" data-act="practice">My turn</button><button type="button" data-act="slower">Slower</button><button type="button" data-act="next">Next country</button></div>';
      }
      if (opts.groups) {
        H.byGroup(c.code, L.id).forEach((grp) => {
          const items = grp.phrases.filter((p) => p.id !== 'hello');
          if (!items.length) return;
          html += '<section class="hs-group" data-group="' + grp.id + '"><h3>' + esc(grp.name) + '</h3><ul>' +
            items.map((p) => '<li>' + phraseBtn(p, 'data-phrase="' + p.id + '"') + '</li>').join('') + '</ul></section>';
        });
        const count = H.phrases(c.code, L.id).length;
        if (count < 10 && c.langs.length > 1) {
          const other = H.language(c.langs.find((id) => id !== L.id));
          html += '<p class="hs-thin">' + esc(shortLang(L.name)) + ' has ' + count + ' phrases here so far. <button type="button" class="hs-link" data-lang="' + other.id + '">See ' + esc(shortLang(other.name)) + '</button>, also spoken in ' + esc(c.name) + '.</p>';
        }
      }
      const local = opts.local ? H.local(c.code) : [];
      if (local.length) {
        html += '<section class="hs-local"><h3>Only in ' + esc(c.name) + '</h3><ul>' + local.map((p, i) => '<li>' + phraseBtn(p, 'data-local="' + i + '"') + '</li>').join('') + '</ul></section>';
      }
      html += '<p class="hs-about"><b>' + esc(shortLang(L.name)) + '</b>' + (L.endonym && L.endonym !== L.name ? ' · <span lang="' + L.id + '" dir="' + L.dir + '">' + esc(L.endonym) + '</span>' : '') +
        (L.speakers ? ' · ' + esc(L.speakers) : '') + (L.note ? '<br>' + esc(L.note) : '') +
        (L.confidence === 'low' ? '<br><i>Only a few phrases here, and they still need a native speaker’s check.</i>' : '') + '</p>';
      if (opts.near) {
        let near = H.neighbours(c.code);
        if (near.length < 2) near = H.nearest(c.lat, c.lng, opts.near + 1).filter((x) => x.code !== c.code);
        html += '<nav class="hs-near" aria-label="Nearby countries"><h3>' + (H.neighbours(c.code).length >= 2 ? 'Next door' : 'Nearest') + '</h3>' +
          near.slice(0, opts.near).map((n) => '<button type="button" data-go="' + n.code + '"><span aria-hidden="true">' + n.flag + '</span> ' + esc(n.name) + '</button>').join('') + '</nav>';
      }
      el.innerHTML = html;
      el.dataset.country = c.code;
      el.scrollTop = 0;
    }

    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-phrase],[data-local],[data-lang],[data-go],[data-act]');
      if (!t || !el.contains(t)) return;
      if (t.dataset.phrase) guide.say(t.dataset.phrase);
      else if (t.dataset.local) guide.sayLocal(+t.dataset.local);
      else if (t.dataset.lang) guide.setLang(t.dataset.lang);
      else if (t.dataset.go) guide.go(t.dataset.go);
      else if (t.dataset.act === 'next') guide.next({ intro: false });
      else if (typeof guide[t.dataset.act] === 'function') guide[t.dataset.act]();
    });
    guide.on('country', (c, info) => render(c, info.lang));
    // .is-saying while the phrase is being spoken, .is-last afterwards, so the answer stays findable on the page.
    guide.on('phrase', (ph, on) => {
      if (!on) {
        el.querySelectorAll('.is-saying').forEach((n) => { n.classList.remove('is-saying'); n.classList.add('is-last'); });
        return;
      }
      el.querySelectorAll('.is-saying, .is-last').forEach((n) => n.classList.remove('is-saying', 'is-last'));
      if (!country || ph.country !== country.code) return;
      const local = ph.id === 'local' ? H.local(country.code).findIndex((x) => x.t === ph.t) : -1;
      const node = local >= 0 ? el.querySelector('[data-local="' + local + '"]') : el.querySelector('[data-phrase="' + ph.id + '"]');
      if (node) {
        node.classList.add('is-saying');
        if (node.scrollIntoView && ph.id !== 'hello') node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
    if (guide.current) render(guide.current, guide.lang);
    return { render: render, el: el };
  };

  /* ------------------------------------------------------------ the dock: microphone, caption, things to say */

  const MIC_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
  H.micIcon = MIC_SVG;

  /* Builds the voice controls inside `el`:
       Hello.dock(el, guide, {hints: ['Japan', 'thank you in Brazil', 'next', 'surprise me', 'teach me everything']})
     .hd-mic       the microphone button (aria-pressed, data-state = idle | listening | hearing | speaking | denied | unsupported)
     .hd-caption   what was heard, or what the site is saying (data-kind = interim | heard | say | hint | score)
     .hd-hints     chips; tapping one does exactly what saying it would do */
  H.dock = function (el, guide, opts) {
    opts = Object.assign({ hints: ['Japan', 'thank you in Brazil', 'next', 'again', 'surprise me', 'teach me everything', 'my turn'], label: 'Talk to it' }, opts);
    el.innerHTML =
      '<button type="button" class="hd-mic" aria-pressed="false" aria-label="' + esc(opts.label) + ': turn the microphone on">' + MIC_SVG + '<span class="hd-mic-label">' + esc(opts.label) + '</span></button>' +
      '<p class="hd-caption" aria-live="polite" data-kind="hint"></p>' +
      '<div class="hd-hints" role="group" aria-label="Things you can say">' + opts.hints.map((h) => '<button type="button" class="hd-hint" data-say="' + esc(h) + '">“' + esc(h) + '”</button>').join('') + '</div>';
    const mic = el.querySelector('.hd-mic'), caption = el.querySelector('.hd-caption');
    const idle = opts.idle || (H.voice.supported ? 'Tap the microphone and say a country. Or tap one of these.' : 'Tap a phrase to hear it. Voice works in Chrome, Edge and Safari.');
    caption.textContent = idle;
    mic.addEventListener('click', () => guide.toggleMic());
    el.querySelector('.hd-hints').addEventListener('click', (e) => {
      const b = e.target.closest('.hd-hint');
      if (!b) return;
      caption.textContent = b.dataset.say; caption.dataset.kind = 'heard';
      guide.handle(H.voice.parse(b.dataset.say));
    });
    let fade = null;
    guide.on('caption', (text, kind) => {
      clearTimeout(fade);
      caption.textContent = text || idle;
      caption.dataset.kind = text ? kind : 'hint';
      el.dataset.kind = caption.dataset.kind;
    });
    guide.on('mic', (s) => {
      mic.dataset.state = s; el.dataset.state = s;
      const on = s === 'listening' || s === 'hearing' || s === 'speaking';
      mic.setAttribute('aria-pressed', on);
      mic.setAttribute('aria-label', on ? 'Listening. Tap to turn the microphone off' : opts.label + ': turn the microphone on');
      const lab = mic.querySelector('.hd-mic-label');
      lab.textContent = s === 'listening' ? 'Listening' : s === 'hearing' ? 'Hearing you' : s === 'speaking' ? 'Speaking' : s === 'denied' ? 'Mic blocked' : s === 'unsupported' ? 'No voice here' : opts.label;
      if (s === 'idle') { caption.textContent = idle; caption.dataset.kind = 'hint'; }
    });
    mic.dataset.state = el.dataset.state = H.voice.supported ? 'idle' : 'unsupported';
    return { el: el, mic: mic, caption: caption };
  };

  /* ------------------------------------------------------------ the finder: every country by typing */

  /* A search box that reaches all 197 countries by name, capital, language or the hello itself.
       Hello.finder(el, guide, {placeholder: 'Find a country'})
     Empty and focused, it lists every country A to Z. Markup uses hf- class names. */
  H.finder = function (el, guide, opts) {
    opts = Object.assign({ placeholder: 'Find a country' }, opts);
    el.classList.add('hf');
    el.innerHTML = '<input class="hf-input" type="search" placeholder="' + esc(opts.placeholder) + '" aria-label="Find a country, capital or language" autocomplete="off" spellcheck="false" enterkeyhint="go">' +
      '<ul class="hf-list" hidden></ul>';
    const input = el.querySelector('input'), list = el.querySelector('ul');
    let items = [], at = 0;
    function draw() {
      const q = input.value.trim();
      items = q ? H.search(q, 12).map((r) => r.country) : H.countries;
      at = 0;
      list.innerHTML = items.map((c, i) => '<li><button type="button" class="hf-item' + (i === 0 && q ? ' is-on' : '') + '" data-code="' + c.code + '" tabindex="-1">' +
        '<span class="hf-flag" aria-hidden="true">' + c.flag + '</span><span class="hf-name">' + esc(c.name) + '</span>' +
        '<span class="hf-hello" lang="' + (c.hello.lang || 'und') + '">' + esc(c.hello.t) + '</span></button></li>').join('') ||
        '<li class="hf-none">No country matches. Try a capital or a language.</li>';
      list.hidden = false;
      list.scrollTop = 0;
      el.classList.add('is-open');
    }
    function close() { list.hidden = true; el.classList.remove('is-open'); }
    function pick(code) { input.value = ''; close(); input.blur(); guide.go(code); }
    input.addEventListener('focus', draw);
    input.addEventListener('input', draw);
    input.addEventListener('keydown', (e) => {
      const btns = list.querySelectorAll('.hf-item');
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && btns.length) {
        e.preventDefault();
        at = (at + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
        btns.forEach((b, i) => b.classList.toggle('is-on', i === at));
        btns[at].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { if (items[at]) pick(items[at].code); }
      else if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
      e.stopPropagation();
    });
    list.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.hf-item');
      if (b) { e.preventDefault(); pick(b.dataset.code); }
    });
    input.addEventListener('blur', () => setTimeout(close, 150));
    return { input: input, close: close };
  };

  // A tiny synth for clicks and ticks, so concepts need no audio files. Hello.blip({f: 1200, d: 0.03, v: 0.06, type: 'square'})
  let actx = null;
  H.blip = function (o) {
    o = o || {};
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime, osc = actx.createOscillator(), gain = actx.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.f || 880, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.d || 0.05));
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(o.v || 0.05, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (o.d || 0.05));
      osc.connect(gain).connect(actx.destination);
      osc.start(t); osc.stop(t + (o.d || 0.05) + 0.02);
    } catch (e) { /* no audio */ }
  };
  H.audio = function () { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; } catch (e) { return null; } };
})();
