//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v17: create group, group info, members and roles, forward, report ----------
(() => {
  const ZG = window.ZG, G = ZG.G, rank = ZG.rank;
  const gOf = id => G.list.find(g => g.id === id);
  const asPerson = m => ({ id: m.user_id, display_name: m.display_name, avatar_path: m.avatar_path });
  const ROLE = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator' };
  const btn = (label, fn, cls, style) => h('button', { type: 'button', class: 'btn ' + (cls || 'ghost'), style: style || 'margin:5px 0', onclick: fn }, label);

  function squareJpeg(file, size) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const s = Math.min(im.width, im.height), c = document.createElement('canvas');
        c.width = c.height = size;
        c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, size, size);
        URL.revokeObjectURL(url);
        c.toBlob(b => b ? res(b) : rej(new Error('Could not read this picture.')), 'image/jpeg', .85);
      };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read this picture.')); };
      im.src = url;
    });
  }
  function pickImage() {
    return new Promise(res => {
      const i = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
      i.onchange = () => { const f = i.files[0]; i.remove(); res(f || null); };
      i.addEventListener('cancel', () => { i.remove(); res(null); });
      document.body.append(i); i.click();
    });
  }
  const friendRows = (skip, picked, onChange) => {
    const list = (typeof friends !== 'undefined' && friends || []).filter(f => !skip.has(f.id));
    if (!list.length) return [h('p', { class: 'sub' }, 'No friends to add yet. Add friends first from Explore.')];
    return list.map(f => {
      const cb = h('input', { type: 'checkbox' });
      cb.onchange = () => { cb.checked ? picked.add(f.id) : picked.delete(f.id); onChange(); };
      return h('label', { class: 'row', style: 'cursor:pointer' }, avatar(f), h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, f.display_name)), cb);
    });
  };

  // ----- create a group -----
  ZG.openCreate = () => {
    const picked = new Set(); let photo = null;
    const name = h('input', { type: 'text', maxlength: '60', placeholder: 'Group name', 'aria-label': 'Group name', style: 'width:100%;margin:8px 0' });
    const desc = h('input', { type: 'text', maxlength: '500', placeholder: 'Description (optional)', 'aria-label': 'Description', style: 'width:100%;margin:0 0 8px' });
    const cam = h('button', { type: 'button', class: 'zg-av xl', 'aria-label': 'Choose group photo', style: 'margin:0 auto;display:grid;border:0;color:#fff' }, '📷');
    cam.onclick = async () => {
      const f = await pickImage(); if (!f) return;
      try { photo = await squareJpeg(f, 512); cam.replaceChildren(h('img', { alt: '', src: URL.createObjectURL(photo) })); } catch (e) { fail(e); }
    };
    const count = h('p', { class: 'sub' }, '0 selected');
    const go1 = btn('Create group', async () => {
      const n = name.value.trim(); if (!n) return say('Give the group a name.', true);
      go1.disabled = true;
      const { data, error } = await db.rpc('create_group', { group_name: n, group_desc: desc.value.trim(), member_ids: [...picked] });
      if (error) { go1.disabled = false; return fail(error); }
      if (photo) {
        const path = data + '/avatar/' + Date.now() + '.jpg';
        const up = await db.storage.from('groupfiles').upload(path, photo, { contentType: 'image/jpeg' });
        if (!up.error) await db.rpc('set_group_avatar', { gid: data, path });
        else say('The group was created but the photo could not be uploaded.', true);
      }
      closeSheet(); await ZG.loadGroups(); say('Group created.'); ZG.open(data);
    }, 'primary', 'margin-top:12px');
    openSheet(h('h2', { style: 'margin-top:0' }, 'New group'), cam, name, desc,
      h('strong', null, 'Add members'), count, ...friendRows(new Set(), picked, () => { count.textContent = picked.size + ' selected'; }), go1);
  };

  // ----- group info -----
  const view = $('zgView');
  const infoBox = h('div', { id: 'zgInfo', hidden: true });
  view.append(infoBox);
  const closeInfo = () => { infoBox.hidden = true; };
  ZG.openInfo = async () => {
    infoBox.hidden = false; paintInfo();
    await ZG.loadMembers(G.cur); if (!infoBox.hidden) paintInfo();
  };
  ZG.refreshInfo = async () => { if (!infoBox.hidden && G.cur) { await ZG.loadMembers(G.cur); paintInfo(); } };
  function paintInfo() {
    const g = gOf(G.cur); if (!g) return closeInfo();
    const mem = [...(G.members.get(g.id) || new Map()).values()], mine = g.role, admin = rank(mine) >= 3;
    const back = h('button', { type: 'button', 'aria-label': 'Back', style: 'color:#fff;width:40px;height:40px;font-size:26px', onclick: closeInfo }, '‹');
    const av = ZG.gAvatar(g, 'xl');
    const nodes = [h('div', { style: 'text-align:center' }, h('div', { style: 'display:flex;justify-content:center' }, av),
      admin ? btn('Change photo', changePhoto, 'ghost small', 'margin:8px auto;width:auto;display:inline-block') : null,
      h('h2', { style: 'margin:8px 0 2px', 'data-no-i18n': '' }, g.name),
      h('p', { class: 'sub', style: 'margin:0 0 4px' }, Number(g.member_count) + ' members'),
      g.description ? h('p', { style: 'margin:6px 0;white-space:pre-wrap;color:#d9d0ee', 'data-no-i18n': '' }, g.description) : h('p', { class: 'sub' }, 'No description'))];
    if (admin) nodes.push(btn('Edit group', editGroup));
    const mute = h('input', { type: 'checkbox' }); mute.checked = !!g.muted;
    mute.onchange = async () => { const { error } = await db.rpc('set_group_muted', { gid: g.id, mute: mute.checked }); if (error) { mute.checked = !mute.checked; return fail(error); } g.muted = mute.checked; say(mute.checked ? 'Notifications muted.' : 'Notifications on.'); };
    nodes.push(h('label', { class: 'row', style: 'cursor:pointer' }, h('div', { class: 'grow' }, h('strong', null, 'Mute notifications'), h('small', { class: 'sub' }, 'You will not get alerts from this group')), mute));
    const pins = [...(G.msgs.get(g.id) || new Map()).values()].filter(m => m.pinned && !m.deleted).length;
    nodes.push(btn('📌 Pinned messages (' + pins + ')', () => ZG.pinnedSheet()));
    nodes.push(h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-top:14px' }, h('strong', null, 'Members (' + mem.length + ')'), admin ? btn('＋ Add members', addMembers, 'ghost small', 'margin:0;width:auto') : null));
    for (const m of mem) {
      const row = h('button', { type: 'button', class: 'row', style: 'width:100%;text-align:left;color:#fff', onclick: () => memberActions(g, m) },
        avatar(asPerson(m)), h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, m.display_name + (m.user_id === me ? ' (You)' : '')),
          h('small', { class: 'sub' }, m.user_id === me || online.has(m.user_id) ? '🟢 Online' : 'Offline')),
        ROLE[m.role] ? h('span', { style: 'font-size:12px;padding:2px 8px;border-radius:10px;border:1px solid #5a26c9;color:#c9a6ff' }, ROLE[m.role]) : null);
      nodes.push(row);
    }
    nodes.push(btn('Leave group', leaveGroup, 'ghost', 'margin:16px 0 5px;border-color:#ff5c7a;color:#ff8a9d'));
    nodes.push(btn('Report group', reportGroup, 'ghost', 'margin:5px 0;color:#ff8a9d'));
    infoBox.replaceChildren(h('div', { class: 'zg-top' }, back, h('strong', { style: 'flex:1' }, 'Group info')), h('div', { class: 'body' }, ...nodes));
  }
  async function changePhoto() {
    const f = await pickImage(); if (!f) return;
    const g = gOf(G.cur);
    try {
      const blob = await squareJpeg(f, 512), path = g.id + '/avatar/' + Date.now() + '.jpg';
      const up = await db.storage.from('groupfiles').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) throw up.error;
      const { error } = await db.rpc('set_group_avatar', { gid: g.id, path }); if (error) throw error;
      if (g.avatar_path) db.storage.from('groupfiles').remove([g.avatar_path]);
      await ZG.loadGroups(); paintInfo(); ZG.paintHead(); say('Group photo updated.');
    } catch (e) { fail(e); }
  }
  function editGroup() {
    const g = gOf(G.cur);
    const name = h('input', { type: 'text', maxlength: '60', value: g.name, 'aria-label': 'Group name', style: 'width:100%;margin:8px 0' });
    const desc = h('input', { type: 'text', maxlength: '500', 'aria-label': 'Description', style: 'width:100%;margin:0 0 8px' }); desc.value = g.description || '';
    const only = h('input', { type: 'checkbox' }); only.checked = !!g.only_admins_send;
    const save = btn('Save', async () => {
      save.disabled = true;
      const { error } = await db.rpc('update_group_info', { gid: g.id, group_name: name.value, group_desc: desc.value, admins_only: only.checked });
      save.disabled = false; if (error) return fail(error);
      closeSheet(); await ZG.loadGroups(); paintInfo(); say('Group updated.');
    }, 'primary', 'margin-top:12px');
    openSheet(h('h2', { style: 'margin-top:0' }, 'Edit group'), name, desc,
      h('label', { class: 'row', style: 'cursor:pointer' }, h('div', { class: 'grow' }, h('strong', null, 'Only admins can send messages'), h('small', { class: 'sub' }, 'Everyone else can read and react')), only), save);
  }
  ZG.addMembers = () => addMembers();
  function addMembers() {
    const g = gOf(G.cur), picked = new Set(), have = new Set([...(G.members.get(g.id) || new Map()).keys()]);
    const count = h('p', { class: 'sub' }, '0 selected');
    const add = btn('Add to group', async () => {
      if (!picked.size) return say('Choose at least one friend.', true);
      add.disabled = true;
      const { data, error } = await db.rpc('add_group_members', { gid: g.id, member_ids: [...picked] });
      add.disabled = false; if (error) return fail(error);
      closeSheet(); await ZG.loadMembers(g.id); await ZG.loadGroups(); paintInfo(); say(data + ' added.');
    }, 'primary', 'margin-top:12px');
    openSheet(h('h2', { style: 'margin-top:0' }, 'Add members'), count, ...friendRows(have, picked, () => { count.textContent = picked.size + ' selected'; }), add);
  }
  function memberActions(g, m) {
    if (m.user_id === me) return;
    const mine = rank(g.role), theirs = rank(m.role), items = [];
    const run = (label, fn) => btn(label, async () => { closeSheet(); const { error } = await fn(); if (error) return fail(error); await ZG.loadMembers(g.id); await ZG.loadGroups(); paintInfo(); });
    const role = r => run(r === 'admin' ? 'Make admin' : r === 'moderator' ? 'Make moderator' : 'Make regular member', () => db.rpc('set_group_role', { gid: g.id, target: m.user_id, new_role: r }));
    if (g.role === 'owner' && theirs < 4) { if (m.role !== 'admin') items.push(role('admin')); if (m.role !== 'moderator') items.push(role('moderator')); if (m.role !== 'member') items.push(role('member')); }
    else if (g.role === 'admin' && theirs <= 2) { if (m.role !== 'moderator') items.push(role('moderator')); if (m.role !== 'member') items.push(role('member')); }
    if (mine >= 2 && mine > theirs) items.push(run('Remove from group', () => db.rpc('remove_group_member', { gid: g.id, target: m.user_id })));
    if (!items.length) return say('You cannot change this member.');
    openSheet(h('h2', { style: 'margin-top:0', 'data-no-i18n': '' }, m.display_name), ...items);
  }
  function leaveGroup() {
    const g = gOf(G.cur);
    openSheet(h('h2', { style: 'margin-top:0' }, 'Leave group?'),
      h('p', { class: 'sub' }, g.role === 'owner' ? 'You are the owner. Ownership will pass to the next admin or member.' : 'You will stop getting messages from this group.'),
      btn('Leave group', async () => {
        const { error } = await db.rpc('leave_group', { gid: g.id }); if (error) return fail(error);
        closeSheet(); closeInfo(); ZG.close(true); await ZG.loadGroups(); say('You left the group.');
      }, 'ghost', 'margin:8px 0;border-color:#ff5c7a;color:#ff8a9d'), btn('Cancel', closeSheet));
  }
  function reportGroup() {
    const g = gOf(G.cur), why = h('input', { type: 'text', maxlength: '500', placeholder: 'What is wrong with this group?', 'aria-label': 'Reason', style: 'width:100%;margin:8px 0' });
    const send = btn('Send report', async () => {
      if (!why.value.trim()) return say('Say what is wrong.', true);
      send.disabled = true;
      const { error } = await db.rpc('report_group', { gid: g.id, why: why.value }); send.disabled = false;
      if (error) return fail(error);
      closeSheet(); say('Report sent. Thank you.');
    }, 'primary', 'margin-top:10px');
    openSheet(h('h2', { style: 'margin-top:0' }, 'Report group'), why, send);
  }

  // ----- forward a message to another group or a friend -----
  ZG.forward = m => {
    const groups = G.list.filter(g => !(g.only_admins_send && rank(g.role) < 3));
    const fr = m.kind === 'text' ? (typeof friends !== 'undefined' && friends || []) : [];
    const done = () => { closeSheet(); say('Forwarded.'); };
    const toGroup = async g => {
      closeSheet();
      if (m.kind === 'text') { ZG.send(g.id, { kind: 'text', body: m.body, forwarded: true }); return say('Forwarded.'); }
      try {
        say('Forwarding...');
        const blob = await (await fetch(await ZG.signed(m.media_path))).blob();
        ZG.send(g.id, { kind: m.kind, blob, mime: m.mime, ext: (m.mime || '').split('/')[1] ? (m.mime.split('/')[1].replace('jpeg', 'jpg').replace('mpeg', 'mp3').replace(/[^a-z0-9].*/, '')) : 'bin', file_name: m.file_name, file_size: m.file_size, duration: m.duration, forwarded: true });
      } catch (e) { fail(e); }
    };
    const toFriend = async f => {
      const { data, error } = await db.rpc('send_message', { to_id: f.id, body: m.body, client_id: crypto.randomUUID() });
      if (error) return fail(error);
      if (typeof keep === 'function' && data) keep(data);
      done();
    };
    const rows = [];
    if (groups.length) rows.push(h('strong', null, 'Groups'), ...groups.map(g => h('button', { type: 'button', class: 'row', style: 'width:100%;text-align:left;color:#fff', onclick: () => toGroup(g) }, ZG.gAvatar(g, 's'), h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, g.name)))));
    if (fr.length) rows.push(h('strong', { style: 'display:block;margin-top:10px' }, 'Friends'), ...fr.map(f => h('button', { type: 'button', class: 'row', style: 'width:100%;text-align:left;color:#fff', onclick: () => toFriend(f) }, avatar(f), h('div', { class: 'grow' }, h('strong', { 'data-no-i18n': '' }, f.display_name)))));
    if (!rows.length) rows.push(h('p', { class: 'sub' }, 'Nobody to forward to yet.'));
    openSheet(h('h2', { style: 'margin-top:0' }, 'Forward to'), ...rows);
  };
  { const g = document.createElement('script'); g.src = 'v18-groupmore.js'; g.async = false; document.body.append(g); }
})();
