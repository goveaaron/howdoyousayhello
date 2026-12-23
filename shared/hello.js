/* howdoyousayhello.com shared kit.

   Load the data first, then this file:

     <script src="../../shared/data/hello-data.js"></script>
     <script src="../../shared/hello.js"></script>

   Everything hangs off window.Hello. See shared/README.md for the full guide. */
(function () {
  'use strict';

  const D = window.HELLO_DATA;
  if (!D) {
    console.error('hello.js: load shared/data/hello-data.js before shared/hello.js');
    return;
  }

  const Hello = {};
  const script = document.currentScript;
  Hello.base = script && script.src ? script.src.replace(/[^/]*$/, '') : '';
  Hello.data = D;
  Hello.meta = D.meta;
  Hello.countries = D.countries;
  Hello.languages = D.languages;
  Hello.phraseList = D.phrases;
  Hello.groups = D.groups;
  Hello.regions = D.regions;
  Hello.gestures = {
    handshake: { label: 'Handshake', emoji: '🤝' },
    bow: { label: 'Bow', emoji: '🙇' },
    wai: { label: 'Wai (palms together, slight bow)', emoji: '🙏' },
    namaste: { label: 'Namaste (palms together)', emoji: '🙏' },
    cheek_kiss: { label: 'Cheek kiss', emoji: '😘' },
    hand_on_heart: { label: 'Hand on heart', emoji: '🫶' },
    hongi: { label: 'Hongi (pressing noses)', emoji: '👃' },
    nod: { label: 'Nod', emoji: '🙂' },
    wave: { label: 'Wave', emoji: '👋' },
    hug: { label: 'Hug', emoji: '🤗' },
    salaam: { label: 'Salaam (hand to chest)', emoji: '🫱' },
  };

  const byCode = {};
  D.countries.forEach((c) => { byCode[c.code] = c; });
  const phraseMeta = {};
  D.phrases.forEach((p) => { phraseMeta[p.id] = p; });

  /* ------------------------------------------------------------ text helpers */

  // Lower case, accents removed, punctuation to spaces. For matching Latin text.
  function fold(s) {
    return String(s || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[\u2018\u2019'`]/g, ' ')
      .replace(/[^a-z0-9\u00c0-\uffff]+/g, ' ')
      .trim();
  }
  // Lower case with spaces and punctuation removed, marks kept. For comparing native script.
  function tight(s) {
    return String(s || '').normalize('NFC').toLowerCase()
      .replace(/[\s.,!?¿¡;:'"“”‘’`،؟।。、！？·…\-–()]/g, '');
  }
  function lev(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = [];
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function similarity(a, b) {
    if (!a || !b) return 0;
    return 1 - lev(a, b) / Math.max(a.length, b.length);
  }
  Hello.fold = fold;
  Hello.similarity = (a, b) => similarity(tight(a), tight(b));

  /* ------------------------------------------------------------ lookups */

  Hello.slug = (c) => fold(typeof c === 'string' ? (byCode[c] || {}).name : c.name).replace(/ /g, '-');
  const bySlug = {};
  D.countries.forEach((c) => { bySlug[Hello.slug(c)] = c; });

  // A country by ISO code ("JP"), slug ("japan") or name ("Japan"). Null when there is no match.
  Hello.country = function (x) {
    if (!x) return null;
    if (typeof x === 'object') return x.code ? byCode[x.code] || null : null;
    const s = String(x).trim();
    return byCode[s.toUpperCase()] || bySlug[fold(s).replace(/ /g, '-')] || null;
  };
  Hello.language = (id) => D.languages[id] || null;
  Hello.flag = (code) => (Hello.country(code) || {}).flag || '';
  Hello.inRegion = (region) => D.countries.filter((c) => c.region === region);
  Hello.neighbours = (code) => ((Hello.country(code) || {}).borders || []).map((b) => byCode[b]).filter(Boolean);
  Hello.speaking = (langId) => D.countries.filter((c) => c.langs.indexOf(langId) >= 0);
  Hello.random = function (filter, not) {
    let pool = filter ? D.countries.filter(filter) : D.countries;
    if (not && pool.length > 1) pool = pool.filter((c) => c.code !== (not.code || not));
    return pool[Math.floor(Math.random() * pool.length)] || null;
  };

  // Great-circle distance in km between two countries (or {lat, lng} points).
  Hello.distance = function (a, b) {
    a = Hello.country(a) || a; b = Hello.country(b) || b;
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  Hello.nearest = function (lat, lng, count) {
    const here = { lat: lat, lng: lng };
    const sorted = D.countries.slice().sort((a, b) => Hello.distance(here, a) - Hello.distance(here, b));
    return count ? sorted.slice(0, count) : sorted[0];
  };

  // Country from the address bar: #JP, #jp, #japan, #/japan. And the way back.
  Hello.fromHash = function () {
    const h = decodeURIComponent(location.hash || '').replace(/^#\/?/, '').split(/[/?&]/)[0];
    return h ? Hello.country(h) : null;
  };
  Hello.setHash = function (code) {
    const c = Hello.country(code);
    const next = c ? '#' + Hello.slug(c) : ' ';
    if (history.replaceState) history.replaceState(null, '', c ? next : location.pathname + location.search);
    else location.hash = next;
  };

  /* ------------------------------------------------------------ phrases */

  function voiceTag(country, lang) {
    const v = country && country.voice;
    if (v && lang && v.split('-')[0].toLowerCase() === lang.bcp47.split('-')[0].toLowerCase()) return v;
    return lang ? lang.bcp47 : 'en-US';
  }
  function resolve(country, lang, id, src) {
    const meta = phraseMeta[id] || { id: id, en: '', group: '' };
    return {
      id: id, en: meta.en, group: meta.group,
      t: src.t, r: src.r || null, p: src.p || null, n: src.n || null,
      lang: lang ? lang.id : null, langName: lang ? lang.name : '',
      dir: lang ? lang.dir : 'ltr', tag: voiceTag(country, lang),
      country: country ? country.code : null,
    };
  }

  // The headline hello of a country: its own local greeting where it has one.
  Hello.hello = function (code) {
    const c = Hello.country(code);
    if (!c) return null;
    const lang = D.languages[c.hello.lang] || D.languages[c.langs[0]];
    const out = resolve(c, lang, 'hello', c.hello);
    out.local = !!c.helloIsLocal;
    return out;
  };

  // One phrase for a country, or null when that language has no entry for it.
  Hello.phrase = function (code, id, langId) {
    const c = Hello.country(code);
    if (!c) return null;
    const lang = D.languages[langId || c.langs[0]];
    if (!lang) return null;
    if (id === 'hello' && c.hello.lang === lang.id) return Hello.hello(c.code);
    const src = lang.phrases[id];
    return src ? resolve(c, lang, id, src) : null;
  };

  // Every phrase available for a country, in teaching order. langId defaults to the main language.
  Hello.phrases = function (code, langId) {
    return D.phrases.map((p) => Hello.phrase(code, p.id, langId)).filter(Boolean);
  };

  // The same, grouped: [{id, name, phrases: [...]}], empty groups left out.
  Hello.byGroup = function (code, langId) {
    const all = Hello.phrases(code, langId);
    return D.groups.map((g) => ({ id: g.id, name: g.name, phrases: all.filter((p) => p.group === g.id) }))
      .filter((g) => g.phrases.length);
  };

  // The country's local expressions as speakable phrase objects.
  Hello.local = function (code) {
    const c = Hello.country(code);
    if (!c) return [];
    return c.local.map((x) => {
      const lang = D.languages[x.lang] || D.languages[c.langs[0]];
      const out = resolve(c, lang, 'local', x);
      out.en = x.means || '';
      out.means = x.means || '';
      return out;
    });
  };

  /* ------------------------------------------------------------ search */

  const ALIASES = {
    US: ['united states', 'united states of america', 'america', 'usa', 'u s a', 'the states'],
    GB: ['united kingdom', 'uk', 'u k', 'britain', 'great britain', 'england', 'scotland', 'wales'],
    NL: ['netherlands', 'the netherlands', 'holland'],
    CZ: ['czech republic', 'czechia'],
    CI: ['ivory coast', 'cote d ivoire', 'cote divoire'],
    MM: ['myanmar', 'burma'],
    KR: ['south korea', 'korea'],
    KP: ['north korea'],
    CD: ['dr congo', 'd r congo', 'democratic republic of the congo', 'democratic republic of congo', 'drc', 'congo kinshasa'],
    CG: ['congo', 'republic of the congo', 'republic of congo', 'congo brazzaville'],
    AE: ['united arab emirates', 'uae', 'u a e', 'emirates', 'the emirates', 'dubai'],
    RU: ['russia', 'russian federation'],
    TR: ['turkey', 'turkiye'],
    SZ: ['eswatini', 'swaziland'],
    CV: ['cape verde', 'cabo verde'],
    TL: ['east timor', 'timor leste', 'timor'],
    MK: ['north macedonia', 'macedonia'],
    VA: ['vatican', 'vatican city', 'the vatican', 'holy see'],
    GM: ['gambia', 'the gambia'],
    BA: ['bosnia', 'bosnia and herzegovina', 'bosnia herzegovina'],
    TT: ['trinidad', 'trinidad and tobago', 'tobago'],
    AG: ['antigua', 'antigua and barbuda'],
    KN: ['saint kitts', 'st kitts', 'saint kitts and nevis', 'st kitts and nevis'],
    LC: ['saint lucia', 'st lucia'],
    VC: ['saint vincent', 'st vincent', 'saint vincent and the grenadines', 'st vincent and the grenadines'],
    ST: ['sao tome', 'sao tome and principe'],
    FM: ['micronesia', 'federated states of micronesia'],
    PS: ['palestine'],
    TW: ['taiwan'],
    SY: ['syria'], LA: ['laos'], BN: ['brunei'], MD: ['moldova'], TZ: ['tanzania'], VN: ['vietnam', 'viet nam'],
    IR: ['iran'], BO: ['bolivia'], VE: ['venezuela'], BS: ['bahamas', 'the bahamas'],
    PH: ['philippines', 'the philippines'], MV: ['maldives', 'the maldives'],
    SB: ['solomon islands', 'solomons', 'the solomon islands'], MH: ['marshall islands', 'the marshall islands'],
    CF: ['central african republic'], DO: ['dominican republic', 'the dominican republic'],
    NZ: ['new zealand', 'aotearoa'], KM: ['comoros', 'the comoros'], SC: ['seychelles', 'the seychelles'],
    GW: ['guinea bissau'], PG: ['papua new guinea'], SS: ['south sudan'], ZA: ['south africa'],
    SA: ['saudi arabia', 'saudi'], LK: ['sri lanka'], SV: ['el salvador'], CR: ['costa rica'],
  };
  const LANG_ALIASES = {
    zh: ['mandarin', 'chinese', 'mandarin chinese'], fa: ['persian', 'farsi'], tl: ['filipino', 'tagalog'],
    ga: ['irish', 'gaelic', 'irish gaelic'], ht: ['haitian creole', 'haitian', 'creole'], mi: ['maori', 'te reo', 'te reo maori'],
    sw: ['swahili', 'kiswahili'], no: ['norwegian'], prs: ['dari'], my: ['burmese'], km: ['khmer', 'cambodian'],
    el: ['greek'], nl: ['dutch', 'flemish'], de: ['german'], ak: ['twi', 'akan'], ny: ['chichewa', 'nyanja'],
    st: ['sesotho', 'sotho'], tn: ['setswana', 'tswana'], ss: ['siswati', 'swati', 'swazi'], qu: ['quechua'],
    gn: ['guarani'], tpi: ['tok pisin', 'pidgin'], ff: ['fula', 'fulani', 'pulaar'], dv: ['dhivehi', 'maldivian'],
    jam: ['patois', 'jamaican patois', 'patwa'], gil: ['kiribati', 'gilbertese'], la: ['latin'],
  };
  const LANG_HOME = {
    en: 'GB', es: 'ES', pt: 'PT', fr: 'FR', de: 'DE', ar: 'EG', zh: 'CN', sw: 'TZ', ru: 'RU', nl: 'NL', it: 'IT',
    ms: 'MY', ko: 'KR', el: 'GR', tr: 'TR', sr: 'RS', ro: 'RO', bn: 'BD', hi: 'IN', ta: 'LK', fa: 'IR', ur: 'PK',
    sv: 'SE', hr: 'HR', sq: 'AL', st: 'LS', tn: 'BW', ha: 'NG', yo: 'NG', ig: 'NG', mi: 'NZ', qu: 'PE', ay: 'BO',
    gn: 'PY', la: 'VA', ga: 'IE', ff: 'GN', zgh: 'MA', ln: 'CD', kg: 'CG', wo: 'SN', bm: 'ML', xh: 'ZA', zu: 'ZA',
    af: 'ZA', ny: 'MW', so: 'SO', ti: 'ER', am: 'ET', om: 'ET',
  };

  // The country where a language is most at home (used when someone asks for a language by name).
  Hello.homeOf = function (langId) {
    const fixed = byCode[LANG_HOME[langId]];
    if (fixed && fixed.langs.indexOf(langId) >= 0) return fixed;
    return D.countries.find((c) => c.langs[0] === langId) || D.countries.find((c) => c.langs.indexOf(langId) >= 0) || null;
  };

  const places = []; // {key, code, kind}
  D.countries.forEach((c) => {
    const keys = {};
    keys[fold(c.name)] = 'name';
    (ALIASES[c.code] || []).forEach((a) => { keys[a] = keys[a] || 'name'; });
    const cap = fold(c.capital);
    if (cap && !keys[cap]) keys[cap] = 'capital';
    Object.keys(keys).forEach((k) => places.push({ key: k, code: c.code, kind: keys[k] }));
  });
  // A name beats a capital with the same spelling, and long names are tried first.
  places.sort((a, b) => (b.key.length - a.key.length) || (a.kind === 'name' ? -1 : 1));

  const langNames = []; // {key, id}
  const langTaken = {};
  // Short ids first, so "Portuguese" means pt rather than its Brazilian variant ptb.
  Object.keys(D.languages).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).forEach((id) => {
    const keys = {};
    keys[fold(D.languages[id].name.split(' (')[0])] = 1;
    (LANG_ALIASES[id] || []).forEach((a) => { keys[a] = 1; });
    Object.keys(keys).forEach((k) => { if (k && !langTaken[k]) { langTaken[k] = 1; langNames.push({ key: k, id: id }); } });
  });
  langNames.sort((a, b) => b.key.length - a.key.length);

  // Search by country, capital, language or the hello itself. Returns [{country, why}], best first.
  Hello.search = function (query, limit) {
    const q = fold(query);
    if (!q) return [];
    const scored = [];
    D.countries.forEach((c) => {
      let score = 0, why = '';
      const name = fold(c.name);
      const names = [name].concat(ALIASES[c.code] || []);
      names.forEach((n) => {
        if (n === q) { score = Math.max(score, 100); why = 'name'; }
        else if (n.indexOf(q) === 0) { if (score < 90) { score = 90 - (n.length - q.length) * 0.1; why = 'name'; } }
        else if ((' ' + n).indexOf(' ' + q) >= 0) { if (score < 70) { score = 70; why = 'name'; } }
        else if (q.length > 2 && n.indexOf(q) >= 0) { if (score < 50) { score = 50; why = 'name'; } }
      });
      const cap = fold(c.capital);
      if (score < 60 && cap && cap.indexOf(q) === 0) { score = 60; why = 'capital'; }
      if (score < 40) {
        c.langs.forEach((id, i) => {
          const l = D.languages[id];
          if (!l) return;
          const ln = fold(l.name), en = fold(l.endonymRoman || l.endonym);
          if (ln.indexOf(q) === 0 || (en && en.indexOf(q) === 0) || tight(l.endonym).indexOf(tight(query)) === 0) {
            const s = 40 - i * 5;
            if (s > score) { score = s; why = 'language'; }
          }
        });
      }
      if (score < 30) {
        const h = c.hello;
        const hay = [fold(h.t), fold(h.r)];
        if (hay.some((x) => x && x.indexOf(q) === 0) || (tight(query).length > 1 && tight(h.t).indexOf(tight(query)) === 0)) {
          score = 30; why = 'hello';
        }
      }
      if (score) scored.push({ country: c, why: why, score: score });
    });
    scored.sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name));
    return scored.slice(0, limit || 8);
  };

  /* ------------------------------------------------------------ time and sun */

  // Local time in a country's capital: {hours, minutes, text, part, isDay}.
  Hello.localTime = function (code, date) {
    const c = Hello.country(code);
    const d = date || new Date();
    let h, m;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: c.tz }).formatToParts(d);
      h = +parts.find((p) => p.type === 'hour').value % 24;
      m = +parts.find((p) => p.type === 'minute').value;
    } catch (e) {
      const t = d.getUTCHours() * 60 + d.getUTCMinutes() + Math.round((c ? c.lng : 0) * 4);
      h = Math.floor((((t % 1440) + 1440) % 1440) / 60); m = ((t % 60) + 60) % 60;
    }
    const part = h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : h < 22 ? 'evening' : 'night';
    return { hours: h, minutes: m, text: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'), part: part, isDay: h >= 6 && h < 19 };
  };

  // Where the sun is overhead right now: {lat, lng}. Good enough to draw day and night.
  Hello.sun = function (date) {
    const d = date || new Date();
    const start = Date.UTC(d.getUTCFullYear(), 0, 0);
    const day = (d - start) / 864e5;
    const g = (2 * Math.PI / 365.25) * (day - 81);
    const lat = 23.44 * Math.sin(g);
    const eot = 9.87 * Math.sin(2 * g) - 7.53 * Math.cos(g) - 1.5 * Math.sin(g); // minutes
    const utc = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    let lng = -15 * (utc - 12 + eot / 60);
    lng = ((lng + 540) % 360) - 180;
    return { lat: lat, lng: lng };
  };

  // "Good morning" when it is morning there and the language has it, otherwise the hello.
  Hello.greetingNow = function (code, date) {
    const c = Hello.country(code);
    if (!c) return null;
    if (Hello.localTime(c.code, date).part === 'morning') {
      const gm = Hello.phrase(c.code, 'good_morning');
      if (gm) return gm;
    }
    return Hello.hello(c.code);
  };

  /* ------------------------------------------------------------ map shapes */

  const geoCache = {};
  // GeoJSON FeatureCollection. res is '110m' (light, 168 countries drawn) or '50m' (detailed, 196 drawn).
  // Each feature has properties {code, name, kind}; code is null for territories and Antarctica.
  Hello.geo = function (res) {
    res = res === '50m' ? '50m' : '110m';
    if (!geoCache[res]) {
      geoCache[res] = fetch(Hello.base + 'geo/countries-' + res + '.geo.json').then((r) => {
        if (!r.ok) throw new Error('map data ' + r.status);
        return r.json();
      });
    }
    return geoCache[res];
  };
  // The original TopoJSON, for shared borders and meshes (needs topojson-client).
  Hello.topo = function (res) {
    res = res === '50m' ? '50m' : '110m';
    return fetch(Hello.base + 'geo/countries-' + res + '.topo.json').then((r) => r.json());
  };

  /* ------------------------------------------------------------ events */

  const handlers = {};
  Hello.on = function (name, fn) {
    (handlers[name] = handlers[name] || []).push(fn);
    return function () { handlers[name] = (handlers[name] || []).filter((f) => f !== fn); };
  };
  function emit(name, data) {
    (handlers[name] || []).slice().forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } });
  }

  // The site is making sound or running a one-off listen: continuous listening waits while holds > 0.
  let holds = 0;
  function hold() { holds++; if (holds === 1) emit('busy', true); }
  function release() { holds = Math.max(0, holds - 1); if (holds === 0) emit('busy', false); }

  /* ------------------------------------------------------------ speaking (text to speech) */

  const synth = window.speechSynthesis || null;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Junior|Organ|Pipe Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Kathy|Ralph|Princess|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
  const VOICE_ALIASES = { no: ['nb', 'no', 'nn'], nb: ['nb', 'no'], tl: ['fil', 'tl'], fil: ['fil', 'tl'], he: ['he', 'iw'], zh: ['zh', 'cmn'], yue: ['yue'], prs: ['fa'], fa: ['fa', 'prs'], cnr: ['sr', 'hr', 'bs'], bs: ['bs', 'hr'], hr: ['hr', 'bs'], ms: ['ms', 'id'], id: ['id', 'ms'] };
  let voiceCache = {};
  let speakToken = 0;
  let lastCancelAt = 0;
  let speechUnlocked = false;
  let current = null; // keeps the utterance alive until it ends

  function voices() { try { return synth ? synth.getVoices() : []; } catch (e) { return []; } }
  if (synth && synth.addEventListener) {
    synth.addEventListener('voiceschanged', () => { voiceCache = {}; emit('voices', voices()); });
  }
  Hello.voicesReady = new Promise((done) => {
    if (!synth) return done([]);
    if (voices().length) return done(voices());
    const off = Hello.on('voices', (v) => { off(); done(v); });
    setTimeout(() => done(voices()), 1200);
  });

  function pickVoice(tag) {
    if (!tag) return null;
    const want = String(tag).replace('_', '-').toLowerCase();
    if (want in voiceCache) return voiceCache[want];
    const list = voices();
    if (!list.length) return null;
    const prim = want.split('-')[0];
    const alts = VOICE_ALIASES[prim] || [prim];
    let best = null, bestScore = 0;
    list.forEach((v) => {
      const vl = String(v.lang || '').replace('_', '-').toLowerCase();
      const vp = vl.split('-')[0];
      let s = 0;
      if (want === 'zh-hk' || want === 'yue-hk' || want === 'yue') {
        // Never let a Mandarin voice impersonate Cantonese
        if (vl === 'zh-hk' || vp === 'yue') s = 100;
      } else if (vl === want) s = 100;
      else if (vp === prim) s = 80;
      else { const i = alts.indexOf(vp); if (i >= 0) s = 60 - i; }
      if (!s) return;
      if (NOVELTY.test(v.name)) s -= 55;
      if (/premium|enhanced|natural|neural|siri/i.test(v.name)) s += 8;
      if (/^Google/i.test(v.name)) s += 5;
      if (v.localService) s += 1;
      if (s > bestScore) { bestScore = s; best = v; }
    });
    voiceCache[want] = best;
    return best;
  }

  function tagOf(x) {
    if (!x) return null;
    if (typeof x === 'string') return D.languages[x] ? D.languages[x].bcp47 : x;
    if (x.tag) return x.tag;
    if (x.lang && D.languages[x.lang]) return D.languages[x.lang].bcp47;
    return null;
  }

  Hello.speechSupported = !!synth;
  // True when this device has a real voice for the phrase, language id ("ja") or tag ("ja-JP").
  Hello.canSpeak = (x) => !!pickVoice(tagOf(x));
  // {exact, approx, name}: exact = a native voice exists; approx = only the English read-along is possible.
  Hello.voiceFor = function (x) {
    const v = pickVoice(tagOf(x));
    if (v) return { exact: true, approx: false, name: v.name };
    const canApprox = !!(x && typeof x === 'object' && (x.p || x.r) && pickVoice('en-US'));
    return { exact: false, approx: canApprox, name: null };
  };

  Hello.unlockSpeech = function () {
    if (!synth || !isIOS || speechUnlocked) return;
    speechUnlocked = true;
    try {
      if (synth.paused) synth.resume();
      if (!synth.speaking && !synth.pending) {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0; u.rate = 10;
        synth.speak(u);
      }
    } catch (e) { /* ignore unlock failure */ }
  };

  function utter(text, voice, rate, token, langTag) {
    return new Promise((done) => {
      if (!synth || (!voice && !langTag) || !text || token !== speakToken) return done(false);
      const u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      else if (langTag) { u.lang = langTag; }
      u.rate = rate; u.pitch = 1;
      let finished = false;
      const end = (ok) => { if (finished) return; finished = true; clearTimeout(guard); if (current === u) current = null; done(ok && token === speakToken); };
      const guard = setTimeout(() => end(true), 5000 + text.length * 260);
      u.onstart = () => { if (token === speakToken && !finished) emit('utterstart', { text: text }); };
      u.onend = () => end(true);
      u.onerror = () => end(false);
      u.onboundary = (e) => {
        if (token === speakToken && !finished) emit('boundary', { charIndex: e.charIndex || 0, charLength: e.charLength || 0, text: text });
      };
      current = u;
      try {
        if (synth.paused) synth.resume();
        synth.speak(u);
      } catch (e) { end(false); }
    });
  }

  function speakable(x, opts) {
    // -> {text, voice, lang, approx} or null
    if (typeof x === 'string') {
      const want = opts.tag || opts.narrator || 'en-US';
      const v = pickVoice(want);
      if (v) return { text: x, voice: v, lang: v.lang, approx: false };
      return voices().length === 0 ? { text: x, voice: null, lang: want, approx: false } : null;
    }
    if (!x || !x.t) return null;
    const want = opts.tag || tagOf(x);
    const v = pickVoice(want);
    if (v) return { text: x.t.replace(/\s*\.\.\.\s*/g, ' ').trim(), voice: v, lang: v.lang, approx: false };
    // Mobile browsers often return [] from getVoices() on first tap: let the OS choose via u.lang
    if (voices().length === 0 && want) {
      return { text: x.t.replace(/\s*\.\.\.\s*/g, ' ').trim(), voice: null, lang: want, approx: false };
    }
    if (opts.approx !== false) {
      const en = pickVoice('en-US');
      const read = (x.p || x.r || '').toLowerCase().replace(/\s*\.\.\.\s*/g, '; ').replace(/\b(ahst|ast)\b/g, 'ost');
      if (en && read) return { text: read, voice: en, lang: en.lang, approx: true };
    }
    return null;
  }

  // Stop all sound now. Only cancel when active so iOS WebKit's speech queue does not wedge.
  Hello.stop = function () {
    speakToken++;
    if (synth && (synth.speaking || synth.pending)) {
      lastCancelAt = performance.now();
      try { synth.cancel(); } catch (e) { /* nothing to stop */ }
    }
  };

  /* Say one thing. x is a phrase object from Hello.phrases()/Hello.hello(), or plain English text.
     opts: {rate: 0.9, approx: true, tag}. When the device has no voice for the language and approx is not
     false, an English voice reads the pronunciation spelling instead.
     Resolves {ok, approx}: ok is false when nothing could be said or it was interrupted. */
  Hello.speak = function (x, opts) {
    return Hello.narrate([x], opts);
  };

  /* Say several things in a row: plain strings are read by the English narrator, phrase objects by the
     voice of their language, {pause: ms} waits. Example:
       Hello.narrate(['In Japan, hello is', Hello.hello('JP')])
     opts: {rate, narratorRate, approx, narrator: 'en-GB'}. Resolves {ok, approx}. */
  Hello.narrate = function (parts, opts) {
    opts = opts || {};
    if (!synth) return Promise.resolve({ ok: false, approx: false });
    const wasBusy = !!(synth.speaking || synth.pending);
    Hello.stop();
    const justCancelled = wasBusy || (performance.now() - lastCancelAt < 100);
    const token = speakToken;
    const queue = (Array.isArray(parts) ? parts : [parts]).filter(Boolean);
    let approx = false, said = 0;
    hold();
    emit('speakstart', { parts: queue });
    // Fast synchronous path when idle: preserves iOS tap activation and avoids desktop cancel/speak drop
    if (!justCancelled && queue.length === 1 && !(queue[0] && typeof queue[0] === 'object' && queue[0].pause) && (isIOS || voices().length > 0)) {
      const s = speakable(queue[0], opts);
      if (s) {
        approx = s.approx;
        const rate = typeof queue[0] === 'string' ? (opts.narratorRate || 1) : (opts.rate || 0.88);
        emit('saying', { part: queue[0], approx: s.approx });
        return utter(s.text, s.voice, rate, token, s.lang).then((ok) => ({ ok: ok && token === speakToken, approx: approx })).catch(() => ({ ok: false, approx: approx })).then((res) => {
          release();
          emit('speakend', res);
          return res;
        });
      }
    }
    const startDelay = justCancelled ? new Promise((r) => setTimeout(r, 75)) : Promise.resolve(); // Chrome desktop drops speech queued right after cancel()
    return startDelay.then(() => (voices().length ? voices() : Hello.voicesReady)).then(async () => {
      for (const part of queue) {
        if (token !== speakToken) break;
        if (part && typeof part === 'object' && part.pause) { await new Promise((r) => setTimeout(r, part.pause)); continue; }
        const s = speakable(part, opts);
        if (!s) continue;
        approx = approx || s.approx;
        const rate = typeof part === 'string' ? (opts.narratorRate || 1) : (opts.rate || 0.88);
        emit('saying', { part: part, approx: s.approx });
        const ok = await utter(s.text, s.voice, rate, token, s.lang);
        if (ok) said++;
      }
      return { ok: said > 0 && token === speakToken, approx: approx };
    }).catch(() => ({ ok: false, approx: approx })).then((res) => {
      release();
      emit('speakend', res);
      return res;
    });
  };

  /* The ready-made spoken answer for hands-off use: "In Japan, thank you is ... arigatō gozaimasu".
     opts: {lang, intro: true, twice: false, rate}. Resolves {ok, approx, phrase}. */
  Hello.sayIt = function (code, phraseId, opts) {
    opts = opts || {};
    const c = Hello.country(code);
    const ph = c && Hello.phrase(c.code, phraseId || 'hello', opts.lang);
    if (!ph) return Promise.resolve({ ok: false, approx: false, phrase: null });
    const parts = [];
    if (opts.intro !== false) {
      const what = ph.en.replace(/[.!?]+$/, '').replace(/ \.\.\.$/, '');
      const multi = c.langs.length > 1 && opts.lang && opts.lang !== c.langs[0];
      parts.push('In ' + c.name + (multi ? ', in ' + ph.langName.split(' (')[0] : '') + ', ' + (ph.id === 'hello' ? 'hello' : '"' + what + '"') + ' is');
    }
    parts.push(ph);
    if (opts.twice) { parts.push({ pause: 500 }); parts.push(ph); }
    return Hello.narrate(parts, opts).then((res) => Object.assign({ phrase: ph }, res));
  };

  /* ------------------------------------------------------------ listening (speech to text) */

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const PHRASE_WORDS = [
    ['nice_to_meet_you', ['nice to meet you', 'pleased to meet you', 'good to meet you', 'meet you']],
    ['good_morning', ['good morning', 'morning']],
    ['how_are_you', ['how are you', 'how are you doing', 'how is it going', 'how s it going', 'hows it going']],
    ['my_name_is', ['my name is', 'my name', 'introduce myself', 'i am called']],
    ['youre_welcome', ['you re welcome', 'you are welcome', 'youre welcome', 'your welcome', 'no problem', 'welcome']],
    ['excuse_me', ['excuse me', 'pardon me', 'pardon']],
    ['dont_understand', ['i don t understand', 'i do not understand', 'don t understand', 'dont understand', 'do not understand', 'not understand']],
    ['speak_english', ['do you speak english', 'speak english', 'english']],
    ['where_toilet', ['where is the toilet', 'where is the bathroom', 'where s the toilet', 'where s the bathroom', 'toilet', 'toilets', 'bathroom', 'restroom', 'washroom', 'loo']],
    ['how_much', ['how much is it', 'how much is this', 'how much does it cost', 'how much', 'what does it cost', 'price', 'cost']],
    ['one_coffee', ['one coffee', 'a coffee', 'coffee']],
    ['the_bill', ['the bill', 'bill', 'the check', 'check please', 'cheque', 'pay']],
    ['id_like_this', ['i d like this', 'i would like this', 'i want this', 'i ll have this', 'this one', 'i would like', 'i d like', 'order something', 'order food', 'order']],
    ['thank_you', ['thank you very much', 'thank you', 'thanks', 'thank']],
    ['goodbye', ['goodbye', 'good bye', 'bye bye', 'bye', 'farewell', 'see you later', 'see you']],
    ['delicious', ['delicious', 'tasty', 'yummy', 'it s good', 'tastes good']],
    ['cheers', ['cheers', 'a toast', 'toast']],
    ['sorry', ['i m sorry', 'i am sorry', 'sorry', 'apologise', 'apologize']],
    ['help', ['help me', 'help']],
    ['hello', ['hello', 'hi there', 'hi', 'hey', 'greet', 'greeting', 'howdy']],
    ['yes', ['yes', 'yeah', 'yep']],
    ['no', ['no', 'nope']],
    ['please', ['please']],
  ];
  const COMMANDS = [
    ['repeat', /^(again|repeat|repeat that|repeat it|say it again|say that again|one more time|once more|once again|come again|what was that|pardon)$/],
    ['slower', /^(slower|slowly|slow|slow down|more slowly|say it slower|say it slowly|say that slower|too fast|again slowly|again slower)$/],
    ['stop', /^(stop|stop it|quiet|be quiet|silence|pause|shush|enough|that s enough|stop talking|stop listening)$/],
    ['next', /^(next|next one|next country|next please|skip|another|another one|keep going|continue|go on|onwards|carry on|next stop)$/],
    ['back', /^(back|go back|previous|previous one|previous country|last one|before)$/],
    ['random', /^(random|random country|surprise me|surprise|anywhere|somewhere|somewhere else|somewhere new|spin|spin it|spin the globe|pick one|pick for me|take me somewhere|take me anywhere|shuffle|roll|lucky|i m feeling lucky|you choose|you pick|wherever)$/],
    ['neighbour', /^(neighbou?rs?|next door|nearby|close by|a neighbou?r|who s next door|the neighbou?rs?|go next door)$/],
    ['tour', /^(teach me|teach me everything|everything|all of it|all of them|the lot|full lesson|lesson|play all|play everything|read them all|go through them|go through it|go through everything|the basics|basics|all phrases|all the phrases|whole thing|the whole thing|start|start lesson|begin|let s go|lets go|go)$/],
    ['more', /^(more|go deeper|deeper|what else|show more|more phrases|more please|tell me more|anything else|next phrase|keep teaching|one more)$/],
    ['practice', /^(my turn|let me try|let me try it|i ll try|can i try|test me|quiz me|practice|practise|check me|listen to me|how did i do|try it|i want to try)$/],
    ['home', /^(home|the world|world|whole world|zoom out|show the map|show map|the map|map|start over|overview|reset)$/],
    ['help', /^(help|what can i say|what can you do|commands|options|instructions|how does this work|what do i say)$/],
  ];
  const GROUP_WORDS = [
    ['greet', /^(greetings?|saying hello|introductions?)$/],
    ['polite', /^(manners|politeness|being polite|polite|courtesy)$/],
    ['order', /^(ordering|food|restaurant|cafe|eating|eating out|drinks?|at a restaurant|at a cafe|in a restaurant)$/],
    ['getby', /^(getting by|survival|emergency|emergencies|essentials)$/],
  ];
  const REGION_WORDS = [
    ['na', /\b(north america|central america|the caribbean|caribbean)\b/],
    ['sa', /\b(south america|latin america)\b/],
    ['af', /\bafrica\b/], ['as', /\b(asia|the middle east|middle east)\b/], ['eu', /\beurope\b/],
    ['oc', /\b(oceania|the pacific|pacific|pacific islands)\b/],
  ];
  const LEAD = /^(?:(?:ok|okay|hey|so|and|um|uh|well|please|now|then|alright|right)\s+)*(?:(?:how (?:do|would|can|could|should|does|did) (?:you|i|we|they|people|one|someone|locals) (?:say|ask for|ask|order|greet|tell|write))|(?:how to (?:say|ask for|ask|order|greet))|(?:what is|what s|whats|what are)(?: the word for| the words for)?|(?:tell me(?: how to say)?)|(?:teach me(?: how to say| to say)?)(?= \w+)|(?:can|could|would) you (?:say|tell me|teach me)|(?:i (?:want|need|d like|would like) to (?:say|know|learn))|(?:give me)|(?:say)|(?:and)|(?:what about)|(?:how about))\s+/;
  const GO = /^(?:(?:ok|okay|hey|so|and|now|then|please|alright)\s+)*(?:take me to|go to|fly to|fly me to|show me|let s go to|lets go to|travel to|jump to|what about|how about|and|now|try|to|in|open|visit|i m going to|i am going to|i m in|i am in|we re going to|we are going to)\s+/;
  const TAIL = /\s+(?:in|at|for|to|from|when in|when i m in|when you re in|please|there|then|now)$/;

  function findIn(padded, list) {
    for (let i = 0; i < list.length; i++) {
      const at = padded.indexOf(' ' + list[i].key + ' ');
      if (at >= 0) return { hit: list[i], rest: (padded.slice(0, at) + ' ' + padded.slice(at + list[i].key.length + 2)).replace(/\s+/g, ' ') };
    }
    return null;
  }
  function findPhrase(text) {
    const padded = ' ' + text + ' ';
    for (let i = 0; i < PHRASE_WORDS.length; i++) {
      const words = PHRASE_WORDS[i][1];
      for (let j = 0; j < words.length; j++) {
        if (padded.indexOf(' ' + words[j] + ' ') >= 0) return PHRASE_WORDS[i][0];
      }
    }
    return null;
  }
  function fuzzyPlace(text) {
    const words = text.split(' ');
    let best = null;
    for (let n = Math.min(3, words.length); n >= 1; n--) {
      for (let i = 0; i + n <= words.length; i++) {
        const chunk = words.slice(i, i + n).join(' ');
        if (chunk.length < 5) continue;
        for (let k = 0; k < places.length; k++) {
          const p = places[k];
          if (p.kind !== 'name' || Math.abs(p.key.length - chunk.length) > 2) continue;
          const d = lev(chunk, p.key);
          const allowed = p.key.length >= 8 ? 2 : 1;
          if (d <= allowed && (!best || d < best.d)) best = { d: d, hit: p };
        }
      }
    }
    return best ? best.hit : null;
  }

  /* Turn something a visitor said into an intent.
       Hello.voice.parse('how do you say thank you in Japan')
         -> {type: 'country', country: 'JP', phraseId: 'thank_you', lang: null, via: 'name', text: ...}
     Types: country, language, region, phrase, group, next, back, repeat, slower, stop, random, neighbour,
     tour, more, practice, home, help, unknown. */
  function parse(raw) {
    const text = fold(raw);
    const out = { type: 'unknown', text: String(raw || '').trim(), country: null, phraseId: null, lang: null, group: null, region: null };
    if (!text) return out;

    for (let i = 0; i < COMMANDS.length; i++) {
      if (COMMANDS[i][1].test(text)) { out.type = COMMANDS[i][0]; return out; }
    }

    let rest = ' ' + text + ' ';
    const place = findIn(rest, places);
    if (place) rest = place.rest;
    let langHit = findIn(rest, langNames);
    // "do you speak English" is a phrase, not a request for the English language
    if (langHit && langHit.hit.id === 'en' && /speak english/.test(text)) langHit = null;
    if (langHit) rest = langHit.rest;

    rest = rest.trim();
    const hadLead = LEAD.test(rest);
    rest = rest.replace(LEAD, '').replace(GO, '');
    let prev;
    do { prev = rest; rest = rest.replace(TAIL, ''); } while (rest !== prev);
    rest = rest.trim();

    let region = null;
    for (let i = 0; i < REGION_WORDS.length && !place; i++) {
      if (REGION_WORDS[i][1].test(text)) { region = REGION_WORDS[i][0]; break; }
    }
    for (let i = 0; i < GROUP_WORDS.length; i++) {
      if (GROUP_WORDS[i][1].test(rest)) { out.group = GROUP_WORDS[i][0]; break; }
    }
    let phraseId = out.group ? null : findPhrase(rest);
    // "Japan please" is just good manners; "please in Japan" and "how do you say please in Japan" ask for the word
    if (phraseId === 'please' && (place || langHit) && !hadLead && !/^please (in|for|at)\b/.test(text)) phraseId = null;
    out.phraseId = phraseId;

    if (place) {
      out.type = 'country'; out.country = place.hit.code; out.via = place.hit.kind;
      if (langHit && byCode[out.country].langs.indexOf(langHit.hit.id) >= 0) out.lang = langHit.hit.id;
      return out;
    }
    if (langHit) {
      const home = Hello.homeOf(langHit.hit.id);
      if (home) { out.type = 'language'; out.lang = langHit.hit.id; out.country = home.code; return out; }
    }
    if (region) {
      out.type = 'region'; out.region = region;
      const pick = Hello.random((c) => c.region === region);
      out.country = pick ? pick.code : null;
      return out;
    }
    if (out.group) { out.type = 'group'; return out; }
    if (phraseId) {
      if (phraseId === 'help' && !hadLead && rest === 'help') { out.type = 'help'; out.phraseId = null; return out; }
      out.type = 'phrase';
      return out;
    }
    const near = fuzzyPlace(text);
    if (near) { out.type = 'country'; out.country = near.code; out.via = 'fuzzy'; return out; }
    return out;
  }

  // Languages Chrome's recogniser understands well enough to judge a visitor's attempt.
  const HEAR = 'af am ar az bg bn bs ca cs da de el en es et eu fa fi fil fr gl gu he hi hr hu hy id is it ja jv ka kk km kn ko lo lt lv mk ml mn mr ms my ne nl no nb pl pt ro ru si sk sl sq sr su sv sw ta te th tl tr uk ur uz vi zh zu'.split(' ');

  const voice = {
    supported: !!SR,
    parse: parse,

    /* Continuous, hands-off listening. Returns a controller:
         const mic = Hello.voice.create({
           onState(state) {},     // 'idle' | 'listening' | 'hearing' | 'speaking' | 'denied' | 'unsupported' | 'error'
           onInterim(text) {},    // live words while the visitor is talking
           onIntent(intent) {},   // a finished sentence that made sense: act on it
           onUnknown(text) {},    // a finished sentence that did not match anything
         });
         mic.start();  mic.stop();  mic.toggle();  mic.active;  mic.state;
         mic.simulate('thank you in Brazil');   // pretend this was heard (for testing without a microphone)
       Listening pauses by itself while the site is speaking, so it never hears its own voice. */
    create: function (h) {
      h = h || {};
      let rec = null, wanted = false, state = 'idle', timer = null, quickFails = 0, startedAt = 0;
      function set(s) { if (s !== state) { state = s; if (h.onState) h.onState(s); } }
      function final(alts) {
        let intent = null;
        for (let i = 0; i < alts.length && !intent; i++) {
          const p = parse(alts[i]);
          if (p.type !== 'unknown') intent = p;
        }
        if (h.onInterim) h.onInterim((intent ? intent.text : alts[0]) || '', true);
        if (intent) { if (h.onIntent) h.onIntent(intent); }
        else if (alts[0] && h.onUnknown) h.onUnknown(alts[0]);
      }
      function begin() {
        clearTimeout(timer);
        if (!wanted || rec) return;
        if (!SR) { wanted = false; set('unsupported'); return; }
        if (holds > 0) { set('speaking'); return; }
        const r = new SR();
        r.lang = h.lang || 'en-US'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
        r.onstart = () => { startedAt = Date.now(); set('listening'); };
        r.onresult = (e) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) {
              const alts = [];
              for (let k = 0; k < res.length; k++) alts.push(res[k].transcript.trim());
              set('listening');
              final(alts);
            } else interim += res[0].transcript;
          }
          if (interim.trim()) { set('hearing'); if (h.onInterim) h.onInterim(interim.trim(), false); }
        };
        r.onerror = (e) => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { wanted = false; set('denied'); }
        };
        r.onend = () => {
          if (rec === r) rec = null;
          if (!wanted) { if (state !== 'denied' && state !== 'unsupported') set('idle'); return; }
          if (holds > 0) { set('speaking'); return; }
          quickFails = Date.now() - startedAt < 1200 ? quickFails + 1 : 0;
          if (quickFails > 6) { wanted = false; set('error'); return; }
          timer = setTimeout(begin, 250 + quickFails * 400);
        };
        rec = r;
        try { r.start(); } catch (err) { rec = null; timer = setTimeout(begin, 600); }
      }
      const offBusy = Hello.on('busy', (busy) => {
        if (!wanted) return;
        if (busy) { set('speaking'); if (rec) { try { rec.abort(); } catch (e) { /* already stopped */ } } }
        else timer = setTimeout(begin, 220);
      });
      return {
        start: function () { if (!SR) { set('unsupported'); return false; } wanted = true; quickFails = 0; begin(); return true; },
        stop: function () { wanted = false; clearTimeout(timer); if (rec) { try { rec.abort(); } catch (e) { /* already stopped */ } } if (state !== 'denied' && state !== 'unsupported') set('idle'); },
        toggle: function () { if (wanted) this.stop(); else this.start(); return wanted; },
        simulate: function (text) { final([text]); },
        destroy: function () { this.stop(); offBusy(); },
        get active() { return wanted; },
        get state() { return state; },
      };
    },

    // Can the visitor's own attempt at this phrase be judged? (needs a recogniser for that language)
    canHear: function (phrase) {
      const tag = tagOf(phrase);
      return !!(SR && tag && HEAR.indexOf(tag.split('-')[0].toLowerCase()) >= 0);
    },

    /* "My turn": listen once in the phrase's own language and score the attempt.
         Hello.voice.hear(phrase, {timeout: 7000, onInterim(text) {}})
           -> {heard: 'こんにちは', score: 0..1, ok: true}      (ok when score is 0.6 or more)
       Resolves {heard: '', score: 0, ok: false, error} when nothing was heard or it is not possible. */
    hear: function (phrase, opts) {
      opts = opts || {};
      return new Promise((done) => {
        if (!voice.canHear(phrase)) return done({ heard: '', score: 0, ok: false, error: 'unsupported' });
        const r = new SR();
        let settled = false, best = { heard: '', score: 0 };
        const finish = (extra) => {
          if (settled) return;
          settled = true; clearTimeout(guard);
          try { r.abort(); } catch (e) { /* already stopped */ }
          release();
          done(Object.assign({ heard: best.heard, score: best.score, ok: best.score >= (opts.pass || 0.6) }, extra || {}));
        };
        const guard = setTimeout(() => finish(best.heard ? null : { error: 'timeout' }), opts.timeout || 7000);
        r.lang = tagOf(phrase); r.continuous = false; r.interimResults = true; r.maxAlternatives = 5;
        r.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            for (let k = 0; k < res.length; k++) {
              const said = res[k].transcript.trim();
              const s = voice.score(said, phrase);
              if (s >= best.score) best = { heard: said, score: s };
            }
            if (opts.onInterim) opts.onInterim(res[0].transcript.trim(), res.isFinal);
            if (res.isFinal) finish();
          }
        };
        r.onerror = (e) => finish({ error: e.error });
        r.onend = () => finish(best.heard ? null : { error: 'no-speech' });
        hold();
        try { r.start(); } catch (e) { finish({ error: 'failed' }); }
      });
    },

    // How close is what was said to a phrase, from 0 to 1. Compares against native text and romanization.
    score: function (said, phrase) {
      const target = String(phrase.t || '').replace(/\.\.\./g, '');
      const a = similarity(tight(said), tight(target));
      const b = phrase.r ? similarity(fold(said).replace(/ /g, ''), fold(phrase.r.replace(/\.\.\./g, '')).replace(/ /g, '')) : 0;
      return Math.max(a, b);
    },

    // Things a visitor can say, for a hint line or a help panel.
    examples: ['Japan', 'How do you say thank you in Brazil?', 'Goodbye', 'Next', 'Again', 'Slower', 'Surprise me', 'Teach me everything', 'My turn'],
  };
  Hello.voice = voice;

  window.Hello = Hello;
})();
