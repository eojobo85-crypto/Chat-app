//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v19: Explore page (search + Add Friend row, friend cards, menu, See All) ----------
(() => {
  const root = document.getElementById('tab-friends'); if (!root) return;
  const css = document.createElement('style');
  css.textContent = [
    '#tab-friends .head{justify-content:flex-start}#tab-friends .head>#addToggle{display:none}',
    '.zx-bar{display:flex;gap:10px;align-items:center;margin:2px 0 14px}.zx-bar .search{flex:1;margin:0;min-width:0}.zx-bar #addToggle{display:inline-flex!important;align-items:center;gap:6px;width:auto;margin:0;padding:0 16px;height:48px;border-radius:24px;font-weight:700;white-space:nowrap;flex:none}',
    '#tab-friends h2.zx-h{display:flex;align-items:center;justify-content:space-between;font-size:22px;margin:14px 0 10px}#tab-friends h2.zx-h .zx-all{color:#c9a6ff;font-weight:700;font-size:15px;background:none;border:0;padding:6px 0}',
    '#friendList .row>.zx-av>*{width:54px;height:54px}#friendList .row{border:1.5px solid #3a1c80;border-radius:22px;background:linear-gradient(180deg,#0b0620,#05020c);padding:12px 12px;margin:0 0 10px;align-items:center}',
    '#friendList .row{gap:10px}#friendList .row .grow{min-width:0}#friendList .row .grow strong{font-size:17px}#friendList .row .sub{font-size:13px;margin-top:3px;white-space:nowrap}#friendList .on-text{color:#2fe06b;font-weight:700}',
    '#friendList .zx-av{position:relative;display:block;flex:none}#friendList .zx-av .dot{position:absolute;right:0;bottom:0;width:15px;height:15px;border-radius:50%;background:#22d45e;border:3px solid #05020c}',
    '#friendList .icon-btn{background:#7a2cff;border-radius:16px;width:44px;height:44px;color:#fff;flex:none}',
    '#friendList .zx-dots{width:26px;height:44px;color:#fff;font-size:24px;line-height:1;background:none;border:0;flex:none}'
  ].join('');
  document.head.append(css);

  // search + Add Friend on one row
  const search = root.querySelector('label.search'), add = $('addToggle');
  if (search && add) {
    const bar = h('div', { class: 'zx-bar' }); search.before(bar); bar.append(search, add);
    const inp = $('friendFilter'); if (inp) inp.placeholder = 'Search friends';
  }
  // heading with See All
  const h2 = [...root.querySelectorAll('h2')].find(x => /My friends/i.test(x.textContent));
  let all = false;
  const seeAll = h('button', { type: 'button', class: 'zx-all', onclick: () => { all = !all; trim(); } });
  if (h2) { h2.classList.add('zx-h'); const lab = h('span'); lab.append('My Friends ', $('friendCount')); h2.replaceChildren(lab, seeAll); }
  const LIMIT = 6;
  function trim() {
    const rows = [...$('friendList').children].filter(n => n.classList && (n.classList.contains('row') || n.querySelector('.row')));
    rows.forEach((n, i) => { n.style.display = !all && i >= LIMIT ? 'none' : ''; });
    seeAll.hidden = rows.length <= LIMIT; seeAll.textContent = all ? 'Show less' : 'See All ›';
  }
  const renderBefore = render;
  render = function () { const r = renderBefore.apply(this, arguments); try { trim(); } catch (e) {} return r; };

  // friend card: online dot, bullet separator, menu button
  function menu(p) {
    const act = (label, fn) => h('button', { class: 'btn ghost', type: 'button', style: 'margin:5px 0', onclick: () => { closeSheet(); setTimeout(fn, 60); } }, label);
    openSheet(h('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:8px' }, avatar(p), h('div', null, h('strong', { 'data-no-i18n': '' }, p.display_name), h('div', { class: 'sub' }, pretty(p.app_number)))),
      act('💬 Message', () => openChat(p)),
      act('📞 Voice call', () => typeof startCall === 'function' && startCall(p)),
      act('🎁 Send gift', async () => { await openPerson(p); const g = $('personGift'); if (g) g.click(); }),
      act('👤 View profile', () => openPerson(p)),
      act('📋 Copy number', async () => { try { await navigator.clipboard.writeText(pretty(p.app_number)); say('Number copied.'); } catch (e) { say(pretty(p.app_number)); } }));
  }
  const rowBefore = friendRow;
  friendRow = function (p) {
    const node = rowBefore(p); const row = node.classList.contains('row') ? node : node.querySelector('.row'); if (!row) return node;
    const av = row.firstElementChild;
    if (av && !av.classList.contains('zx-av')) {
      const w = h('span', { class: 'zx-av' }); av.replaceWith(w); w.append(av);
    }
    const sub = row.querySelector('.sub'); if (sub) [...sub.childNodes].forEach(n => { if (n.nodeType === 3 && n.nodeValue === ' · ') n.nodeValue = ' • '; });
    const dots = h('button', { class: 'zx-dots', type: 'button', 'aria-label': 'More about ' + p.display_name, onclick: e => { e.stopPropagation(); menu(p); } }, '⋮');
    row.append(dots);
    return node;
  };
  try { render(); } catch (e) {}
})();
