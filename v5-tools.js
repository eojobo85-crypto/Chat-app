// ---------- ZOLVIA v5: hold a message to copy, edit or delete + a message box that grows ----------
const EDIT_MS = 15 * 60 * 1000;
let toolsReady = false, hiddenIds = new Set(), editing = null, lastErr = null, pressed = null, pressTimer = 0, mutePress = false;

async function loadTools() {
  const session = epoch;
  const [t, hd] = await Promise.all([db.rpc('tools_ready'), db.rpc('my_hidden')]);
  if (session !== epoch) return;
  toolsReady = !t.error && t.data === true;
  hiddenIds = new Set(!hd.error && Array.isArray(hd.data) ? hd.data.map(Number) : []);
  if (hiddenIds.size) [...messages.entries()].forEach(([k, m]) => { if (hiddenIds.has(m.id)) messages.delete(k); });
  paintTools();
  if (friend) { drawn = ''; draw(); }
}
function paintTools() {
  const b = $('personClear');
  if (b) b.hidden = !toolsReady;
}

// hidden ("deleted for me") messages never come back on screen
const keepBeforeTools = keep;
keep = m => { if (m && m.id && hiddenIds.has(Number(m.id))) return; keepBeforeTools(m); };
const refreshBeforeTools = refresh;
refresh = async () => {
  await refreshBeforeTools();
  if (hiddenIds.size && Array.isArray(recent)) {
    const n = recent.length;
    recent = recent.filter(m => !hiddenIds.has(Number(m.id)));
    if (recent.length !== n) render();
  }
};

// remember why a send failed, so the person can read the reason
const rpcBeforeTools = db.rpc.bind(db);
db.rpc = (name, args) => {
  const call = rpcBeforeTools(name, args);
  return Promise.resolve(call).then(r => { if (r && r.error && /^send_/.test(name)) lastErr = r.error; return r; });
};
const deliverBeforeTools = deliver;
deliver = async m => {
  lastErr = null;
  await deliverBeforeTools(m);
  if (m.failed) { m.reason = lastErr ? lastErr.message : ''; if (lastErr) fail(lastErr); }
};

// ----- drawing: mark every bubble with its message, show "edited" and deleted ones -----
let editSig = '';
const drawBeforeTools = draw;
draw = function (toBottom) {
  if (!friend) return;
  const rows = [...messages.values()].filter(m => (m.sender === me ? m.recipient : m.sender) === friend.id)
    .sort((a, b) => (a.id || Infinity) - (b.id || Infinity));
  const sig = friend.id + rows.map(m => [m.id, m.edited_at, m.deleted_at].join()).join('|');
  if (sig !== editSig) { editSig = sig; drawn = ''; }
  drawBeforeTools(toBottom);
  const bubbles = $('thread').querySelectorAll('.bubble');
  if (bubbles.length !== rows.length) return;
  rows.forEach((m, i) => {
    const b = bubbles[i];
    b.dataset.key = m.client_id + m.sender;
    if (m.deleted_at) b.classList.add('deleted');
    else if (m.edited_at) { const s = b.querySelector('small'); if (s && !s.querySelector('.edited')) s.prepend(h('span', { class: 'edited' }, 'edited')); }
  });
};

