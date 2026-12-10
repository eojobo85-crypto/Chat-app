// ---------- ZOLVIA v6: the message pop-up menu (reply, forward, copy, pin, mute, share, delete, block, profile) ----------
let replyReady = false, replying = null, pendingReply = null;
const listOf = k => { try { return JSON.parse(keep1(k, '[]')); } catch { return []; } };
const pinned = () => new Set(listOf('pinnedChats')), muted = () => new Set(listOf('mutedChats'));
function flip(k, id) { const s = new Set(listOf(k)); s.has(id) ? s.delete(id) : s.add(id); put1(k, JSON.stringify([...s])); return s.has(id); }

async function loadReply() {
  const session = epoch;
  const { data, error } = await db.rpc('reply_ready');
  if (session !== epoch) return;
  replyReady = !error && data === true;
}

// pinned chats go first in the chat list; muted friends make no sound or banner
const conversationsBefore = conversations;
conversations = () => { const pin = pinned(); return conversationsBefore().map((c, i) => ({ c, i })).sort((a, b) => (pin.has(b.c.p.id) - pin.has(a.c.p.id)) || a.i - b.i).map(x => x.c); };
const chatRowBefore = chatRow;
chatRow = c => { const row = chatRowBefore(c); const t = row.querySelector('strong'); if (t && pinned().has(c.p.id)) t.append(h('span', { class: 'pin-mark' }, '📌')); return row; };
const keepBeforeMenu = keep;
keep = m => {
  if (m && muted().has(m.sender) && m.recipient === me) {
    const b = beep, s = say; beep = () => {}; say = () => {};
    try { keepBeforeMenu(m); } finally { beep = b; say = s; }
  } else keepBeforeMenu(m);
};

// ----- sending a reply -----
async function deliverReply(m) {
  m.failed = false; draw(true);
  const { data, error } = await db.rpc('send_reply', { to_id: m.recipient, body: m.body, client_id: m.client_id, reply_id: m.reply_to });
  if (!me) return;
  if (error) { m.failed = true; m.reason = error.message; fail(error); } else keep(data);
  draw(true);
}
const deliverBeforeMenu = deliver;
deliver = m => {
  if (pendingReply && !m.reply_to && m.body && !m.audio_path && !m.media_path && !m.gift && m.sender === me) {
    m.reply_to = pendingReply; stopReply();
  }
  return m.reply_to && !m.audio_path && !m.media_path && !m.id ? deliverReply(m) : deliverBeforeMenu(m);
};
function startReply(m) {
  closeCtx();
  replying = m;
  $('replyWho').textContent = 'Replying to ' + (m.sender === me ? 'yourself' : friend.display_name);
  $('replyText').textContent = quoteOf(m);
  $('replyBar').hidden = false;
  $('text').focus();
}
function stopReply() { replying = null; $('replyBar').hidden = true; }
$('replyCancel').onclick = () => { pendingReply = null; stopReply(); };
const submitBeforeMenu = $('sendForm').onsubmit;
$('sendForm').onsubmit = e => { pendingReply = replying && !editing ? replying.id : null; submitBeforeMenu(e); pendingReply = null; };

// ----- quote inside a bubble -----
const drawBeforeMenu = draw;
draw = function (toBottom) {
  if (friend) {
    const sig = [...messages.values()].filter(m => m.reply_to).map(m => m.id + ':' + m.reply_to).join();
    if (sig !== draw.sig) { draw.sig = sig; drawn = ''; }
  }
  drawBeforeMenu(toBottom);
  if (!friend) return;
  $('thread').querySelectorAll('.bubble[data-key]').forEach(b => {
    const m = messages.get(b.dataset.key);
    if (!m || !m.reply_to || m.deleted_at || b.querySelector('.quote-in')) return;
    const src = [...messages.values()].find(x => x.id === m.reply_to);
    const q = h('div', { class: 'quote-in' }, h('b', null, !src ? 'Message' : src.sender === me ? 'You' : friend.display_name), h('span', null, src ? quoteOf(src) : 'Earlier message'));
    q.onclick = e => {
      e.stopPropagation();
      const target = src && $('thread').querySelector('.bubble[data-key="' + (src.client_id + src.sender) + '"]');
      if (target) { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); target.classList.add('flash'); setTimeout(() => target.classList.remove('flash'), 1300); }
    };
    b.prepend(q);
  });
};

// ----- the pop-up -----
const ICON = {
  reply: 'M4 5h16v11H9l-5 4z', forward: 'M14 5l7 7-7 7M21 12H8a4 4 0 00-4 4v2', copy: 'M7 3h7l4 4v14H7zM14 3v4h4',
  pin: 'M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7', bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4M4 4l16 16', share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.600 13.500l6.800 4M15.400 6.500l-6.800 4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', block: 'M12 3a9 9 0 100 18 9 9 0 000-18zM5.700 5.700l12.600 12.600',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.500v.01', retry: 'M4 12a8 8 0 0114-5l2-2v6h-6l2.500-2.500A5 5 0 1012 17'
};
const ico = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', ICON[k]); s.append(p); return s; };
const ctx = h('div', { id: 'ctx', hidden: true });
document.body.append(ctx);
function closeCtx() { ctx.hidden = true; ctx.replaceChildren(); }
ctx.onclick = e => { if (e.target === ctx) closeCtx(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeCtx(); });
const item = (k, label, fn, red) => h('button', { type: 'button', class: 'ctx-item' + (red ? ' red' : ''), onclick: () => { closeCtx(); fn(); } }, ico(k), label);

