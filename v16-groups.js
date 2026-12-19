//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v16: group chat (list, messages, files, voice notes, receipts) ----------
(() => {
  const ZG = window.ZG = {};
  const G = ZG.G = { list: [], cur: null, msgs: new Map(), members: new Map(), reacts: new Map(), pend: new Map(), more: new Map() };
  const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/3gpp', 'audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/wav', 'application/pdf', 'text/plain', 'application/zip', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
  const COLORS = ['#ff8ad8', '#8ab4ff', '#ffc15e', '#6ef0b0', '#c9a6ff', '#ff9a7a', '#5ee1e8'];
  const colorOf = id => COLORS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length];
  const rank = ZG.rank = r => ({ owner: 4, admin: 3, moderator: 2, member: 1 })[r] || 0;
  const uuid = () => crypto.randomUUID();
  const at = iso => new Date(iso).getTime();
  const curGroup = () => G.list.find(g => g.id === G.cur);
  const members = gid => G.members.get(gid) || new Map();
  const nameOf = (gid, uid) => uid === me ? 'You' : (members(gid).get(uid) || {}).display_name || 'Someone';
  const urls = new Map();
  const signed = ZG.signed = async path => {
    const hit = urls.get(path);
    if (hit && hit.exp > Date.now()) return hit.url;
    const { data, error } = await db.storage.from('groupfiles').createSignedUrl(path, 3600);
    if (error) throw error;
    urls.set(path, { url: data.signedUrl, exp: Date.now() + 3000000 });
    return data.signedUrl;
  };
  const SVG = d => { const s = document.createElement('span'); s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; return s.firstChild; };
  const I = { back: 'M15 5l-7 7 7 7', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 8h.01', clip: 'M20 11l-8 8a5 5 0 01-7-7l9-9a3.500 3.500 0 015 5l-9 9a2 2 0 01-3-3l8-8', mic: 'M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM6 11a6 6 0 0012 0M12 17v4', send: 'M4 12l16-8-6 16-3-7z', x: 'M6 6l12 12M18 6L6 18', pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', play: 'M7 5l12 7-12 7z', pause: 'M8 5v14M16 5v14', file: 'M7 3h7l5 5v13H7zM14 3v5h5', plus: 'M12 5v14M5 12h14' };

  // ----- group picture (letter until the picture loads) -----
  ZG.gAvatar = (g, cls) => {
    const n = h('div', { class: 'zg-av ' + (cls || '') }, (g.name.trim()[0] || '?').toUpperCase());
    if (g.avatar_path) signed(g.avatar_path).then(u => { const im = h('img', { alt: '', src: u }); im.onerror = () => im.remove(); n.append(im); }).catch(() => {});
    return n;
  };

  // ----- styles -----
  const css = document.createElement('style');
  css.textContent = `
#zgWrap{padding:2px 0 90px}.zg-new{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;border-radius:16px;border:1.5px solid #5a26c9;background:#05020c;color:#fff;font-weight:700;font-size:15px;margin:2px 0 12px}
.zg-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px;margin-bottom:8px;border-radius:18px;border:1.5px solid #3a1d8f;background:#05020c;color:#fff;text-align:left}
.zg-row .m{flex:1;min-width:0}.zg-row strong{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.zg-row small{display:block;color:#a99bd6;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zg-row .r{text-align:right;color:#a99bd6;font-size:12px;flex:none}.zg-row .n{display:inline-block;margin-top:4px;min-width:20px;padding:1px 6px;border-radius:10px;background:#8a4bff;color:#fff;font-weight:700}
.zg-av{position:relative;width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#6a2ff0,#a24bff);display:grid;place-items:center;font-weight:800;font-size:20px;color:#fff;flex:none;overflow:hidden}.zg-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.zg-av.s{width:38px;height:38px;font-size:16px}.zg-av.xl{width:96px;height:96px;font-size:40px}
#zgView{position:fixed;left:0;right:0;top:0;height:100%;z-index:80;background:#000;color:#fff;display:flex;flex-direction:column}#zgView[hidden]{display:none}
.zg-top{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #241846;background:#05020c}.zg-top button{color:#fff;width:40px;height:40px;display:grid;place-items:center;flex:none}
.zg-top .t{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;color:#fff}.zg-top .t div{min-width:0}.zg-top strong{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.zg-top small{color:#a99bd6;font-size:12.5px;white-space:nowrap}
#zgPin{display:flex;align-items:center;gap:8px;padding:8px 14px;background:#0d0720;border-bottom:1px solid #241846;color:#cdbbff;font-size:13.5px;text-align:left;width:100%}#zgPin[hidden]{display:none}#zgPin span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zgMsgs{flex:1;overflow-y:auto;padding:10px 10px 6px;display:flex;flex-direction:column;gap:3px;overscroll-behavior:contain}
.zg-day{align-self:center;margin:8px 0;padding:3px 12px;border-radius:12px;background:#12082b;color:#a99bd6;font-size:12px}.zg-sys{align-self:center;max-width:88%;text-align:center;padding:4px 12px;border-radius:12px;background:#0d0720;color:#a99bd6;font-size:12.5px;margin:3px 0}
.zg-line{display:flex;align-items:flex-end;gap:6px;max-width:100%}.zg-line.me{justify-content:flex-end}
.zg-b{max-width:80%;padding:7px 10px 5px;border-radius:16px;background:#12082b;border:1px solid #2a1659;position:relative;word-wrap:break-word;overflow-wrap:anywhere}.me .zg-b{background:linear-gradient(135deg,#4b1fc4,#7a35f0);border-color:#7a35f0}
.zg-b .who{font-size:12.5px;font-weight:800;margin-bottom:2px}.zg-b .tx{white-space:pre-wrap;font-size:15.5px;line-height:1.35}.zg-b .ft{display:flex;justify-content:flex-end;align-items:center;gap:4px;margin-top:2px;font-size:11px;color:#c9bde8}.zg-b .ft .rd{color:#5ee1e8;font-weight:800}
.zg-b.del .tx{font-style:italic;color:#a99bd6}.zg-q{border-left:3px solid #b88cff;background:#00000040;border-radius:8px;padding:4px 8px;margin-bottom:4px;font-size:13px;color:#d9d0ee}.zg-q b{display:block;font-size:12px}.zg-fw{font-size:11.5px;color:#c9bde8;font-style:italic;margin-bottom:2px}
.zg-b img.pic,.zg-b video{display:block;max-width:100%;max-height:300px;border-radius:12px;background:#000;margin:2px 0}.zg-file{display:flex;align-items:center;gap:10px;padding:6px 2px;color:#fff;text-align:left;width:100%}.zg-file .ic{width:40px;height:40px;border-radius:10px;background:#00000050;display:grid;place-items:center;flex:none}.zg-file small{display:block;color:#c9bde8;font-size:12px}
.zg-vn{display:flex;align-items:center;gap:8px;min-width:170px}.zg-vn button{width:38px;height:38px;border-radius:50%;background:#00000050;color:#fff;display:grid;place-items:center;flex:none}.zg-vn .bar{flex:1;height:4px;border-radius:2px;background:#ffffff40;overflow:hidden}.zg-vn .bar i{display:block;height:100%;width:0;background:#fff}.zg-vn small{font-size:12px;color:#d9d0ee}
.zg-rx{display:flex;flex-wrap:wrap;gap:4px;margin:3px 0 0}.zg-rx button{padding:1px 7px;border-radius:12px;background:#00000050;border:1px solid #ffffff30;color:#fff;font-size:13px}.zg-rx button.mine{border-color:#b88cff;background:#8a4bff55}
.zg-b.fail{border-color:#ff5c7a}.zg-b .pn{font-size:11px;color:#ffd45c}
#zgReply{display:flex;align-items:center;gap:8px;padding:6px 12px;background:#0d0720;border-top:1px solid #241846;font-size:13px;color:#cdbbff}#zgReply[hidden]{display:none}#zgReply div{flex:1;min-width:0;border-left:3px solid #b88cff;padding-left:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#zgReply button{color:#fff}
.zg-bar{display:flex;align-items:flex-end;gap:6px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#05020c;border-top:1px solid #241846}.zg-bar button.i{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;flex:none}.zg-bar .go{background:linear-gradient(135deg,#6a2ff0,#a24bff)}
#zgText{flex:1;min-width:0;max-height:120px;resize:none;border-radius:20px;border:1.5px solid #3a1d8f;background:#0d0720;color:#fff;padding:10px 14px;font-size:16px;line-height:1.3;outline:0}
#zgRec{flex:1;display:flex;align-items:center;gap:10px;padding:0 8px;color:#ff7a8e;font-weight:700}#zgRec[hidden]{display:none}#zgRec i{width:10px;height:10px;border-radius:50%;background:#ff3b5c;animation:zgp 1s infinite}@keyframes zgp{50%{opacity:.25}}
#zgLock{flex:1;text-align:center;padding:12px;color:#a99bd6;font-size:14px}
.zg-emo{display:flex;justify-content:space-between;gap:4px;margin-bottom:10px}.zg-emo button{font-size:26px;padding:4px 6px;border-radius:12px}.zg-emo button.mine{background:#8a4bff55}
.zg-light{position:fixed;inset:0;z-index:90;background:#000e;display:grid;place-items:center}.zg-light img{max-width:100%;max-height:100%}
#zgInfo{position:absolute;inset:0;background:#000;display:flex;flex-direction:column;z-index:2}#zgInfo[hidden]{display:none}#zgInfo .body{flex:1;overflow-y:auto;padding:14px}
#zgInfo .grow small,#sheetBody .grow small{display:block}#zgInfo h2{text-align:center}#zgInfo .row{align-items:center}#sheet{z-index:100!important}#toast{z-index:110!important}
@media (prefers-reduced-motion:reduce){#zgRec i{animation:none}}
`;
  document.head.append(css);

  // ----- the Groups tab -----
  const tabG = $('tab-groups');
  const wrap = h('div', { id: 'zgWrap' });
  const oldEmpty = tabG.querySelector('.zv-empty'); if (oldEmpty) oldEmpty.replaceWith(wrap); else tabG.append(wrap);
  const prevText = g => g.last_kind === 'voice' ? '🎤 Voice note' : g.last_kind === 'image' ? '📷 Photo' : g.last_kind === 'video' ? '🎬 Video' : g.last_kind === 'file' ? '📎 File' : g.last_body === '' && g.last_kind ? 'This message was deleted' : (g.last_body || 'No messages yet');
  function paintList() {
    const nodes = [h('button', { type: 'button', class: 'zg-new', onclick: () => ZG.openCreate && ZG.openCreate() }, '＋ New group')];
    if (!G.list.length) nodes.push(h('div', { class: 'zv-empty' }, h('strong', null, 'No groups yet'), h('p', null, 'Tap New group to chat with many friends at once.')));
    for (const g of G.list) {
      nodes.push(h('button', { type: 'button', class: 'zg-row', onclick: () => ZG.open(g.id) }, ZG.gAvatar(g),
        h('div', { class: 'm' }, h('strong', null, g.name), h('small', null, (g.last_sender && g.last_kind && g.last_kind !== 'system' ? g.last_sender + ': ' : '') + prevText(g))),
        h('div', { class: 'r' }, h('div', null, when(g.last_at)), Number(g.unread) ? h('span', { class: 'n' }, Number(g.unread) > 99 ? '99+' : String(g.unread)) : null)));
    }
    wrap.replaceChildren(...nodes);
  }
  let listTimer;
  async function loadGroups() {
    const { data, error } = await db.rpc('my_groups');
    if (error) { if (/my_groups|PGRST202|could not find/i.test(error.message)) wrap.replaceChildren(h('div', { class: 'zv-empty' }, h('strong', null, 'Groups are not switched on yet'), h('p', null, 'Run the groups SQL in Supabase first.'))); return; }
    G.list = data || []; paintList();
    if (G.cur && !curGroup() && !$('zgView').hidden) { closeView(true); say('You are no longer in this group.'); }
    else if (G.cur && !$('zgView').hidden) paintHead();
    const total = G.list.reduce((a, g) => a + Number(g.unread || 0), 0);
    const b = document.querySelectorAll('.zv-pills button')[2];
    if (b) { const o = b.querySelector('.n'); if (o) o.remove(); if (total) b.append(h('span', { class: 'n' }, total > 99 ? '99+' : String(total))); }
    return G.list;
  }
  ZG.loadGroups = loadGroups;
  const soon = () => { clearTimeout(listTimer); listTimer = setTimeout(loadGroups, 400); };

  // ----- the group screen -----
  const view = h('div', { id: 'zgView', hidden: true });
  const topName = h('strong', null, ''), topSub = h('small', null, '');
  const topAv = h('span');
  const info = h('button', { type: 'button', 'aria-label': 'Group info', onclick: () => ZG.openInfo && ZG.openInfo() }); info.append(SVG(I.info));
  const back = h('button', { type: 'button', 'aria-label': 'Back', onclick: () => closeView() }); back.append(SVG(I.back));
  const titleBtn = h('button', { type: 'button', class: 't', onclick: () => ZG.openInfo && ZG.openInfo() }, topAv, h('div', null, topName, topSub));
  const pinBar = h('button', { type: 'button', id: 'zgPin', hidden: true, onclick: () => pinnedSheet() });
  const list = h('div', { id: 'zgMsgs' });
  const replyBar = h('div', { id: 'zgReply', hidden: true });
  const text = h('textarea', { id: 'zgText', rows: '1', placeholder: 'Message', 'aria-label': 'Message' });
  const attach = h('button', { type: 'button', class: 'i', 'aria-label': 'Attach', onclick: () => attachSheet() }); attach.append(SVG(I.clip));
  const mic = h('button', { type: 'button', class: 'i go', 'aria-label': 'Record voice note', onclick: () => startRec() }); mic.append(SVG(I.mic));
  const sendB = h('button', { type: 'button', class: 'i go', 'aria-label': 'Send', hidden: true, onclick: () => sendText() }); sendB.append(SVG(I.send));
  const recBar = h('div', { id: 'zgRec', hidden: true }, h('i'), h('span', { id: 'zgRecT' }, '0:00'));
  const recCancel = h('button', { type: 'button', class: 'i', hidden: true, 'aria-label': 'Cancel recording', onclick: () => stopRec(false) }); recCancel.append(SVG(I.x));
  const recSend = h('button', { type: 'button', class: 'i go', hidden: true, 'aria-label': 'Send voice note', onclick: () => stopRec(true) }); recSend.append(SVG(I.send));
  const bar = h('div', { class: 'zg-bar' }, attach, text, recBar, recCancel, recSend, mic, sendB);
  const lockMsg = h('div', { id: 'zgLock', hidden: true }, 'Only admins can send messages in this group.');
  view.append(h('div', { class: 'zg-top' }, back, titleBtn, info), pinBar, list, replyBar, bar, lockMsg);
  document.body.append(view);
  const fit = () => { const v = window.visualViewport; if (v) { view.style.height = v.height + 'px'; view.style.top = v.offsetTop + 'px'; } };
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }

  function paintHead() {
    const g = curGroup(); if (!g) return;
    topName.textContent = g.name;
    topAv.replaceChildren(ZG.gAvatar(g, 's'));
    const ms = [...members(g.id).values()];
    const on = ms.filter(m => m.user_id === me || online.has(m.user_id)).length;
    topSub.textContent = Number(g.member_count) + ' members' + (ms.length ? ' · ' + on + ' online' : '');
    const locked = g.only_admins_send && rank(g.role) < 3;
    bar.hidden = locked; lockMsg.hidden = !locked;
    const pins = sorted(g.id).filter(m => m.pinned && !m.deleted);
    pinBar.hidden = !pins.length;
    if (pins.length) { const last = pins[pins.length - 1]; pinBar.replaceChildren(SVG(I.pin), h('span', null, (pins.length > 1 ? pins.length + ' pinned · ' : 'Pinned · ') + snippet(last))); }
  }
  ZG.paintHead = paintHead;
  const snippet = m => m.deleted ? 'This message was deleted' : m.kind === 'voice' ? '🎤 Voice note' : m.kind === 'image' ? '📷 Photo' : m.kind === 'video' ? '🎬 Video' : m.kind === 'file' ? '📎 ' + (m.file_name || 'File') : (m.body || '').slice(0, 80);
  const sorted = gid => [...(G.msgs.get(gid) || new Map()).values()].sort((a, b) => a.seq - b.seq);

  ZG.open = async gid => {
    G.cur = gid; text.value = ''; setReply(null); fitText(); swapBtns();
    view.hidden = false; fit();
    if (!(history.state && history.state.zg)) history.pushState({ page: typeof tab !== 'undefined' ? tab : 'home', zg: 1 }, '');
    list.replaceChildren(h('p', { class: 'sub', style: 'text-align:center;margin-top:30px' }, 'Loading...'));
    paintHead();
    await Promise.all([loadMembers(gid), loadMsgs(gid)]);
    if (G.cur !== gid) return;
    paintHead(); render(true); ack(gid, true);
  };
  function closeView(quiet) {
    stopRec(false);
    const inf = $('zgInfo'); if (inf) inf.hidden = true;
    view.hidden = true; G.cur = null;
    if (!quiet && history.state && history.state.zg) history.back();
    loadGroups();
  }
  addEventListener('popstate', () => { if (!view.hidden) { stopRec(false); const inf = $('zgInfo'); if (inf) inf.hidden = true; view.hidden = true; G.cur = null; loadGroups(); } });
  ZG.close = closeView;

  async function loadMembers(gid) {
    const [a, b] = await Promise.all([db.rpc('group_members_list', { gid }), db.from('group_members').select('user_id,role,last_read_at,last_delivered_at,muted').eq('group_id', gid)]);
    if (a.error) return;
    const stamps = new Map((b.data || []).map(r => [r.user_id, r]));
    G.members.set(gid, new Map(a.data.map(m => [m.user_id, { ...m, ...(stamps.get(m.user_id) || {}) }])));
  }
  ZG.loadMembers = loadMembers;
  async function loadMsgs(gid, older) {
    let q = db.from('group_messages').select('*').eq('group_id', gid).order('seq', { ascending: false }).limit(50);
    const cur = G.msgs.get(gid) || new Map();
    if (older) q = q.lt('seq', Math.min(...[...cur.values()].map(m => m.seq)));
    const [{ data, error }, rx] = await Promise.all([q, db.from('group_reactions').select('message_id,user_id,emoji').eq('group_id', gid)]);
    if (error) return fail(error);
    for (const m of data) cur.set(m.id, m);
    G.msgs.set(gid, cur);
    G.more.set(gid, data.length === 50);
    G.reacts.set(gid, new Map());
    for (const r of rx.data || []) addReact(gid, r);
  }
  const addReact = (gid, r) => { const m = G.reacts.get(gid) || new Map(); G.reacts.set(gid, m); const l = (m.get(r.message_id) || []).filter(x => x.user_id !== r.user_id); l.push(r); m.set(r.message_id, l); };
  const delReact = (gid, r) => { const m = G.reacts.get(gid); if (!m) return; m.set(r.message_id, (m.get(r.message_id) || []).filter(x => x.user_id !== r.user_id)); };

  // ----- receipts -----
  let ackT = null, ackRead = false;
  function ack(gid, read) {
    ackRead = ackRead || read;
    clearTimeout(ackT);
    ackT = setTimeout(() => { const r = ackRead; ackRead = false; db.rpc('group_ack', { gid, read_it: r }).then(() => {}); }, 700);
  }
  const ticks = m => {
    if (m.sender !== me) return '';
    const others = [...members(m.group_id).values()].filter(x => x.user_id !== me);
    const t = at(m.created_at);
    if (!others.length) return h('span', null, '✓');
    if (others.every(x => at(x.last_read_at) >= t)) return h('span', { class: 'rd' }, '✓✓');
    if (others.every(x => at(x.last_delivered_at) >= t)) return h('span', null, '✓✓');
    return h('span', null, '✓');
  };

  // ----- drawing the messages -----
  const dayName = d => { const t = new Date(); const y = new Date(Date.now() - 864e5); return d.toDateString() === t.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }); };
  const sizeText = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let nowAudio = null;
  function voiceNode(m) {
    const play = h('button', { type: 'button', 'aria-label': 'Play voice note' }), fillBar = h('i'), cap = h('small', null, mmss(m.duration || 0));
    play.append(SVG(I.play));
    let audio = null;
    play.onclick = async () => {
      try {
        if (audio && !audio.paused) { audio.pause(); play.replaceChildren(SVG(I.play)); return; }
        if (nowAudio && nowAudio !== audio) nowAudio.pause();
        if (!audio) {
          audio = new Audio(await signed(m.media_path));
          audio.ontimeupdate = () => { fillBar.style.width = (audio.currentTime / (audio.duration || m.duration || 1) * 100) + '%'; cap.textContent = mmss(audio.currentTime); };
          audio.onended = () => { play.replaceChildren(SVG(I.play)); fillBar.style.width = '0'; cap.textContent = mmss(m.duration || 0); };
        }
        nowAudio = audio; await audio.play(); play.replaceChildren(SVG(I.pause));
      } catch { say('Could not play this voice note.', true); }
    };
    return h('div', { class: 'zg-vn' }, play, h('div', { class: 'bar' }, fillBar), cap);
  }
  function mediaNode(m) {
    if (m.kind === 'voice') return voiceNode(m);
    if (m.kind === 'image') {
      const im = h('img', { class: 'pic', alt: m.file_name || 'Photo' });
      signed(m.media_path).then(u => { im.src = u; }).catch(() => { im.replaceWith(h('div', { class: 'tx' }, '📷 Photo could not load')); });
      im.onclick = e => { e.stopPropagation(); const box = h('div', { class: 'zg-light', onclick: () => box.remove() }, h('img', { src: im.src, alt: '' })); document.body.append(box); };
      return im;
    }
    if (m.kind === 'video') {
      const v = h('video', { controls: 'controls', preload: 'metadata', playsinline: 'playsinline' });
      signed(m.media_path).then(u => { v.src = u; }).catch(() => {});
      v.onclick = e => e.stopPropagation();
      return v;
    }
    const f = h('button', { type: 'button', class: 'zg-file', onclick: async e => {
      e.stopPropagation();
      try { const { data, error } = await db.storage.from('groupfiles').createSignedUrl(m.media_path, 300, { download: m.file_name || true }); if (error) throw error; const a = h('a', { href: data.signedUrl, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); } catch { say('Could not open this file.', true); }
    } }, h('span', { class: 'ic' }, SVG(I.file)), h('div', null, h('strong', { style: 'word-break:break-all' }, m.file_name || 'File'), h('small', null, m.file_size ? sizeText(m.file_size) : '')));
    return f;
  }
  function bubble(m, gid) {
    if (m.kind === 'system') return h('div', { class: 'zg-sys' }, m.body);
    const mine = m.sender === me, rx = (G.reacts.get(gid) || new Map()).get(m.id) || [];
    const b = h('div', { class: 'zg-b' + (m.deleted ? ' del' : '') + (m.failed ? ' fail' : ''), 'data-mid': m.id });
    if (!mine) b.append(h('div', { class: 'who', style: 'color:' + colorOf(m.sender) }, nameOf(gid, m.sender)));
    if (m.forwarded && !m.deleted) b.append(h('div', { class: 'zg-fw' }, '↪ Forwarded'));
    if (m.reply_to && !m.deleted) {
      const q = (G.msgs.get(gid) || new Map()).get(m.reply_to);
      b.append(h('div', { class: 'zg-q' }, h('b', { style: 'color:' + colorOf(q ? q.sender : 'x') }, q ? nameOf(gid, q.sender) : 'Message'), q ? snippet(q) : 'Original message'));
    }
    if (m.deleted) b.append(h('div', { class: 'tx' }, '🚫 This message was deleted'));
    else {
      if (m.kind !== 'text') b.append(m.pending ? h('div', { class: 'tx' }, m.kind === 'voice' ? '🎤 Voice note' : '📎 ' + (m.file_name || 'File')) : mediaNode(m));
      if (m.body) b.append(h('div', { class: 'tx' }, m.body));
    }
    if (rx.length) {
      const groups = new Map(); for (const r of rx) groups.set(r.emoji, (groups.get(r.emoji) || 0) + 1);
      b.append(h('div', { class: 'zg-rx' }, ...[...groups].map(([e, n]) => h('button', { type: 'button', class: rx.some(r => r.user_id === me && r.emoji === e) ? 'mine' : '', onclick: ev => { ev.stopPropagation(); react(m, rx.some(r => r.user_id === me && r.emoji === e) ? '' : e); } }, e + (n > 1 ? ' ' + n : '')))));
    }
    b.append(h('div', { class: 'ft' }, m.pinned && !m.deleted ? h('span', { class: 'pn' }, '📌') : null, when(m.created_at), m.pending ? h('span', null, m.failed ? '❗ Tap to retry' : '🕓') : ticks(m)));
    b.onclick = () => m.pending ? (m.failed && retry(m)) : menu(m);
    const line = h('div', { class: 'zg-line' + (mine ? ' me' : '') });
    if (!mine) line.append(avatar(members(gid).get(m.sender) || { id: m.sender, display_name: '?' }, 's'));
    line.append(b);
    return line;
  }
  function render(toEnd) {
    const gid = G.cur; if (!gid) return;
    const near = list.scrollHeight - list.scrollTop - list.clientHeight < 140;
    const prev = list.scrollHeight;
    const all = [...sorted(gid), ...(G.pend.get(gid) || [])];
    const nodes = []; let day = '';
    if (G.more.get(gid)) nodes.push(h('button', { type: 'button', class: 'btn ghost small', style: 'align-self:center;margin:6px', onclick: async () => { await loadMsgs(gid, true); render(false); list.scrollTop = list.scrollHeight - prev; } }, 'Load older messages'));
    if (!all.length) nodes.push(h('p', { class: 'sub', style: 'text-align:center;margin-top:30px' }, 'No messages yet. Say hello.'));
    for (const m of all) {
      const d = dayName(new Date(m.created_at));
      if (d !== day) { day = d; nodes.push(h('div', { class: 'zg-day' }, d)); }
      nodes.push(bubble(m, gid));
    }
    list.replaceChildren(...nodes);
    if (toEnd || near) list.scrollTop = list.scrollHeight;
  }
  ZG.render = render;

  // ----- tap a message -----
  const EMO = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
  async function react(m, e) {
    const { error } = await db.rpc('react_group_message', { mid: m.id, react: e });
    if (error) return fail(error);
    if (e) addReact(m.group_id, { message_id: m.id, user_id: me, emoji: e }); else delReact(m.group_id, { message_id: m.id, user_id: me });
    render(false);
  }
  function menu(m) {
    const g = curGroup(), mine = m.sender === me;
    const mineRx = ((G.reacts.get(m.group_id) || new Map()).get(m.id) || []).find(r => r.user_id === me);
    const act = (label, fn) => h('button', { class: 'btn ghost', type: 'button', style: 'margin:5px 0', onclick: async () => { closeSheet(); await fn(); } }, label);
    const items = [];
    if (!m.deleted) {
      items.push(h('div', { class: 'zg-emo' }, ...EMO.map(e => h('button', { type: 'button', class: mineRx && mineRx.emoji === e ? 'mine' : '', onclick: () => { closeSheet(); react(m, mineRx && mineRx.emoji === e ? '' : e); } }, e))));
      items.push(act('Reply', () => { setReply(m); text.focus(); }));
      if (m.kind === 'text') items.push(act('Copy', async () => { try { await navigator.clipboard.writeText(m.body); say('Copied.'); } catch { say('Could not copy.', true); } }));
      items.push(act('Forward', () => ZG.forward ? ZG.forward(m) : say('Forwarding is not ready.', true)));
      if (mine) items.push(act('Message info', () => msgInfo(m)));
      if (rank(g.role) >= 2) items.push(act(m.pinned ? 'Unpin message' : 'Pin message', async () => { const { error } = await db.rpc('pin_group_message', { mid: m.id, pin: !m.pinned }); if (error) return fail(error); say(m.pinned ? 'Message unpinned.' : 'Message pinned.'); }));
    }
    const theirs = (members(m.group_id).get(m.sender) || {}).role || 'member';
    if (!m.deleted && (mine || (rank(g.role) >= 2 && rank(g.role) > rank(theirs)))) items.push(act('Delete message', () => del(m)));
    if (!items.length) return;
    openSheet(h('h2', { style: 'margin-top:0' }, 'Message'), ...items);
  }
  async function del(m) {
    const { error } = await db.rpc('delete_group_message', { mid: m.id });
    if (error) return fail(error);
    const x = G.msgs.get(m.group_id).get(m.id); if (x) { x.deleted = true; x.body = ''; x.pinned = false; } render(false); say('Message deleted.');
  }
  async function msgInfo(m) {
    const { data, error } = await db.rpc('group_msg_info', { mid: m.id });
    if (error) return fail(error);
    const row = r => h('div', { class: 'row' }, avatar({ id: r.user_id, display_name: r.display_name, avatar_path: r.avatar_path }), h('div', { class: 'grow' }, h('strong', null, r.display_name), h('small', { class: 'sub' }, r.read ? 'Read' : r.delivered ? 'Delivered' : 'Sent')), h('span', { style: 'color:' + (r.read ? '#5ee1e8' : '#a99bd6') }, r.read ? '✓✓' : r.delivered ? '✓✓' : '✓'));
    openSheet(h('h2', { style: 'margin-top:0' }, 'Message info'), ...(data.length ? data.map(row) : [h('p', { class: 'sub' }, 'You are the only member.')]));
  }
  function pinnedSheet() {
    const gid = G.cur, pins = sorted(gid).filter(m => m.pinned && !m.deleted).reverse();
    openSheet(h('h2', { style: 'margin-top:0' }, 'Pinned messages'), ...pins.map(m => h('button', { class: 'btn ghost', type: 'button', style: 'margin:5px 0;text-align:left', onclick: () => { closeSheet(); render(false); } }, nameOf(gid, m.sender) + ': ' + snippet(m))));
  }
  ZG.pinnedSheet = pinnedSheet;

  // ----- writing -----
  let replying = null;
  function setReply(m) {
    replying = m;
    replyBar.hidden = !m;
    if (m) { const x = h('button', { type: 'button', 'aria-label': 'Cancel reply', onclick: () => setReply(null) }); x.append(SVG(I.x)); replyBar.replaceChildren(h('div', null, h('b', null, nameOf(m.group_id, m.sender)), ' ' + snippet(m)), x); }
  }
  const fitText = () => { text.style.height = 'auto'; text.style.height = Math.min(120, text.scrollHeight) + 'px'; };
  const micOK = !!(navigator.mediaDevices && window.MediaRecorder);
  const swapBtns = () => { const t = text.value.trim().length > 0; sendB.hidden = !t; mic.hidden = t || !micOK || !recBar.hidden; };
  text.addEventListener('input', () => { fitText(); swapBtns(); });
  function enqueue(item) {
    const p = G.pend.get(item.group_id) || []; G.pend.set(item.group_id, p);
    item.pending = true; item.created_at = new Date().toISOString(); item.sender = me; item.seq = Infinity;
    p.push(item); render(true); push(item);
  }
  async function push(item) {
    item.failed = false;
    try {
      let path = null;
      if (item.blob) {
        path = item.group_id + '/' + me + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + (item.ext || 'bin');
        const up = await db.storage.from('groupfiles').upload(path, item.blob, { contentType: item.mime });
        if (up.error) throw up.error;
      }
      const { data, error } = await db.rpc('send_group_message', { gid: item.group_id, client: item.client, msg_kind: item.kind, msg_body: item.body || '', path, msg_mime: item.mime || null,
        name: item.file_name || null, size: item.file_size || null, secs: item.duration || null, reply: item.reply_to || null, fwd: !!item.forwarded });
      if (error) throw error;
      const p = G.pend.get(item.group_id) || []; const i = p.indexOf(item); if (i >= 0) p.splice(i, 1);
      (G.msgs.get(item.group_id) || (G.msgs.set(item.group_id, new Map()), G.msgs.get(item.group_id))).set(data.id, data);
      if (G.cur === item.group_id) render(true);
      soon();
    } catch (e) { item.failed = true; if (G.cur === item.group_id) render(false); fail(e); }
  }
  const retry = item => { item.failed = false; render(false); push(item); };
  ZG.send = (gid, fields) => enqueue({ group_id: gid, client: uuid(), kind: 'text', ...fields });
  function sendText() {
    const body = text.value.trim(); if (!body || !G.cur) return;
    ZG.send(G.cur, { body, reply_to: replying && replying.id });
    text.value = ''; setReply(null); fitText(); swapBtns();
  }
  text.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !/Android|iPhone/i.test(navigator.userAgent)) { e.preventDefault(); sendText(); } });

  // ----- photos, videos, documents -----
  function shrink(file) {
    return new Promise(res => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return res(file);
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => res(b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', .82);
      };
      im.onerror = () => { URL.revokeObjectURL(url); res(file); };
      im.src = url;
    });
  }
  async function sendFile(file) {
    if (!G.cur) return;
    let mime = (file.type || '').split(';')[0];
    if (!ALLOWED.includes(mime)) return say('This file type is not allowed.', true);
    if (file.size > 25 * 1048576) return say('Files can be up to 25 MB.', true);
    const f = await shrink(file); mime = f.type.split(';')[0] || mime;
    if (f.size > 25 * 1048576) return say('Files can be up to 25 MB.', true);
    const kind = mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : 'file';
    ZG.send(G.cur, { kind, blob: f, mime, ext: (f.name.split('.').pop() || 'bin').toLowerCase().slice(0, 8), file_name: f.name.slice(0, 200), file_size: f.size, reply_to: replying && replying.id });
    setReply(null);
  }
  function picker(accept) {
    const i = h('input', { type: 'file', accept, multiple: 'multiple', style: 'display:none' });
    i.onchange = () => { [...i.files].forEach(sendFile); i.remove(); };
    document.body.append(i); i.click();
  }
  function attachSheet() {
    const act = (label, accept) => h('button', { class: 'btn ghost', type: 'button', style: 'margin:5px 0', onclick: () => { closeSheet(); picker(accept); } }, label);
    openSheet(h('h2', { style: 'margin-top:0' }, 'Send'), act('📷 Photo or video', 'image/*,video/*'), act('📎 Document', '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,audio/*'));
  }

  // ----- voice notes: tap the mic, speak, tap send -----
  let rec = null, recTimer = null;
  const pickType = () => ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)) || '';
  async function startRec() {
    if (!micOK) return say('Voice notes are not supported here.', true);
    if (rec) return;
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return say('Allow the microphone to record voice notes.', true); }
    const type = pickType(), r = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : {});
    rec = { r, chunks: [], t0: Date.now(), stream, gid: G.cur, send: false };
    r.ondataavailable = e => { if (e.data.size) rec.chunks.push(e.data); };
    r.onstop = () => {
      const x = rec; rec = null; clearInterval(recTimer); x.stream.getTracks().forEach(t => t.stop());
      recBar.hidden = recCancel.hidden = recSend.hidden = true; text.hidden = attach.hidden = false; swapBtns();
      if (!x.send) return;
      const secs = Math.max(1, Math.round((Date.now() - x.t0) / 1000));
      const mime = (r.mimeType || type || 'audio/webm').split(';')[0], blob = new Blob(x.chunks, { type: mime });
      if (blob.size < 500) return say('The recording was empty.', true);
      ZG.send(x.gid, { kind: 'voice', blob, mime, ext: mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm', file_name: 'voice-note', file_size: blob.size, duration: secs, reply_to: replying && replying.id });
      setReply(null);
    };
    r.start(); recBar.hidden = recCancel.hidden = recSend.hidden = false; text.hidden = attach.hidden = true; mic.hidden = true; sendB.hidden = true;
    recTimer = setInterval(() => { const s = Math.round((Date.now() - rec.t0) / 1000); $('zgRecT').textContent = mmss(s); if (s >= 300) stopRec(true); }, 500);
  }
  function stopRec(send) { if (!rec) return; rec.send = send; if (rec.r.state !== 'inactive') rec.r.stop(); }

  // ----- live updates from the server -----
  let chan = null;
  const preview = m => m.kind === 'voice' ? '🎤 Voice note' : m.kind === 'image' ? '📷 Photo' : m.kind === 'video' ? '🎬 Video' : m.kind === 'file' ? '📎 File' : (m.body || '').slice(0, 60);
  function listen() {
    if (chan) return;
    chan = db.channel('zolvia-groups')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_messages' }, p => {
        const m = p.new; if (!m || !m.id) return;
        const known = G.msgs.get(m.group_id);
        if (known) { const had = known.has(m.id); known.set(m.id, m); if (p.eventType === 'INSERT' && !had) { const pd = G.pend.get(m.group_id); if (pd) { const i = pd.findIndex(x => x.client === m.client_id); if (i >= 0) pd.splice(i, 1); } } }
        const open = G.cur === m.group_id && !view.hidden;
        if (open) { render(m.sender === me); if (m.sender !== me && p.eventType === 'INSERT') ack(m.group_id, !document.hidden); }
        else if (p.eventType === 'INSERT' && m.sender !== me && m.kind !== 'system') {
          const g = G.list.find(x => x.id === m.group_id); ack(m.group_id, false);
          if (!g || !g.muted) say((g ? g.name : 'Group') + ' · ' + (members(m.group_id).get(m.sender) || {}).display_name + (members(m.group_id).get(m.sender) ? ': ' : '') + preview(m));
        }
        soon();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_reactions' }, p => {
        if (p.eventType === 'DELETE') { const o = p.old; for (const gid of G.reacts.keys()) delReact(gid, o); } else addReact(p.new.group_id, p.new);
        if (G.cur && !view.hidden) render(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'group_members' }, async () => {
        soon(); if (G.cur) { await loadMembers(G.cur); if (!view.hidden) { paintHead(); render(false); } if (ZG.refreshInfo) ZG.refreshInfo(); }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_groups' }, () => { soon(); if (ZG.refreshInfo) setTimeout(ZG.refreshInfo, 600); })
      .subscribe();
  }
  async function start() {
    if (!me) return;
    const l = await loadGroups(); listen();
    (l || []).filter(g => Number(g.unread) > 0).forEach(g => db.rpc('group_ack', { gid: g.id, read_it: false }).then(() => {}));
  }
  const connectBefore = connect;
  connect = token => { const r = connectBefore(token); start(); return r; };
  const signedOutBefore = signedOut;
  signedOut = (...a) => { if (chan) { try { db.removeChannel(chan); } catch {} chan = null; } G.list = []; G.msgs.clear(); G.members.clear(); G.cur = null; view.hidden = true; paintList(); return signedOutBefore(...a); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && G.cur && !view.hidden) ack(G.cur, true); });
  const showBefore = showPage;
  showPage = id => { showBefore(id); if (id === 'groups') loadGroups(); };
  paintList(); start();

  // ----- the + menu: Create Group is now open to everyone -----
  const menuEl = $('zvMenu');
  if (menuEl) {
    const b = [...menuEl.querySelectorAll('button')].find(x => /Create Group/.test(x.textContent));
    if (b) { const lk = b.querySelector('.lk'); if (lk) lk.remove(); b.onclick = () => { menuEl.hidden = true; const g = $('zvGate'); if (g) g.hidden = true; const f = $('zvFab'); if (f) { f.classList.remove('up'); f.style.bottom = ''; } go('groups'); ZG.openCreate && ZG.openCreate(); }; b.querySelector('small').textContent = 'Chat with many friends at once'; }
    const gs = document.querySelector('#zvGate strong'); if (gs) gs.textContent = 'Only allowed users can create channels';
  }
  { const g = document.createElement('script'); g.src = 'v17-groupinfo.js'; g.async = false; document.body.append(g); }
})();
