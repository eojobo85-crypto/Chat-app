// ---------- photos, videos, files, and missed calls on Home (added on top) ----------
const MAX_FILE = 25 * 1024 * 1024;
let mediaReady = false;
const fileUrls = new Map(); // path -> { url, at }

// ----- the attach menu -----
function chooseFile(accept, capture, many) {
  const input = $('fileInput');
  input.value = '';
  input.accept = accept;
  input.multiple = !!many;
  if (capture) input.setAttribute('capture', capture); else input.removeAttribute('capture');
  input.click();
}
$('attachBtn').onclick = () => {
  if (!friend) return;
  const item = (label, action) => h('button', { type: 'button', class: 'btn ghost', onclick: () => { closeSheet(); action(); } }, label);
  openSheet(h('h2', { style: 'margin-top:0' }, 'Send to ' + friend.display_name),
    item('🖼️  Photo or video from gallery', () => chooseFile('image/*,video/*', null, true)),
    item('📷  Take a photo', () => chooseFile('image/*', 'environment')),
    item('🎥  Record a video', () => chooseFile('video/*', 'environment')),
    item('📎  File or document', () => chooseFile('*/*', null, true)),
    item('🎁  Send a gift', () => $('chatGift').onclick()));
};
$('fileInput').onchange = async () => {
  const to = friend;
  const files = [...$('fileInput').files];
  $('fileInput').value = '';
  if (!to) return;
  for (const file of files.slice(0, 10)) await sendMedia(file, to);
};
const recUIBase = recUI;
// the gift button moves into the attach menu once file sending is switched on
function sideButtons(recording) {
  $('chatGift').hidden = recording || mediaReady;
  $('attachBtn').hidden = recording || !mediaReady;
}
recUI = on => { recUIBase(on); sideButtons(on); };

// ----- preparing and sending -----
const kindOf = file => file.type.startsWith('image/') && file.type !== 'image/svg+xml' ? 'image' : file.type.startsWith('video/') ? 'video' : 'file';
async function shrink(file) { // phone photos are big; a smaller copy sends much faster
  if (file.type === 'image/gif' || file.size < 300 * 1024) return file;
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
    const canvas = h('canvas', { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) });
    canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(ok => canvas.toBlob(ok, 'image/jpeg', 0.82));
    return blob && blob.size < file.size ? blob : file;
  } catch { return file; }
}
async function sendMedia(file, to) {
  if (!mediaReady) return say('Sending files is not switched on yet.', true);
  const kind = kindOf(file);
  if (!file.type) return say('This kind of file cannot be sent.', true);
  const blob = kind === 'image' ? await shrink(file) : file;
  if (blob.size > MAX_FILE) return say((file.name || 'This file') + ' is too large. The limit is 25 MB.', true);
  const id = crypto.randomUUID();
  const ext = (/\.([a-z0-9]{1,8})$/i.exec(file.name || '') || [, kind === 'image' ? 'jpg' : kind === 'video' ? 'mp4' : 'bin'])[1].toLowerCase();
  const type = blob.type || file.type;
  const name = kind === 'file' ? file.name : kind === 'image' ? 'Photo' : file.name || 'Video';
  const m = { sender: me, recipient: to.id, body: kind === 'image' ? '📷 Photo' : kind === 'video' ? '🎥 Video' : '📎 ' + name,
    media_path: me + '/' + id + '.' + ext, media_kind: kind, media_name: name, media_size: blob.size, mime: type,
    client_id: id, created_at: new Date().toISOString(), blob, localUrl: URL.createObjectURL(blob) };
  messages.set(m.client_id + me, m);
  deliverMedia(m);
}
async function deliverMedia(m) {
  m.failed = false;
  draw(true);
  let error = null;
  const up = await db.storage.from('media').upload(m.media_path, m.blob, { contentType: m.mime });
  if (up.error && !/exist|duplicate/i.test(up.error.message)) error = up.error;
  else {
    const reply = await db.rpc('send_media', { to_id: m.recipient, path: m.media_path, kind: m.media_kind,
      file_name: m.media_name, file_size: m.media_size, client_id: m.client_id });
    if (reply.error) error = reply.error; else keep(reply.data);
  }
  if (!me) return;
  if (error) {
    m.failed = true;
    say(/mime|type/i.test(error.message) ? 'This kind of file cannot be sent.' : /size|large|exceed/i.test(error.message) ? 'This file is too large. The limit is 25 MB.' : 'File was not sent. Tap it to try again.', true);
  }
  draw(true);
}
const deliverBeforeMedia = deliver;
deliver = m => m.media_path ? deliverMedia(m) : deliverBeforeMedia(m);

