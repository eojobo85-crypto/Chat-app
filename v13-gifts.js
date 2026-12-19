//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v13: 32 gifts, search, sort, big-gift show ----------
(() => {
  const fmt = n => Number(n).toLocaleString('en-US');
  const P = ['popular'], L = ['love'], F = ['fun'];
  const LIST = [
    ['rose', 'Rose', '🌹', 10, ['popular', 'love']], ['heart', 'Heart', '❤️', 20, ['popular', 'love']],
    ['teddy', 'Teddy Bear', '🧸', 30, ['popular', 'love']], ['kiss', 'Kiss', '💋', 40, L],
    ['cake', 'Cake', '🎂', 50, F], ['crown', 'Crown', '👑', 100, ['popular', 'fun']],
    ['diamond', 'Diamond', '💎', 200, ['popular', 'love']], ['star', 'Star', '⭐', 300, ['popular', 'fun']],
    ['car', 'Car', '🚗', 500, F], ['yacht', 'Yacht', '🛥️', 1000, F],
    ['luxury', 'Luxury Gift', '🎁', 1500, P], ['galaxy', 'Galaxy Gift', '🌌', 2000, F],
    ['beat', 'Beat Gift', '🎵', 2500, ['popular', 'fun']], ['applause', 'Applause', '👏', 3000, F],
    ['fireworks', 'Fireworks', '🎆', 5000, ['popular', 'fun']], ['bike', 'Bike', '🏍️', 5000, F],
    ['panda', 'Panda', '🐼', 7000, ['love', 'fun']], ['foreverrose', 'Forever Rose', '🌹', 10000, L],
    ['treasure', 'Treasure Box', '💰', 15000, F], ['rocket', 'Rocket', '🚀', 20000, ['popular', 'fun']],
    ['lovegift', 'Love Gift', '💝', 25000, L], ['moneybag', 'Money Bag', '💵', 50000, F], ['ferrari', 'Ferrari', '🏎️', 100000, ['popular', 'fun']],
    ['castle', 'Castle', '🏰', 150000, F], ['champagne', 'Champagne', '🥂', 200000, ['love', 'fun']], ['iphone', 'iPhone', '📱', 300000, ['popular', 'fun']],
    ['goldenpalace', 'Golden Palace', '🕌', 500000, F], ['dreamhouse', 'Dream House', '🏡', 750000, ['love', 'fun']], ['rolex', 'Rolex Watch', '⌚', 800000, F],
    ['royalthrone', 'Royal Throne', '🪑', 900000, F], ['zcrown', 'ZOLVIA Crown', '👑', 1000000, ['popular', 'fun']], ['zuniverse', 'ZOLVIA Universe', '🪐', 1000000, ['popular', 'fun']]
  ];
  GIFTS.length = 0; GIFTS.push(...LIST);
  const BIG = 1000;
  let query = '', sortBy = 'default';
  const CATS = [['all', '✨', 'All Gifts'], ['popular', '🔥', 'Popular'], ['love', '💗', 'Love'], ['fun', '😊', 'Fun']];

  const css = document.createElement('style');
  css.textContent = '#tab-gifts .gift-grid{grid-template-columns:repeat(4,1fr);gap:7px}#tab-gifts .gift{padding:9px 2px 7px;border-radius:15px;min-width:0}#tab-gifts .gift .art{font-size:34px}#tab-gifts .gift .line{font-size:11px;max-width:100%}#tab-gifts .gift small{font-size:11px;font-weight:700}' +
    '#zvGS{display:flex;gap:8px;margin:0 0 12px}#zvGS label{flex:1;display:flex;align-items:center;gap:8px;padding:0 12px;border-radius:16px;border:1.5px solid #5a26c9;background:#05020c;min-width:0}#zvGS input{flex:1;min-width:0;background:none;border:0;outline:0;color:#fff;font-size:15px;padding:12px 0}' +
    '#zvGF{width:48px;border-radius:16px;border:1.5px solid #5a26c9;background:#05020c;color:#fff;font-size:20px}#zvGF.on{background:#6a2ff0}' +
    '#giftCats button{display:flex;align-items:center;justify-content:center;gap:6px}#giftCats button span{font-size:16px}' +
    '#zvBigGift{position:fixed;z-index:60;overflow:hidden;background:#000;border:1.5px solid #b45cff;box-shadow:0 0 24px #9b30ffcc;display:flex;align-items:center;justify-content:center;color:#fff;animation:zvBgIn .35s ease-out}' +
    '#zvBigGift video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#zvBigGift .zt{position:relative;z-index:2;text-align:center;font-weight:800;font-size:13px;line-height:1.25;text-shadow:0 0 8px #000,0 0 14px #9b30ff;padding:0 70px}' +
    '#zvBigGift .zm{position:absolute;z-index:1;font-size:44px;left:8px;top:50%;margin-top:-30px;animation:zvFly 3.6s ease-in-out forwards}#zvBigGift .zp{position:absolute;z-index:1;top:-30px;font-size:22px;animation:zvRain 2.2s linear infinite}' +
    '@keyframes zvBgIn{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}@keyframes zvFly{from{left:-60px;transform:rotate(0)}50%{transform:scale(1.25)}to{left:calc(100% - 56px);transform:rotate(10deg)}}@keyframes zvRain{to{transform:translateY(120px) rotate(40deg);opacity:.2}}';
  document.head.append(css);

  // ----- the list on the Gifts page -----
  const sorted = () => {
    const q = query.trim().toLowerCase();
    let l = GIFTS.filter(g => (category === 'all' || g[4].includes(category)) && (!q || g[1].toLowerCase().includes(q)));
    if (sortBy === 'low') l = [...l].sort((a, b) => a[3] - b[3]);
    if (sortBy === 'high') l = [...l].sort((a, b) => b[3] - a[3]);
    return l;
  };
  function paint() {
    const grid = $('giftGrid'); if (!grid) return;
    if (!$('zvGS')) {
      const input = h('input', { type: 'search', id: 'zvGQ', placeholder: 'Search gifts…', autocomplete: 'off', 'aria-label': 'Search gifts' });
      input.oninput = () => { query = input.value; paint(); };
      const f = h('button', { type: 'button', id: 'zvGF', 'aria-label': 'Sort gifts', title: 'Sort gifts', onclick: sortSheet }, '⚙️');
      const lab = h('label', null, h('span', null, '🔍'), input);
      $('giftCats').after(h('div', { id: 'zvGS' }, lab, f));
    }
    $('zvGF').classList.toggle('on', sortBy !== 'default');
    fill('giftCats', ...CATS.map(([id, ico, label]) => h('button', { type: 'button', class: category === id ? 'active' : '',
      onclick: () => { category = id; drawGifts(); } }, h('span', null, ico), label)));
    const list = sorted();
    fill('giftGrid', ...(list.length ? list.map(([code, name, art, price]) =>
      h('button', { type: 'button', class: 'gift' + (picked === code ? ' picked' : ''), 'data-gift': code, 'aria-pressed': picked === code,
        onclick: () => { picked = code; drawGifts(); } },
        h('span', { class: 'art' }, art), h('span', { class: 'line' }, name), h('small', null, '🪙 ' + fmt(price)))) :
      [h('p', { class: 'sub center', style: 'grid-column:1/-1' }, 'No gifts found')]));
  }
  function sortSheet() {
    const opt = (id, label) => h('button', { type: 'button', class: 'btn' + (sortBy === id ? '' : ' ghost'), style: 'margin:6px 0',
      onclick: () => { sortBy = id; closeSheet(); paint(); } }, label);
    openSheet(h('h2', { style: 'margin-top:0' }, 'Sort gifts'), opt('default', 'Default'), opt('low', 'Lowest price'), opt('high', 'Highest price'));
  }
  const drawBefore = drawGifts;
  drawGifts = () => { drawBefore(); paint(); };
  drawGifts();

  // ----- big gifts: a short show exactly over the bottom bar -----
  const shown = new Set();
  function box() {
    const n = $('nav'), r = n && n.getBoundingClientRect();
    if (r && r.width > 50 && r.height > 20) return r;
    return { left: 12, width: innerWidth - 24, height: 64, top: innerHeight - 76 };
  }
  function show(code, who, mine) {
    const [, name, art] = giftInfo(code);
    const old = $('zvBigGift'); if (old) old.remove();
    const r = box();
    const d = h('div', { id: 'zvBigGift', role: 'status' });
    d.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border-radius:' + (getComputedStyle($('nav')).borderRadius || '28px');
    const fly = ['rocket', 'car', 'bike', 'yacht', 'ferrari', 'zuniverse'].includes(code);
    if (fly) d.append(h('span', { class: 'zm' }, art));
    else for (let i = 0; i < 9; i++) { const p = h('span', { class: 'zp' }, art); p.style.left = (4 + i * 11) + '%'; p.style.animationDelay = (i % 5) * 0.35 + 's'; d.append(p); }
    d.append(h('div', { class: 'zt' }, mine ? 'You sent ' + name + ' ' + art : who + ' sent you ' + name + ' ' + art));
    // a real video file, if one was added later: gifts/<code>.mp4
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.autoplay = true; v.src = 'gifts/' + code + '.mp4';
    v.oncanplay = () => { d.prepend(v); v.play().catch(() => {}); };
    v.onerror = () => v.remove();
    d.onclick = () => d.remove();
    document.body.append(d);
    setTimeout(() => d.remove(), 4200);
  }
  const keepBefore = keep;
  keep = m => {
    const r = keepBefore(m);
    try {
      if (m && m.gift && me && !shown.has(m.id || m.client_id) && Math.abs(Date.now() - new Date(m.created_at)) < 120000 && giftInfo(m.gift)[3] >= BIG) {
        shown.add(m.id || m.client_id);
        const p = (typeof friends !== 'undefined' && friends || []).find(x => x.id === m.sender);
        show(m.gift, p ? p.display_name : 'Someone', m.sender === me);
      }
    } catch {}
    return r;
  };
})();
