//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v10: buy coins with real money (Paystack) ----------
(() => {
  let packs = [], purchases = [], payState = 'unknown', buying = false, lastCheck = 0;
  const money = kobo => '₦' + (kobo / 100).toLocaleString('en-US');
  const style = document.createElement('style');
  style.textContent = '.pack{display:flex;justify-content:space-between;align-items:center;width:100%;margin:8px 0;padding:14px 16px;border-radius:16px;border:1px solid var(--line);background:rgba(138,92,255,.12);color:#fff;font-size:17px;font-weight:700}.pack:active{transform:scale(.98)}.pack b{color:#c9a6ff}.buy-note{margin:8px 0 0}';
  document.head.append(style);

  // ----- what the person can buy (prices live on the server, the app only shows them) -----
  async function loadBuy() {
    if (!me || giftState !== 'ready') return;
    const session = epoch;
    const [p, q] = await Promise.all([db.rpc('list_packs'), db.rpc('my_purchases')]);
    if (session !== epoch) return;
    payState = p.error ? 'off' : 'ready';
    packs = p.error ? [] : p.data;
    purchases = q.error ? [] : q.data;
    paint();
  }
  const statusText = s => s === 'paid' ? 'Paid' : s === 'review' ? 'Needs checking' : 'Waiting';
  function paint() {
    const line = document.querySelector('#tab-gifts > p.sub');
    if (line) line.textContent = 'Coins are for gifts in ZOLVIA. They have no cash value and cannot be changed back to money.';
    document.querySelectorAll('#buyBtn,#buyBtn2').forEach(x => x.remove());
    if (payState === 'ready' && line) line.before(h('button', { class: 'btn ghost', type: 'button', id: 'buyBtn2', style: 'margin-top:8px', onclick: openBuy }, '🪙 Buy coins'));
    const card = document.querySelector('#walletBox .welcome-card');
    if (card) {
      const note = card.querySelector('.sub');
      if (note) note.textContent = 'Coins are for gifts in ZOLVIA. They have no cash value and cannot be changed back to money.';
      if (payState === 'ready' && note) note.before(h('button', { class: 'btn', type: 'button', id: 'buyBtn', style: 'margin-top:8px', onclick: openBuy }, 'Buy coins'));
    }
    const old = $('buyHistory');
    if (old) old.remove();
    if (payState === 'ready' && purchases.length) {
      $('giftHistory').append(h('div', { id: 'buyHistory' }, h('h2', null, 'Coin purchases'), ...purchases.slice(0, 10).map(p =>
        h('div', { class: 'row' }, h('span', { class: 'emoji-dot' }, '🪙'),
          h('div', { class: 'grow' }, h('span', { style: 'display:block;font-weight:700' }, h('span', { 'data-no-i18n': '' }, p.coins.toLocaleString('en-US') + ' '), 'coins'),
            h('div', { class: 'sub' }, statusText(p.status), ' · ', h('span', { 'data-no-i18n': '' }, money(p.amount_kobo)))),
          h('span', { class: 'sub' }, when(p.created_at))))));
    }
  }
  function openBuy() {
    if (payState !== 'ready') return say('Buying coins is not switched on yet.', true);
    openSheet(h('h2', { style: 'margin-top:0' }, 'Buy coins'),
      ...packs.map(pk => h('button', { type: 'button', class: 'pack', 'data-pack': pk.id, onclick: () => buy(pk) },
        h('span', null, h('span', { 'data-no-i18n': '' }, '🪙 ' + pk.coins.toLocaleString('en-US') + ' '), 'coins'),
        h('b', { 'data-no-i18n': '' }, money(pk.amount_kobo)))),
      h('p', { class: 'sub buy-note' }, 'You pay safely on Paystack. ZOLVIA never sees your card details.'));
  }

  // ----- paying: the server prices the pack and opens Paystack; the app never sends an amount -----
  async function why(error, data) {
    let msg = data && data.error;
    try { if (!msg && error && error.context && error.context.json) msg = (await error.context.json()).error; } catch {}
    if (msg) return msg;
    if (error && /not found|404/i.test(String(error.message))) return 'Buying coins is not switched on yet.';
    return 'Could not start the payment. Check your internet and try again.';
  }
  async function buy(pk) {
    if (buying) return;
    buying = true;
    say('Opening Paystack...');
    const { data, error } = await db.functions.invoke('paystack', { body: { action: 'start', pack: pk.id } });
    buying = false;
    if (error || !data || !data.url) return say(await why(error, data), true);
    put1('zv_pay', JSON.stringify({ ref: data.reference, at: Date.now() }));
    const go2 = () => { location.href = data.url; };
    if (!data.test) return go2();
    openSheet(h('h2', { style: 'margin-top:0' }, 'TEST PAYMENT'),
      h('p', { class: 'sub' }, 'This is a test. No real money is taken. Paystack will show you a test card to use.'),
      h('button', { class: 'btn', type: 'button', onclick: go2 }, 'Continue'));
  }

  // ----- coming back from Paystack: ask the server what really happened -----
  const pending = () => { try { const p = JSON.parse(keep1('zv_pay', '')); return p && p.ref && Date.now() - p.at < 2 * 864e5 ? p.ref : ''; } catch { return ''; } };
  async function check(ref, loud) {
    if (!me || !ref) return;
    lastCheck = Date.now();
    if (loud) say('Checking your payment...');
    const { data, error } = await db.functions.invoke('paystack', { body: { action: 'check', reference: ref } });
    if (error || !data) return loud && say('Could not check the payment. Check your internet and open Gifts again.', true);
    const st = data.state;
    if (st === 'paid' || st === 'already') {
      put1('zv_pay', ''); say('Payment received. Your coins were added.'); await loadGifts();
    } else if (st === 'review') {
      put1('zv_pay', ''); say('We could not confirm this payment yet. Your coins will be added after it is checked.', true); await loadGifts();
    } else if (loud && (st === 'abandoned' || st === 'failed' || st === 'unknown')) {
      put1('zv_pay', ''); say('The payment was not completed. No coins were added.', true);
    }
  }
  function comingBack() {
    const q = new URLSearchParams(location.search), ref = q.get('reference') || q.get('trxref') || q.get('pay');
    if (ref && /^zv[0-9a-f]{32}$/.test(ref)) {
      try { history.replaceState(null, '', location.pathname); } catch {}
      go('gifts');
      return check(ref, true);
    }
    const p = pending();
    if (p) return check(p, false);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && me && pending() && Date.now() - lastCheck > 5000) check(pending(), false);
  });

  // ----- hook into the existing gifts screen -----
  const loadGiftsBeforeBuy = loadGifts;
  loadGifts = async () => { await loadGiftsBeforeBuy(); await loadBuy(); };
  const drawGiftsBeforeBuy = drawGifts;
  drawGifts = () => { drawGiftsBeforeBuy(); paint(); };
  const connectBeforeBuy = connect;
  connect = token => { connectBeforeBuy(token); setTimeout(comingBack, 600); };
  const signedOutBeforeBuy = signedOut;
  signedOut = () => { signedOutBeforeBuy(); packs = []; purchases = []; payState = 'unknown'; };
  if (me) { loadBuy(); setTimeout(comingBack, 600); }
  // the new layout (header, tabs, bottom bar) is loaded after this file
  { const t = document.createElement('script'); t.src = 'v11-layout.js'; t.async = false; document.body.append(t); }
})();
