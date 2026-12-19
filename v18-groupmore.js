//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v18: invite links, public groups, search in group, activity, permissions, timed mute ----------
(() => {
  const ZG = window.ZG, G = ZG.G, rank = ZG.rank;
  const gOf = id => G.list.find(g => g.id === id);
  const btn = (label, fn, cls, style) => h('button', { type: 'button', class: 'btn ' + (cls || 'ghost'), style: style || 'margin:5px 0', onclick: fn }, label);
  const BASE = 'https://eojobo85-crypto.github.io/Chat-app/zolvia11.html';
  const linkOf = code => BASE + '?join=' + code;
  const css = document.createElement('style');
  css.textContent = '.zg-hit{display:block;width:100%;text-align:left;color:#fff;padding:10px;border-radius:12px;border:1px solid #2a1650;background:#0b0618;margin:6px 0}.zg-hit small{display:block;color:#a99cc8}.zg-flash{outline:2px solid #b07cff;transition:outline .3s}.zg-find{width:100%;padding:11px;border-radius:16px;border:1px solid #2a1650;background:transparent;color:#c9a6ff;font-weight:600;margin:-4px 0 12px}';
  document.head.append(css);
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };

  // ----- invite link sheet -----
  async function inviteSheet(g, st) {
    let code = st.invite_code;
    const box = h('div');
    const paint = () => {
      const url = code ? linkOf(code) : '';
      const field = h('input', { type: 'text', readonly: 'readonly', value: url, style: 'width:100%;margin:8px 0', 'aria-label': 'Invite link' });
      field.onfocus = () => field.select();
      box.replaceChildren(...[
        code ? h('p', { class: 'sub' }, 'Anyone with this link can join the group after signing in to ZOLVIA.') : h('p', { class: 'sub' }, 'No invite link yet.'),
        code ? field : null,
        code ? btn('Copy link', async () => { say((await copy(url)) ? 'Link copied.' : 'Press and hold the link above to copy it.'); }, 'primary') : null,
        code && navigator.share ? btn('Share link', () => navigator.share({ title: 'Join ' + g.name + ' on ZOLVIA', text: 'Join my group "' + g.name + '" on ZOLVIA', url }).catch(() => {})) : null,
        btn(code ? 'Make a new link (old one stops working)' : 'Create invite link', async () => {
          const { data, error } = await db.rpc('reset_invite_link', { gid: g.id }); if (error) return fail(error); code = data; st.invite_code = data; paint();
        }),
        code ? btn('Turn off link', async () => {
          const { error } = await db.rpc('revoke_invite_link', { gid: g.id }); if (error) return fail(error); code = null; st.invite_code = null; paint(); say('Invite link turned off.');
        }, 'ghost', 'margin:5px 0;color:#ff8a9d') : null].filter(Boolean));
    };
    paint();
    openSheet(h('h2', { style: 'margin-top:0' }, 'Invite link'), box);
  }

  // ----- group type + permissions -----
  function settingsSheet(g, st) {
    const mk = (title, sub, on) => { const c = h('input', { type: 'checkbox' }); c.checked = !!on; return [c, h('label', { class: 'row', style: 'cursor:pointer' }, h('div', { class: 'grow' }, h('strong', null, title), h('small', { class: 'sub' }, sub)), c)]; };
    const [pub, pubRow] = mk('Public group', 'Anyone on ZOLVIA can find it and join', st.is_public);
    const [add, addRow] = mk('Members can add friends', 'If off, only admins add people', st.members_can_add);
    const [media, mediaRow] = mk('Members can send photos, files and voice notes', 'If off, members send text only', st.members_can_media);
    const save = btn('Save', async () => {
      save.disabled = true;
      const { error } = await db.rpc('update_group_settings', { gid: g.id, make_public: pub.checked, members_add: add.checked, members_media: media.checked });
      save.disabled = false; if (error) return fail(error);
      closeSheet(); await ZG.loadMembers(g.id); await ZG.loadGroups(); say('Group settings saved.'); ZG.refreshInfo();
    }, 'primary', 'margin-top:12px');
    openSheet(h('h2', { style: 'margin-top:0' }, 'Group type and permissions'), pubRow, addRow, mediaRow, save);
  }

  // ----- search inside the group -----
  function searchSheet(g) {
    const q = h('input', { type: 'search', placeholder: 'Search messages', 'aria-label': 'Search messages', style: 'width:100%;margin:8px 0' });
    const out = h('div', null, h('p', { class: 'sub' }, 'Type at least 2 letters.'));
    let t, n = 0;
    q.oninput = () => { clearTimeout(t); t = setTimeout(async () => {
      const my = ++n, term = q.value.trim();
      if (term.length < 2) return out.replaceChildren(h('p', { class: 'sub' }, 'Type at least 2 letters.'));
      const { data, error } = await db.rpc('search_group_messages', { gid: g.id, q: term }); if (my !== n) return;
      if (error) return fail(error);
      if (!data.length) return out.replaceChildren(h('p', { class: 'sub' }, 'No messages found.'));
      out.replaceChildren(...data.map(m => h('button', { type: 'button', class: 'zg-hit', onclick: () => jump(m) },
        h('small', { 'data-no-i18n': '' }, m.sender_name + ' · ' + new Date(m.created_at).toLocaleString()),
        h('span', { 'data-no-i18n': '' }, (m.kind === 'text' ? m.body : '📎 ' + (m.file_name || m.kind)).slice(0, 140)))));
    }, 350); };
    openSheet(h('h2', { style: 'margin-top:0' }, 'Search in ' + g.name), q, out);
    setTimeout(() => q.focus(), 100);
  }
  function jump(m) {
    closeSheet();
    const inf = $('zgInfo'); if (inf) inf.hidden = true;
    const el = document.querySelector('#zgMsgs [data-mid="' + m.id + '"]');
    if (!el) return say('That message is older. Scroll up and tap "Load older" to reach it.');
    el.scrollIntoView({ block: 'center' }); el.classList.add('zg-flash'); setTimeout(() => el.classList.remove('zg-flash'), 1800);
  }

  // ----- activity -----
  async function activitySheet(g) {
    const { data, error } = await db.rpc('group_activity', { gid: g.id }); if (error) return fail(error);
    const a = data && data[0]; if (!a) return;
    const stat = (n, l) => h('div', { style: 'flex:1;text-align:center;padding:10px;border:1px solid #2a1650;border-radius:12px' }, h('strong', { style: 'font-size:20px;display:block' }, String(n)), h('small', { class: 'sub' }, l));
    const top = (a.top_names || []).map((nm, i) => h('div', { class: 'row' }, h('div', { class: 'grow', 'data-no-i18n': '' }, (i + 1) + '. ' + nm), h('strong', null, a.top_counts[i] + ' msgs')));
    openSheet(h('h2', { style: 'margin-top:0' }, 'Group activity'),
      h('p', { class: 'sub' }, 'Created ' + new Date(a.created_at).toLocaleDateString()),
      h('div', { style: 'display:flex;gap:8px;margin:8px 0' }, stat(a.total, 'messages'), stat(a.last_week, 'this week'), stat(a.media, 'media')),
      h('p', { class: 'sub' }, a.active_members + ' member(s) were active in the last 7 days.'),
      ...(top.length ? [h('strong', null, 'Most active this week'), ...top] : []));
  }

  // ----- mute for a while -----
  function muteSheet(g) {
    const set = async (hours, msg) => { closeSheet(); const { error } = await db.rpc('mute_group', { gid: g.id, hours }); if (error) return fail(error); await ZG.loadGroups(); ZG.refreshInfo(); say(msg); };
    openSheet(h('h2', { style: 'margin-top:0' }, 'Mute notifications'),
      btn('For 8 hours', () => set(8, 'Muted for 8 hours.')), btn('For 1 week', () => set(168, 'Muted for 1 week.')),
      btn('Always', () => set(null, 'Muted.')), btn('Turn sound back on', () => set(0, 'Notifications on.')));
  }

  // ----- put the buttons inside the group info screen -----
  let stFor = null;
  async function inject() {
    const box = $('zgInfo'); if (!box || box.hidden) return;
    const body = box.querySelector('.body'); if (!body || body.querySelector('.zg2')) return;
    const g = gOf(G.cur); if (!g) return;
    const pinBtn = [...body.querySelectorAll('button')].find(b => /Pinned messages/.test(b.textContent)); if (!pinBtn) return;
    const holder = h('div', { class: 'zg2' }); pinBtn.after(holder);
    const admin = rank(g.role) >= 3;
    const rows = [btn('🔎 Search in group', () => searchSheet(g)), btn('📊 Group activity', () => activitySheet(g)), btn('🔕 Mute for a while', () => muteSheet(g))];
    holder.replaceChildren(...rows);
    const { data } = await db.rpc('group_settings', { gid: g.id }); const st = data && data[0]; if (!st || G.cur !== g.id) return;
    stFor = st;
    if (admin) holder.append(btn('🔗 Invite link', () => inviteSheet(g, st)), btn('⚙️ Group type and permissions (' + (st.is_public ? 'Public' : 'Private') + ')', () => settingsSheet(g, st)));
    else if (st.members_can_add) {
      const mh = [...body.querySelectorAll('strong')].find(s => /^Members \(/.test(s.textContent));
      if (mh && mh.parentNode && !mh.parentNode.querySelector('button')) mh.parentNode.append(btn('＋ Add members', () => ZG.addMembers(), 'ghost small', 'margin:0;width:auto'));
    }
  }
  const infoRoot = $('zgInfo');
  if (infoRoot) new MutationObserver(() => inject()).observe(infoRoot, { childList: true, subtree: false, attributes: true, attributeFilter: ['hidden'] });

  // ----- find public groups (Groups tab) -----
  function discoverSheet() {
    const q = h('input', { type: 'search', placeholder: 'Search public groups', 'aria-label': 'Search public groups', style: 'width:100%;margin:8px 0' });
    const out = h('div');
    let t, n = 0;
    const run = async () => {
      const my = ++n; const { data, error } = await db.rpc('discover_groups', { q: q.value.trim() }); if (my !== n) return;
      if (error) return fail(error);
      if (!data.length) return out.replaceChildren(h('p', { class: 'sub' }, 'No public groups found.'));
      out.replaceChildren(...data.map(d => h('div', { class: 'row' }, h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, d.name), h('small', { class: 'sub', 'data-no-i18n': '' }, Number(d.member_count) + ' members' + (d.description ? ' · ' + d.description.slice(0, 60) : ''))),
        d.already_in ? h('small', { class: 'sub' }, 'Joined') : btn('Join', async ev => {
          ev.target.disabled = true; const { error: e } = await db.rpc('join_public_group', { gid: d.id }); if (e) { ev.target.disabled = false; return fail(e); }
          closeSheet(); await ZG.loadGroups(); ZG.open(d.id); }, 'primary small', 'margin:0;width:auto'))));
    };
    q.oninput = () => { clearTimeout(t); t = setTimeout(run, 350); };
    openSheet(h('h2', { style: 'margin-top:0' }, 'Find public groups'), q, out); run();
  }
  const wrap = $('zgWrap');
  const addFind = () => { if (!wrap || wrap.querySelector('.zg-find')) return; const nb = wrap.querySelector('.zg-new'); if (nb) nb.after(h('button', { type: 'button', class: 'zg-find', onclick: discoverSheet }, '🌍 Find public groups')); };
  if (wrap) { new MutationObserver(addFind).observe(wrap, { childList: true }); addFind(); }

  // ----- open an invite link: ...zolvia11.html?join=CODE -----
  let code = null;
  try { const u = new URLSearchParams(location.search).get('join'); if (u && /^[0-9a-f]{20}$/i.test(u)) { code = u.toLowerCase(); localStorage.setItem('zv_join', code); history.replaceState(history.state, '', location.pathname + location.hash); } else code = localStorage.getItem('zv_join'); } catch (e) {}
  let asked = false;
  async function checkJoin() {
    if (!code || asked || typeof me !== 'string' || !me) return; asked = true;
    const c = code; try { localStorage.removeItem('zv_join'); } catch (e) {} code = null;
    const { data, error } = await db.rpc('group_by_invite', { code: c });
    if (error) return fail(error);
    const g = data && data[0]; if (!g) return say('This invite link is not valid any more.', true);
    if (g.already_in) { say('You are already in ' + g.name + '.'); go('groups'); return ZG.open(g.id); }
    openSheet(h('h2', { style: 'margin-top:0', 'data-no-i18n': '' }, g.name), h('p', { class: 'sub' }, Number(g.member_count) + ' members'),
      ...(g.description ? [h('p', { 'data-no-i18n': '' }, g.description)] : []),
      btn('Join group', async () => { const { data: id, error: e } = await db.rpc('join_by_invite', { code: c }); if (e) return fail(e); closeSheet(); go('groups'); await ZG.loadGroups(); ZG.open(id); }, 'primary'),
      btn('Not now', closeSheet));
  }
  const cb = connect; connect = token => { const r = cb(token); setTimeout(checkJoin, 1800); setTimeout(checkJoin, 4500); return r; };
  setTimeout(checkJoin, 2500);
  { const g = document.createElement('script'); g.src = 'v19-explore.js'; g.async = false; document.body.append(g); }
})();
