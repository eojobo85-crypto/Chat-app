//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v11: new layout (header, tabs, + menu, bottom bar) ----------
(() => {
  const P = {
    chat: 'M4 5h16v11H9l-5 4z', mega: 'M3 10v4h3l7 4V6L6 10zM16 8a5 5 0 010 8',
    people: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 1 4 3 4 6',
    phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', bell: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',
    lock: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3', home: 'M3 11l9-8 9 8M5 10v10h14V10',
    explore: 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.500 8.500l-2 5-5 2 2-5z',
    gift: 'M4 9h16v4H4zM6 13h12v8H6zM12 9v12M12 9C7 9 7 3 12 9c5-6 5 0 0 0', wallet: 'M4 7h16v12H4zM4 7l12-3v3M15 13h5',
    more: 'M5 12h.1M12 12h.1M19 12h.1', plus: 'M12 5v14M5 12h14', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0',
    bot: 'M5 8h14v11H5zM12 8V4M9 13h.1M15 13h.1', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'
  };
  const ic = (d, cls) => { const s = h('span', { class: cls || 'zi' }); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; return s; };
  const css = document.createElement('style');
  css.textContent = `
.zv-head{margin:-4px 0 10px}
.zv-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
.zv-logo{width:46px;height:46px;border-radius:14px;object-fit:cover;flex:none;background:var(--grad)}
.zv-title{flex:1;min-width:0}.zv-title b{display:block;font-size:24px;font-weight:800;letter-spacing:.5px;line-height:1.1}
.zv-title small{display:block;color:var(--muted);font-size:12px;white-space:nowrap}
.zv-ic{position:relative;width:40px;height:40px;display:grid;place-items:center;flex:none}
.zv-ic svg,.zi svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.zv-ic .badge{position:absolute;top:0;right:-2px;background:#ff2d55;color:#fff}
.zv-me{position:relative;width:42px;height:42px;flex:none}.zv-me .avatar{width:42px;height:42px}
.zv-me i{position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;background:#22d35e;border:2px solid #0a0512}
.zv-me i.off{background:#6b6280}
.zv-pills{display:flex;gap:7px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none}.zv-pills::-webkit-scrollbar{display:none}
.zv-pills button{flex:1 1 auto;min-width:0;display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 8px;border-radius:18px;font-size:13px;background:#150d2b;border:1px solid #241846;color:#d9d0ee;font-weight:700;position:relative;white-space:nowrap}
.zv-pills button svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.zv-pills button.on{background:linear-gradient(180deg,#3d1f9a,#2c1573);color:#fff;border-color:#5b34c9;box-shadow:0 3px 0 #8a4bff}
.zv-pills .n{min-width:20px;height:20px;border-radius:10px;background:#8a4bff;color:#fff;font-size:12px;display:grid;place-items:center;padding:0 5px}
.zv-on>.head{display:none!important}.zv-on .fab{display:none!important}
.zv-empty{text-align:center;padding:48px 20px;color:var(--muted)}.zv-empty .zi{display:grid;place-items:center;width:84px;height:84px;margin:0 auto 14px;border-radius:50%;background:#1a1033;border:1px solid #3a2478;color:#b88cff}
.zv-empty .zi svg{width:38px;height:38px}.zv-empty strong{display:block;color:#fff;font-size:18px;margin-bottom:6px}
.zv-fab{position:absolute;right:16px;bottom:88px;width:58px;height:58px;border-radius:50%;background:var(--grad);display:grid;place-items:center;box-shadow:0 8px 24px #7a1fff88;z-index:20;color:#fff}
.zv-fab svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round}
.zv-fab.up{bottom:154px}.zv-menu{position:absolute;right:82px;bottom:158px;width:min(300px,calc(100% - 100px));background:#120a26;border:1px solid #3a2478;border-radius:20px;z-index:21;box-shadow:0 12px 36px #000a;overflow:hidden}
.zv-menu button{display:flex;align-items:center;gap:12px;width:100%;padding:14px;text-align:left;color:#fff}
.zv-menu button+button{border-top:1px solid #241846}.zv-menu .zi{color:#fff}.zv-menu .grow strong{display:block;font-size:16px}.zv-menu small{color:var(--muted);font-size:12px}
.zv-menu .lk{width:34px;height:34px;border-radius:50%;background:#2b1a5c;display:grid;place-items:center;color:#b88cff;flex:none}.zv-menu .lk svg{width:17px;height:17px}
.zv-gate{position:absolute;left:10px;right:10px;bottom:74px;display:flex;align-items:center;gap:10px;padding:10px 12px;background:#150d2b;border:1px solid #3a2478;border-radius:18px;z-index:19}
.zv-gate .zi{color:#b88cff}.zv-gate .grow{min-width:0}.zv-gate strong{display:block;font-size:13px;line-height:1.25}.zv-gate small{color:var(--muted);font-size:12px}
.zv-gate .btn{width:auto!important;margin:0!important;padding:9px 12px!important;font-size:13px!important;flex:none;white-space:nowrap}.zv-gate strong{font-size:12.500px}
nav button svg[data-dots]{stroke-width:4}
#shell:has(#chat:not([hidden])) .zv-fab,#shell:has(#chat:not([hidden])) .zv-menu,#shell:has(#chat:not([hidden])) .zv-gate{display:none!important}
.inv{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #241846}.inv .grow{min-width:0}.inv strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.inv a.btn{width:auto;margin:0;padding:9px 16px;font-size:14px;text-decoration:none;flex:none}.inv a.done{background:#0d0720;border:1px solid #5a26c9;color:#c9a6ff}
.zv-markall{display:block;margin:-4px 0 8px auto;color:#c9a6ff;font-weight:700;font-size:13px;padding:4px 6px}.zv-markall[hidden]{display:none}
.zv-pull{position:absolute;top:10px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:16px;background:#2b1a5c;color:#fff;font-size:13px;z-index:30}
`;
  document.head.append(css);
  { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'v12-glow.css'; document.head.append(l); }

  // ----- bottom bar: Home, Explore, Gifts, Wallet, More -----
  const NAV = [['chats', 'Home', P.home], ['friends', 'Explore', P.explore], ['gifts', 'Gifts', P.gift], ['mygifts', 'Wallet', P.wallet], ['more', 'More', P.more]];
  $('nav').replaceChildren(...NAV.map(([id, label, d]) => {
    const b = h('button', { type: 'button', 'data-go': id, onclick: () => go(id) });
    b.innerHTML = '<svg viewBox="0 0 24 24"' + (id === 'more' ? ' data-dots' : '') + '><path d="' + d + '"/></svg><span></span>';
    b.lastChild.textContent = label;
    return b;
  }));
  const h1 = document.querySelector('#tab-friends .head h1');
  if (h1) h1.textContent = 'Explore';

  // ----- pages that are new: Channels, Groups, More -----
  const empty2 = (d, title, text) => h('div', { class: 'zv-empty' }, ic(d), h('strong', null, title), h('p', null, text));
  const sec = (id, ...kids) => { const s = h('section', { id: 'tab-' + id, class: 'view', hidden: true }, ...kids); $('scroller').append(s); PAGES.push(id); return s; };
  sec('channels', empty2(P.mega, 'No channels yet', 'Channels let one person broadcast to unlimited people. They are coming soon.'));
  sec('groups', empty2(P.people, 'No groups yet', 'Groups let you chat with many friends at once. They are coming soon.'));
  let overview = false;
  const item = (label, d, fn) => { const b = h('button', { type: 'button', onclick: fn }); b.append(ic(d, 'i-wrap'), label); b.firstChild.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; return b; };
  sec('more', h('div', { class: 'head' }, h('h1', null, 'More')),
    h('div', { class: 'menu' },
      item('My Profile', P.user, () => go('settings')), item('Notifications', P.bell, () => go('alerts')),
      item('AI Assistant', P.bot, () => go('ai')), item('Call History', P.phone, () => go('calls')),
      item('Account Security', P.shield, () => $('toSecurity').click()), item('Settings', P.gear, () => go('prefs')),
      item('Overview', P.home, () => { overview = true; go('home'); })));

  // ----- header with the four tabs, shared by Chats, Channels, Groups and Calls -----
  const PILLS = [['chats', 'Chats', P.chat], ['channels', 'Channels', P.mega], ['groups', 'Groups', P.people], ['calls', 'Calls', P.phone]];
  const old = document.querySelector('img.logo-img');
  const logo = h('img', { class: 'zv-logo', alt: '' });
  if (old && old.src) logo.src = old.src; else logo.style.visibility = 'hidden';
  const bell = h('button', { type: 'button', class: 'zv-ic', id: 'zvBell', 'aria-label': 'Notifications', onclick: () => go('alerts') });
  bell.append(ic(P.bell));
  const avSlot = h('span', { id: 'zvAvatar' });
  const dot = h('i', { class: navigator.onLine ? '' : 'off' });
  const me2 = h('button', { type: 'button', class: 'zv-me', id: 'zvMe', 'aria-label': 'My profile', onclick: () => go('settings') }, avSlot, dot);
  const net = h('span', { class: 'zv-net' + (navigator.onLine ? '' : ' off'), role: 'status' }, h('i'), h('span', null, navigator.onLine ? 'Online' : 'Offline'));
  const find = h('button', { type: 'button', class: 'zv-ic', 'aria-label': 'Search', onclick: () => { if (tab !== 'chats') go('chats'); setTimeout(() => $('chatSearchToggle').click(), 60); } });
  find.append(ic(P.search));
  const pillBtns = {};
  const pills = h('div', { class: 'zv-pills' }, ...PILLS.map(([id, label, d]) => {
    const b = h('button', { type: 'button', onclick: () => go(id) });
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg><span></span>';
    b.lastChild.textContent = label;
    pillBtns[id] = b;
    return b;
  }));
  const head = h('div', { class: 'zv-head', id: 'zvHead' },
    h('div', { class: 'zv-top' }, logo, h('div', { class: 'zv-title' }, h('b', { 'data-no-i18n': '' }, 'ZOLVIA'), h('small', null, 'Chat • Share • Connect')), find, net, bell, me2), pills);
  const netNow = () => { const on = navigator.onLine; dot.classList.toggle('off', !on); net.classList.toggle('off', !on); net.lastChild.textContent = on ? 'Online' : 'Offline'; };
  addEventListener('online', netNow); addEventListener('offline', netNow);
  const setCount = (btn, n, cls) => { const o = btn.querySelector('.' + cls); if (o) o.remove(); if (n) btn.append(h('span', { class: cls === 'n' ? 'n' : 'badge' }, n > 99 ? '99+' : String(n))); };

  // ----- the + button: Create Channel / Create Group are locked, with a real Request Access -----
  let requested = false, accessReady = true, menuOpen = false;
  const req = h('button', { type: 'button', class: 'btn', id: 'zvRequest' }, 'Request Access');
  const lockedItem = (d, title, sub) => { const b = h('button', { type: 'button', onclick: () => say('Only allowed users can create channels or groups.') });
    b.append(ic(d), h('div', { class: 'grow' }, h('strong', null, title), h('small', null, sub)));
    const lk = h('span', { class: 'lk' }); lk.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="' + P.lock + '"/></svg>'; b.append(lk); return b; };
  const inviteText = () => 'Join me on ZOLVIA - Connect Beyond Borders. Open ' + location.origin + location.pathname.replace(/[^/]*$/, 'zolvia11.html') + ' and add me with my ZOLVIA number ' + (($('myNumber') && $('myNumber').textContent) || '').trim();
  const inviteItem = h('button', { type: 'button', id: 'zvInvite' });
  inviteItem.append(ic(P.people), h('div', { class: 'grow' }, h('strong', null, 'Invite from contacts'), h('small', null, 'Choose friends from your phone')));
  async function inviteContacts() {
    closeMenu();
    const text = inviteText();
    const share = async () => {
      if (navigator.share) { try { await navigator.share({ text }); } catch {} return; }
      try { await navigator.clipboard.writeText(text); say('Invite link copied.'); } catch { say('Could not copy the invite.', true); }
    };
    if (!(navigator.contacts && navigator.contacts.select)) {
      return openSheet(h('h2', { style: 'margin-top:0' }, 'Invite friends'),
        h('p', { class: 'sub' }, 'Your contacts are not available in this browser. Share the invite link instead.'),
        h('button', { class: 'btn', type: 'button', onclick: share }, 'Share invite link'));
    }
    let picked;
    try { picked = await navigator.contacts.select(['name', 'tel'], { multiple: true }); } catch { return say('Could not open your contacts.', true); }
    const list = (picked || []).filter(c => c.tel && c.tel.length).map(c => ({ name: (c.name && c.name[0]) || c.tel[0], tel: c.tel[0].replace(/[^\d+]/g, '') }));
    if (!list.length) return say('No contacts with phone numbers were chosen.', true);
    openSheet(h('h2', { style: 'margin-top:0' }, 'Invite friends'), ...list.map(c => {
      const a = h('a', { class: 'btn', href: 'sms:' + c.tel + '?body=' + encodeURIComponent(text) }, 'Invite');
      a.addEventListener('click', () => setTimeout(() => { a.textContent = 'Invited ✓'; a.classList.add('done'); }, 100));
      return h('div', { class: 'inv' }, h('span', { class: 'emoji-dot' }, '👤'), h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, c.name), h('small', { class: 'sub', 'data-no-i18n': '' }, c.tel)), a);
    }), h('button', { class: 'btn ghost', type: 'button', style: 'margin-top:12px', onclick: share }, 'Share invite link'));
  }
  inviteItem.onclick = inviteContacts;
  const menu = h('div', { class: 'zv-menu', id: 'zvMenu', hidden: true }, inviteItem, lockedItem(P.mega, 'Create Channel', 'Broadcast to unlimited people'), lockedItem(P.people, 'Create Group', 'Chat with your friends'));
  const gate = h('div', { class: 'zv-gate', id: 'zvGate', hidden: true }, ic(P.lock), h('div', { class: 'grow' }, h('strong', null, 'Only allowed users can create channels or groups'), h('small', null, "You don't have permission to create right now.")), req);
  const fab = h('button', { type: 'button', class: 'zv-fab', id: 'zvFab', 'aria-label': 'Create', hidden: true }); fab.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + P.plus + '"/></svg>';
  $('shell').append(menu, gate, fab);
  const paintReq = () => { req.hidden = !accessReady; req.disabled = requested; req.textContent = requested ? 'Request sent' : 'Request Access'; };
  async function loadAccess() {
    if (!me) return;
    const { data, error } = await db.rpc('my_access');
    accessReady = !error; requested = !error && data === true; paintReq();
  }
  const closeMenu = () => { menuOpen = false; menu.hidden = gate.hidden = true; fab.classList.remove('up'); fab.style.bottom = ''; };
  fab.onclick = e => { e.stopPropagation(); menuOpen = !menuOpen; menu.hidden = gate.hidden = !menuOpen; fab.classList.toggle('up', menuOpen); if (menuOpen) { const up = gate.offsetHeight + 102; menu.style.bottom = up + 'px'; fab.style.bottom = (up - 4) + 'px'; loadAccess(); } else fab.style.bottom = ''; };
  req.onclick = async () => {
    req.disabled = true;
    const { error } = await db.rpc('request_access');
    if (error) { accessReady = !/PGRST202|could not find/i.test((error.code || '') + error.message); paintReq(); return say(accessReady ? 'Could not send the request. Try again.' : 'Access requests are not switched on yet.', true); }
    requested = true; paintReq(); say('Your request was sent.');
  };
  document.addEventListener('click', e => { if (menuOpen && !e.target.closest('#zvMenu,#zvGate,#zvFab')) closeMenu(); });

  // ----- put the header on the right page and keep the bar in step -----
  const PILL_PAGES = PILLS.map(p => p[0]);
  const OWNER = { chats: 'chats', channels: 'chats', groups: 'chats', calls: 'chats', friends: 'friends', gifts: 'gifts', mygifts: 'mygifts' };
  let lastOwner = 'chats';
  const showPageBeforeLayout = showPage;
  showPage = id => {
    if (id === 'home' && !overview) id = 'chats';
    overview = false;
    showPageBeforeLayout(id);
    closeMenu();
    document.querySelectorAll('.zv-on').forEach(s => s.classList.remove('zv-on'));
    const onPills = PILL_PAGES.includes(id);
    fab.hidden = id !== 'chats';
    if (onPills) {
      const s = $('tab-' + id); s.prepend(head); s.classList.add('zv-on');
      PILL_PAGES.forEach(k => pillBtns[k].classList.toggle('on', k === id));
      paintHead();
    }
    if (id !== 'person') lastOwner = OWNER[id] || 'more';
    [...$('nav').children].forEach(b => b.classList.toggle('active', b.dataset.go === lastOwner));
  };
  function paintHead() {
    const src = $('homeAvatar');
    if (src) avSlot.replaceChildren(...[...src.childNodes].map(n => n.cloneNode(true)));
  }
  const badgeBeforeLayout = badge;
  badge = (id, n) => {
    badgeBeforeLayout(id, n);
    if (id === 'alerts') setCount(bell, n, 'badge');
    if (id === 'chats') setCount(pillBtns.chats, n, 'n');
    if (id === 'friends') badgeBeforeLayout('more', n);
  };
  const renderBeforeLayout = render;
  render = () => { renderBeforeLayout(); paintHead(); };
  const connectBeforeLayout = connect;
  connect = token => { connectBeforeLayout(token); loadAccess(); };

  // ----- small things: hold a chat for options, mark all as read, pull down to refresh -----
  const readOne = id => db.rpc('mark_read', { from_id: id });
  function holdMenu(p) {
    const act = (label, fn) => h('button', { class: 'btn ghost', type: 'button', onclick: async () => { closeSheet(); await fn(); } }, label);
    const list = [
      act(pinned().has(p.id) ? 'Unpin Chat' : 'Pin Chat', () => { const v = flip('pinnedChats', p.id); render(); say(v ? 'Chat pinned to the top.' : 'Chat unpinned.'); }),
      act(muted().has(p.id) ? 'Unmute Notifications' : 'Mute Notifications', () => { const v = flip('mutedChats', p.id); say(v ? 'Chat muted.' : 'Chat unmuted.'); })
    ];
    if (unread[p.id]) list.push(act('Mark as read', async () => { await readOne(p.id); await refresh(); say('Chat marked as read.'); }));
    list.push(act('View Profile', () => openPerson(p)));
    openSheet(h('h2', { style: 'margin-top:0' }, p.display_name), ...list);
  }
  const chatRowBeforeSmall = chatRow;
  chatRow = c => {
    const row = chatRowBeforeSmall(c);
    let t = null, held = false, x0 = 0, y0 = 0;
    const stop = () => { clearTimeout(t); t = null; };
    row.addEventListener('pointerdown', e => { held = false; x0 = e.clientX; y0 = e.clientY; stop(); t = setTimeout(() => { held = true; holdMenu(c.p); }, 450); });
    row.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8)) stop(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => row.addEventListener(k, stop));
    row.addEventListener('contextmenu', e => { e.preventDefault(); stop(); if (!held) { held = true; holdMenu(c.p); } });
    row.addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    return row;
  };
  const markAll = h('button', { type: 'button', class: 'zv-markall', hidden: true }, '✓ Mark all as read');
  markAll.onclick = async () => {
    markAll.disabled = true;
    await Promise.all(Object.keys(unread).map(readOne));
    await refresh();
    markAll.disabled = false;
    say('All chats marked as read.');
  };
  document.querySelector('#tab-chats .chips').after(markAll);
  const renderBeforeSmall = render;
  render = () => { renderBeforeSmall(); markAll.hidden = !Object.keys(unread).length; };
  const pull = h('div', { class: 'zv-pull', hidden: true }, 'Refreshing...');
  $('shell').append(pull);
  const sc = $('scroller');
  let py = null, dy = 0, refreshing = false;
  sc.addEventListener('touchstart', e => { py = sc.scrollTop === 0 && PILL_PAGES.includes(tab) ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  sc.addEventListener('touchmove', e => {
    if (py === null) return;
    dy = e.touches[0].clientY - py;
    if (dy > 60) { pull.textContent = '↓'; pull.hidden = false; } else if (!refreshing) pull.hidden = true;
  }, { passive: true });
  sc.addEventListener('touchend', async () => {
    if (py !== null && dy > 90 && !refreshing) {
      refreshing = true; pull.textContent = 'Refreshing...'; pull.hidden = false;
      try { await Promise.all([refresh(), tab === 'calls' && typeof loadCalls === 'function' ? loadCalls() : 0]); } catch {}
      refreshing = false; pull.hidden = true;
    } else if (!refreshing) pull.hidden = true;
    py = null; dy = 0;
  });

  // ----- Settings: every row opens its own page, with a back arrow -----
  const prefs = $('tab-prefs');
  const rows = () => [...prefs.querySelectorAll('.menu > details')];
  const subTitle = h('h1', null, '');
  const subBack = h('button', { type: 'button', class: 'back-btn', 'aria-label': 'Back' }, '‹');
  const subHead = h('div', { class: 'head sub-head zv-subhead', hidden: true }, subBack, subTitle);
  prefs.prepend(subHead);
  function openSub(d) {
    if (d.classList.contains('zv-cur')) return;
    rows().forEach(o => { o.classList.remove('zv-cur'); if (o !== d) o.open = false; });
    d.open = true; d.classList.add('zv-cur');
    const sm = d.querySelector('summary');
    subTitle.textContent = sm ? sm.textContent.replace(/\s+/g, ' ').trim() : '';
    prefs.classList.add('zv-sub'); subHead.hidden = false;
    $('scroller').scrollTop = 0;
  }
  function closeSub() {
    prefs.classList.remove('zv-sub'); subHead.hidden = true;
    rows().forEach(o => { o.classList.remove('zv-cur'); o.open = false; });
    $('scroller').scrollTop = 0;
  }
  subBack.onclick = closeSub;
  prefs.addEventListener('click', e => {
    const sm = e.target.closest('.menu > details > summary');
    if (sm && prefs.contains(sm)) { e.preventDefault(); openSub(sm.parentElement); }
  }, true);
  prefs.addEventListener('toggle', e => {
    const d = e.target;
    if (d.open && d.parentElement && d.parentElement.classList.contains('menu') && d.tagName === 'DETAILS') openSub(d);
  }, true);
  const showPageBeforeSub = showPage;
  showPage = id => { if (id === 'prefs') closeSub(); showPageBeforeSub(id); };
  const subCss = document.createElement('style');
  subCss.textContent = '#tab-prefs.zv-sub>:not(.zv-subhead):not(.menu){display:none!important}#tab-prefs.zv-sub .menu>:not(.zv-cur){display:none!important}#tab-prefs .zv-cur>summary{display:none}#tab-prefs.zv-sub .menu{border:0;background:none}#tab-prefs .zv-cur>.panel{border:0;background:none;padding:4px 2px}.zv-subhead{display:flex;align-items:center;gap:6px}.zv-subhead[hidden]{display:none!important}';
  document.head.append(subCss);
  const netCss = document.createElement('style');
  netCss.textContent = '#offline{display:none!important}.zv-top{gap:5px}.zv-top .zv-ic{width:34px;min-width:34px}.zv-top>img,.zv-top>.zv-logo{width:38px;height:38px}.zv-title b{font-size:20px;letter-spacing:0}.zv-title small{display:none}.zv-title{min-width:0;flex:1}.zv-net{display:inline-flex;align-items:center;gap:5px;flex:none;padding:3px 8px;border-radius:12px;border:1.5px solid #1fbf5b;background:#04140a;font-size:11.5px;font-weight:700;color:#fff}.zv-net i{width:8px;height:8px;border-radius:50%;background:#1fe06a;box-shadow:0 0 6px #1fe06a}.zv-net.off{border-color:#6b6280;background:#0d0a14;color:#b8aed0}.zv-net.off i{background:#6b6280;box-shadow:none}';
  document.head.append(netCss);

  if (me) { loadAccess(); if (tab === 'home') showPage('chats'); else showPage(tab); }
  { const z = document.getElementById('zvHold'); if (z) z.remove(); }
  { const g = document.createElement('script'); g.src = 'v13-gifts.js'; g.async = false; document.body.append(g); }
  { const g = document.createElement('script'); g.src = 'v14-wallet.js'; g.async = false; document.body.append(g); }
})();