// ----- showing files in the chat -----
async function fileUrl(m) {
  if (m.localUrl) return m.localUrl;
  const hit = fileUrls.get(m.media_path);
  if (hit && Date.now() - hit.at < 50 * 60000) return hit.url;
  const { data, error } = await db.storage.from('media').createSignedUrl(m.media_path, 3600);
  if (error) throw error;
  fileUrls.set(m.media_path, { url: data.signedUrl, at: Date.now() });
  return data.signedUrl;
}
const cachedUrl = m => m.localUrl || (fileUrls.get(m.media_path) || {}).url;
const sizeText = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
function openViewer(m) {
  fileUrl(m).then(url => { $('viewerImg').src = url; $('viewer').hidden = false; }).catch(() => say('Could not open this photo.', true));
}
$('viewerClose').onclick = () => { $('viewer').hidden = true; $('viewerImg').removeAttribute('src'); };
async function saveFile(m) {
  try {
    const blob = m.blob || await (await fetch(await fileUrl(m))).blob();
    const link = h('a', { href: URL.createObjectURL(blob), download: m.media_name || 'file' });
    document.body.append(link);
    link.click();
    link.remove();
  } catch { say('Could not download. Check your internet.', true); }
}
function mediaNode(m) {
  if (m.media_kind === 'image') {
    const img = h('img', { class: 'media-img', alt: m.media_name || 'Photo' });
    const url = cachedUrl(m);
    if (url) img.src = url; else fileUrl(m).then(u => img.src = u).catch(() => img.replaceWith(h('span', { class: 'sub' }, 'Photo could not load')));
    img.onclick = e => { e.stopPropagation(); openViewer(m); };
    return img;
  }
  if (m.media_kind === 'video') {
    const video = h('video', { class: 'media-img', controls: '', playsinline: '', preload: 'metadata' });
    const url = cachedUrl(m);
    if (url) video.src = url; else fileUrl(m).then(u => video.src = u).catch(() => video.replaceWith(h('span', { class: 'sub' }, 'Video could not load')));
    video.onclick = e => e.stopPropagation();
    return video;
  }
  const save = h('button', { type: 'button', class: 'vn-play', 'aria-label': 'Download ' + (m.media_name || 'file') }, '⬇');
  save.onclick = e => { e.stopPropagation(); saveFile(m); };
  return h('div', { class: 'filebox' }, h('span', { class: 'file-ico' }, '📄'),
    h('div', { class: 'grow' }, h('strong', { class: 'line', style: 'display:block' }, m.media_name || 'File'), h('span', { class: 'sub' }, sizeText(m.media_size || 0))), save);
}
// same chat drawing as before, now with photos, videos and files (this replaces the earlier version)
function draw(toBottom) {
  if (!friend) return;
  const thread = $('thread');
  const atBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 80;
  const rows = [...messages.values()]
    .filter(m => (m.sender === me ? m.recipient : m.sender) === friend.id)
    .sort((a, b) => (a.id || Infinity) - (b.id || Infinity));
  const signature = friend.id + rows.map(m => [m.client_id, m.id, !!m.delivered_at, !!m.read_at, !!m.failed].join()).join('|');
  if (signature === drawn && !toBottom) return;
  drawn = signature;
  let day = '';
  const nodes = [];
  rows.forEach(m => {
    const date = new Date(m.created_at);
    if (date.toDateString() !== day) {
      day = date.toDateString();
      nodes.push(h('div', { class: 'day' }, date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })));
    }
    const mine = m.sender === me;
    const meta = h('small', null, date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    if (mine) {
      meta.append(h('span', { class: m.read_at ? 'read' : '' },
        m.failed ? '  Not sent. Tap to retry' : !m.id ? '  Sending' : m.read_at ? '  ✓✓ Read' : m.delivered_at ? '  ✓✓ Delivered' : '  ✓ Sent'));
    }
    const content = m.media_path ? [mediaNode(m), meta] : m.audio_path ? [voiceNode(m), meta]
      : m.gift ? [h('span', { class: 'art' }, giftInfo(m.gift)[2]), h('strong', null, giftInfo(m.gift)[1]), meta] : [m.body, meta];
    const bubble = h('div', { class: 'bubble' + (mine ? ' mine' : '') + (m.failed ? ' failed' : '') + (m.gift ? ' present' : '') + (m.audio_path ? ' voice' : '') + (m.media_path ? ' media' : '') }, ...content);
    if (m.failed) bubble.onclick = () => deliver(m);
    nodes.push(bubble);
  });
  thread.replaceChildren(...(nodes.length ? nodes : [empty('Say hello', 'Send your first message to ' + friend.display_name + '.')]));
  if (toBottom || atBottom) thread.scrollTop = thread.scrollHeight;
  vnUI();
}