openMsgMenu = function (m) {
  if (!friend) return;
  const p = friend, mine = m.sender === me, sent = !!m.id && !m.failed;
  const txt = textOf(m), rows = [];
  const bubble = $('thread').querySelector('.bubble[data-key="' + (m.client_id + m.sender) + '"]');
  const rect = bubble ? bubble.getBoundingClientRect() : { top: innerHeight / 3, left: 0, right: innerWidth };
  if (m.failed) rows.push(item('retry', 'Try again', () => deliver(m)));
  if (sent && replyReady && !m.deleted_at) rows.push(item('reply', 'Reply', () => startReply(m)));
  if (txt && sent) rows.push(item('forward', 'Forward', () => forwardPicker(txt)));
  if (txt) rows.push(item('copy', 'Copy Message', () => copyMsg(txt)));
  if (mine && sent && toolsReady && txt && Date.now() - new Date(m.created_at) < EDIT_MS) rows.push(item('edit', 'Edit', () => startEdit(m)));
  rows.push(item('pin', pinned().has(p.id) ? 'Unpin Chat' : 'Pin Chat', () => { const on = flip('pinnedChats', p.id); render(); say(on ? 'Chat pinned to the top.' : 'Chat unpinned.'); }));
  rows.push(item('bell', muted().has(p.id) ? 'Unmute Notifications' : 'Mute Notifications', () => { const on = flip('mutedChats', p.id); say(on ? p.display_name + ' is muted. No sound or banner from this chat.' : 'Notifications on for ' + p.display_name + '.'); }));
  if (txt && navigator.share) rows.push(item('share', 'Share via...', () => { navigator.share({ text: txt }).catch(() => {}); }));
  if (m.failed) rows.push(item('trash', 'Delete', () => { messages.delete(m.client_id + m.sender); drawn = ''; draw(); }, true));
  else if (sent && toolsReady) rows.push(item('trash', 'Delete', () => askDelete(m), true));
  rows.push(item('block', blocked.has(p.id) ? 'Unblock' : 'Block', () => blockFromChat(p)));
  rows.push(item('info', 'View Profile', () => openPerson(p)));
  const head = h('button', { type: 'button', class: 'ctx-head', onclick: () => { closeCtx(); openPerson(p); } }, avatar(p),
    h('div', { class: 'grow' }, h('strong', { class: 'line' }, p.display_name),
      h('span', { class: 'sub' }, (known.has(p.id) ? (online.has(p.id) ? 'Online' : 'Offline') + ' • ' : '') + pretty(p.app_number))),
    h('span', { class: 'chev' }, '›'));
  const reason = m.failed && m.reason ? h('div', { class: 'ctx-quote' }, 'Not sent: ' + m.reason) : h('div', { class: 'ctx-quote' }, quoteOf(m));
  const card = h('div', { class: 'ctx-card' }, head, reason, ...rows);
  ctx.replaceChildren(card);
  ctx.hidden = false;
  const hgt = Math.min(card.offsetHeight, innerHeight - 24);
  card.style.top = Math.max(12, Math.min(rect.top, innerHeight - hgt - 12)) + 'px';
  if (mine) card.style.right = '14px'; else card.style.left = '14px';
};
function blockFromChat(p) {
  if (blocked.has(p.id)) return setBlock(p, false);
  openSheet(h('h2', { style: 'margin-top:0' }, 'Block ' + p.display_name + '?'),
    h('p', { class: 'sub' }, 'They will not be able to message you, send gifts or see when you are online. They are not told. You can unblock them any time in Settings.'),
    h('button', { class: 'btn danger', type: 'button', onclick: () => setBlock(p, true) }, 'Block ' + p.display_name));
}
function forwardPicker(text) {
  const list = (friends || []).filter(f => f.status === 'friend' && !blocked.has(f.id));
  if (!list.length) return say('You have no friends to forward to yet.', true);
  openSheet(h('div', { class: 'msgmenu' }, h('h2', null, 'Forward to...'), h('div', { class: 'quote' }, text),
    ...list.map(f => h('button', { type: 'button', class: 'pick-row', onclick: async () => {
      closeSheet();
      const { data, error } = await db.rpc('send_message', { to_id: f.id, body: text, client_id: crypto.randomUUID() });
      if (error) return fail(error);
      keep(data); say('Forwarded to ' + f.display_name + '.'); refresh();
      if (friend && friend.id === f.id) { drawn = ''; draw(true); }
    } }, avatar(f), h('div', { class: 'grow' }, h('strong', { class: 'line' }, f.display_name), h('span', { class: 'sub' }, pretty(f.app_number)))))));
}

const openChatBeforeMenu = openChat;
openChat = p => { stopReply(); closeCtx(); openChatBeforeMenu(p); };
const connectBeforeMenu = connect;
connect = token => { connectBeforeMenu(token); loadReply(); };
const signedOutBeforeMenu = signedOut;
signedOut = () => { signedOutBeforeMenu(); replyReady = false; stopReply(); closeCtx(); };
if (me) loadReply();