// ----- long press (or right click) on a message -----
const thread = $('thread');
const findMsg = el => { const b = el && el.closest && el.closest('.bubble'); return b && b.dataset.key ? messages.get(b.dataset.key) : null; };
function cancelPress() { clearTimeout(pressTimer); pressed = null; }
thread.addEventListener('pointerdown', e => {
  if (e.button > 0 || e.target.closest('button, a, audio, video')) return;
  const m = findMsg(e.target);
  if (!m) return;
  pressed = { x: e.clientX, y: e.clientY };
  pressTimer = setTimeout(() => {
    pressTimer = 0;
    if (!pressed) return;
    pressed = null; mutePress = true;
    if (navigator.vibrate) try { navigator.vibrate(15); } catch {}
    const now = messages.get(m.client_id + m.sender);
    if (now) openMsgMenu(now);
  }, 450);
});
thread.addEventListener('pointermove', e => { if (pressed && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 10) cancelPress(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => thread.addEventListener(t, cancelPress));
thread.addEventListener('scroll', cancelPress, { passive: true });
thread.addEventListener('contextmenu', e => { if (findMsg(e.target)) { e.preventDefault(); cancelPress(); mutePress = true; openMsgMenu(findMsg(e.target)); } });
// the tap that ends a long press must not also open a photo or play a voice note
thread.addEventListener('click', e => { if (mutePress) { e.stopPropagation(); e.preventDefault(); mutePress = false; } }, true);

const textOf = m => (m.gift || m.audio_path || m.media_path || m.deleted_at) ? '' : (m.body || '');
const quoteOf = m => m.deleted_at ? 'Deleted message' : m.media_name ? '📎 ' + m.media_name : m.body || '';
function act(icon, label, fn, red) {
  return h('button', { type: 'button', class: 'act' + (red ? ' red' : ''), onclick: fn }, h('span', { class: 'i' }, icon), label);
}
function openMsgMenu(m) {
  const mine = m.sender === me, sent = !!m.id && !m.failed;
  const list = [];
  const txt = textOf(m);
  if (txt) list.push(act('📋', 'Copy', () => copyMsg(txt)));
  if (m.failed) list.push(act('🔄', 'Try again', () => { closeSheet(); deliver(m); }));
  if (mine && sent && toolsReady && txt && Date.now() - new Date(m.created_at) < EDIT_MS) list.push(act('✏️', 'Edit', () => startEdit(m)));
  if (!m.failed && sent && toolsReady) list.push(act('🗑️', 'Delete', () => askDelete(m), true));
  if (m.failed) list.push(act('🗑️', 'Delete', () => { messages.delete(m.client_id + m.sender); closeSheet(); drawn = ''; draw(); }, true));
  const reason = m.failed && m.reason ? h('p', { class: 'sub' }, 'Why it was not sent: ' + m.reason) : null;
  if (!list.length) return;
  openSheet(h('div', { class: 'msgmenu' }, h('div', { class: 'quote' }, quoteOf(m)), reason, ...list));
}
async function copyMsg(text) {
  closeSheet();
  try { await navigator.clipboard.writeText(text); say('Message copied.'); return; } catch {}
  const t = h('textarea', { style: 'position:fixed;opacity:0;left:-999px' }, text);
  document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch {}
  t.remove();
  say(ok ? 'Message copied.' : 'Could not copy on this phone.', !ok);
}
function askDelete(m) {
  const mine = m.sender === me, young = Date.now() - new Date(m.created_at) < 48 * 3600e3;
  const rows = [];
  if (mine && young && !m.deleted_at) rows.push(h('button', { type: 'button', class: 'opt red', onclick: () => doDelete(m, true) }, 'Delete for everyone'));
  rows.push(h('button', { type: 'button', class: 'opt', onclick: () => doDelete(m, false) }, 'Delete for me'));
  openSheet(h('div', { class: 'msgmenu' }, h('h2', null, 'Delete message?'),
    h('p', { class: 'sub' }, mine && young ? 'Delete for everyone removes it for both of you. Delete for me only clears it from this phone and your account.' : 'This clears it from your side only. ' + (mine ? '' : 'The other person keeps their copy.')), ...rows));
}
async function doDelete(m, everyone) {
  closeSheet();
  const key = m.client_id + m.sender;
  if (everyone) {
    const { data, error } = await db.rpc('delete_for_everyone', { msg_id: m.id });
    if (error) return fail(error);
    keepBeforeTools(data);
    say('Message deleted for everyone.');
  } else {
    const { error } = await db.rpc('hide_message', { msg_id: m.id });
    if (error) return fail(error);
    hiddenIds.add(Number(m.id));
    messages.delete(key);
    say('Message deleted for you.');
    refresh();
  }
  drawn = ''; draw();
  header();
}

// ----- editing -----
function startEdit(m) {
  closeSheet();
  editing = m;
  $('editText').textContent = m.body;
  $('editBar').hidden = false;
  $('text').value = m.body;
  fit(); swapButtons();
  $('text').focus();
}
function stopEdit(clear = true) {
  editing = null;
  $('editBar').hidden = true;
  if (clear) { $('text').value = ''; fit(); swapButtons(); }
}
$('editCancel').onclick = () => stopEdit();
async function doEdit() {
  const m = editing, body = $('text').value.trim();
  if (!m || !body) return;
  if (body === m.body) return stopEdit();
  const { data, error } = await db.rpc('edit_message', { msg_id: m.id, new_body: body });
  if (error) return fail(error);
  keepBeforeTools(data);
  stopEdit();
  drawn = ''; draw();
  say('Message edited.');
}
const submitBeforeTools = $('sendForm').onsubmit;
$('sendForm').onsubmit = e => {
  if (editing) { e.preventDefault(); doEdit(); return; }
  submitBeforeTools(e);
};

// ----- a message box that grows while you type -----
const box = $('text');
function fit() {
  const t = $('thread');
  const near = t.scrollHeight - t.scrollTop - t.clientHeight < 120;
  box.style.height = 'auto';
  const max = Math.round(innerHeight * 0.4);
  box.style.height = Math.min(box.scrollHeight, max) + 'px';
  box.style.overflowY = box.scrollHeight > max ? 'auto' : 'hidden';
  if (near) t.scrollTop = t.scrollHeight;
}
box.addEventListener('input', fit);
addEventListener('resize', fit);
const swapBeforeTools = swapButtons;
swapButtons = () => { swapBeforeTools(); fit(); };
const enterSends = () => keep1('enterSends', matchMedia('(pointer:coarse)').matches ? 'off' : 'on') === 'on';
box.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && enterSends()) { e.preventDefault(); if (box.value.trim()) $('sendForm').requestSubmit(); }
  if (e.key === 'Escape' && editing) stopEdit();
});
$('sendForm').addEventListener('submit', () => setTimeout(fit, 0));