// ----- missed calls, grouped by person (Home and Notifications) -----
const seenMap = () => { try { return JSON.parse(keep1('missedSeen', '{}')); } catch { return {}; } };
function missedGroups() {
  const all = +keep1('callsSeenAt', '0'), map = seenMap(), out = {};
  callHistory.filter(c => !c.outgoing && c.status === 'missed').forEach(c => {
    if (new Date(c.created_at) <= Math.max(all, map[c.other_id] || 0)) return;
    const g = out[c.other_id] = out[c.other_id] || { id: c.other_id, name: c.other_name, count: 0, last: c.created_at };
    g.count++;
    if (c.created_at > g.last) g.last = c.created_at;
  });
  return Object.values(out).sort((a, b) => b.last.localeCompare(a.last));
}
function missedRow(g) {
  const who = (friends || []).find(p => p.id === g.id && p.status === 'friend');
  const row = h('div', { class: 'row new' }, h('span', { class: 'emoji-dot call-ico missed' }, '↙'),
    h('div', { class: 'grow' }, h('strong', { class: 'line', style: 'display:block' }, g.name),
      h('div', { class: 'sub' }, 'Called ' + (g.count === 1 ? 'once' : g.count + ' times') + ' · last ' + when(g.last))),
    who ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Call ' + g.name, onclick: e => { e.stopPropagation(); startCall(who); } }, icon(PHONE)) : null);
  return who ? clickable(row, () => openChat(who)) : row;
}
function paintMissed() {
  if (!callsReady) return;
  const groups = missedGroups();
  document.querySelectorAll('.missed-block').forEach(n => n.remove());
  fill('missedHome');
  if (!groups.length) return;
  const clear = h('button', { type: 'button', onclick: () => { put1('callsSeenAt', String(Date.now())); paintMissed(); } }, 'Clear');
  $('missedHome').append(h('h2', null, 'Missed Calls', clear), ...groups.slice(0, 4).map(missedRow));
  $('alertList').prepend(h('div', { class: 'missed-block' }, h('h2', null, 'Missed calls'), ...groups.map(missedRow)));
  $('alertList').querySelectorAll('.empty').forEach(n => n.remove());
}
const openChatBeforeMissed = openChat;
openChat = p => { const map = seenMap(); map[p.id] = Date.now(); put1('missedSeen', JSON.stringify(map)); openChatBeforeMissed(p); paintMissed(); };

// ----- start and sign-out -----
async function loadMediaSetting() {
  const session = epoch;
  const { data, error } = await db.rpc('media_ready');
  if (session !== epoch) return;
  mediaReady = !error && data === true;
  sideButtons(false);
}
const connectBeforeMedia = connect;
connect = token => { connectBeforeMedia(token); loadMediaSetting(); };
const signedOutBeforeMedia = signedOut;
signedOut = () => { signedOutBeforeMedia(); mediaReady = false; fileUrls.clear(); fill('missedHome'); $('viewer').hidden = true; };
if (me) loadMediaSetting(); // in case the session started before this file loaded
