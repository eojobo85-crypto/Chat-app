//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v9: languages (English, Francais, Espanol, Portugues, Arabic) and an optional country ----------
(() => {
  const LANGS = { en: 'English', fr: 'Français', es: 'Español', pt: 'Português', ar: 'العربية' };
  const CODES = 'AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW'.split(' ');
  const pref = keep1('zv_lang', 'auto');
  const phone = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'])
    .map(l => String(l).slice(0, 2).toLowerCase()).find(l => LANGS[l]) || 'en';
  const lang = LANGS[pref] ? pref : phone;
  const loadScript = src => new Promise(done => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = () => done(); document.head.append(s); });
  const flag = c => c ? String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0))) : '';
  let names = null;
  try { names = new Intl.DisplayNames([lang], { type: 'region' }); } catch {}
  const countryName = c => { try { return (names && names.of(c)) || c; } catch { return c; } };
  const countryLabel = c => c ? flag(c) + ' ' + countryName(c) : '';

  // ----- the screens: language list, country list, country on profiles -----
  const langSelect = h('select', { class: 'input', id: 'langSelect' },
    h('option', { value: 'auto' }, 'Automatic (phone language)'), ...Object.entries(LANGS).map(([k, v]) => h('option', { value: k }, v)));
  langSelect.value = LANGS[pref] ? pref : 'auto';
  langSelect.onchange = () => { put1('zv_lang', langSelect.value); location.reload(); };
  const langPanel = h('details', null, h('summary', null, '🌍 Language'), h('div', { class: 'panel' }, h('label', { class: 'field' }, 'Language', langSelect)));
  document.querySelector('#bgChips').closest('details').before(langPanel);

  let countryReady = false;
  const countrySelect = h('select', { class: 'input', id: 'countrySelect' }, h('option', { value: '' }, 'Not shown'));
  CODES.map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], lang)).forEach(([c, n]) => countrySelect.append(h('option', { value: c }, flag(c) + ' ' + n)));
  const countryRow = h('div', { id: 'countryRow', hidden: true },
    h('label', { class: 'field' }, 'Country and flag', countrySelect),
    h('p', { class: 'sub' }, 'Friends see your country and flag on your profile. You can leave it empty.'));
  $('bioRow').after(countryRow);
  const myCountry = h('div', { class: 'sub', id: 'profileCountry', 'data-no-i18n': '' });
  $('profileHandle').after(myCountry);
  const personCountry = h('div', { class: 'sub', id: 'personCountry', 'data-no-i18n': '' });
  $('personState').after(personCountry);
  countrySelect.onchange = async () => {
    const { data, error } = await db.rpc('set_country', { code: countrySelect.value });
    if (error) { say('Could not save the country.', true); return loadCountry(); }
    myCountry.textContent = countryLabel(data);
    say('Country saved.');
  };
  async function loadCountry() {
    if (!me) return;
    const session = epoch, { data, error } = await db.rpc('my_country');
    if (session !== epoch) return;
    countryReady = !error;
    countryRow.hidden = !countryReady;
    countrySelect.value = (!error && data) || '';
    myCountry.textContent = countryLabel(!error && data);
  }
  const openPersonBeforeI18n = openPerson;
  openPerson = p => {
    openPersonBeforeI18n(p);
    personCountry.textContent = '';
    if (!countryReady) return;
    db.rpc('friend_country', { friend_id: p.id }).then(({ data, error }) => { if (!error && viewing === p) personCountry.textContent = countryLabel(data); });
  };
  const connectBeforeI18n = connect;
  connect = token => { connectBeforeI18n(token); loadCountry(); };
  const signedOutBeforeI18n = signedOut;
  signedOut = () => { signedOutBeforeI18n(); countryReady = false; countryRow.hidden = true; myCountry.textContent = ''; };
  if (me) loadCountry();

  loadScript('v10-buy.js');
  // ----- translating everything on screen -----
  document.documentElement.lang = lang;
  if (lang === 'en') return;
  const root = document.documentElement;
  root.style.visibility = 'hidden';
  setTimeout(() => { root.style.visibility = ''; }, 1500);
  const style = h('style', null,
    'html[dir=rtl] #thread{direction:ltr}.bubble{unicode-bidi:plaintext}html[dir=rtl] body{text-align:start}');
  document.head.append(style);
  if (lang === 'ar') root.dir = 'rtl';

  Promise.all([loadScript('l-en.js'), loadScript('l-' + lang + '.js'), loadScript('l-pay.js')]).then(() => {
    const EN = (window.ZL && ZL.en) || [], TO = (window.ZL && ZL[lang]) || [];
    if (!EN.length || EN.length !== TO.length) { root.style.visibility = ''; return; }
    const exact = new Map(), prefixes = [];
    EN.forEach((k, i) => { if (/ $/.test(k)) { if (k.trim().length > 2) prefixes.push([k, TO[i]]); } else exact.set(k, TO[i].trim()); });
    prefixes.sort((a, b) => b[0].length - a[0].length);
    const extra = (window.ZL_EXTRA && ZL_EXTRA[lang]) || {};
    for (const k in extra) exact.set(k, extra[k]);
    const PREVIEW_OK = new Set(['Tap to say hello', 'typing...']);
    const SKIP = 'script,style,textarea,.avatar,[data-no-i18n],.row strong';
    const orig = new WeakMap(), lastText = new WeakMap();
    const translate = (s, exactOnly) => {
      const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const core = m[2];
      if (!core) return s;
      const hit = exact.get(core);
      if (hit) return m[1] + hit + m[3];
      if (exactOnly) return s;
      for (const [k, v] of prefixes) if (core.startsWith(k)) return m[1] + v + core.slice(k.length) + m[3];
      return s;
    };
    const zone = el => {
      if (el.closest(SKIP)) return null;
      if (el.closest('.bubble small, .bubble.deleted, .quote-in b, .edited')) return 'exact';
      if (el.closest('.bubble, .quote-in')) return null;
      if (el.closest('.preview')) return 'preview';
      return 'ui';
    };
    function doText(node) {
      const p = node.parentElement;
      if (!p) return;
      const z = zone(p);
      if (!z) return;
      const cur = node.nodeValue;
      if (!/\S/.test(cur)) return;
      if (lastText.has(node) && lastText.get(node) === cur) return;   // already ours
      const src = cur;
      const out = z === 'preview' ? (PREVIEW_OK.has(src.trim()) ? translate(src, true) : src) : translate(src, z === 'exact');
      orig.set(node, src);
      if (out !== src) { lastText.set(node, out); node.nodeValue = out; }
    }
    function doAttrs(el) {
      if (!el.getAttribute || el.closest('.bubble,.quote-in,.avatar,[data-no-i18n]')) return;
      for (const a of ['placeholder', 'aria-label', 'title']) {
        const v = el.getAttribute(a);
        if (v) { const out = translate(v, false); if (out !== v) el.setAttribute(a, out); }
      }
    }
    function walk(n) {
      if (n.nodeType === 3) return doText(n);
      if (n.nodeType !== 1) return;
      if (n.matches && n.matches('script,style')) return;
      doAttrs(n);
      for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
    }
    walk(document.body);
    new MutationObserver(list => {
      for (const r of list) {
        if (r.type === 'characterData') doText(r.target);
        else if (r.type === 'attributes') doAttrs(r.target);
        else r.addedNodes.forEach(walk);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
    document.title = 'ZOLVIA';
    root.style.visibility = '';
  });
})();