// ----- chat: clear for me, settings, first-time hint -----
const clearBtn = h('button', { type: 'button', class: 'btn ghost', id: 'personClear', hidden: true }, 'Clear chat for me');
$('personBlock').before(clearBtn);
clearBtn.onclick = () => {
  const p = viewing;
  openSheet(h('h2', { style: 'margin-top:0' }, 'Clear chat with ' + p.display_name + '?'),
    h('p', { class: 'sub' }, 'Every message in this chat is removed from your side only. ' + p.display_name + ' keeps their copy. New messages will still arrive.'),
    h('button', { type: 'button', class: 'btn danger', onclick: async () => {
      const { error } = await db.rpc('clear_chat', { friend_id: p.id });
      if (error) return fail(error);
      [...messages.entries()].forEach(([k, m]) => { if (m.sender === p.id || m.recipient === p.id) { if (m.id) hiddenIds.add(Number(m.id)); messages.delete(k); } });
      closeSheet(); drawn = ''; if (friend) draw(); refresh(); say('Chat cleared.');
    } }, 'Clear chat'));
};
const panel = h('details', null, h('summary', null, '💬 Messaging'),
  h('div', { class: 'panel' },
    h('label', { class: 'switch' }, h('span', null, 'Enter key sends the message', h('span', { class: 'sub', style: 'display:block' }, 'Off: Enter makes a new line and you tap the send button')), h('input', { type: 'checkbox', id: 'enterSendsBox' })),
    h('p', { class: 'sub', style: 'margin-top:14px' }, 'Hold any message to copy it, edit it (first 15 minutes) or delete it. Delete for everyone works for 48 hours.')));
document.querySelector('#bgChips').closest('details').after(panel);
$('enterSendsBox').onchange = () => { put1('enterSends', $('enterSendsBox').checked ? 'on' : 'off'); say($('enterSendsBox').checked ? 'Enter now sends.' : 'Enter now makes a new line.'); };
const paintSettingsBeforeTools = paintSettings;
paintSettings = () => { paintSettingsBeforeTools(); $('enterSendsBox').checked = enterSends(); };
paintSettings();

const openChatBeforeTools = openChat;
openChat = p => {
  stopEdit(false);
  openChatBeforeTools(p);
  fit();
  if (keep1('msgHint', '') !== '1') { put1('msgHint', '1'); setTimeout(() => say('Tip: hold a message to copy, edit or delete it.'), 1200); }
};
const connectBeforeTools = connect;
connect = token => { connectBeforeTools(token); loadTools(); };
const signedOutBeforeTools = signedOut;
signedOut = () => { signedOutBeforeTools(); toolsReady = false; hiddenIds = new Set(); editing = null; if ($('editBar')) $('editBar').hidden = true; };
if (me) loadTools();
