//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v14: Wallet page (real coins, real history, no cash-out) ----------
(() => {
  const fmt = n => Number(n).toLocaleString('en-US');
  let all = false;
  const css = document.createElement('style');
  css.textContent = '#tab-mygifts.zv-w .sub-head h1{flex:1}#zvW{display:grid;gap:12px}' +
    '.zw-card{border:1.5px solid #5a26c9;background:#05020c;border-radius:20px;padding:14px;box-shadow:0 0 18px #6a2ff033}' +
    '.zw-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#2a0f66,#10062b 70%);padding:16px}.zw-hero svg{width:84px;height:84px;flex:none;filter:drop-shadow(0 6px 14px #9b30ff99)}' +
    '.zw-hero small{display:block;font-size:14px;color:#cdbbff}.zw-hero b{display:block;font-size:34px;line-height:1.2;font-weight:800;white-space:nowrap}' +
    '.zw-claim{width:100%;margin-top:10px;padding:11px;border-radius:14px;border:1.5px solid #6a2ff0;background:#0d0720;color:#fff;font-weight:700;font-size:14px}.zw-claim.go{background:linear-gradient(90deg,#6a2ff0,#a24bff);border-color:transparent}' +
    '.zw-card h2{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:center}.zw-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '.zw-tiles button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:16px;border:1.5px solid #5a26c9;background:#0d0720;color:#fff;font-weight:700;font-size:13px}.zw-tiles button span{font-size:34px;line-height:1}' +
    '.zw-tx{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #2a1659}.zw-tx:first-of-type{border-top:0}.zw-tx i{font-style:normal;font-size:28px;width:46px;height:46px;border-radius:12px;background:#12082b;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.zw-tx .m{flex:1;min-width:0}.zw-tx strong{display:block;font-size:15px}.zw-tx .s{font-size:12.5px;color:#a99bd6}.zw-tx .a{text-align:right;font-size:13px;color:#a99bd6;white-space:nowrap}.zw-tx .a b{display:block;font-size:15px;color:#ff6b7a}' +
    '.zw-see{background:none;border:1.5px solid #5a26c9;color:#fff;border-radius:14px;padding:4px 12px;font-size:13px;font-weight:700}.zw-note{text-align:center;font-size:12.5px;color:#a99bd6;padding:0 8px}';
  document.head.append(css);
  const wallet_svg = '<svg viewBox="0 0 96 96"><defs><linearGradient id="zwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c06bff"/><stop offset="1" stop-color="#5a1fd6"/></linearGradient></defs><rect x="8" y="20" width="70" height="58" rx="14" fill="url(#zwg)"/><rect x="48" y="38" width="40" height="26" rx="10" fill="#2a0f66" stroke="#e0b8ff" stroke-width="2"/><circle cx="62" cy="51" r="5" fill="#ffd45c"/><text x="22" y="62" font-size="34" font-weight="800" fill="#fff" font-family="sans-serif">Z</text><circle cx="78" cy="78" r="11" fill="#ffd45c"/><circle cx="78" cy="78" r="7" fill="none" stroke="#c98a00" stroke-width="2"/></svg>';
  const tx = g => {
    const [, name, art, price] = giftInfo(g.gift);
    return h('div', { class: 'zw-tx' }, h('i', null, art),
      h('div', { class: 'm' }, h('strong', null, g.received ? 'Received a Gift' : 'Sent a Gift'),
        h('div', { class: 's' }, h('span', null, g.received ? 'From' : 'To'), ' ' + g.other_name + ' · ' + name)),
      h('div', { class: 'a' }, g.received ? '' : h('b', null, '-' + fmt(price) + ' ', h('span', null, 'Coins')), when(g.created_at)));
  };
  function paint() {
    const box = $('walletBox'), tab = $('tab-mygifts'); if (!box || !tab) return;
    tab.classList.add('zv-w');
    const t = tab.querySelector('.sub-head h1'); if (t) t.textContent = 'ZOLVIA Wallet';
    const hist = $('giftHistory');
    if (hist) [...hist.children].forEach(c => { if (c.id !== 'buyHistory') c.remove(); });
    if (giftState !== 'ready') return;          // the original message (loading / not switched on) stays
    const claim = h('button', { type: 'button', class: 'zw-claim' + (wallet.can_claim ? ' go' : ''), onclick: () => claimFree() },
      wallet.can_claim ? '🎁 Claim 50 free coins' : '🎁 Claimed today. Come back tomorrow 💜');
    const buy = h('button', { type: 'button', hidden: true, onclick: () => { const b = $('buyBtn'); if (b) b.click(); } }, h('span', null, '🪙'), 'Buy Coins');
    const free = h('button', { type: 'button', onclick: () => claimFree() }, h('span', null, '🎁'), 'Free Coins');
    const store = h('button', { type: 'button', onclick: () => go('gifts') }, h('span', null, '🛍️'), 'Gift Store');
    const list = all ? gifts.slice(0, 30) : gifts.slice(0, 3);
    const hidden = h('div', { class: 'welcome-card', hidden: true }, h('div', { class: 'sub' }, ''));   // the buy-coins add-on hooks in here
    fill('walletBox', h('div', { id: 'zvW' },
      h('div', { class: 'zw-card zw-hero-wrap' }, h('div', { class: 'zw-hero', style: 'padding:0;background:none' },
        h('span', { html: 1, ref: 'svg' }), h('div', null, h('small', null, 'My Coins'), h('b', null, '🪙 ' + fmt(wallet.coins)))), claim),
      h('div', { class: 'zw-card' }, h('h2', null, 'More Options'), h('div', { class: 'zw-tiles' }, buy, free, store)),
      h('div', { class: 'zw-card' }, h('h2', null, 'Recent Transactions', gifts.length > 3 ? h('button', { type: 'button', class: 'zw-see', onclick: () => { all = !all; paint(); } }, all ? 'Show less' : 'See All') : ''),
        ...(list.length ? list.map(tx) : [h('div', { class: 's', style: 'color:#a99bd6;padding:6px 0' }, 'No gifts yet. Gifts you send and receive appear here.')])),
      h('p', { class: 'zw-note' }, 'Coins are for gifts in ZOLVIA. They have no cash value and cannot be changed back to money.'),
      hidden));
    const svg = box.querySelector('[ref=svg]'); if (svg) { svg.innerHTML = wallet_svg; svg.style.cssText = 'display:flex'; }
    const sync = () => { buy.hidden = !$('buyBtn'); };
    sync(); new MutationObserver(sync).observe(hidden, { childList: true, subtree: true });
  }
  async function claimFree() {
    if (giftState !== 'ready') return say('Gifts are not available right now.', true);
    if (!wallet.can_claim) return say('You already claimed today. Come back tomorrow.');
    const { error } = await db.rpc('claim_daily');
    if (error) return fail(error);
    say('50 free coins added.'); await loadGifts();
  }
  const before = drawGifts;
  drawGifts = () => { before(); paint(); };
  paint();
})();
;(function () {
  function findNav() {
    var all = document.querySelectorAll('body *');
    var best = null;
    for (var i = 0; i < all.length; i++) {
      var t = all[i].innerText || '';
      if (t.length < 60 && /Home/.test(t) && /Explore/.test(t) &&
          /Gifts/.test(t) && /Wallet/.test(t) && /More/.test(t)) {
        best = all[i];
      }
    }
    var el = best;
    while (el && el !== document.body) {
      if (getComputedStyle(el).position === 'fixed') return el;
      el = el.parentElement;
    }
    return best;
  }
  function isTyping() {
    var a = document.activeElement;
    return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
  }
  function update() {
    var nav = findNav();
    if (nav) nav.style.display = isTyping() ? 'none' : '';
  }
  document.addEventListener('focusin', update);
  document.addEventListener('focusout', function () {
    setTimeout(update, 150);
  });
})();
