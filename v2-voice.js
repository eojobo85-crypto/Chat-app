// ---------- voice notes, emojis, message box (added on top of the earlier files) ----------
const VOICE_MAX = 120000;
const mmss = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const micSupported = !!(navigator.mediaDevices && window.MediaRecorder);
let rec = null, holding = false, startX = 0, wantCancel = false;
const voiceCache = new Map();
let playing = null, loadingKey = null;

function pickType() {
  for (const t of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']) if (MediaRecorder.isTypeSupported(t)) return t;
  return '';
}
function swapButtons() {
  const typed = $('text').value.trim().length > 0;
  $('sendBtn').hidden = !typed;
  $('micBtn').hidden = typed || !micSupported;
}
function recUI(on) {
  $('recBar').hidden = !on;
  $('text').hidden = on;
  $('chatGift').hidden = $('emojiBtn').hidden = on;
  $('recBar').classList.remove('cancel');
  $('micBtn').classList.toggle('live', on);
  if (on) $('emojiPanel').hidden = true;
}
async function startRec() {
  if (!micSupported) return say('Voice notes are not supported in this browser.', true);
  if (!friend || blocked.has(friend.id)) return;
  const to = friend;
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (error) {
    holding = false;
    return say(error.name === 'NotAllowedError' ? 'Microphone is blocked. Tap the lock icon next to the address, allow the microphone, then try again.' : 'No microphone was found.', true);
  }
  if (!holding) { // the first permission question took the finger off the button
    stream.getTracks().forEach(t => t.stop());
    return say('Microphone allowed. Now press and hold the microphone button to record.');
  }
  const type = pickType();
  const recorder = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : {});
  rec = { recorder, stream, to, chunks: [], start: Date.now(), type: recorder.mimeType || type || 'audio/webm' };
  const mine = rec;
  recorder.ondataavailable = e => e.data.size && mine.chunks.push(e.data);
  recorder.start(250);
  recUI(true);
  if (navigator.vibrate) navigator.vibrate(20);
  mine.timer = setInterval(() => {
    const ms = Date.now() - mine.start;
    $('recTime').textContent = mmss(ms);
    if (ms >= VOICE_MAX) { holding = false; stopRec(true); }
  }, 200);
}
function stopRec(send) {
  if (!rec) return;
  const r = rec;
  rec = null;
  clearInterval(r.timer);
  recUI(false);
  const ms = Date.now() - r.start;
  r.recorder.onstop = () => {
    r.stream.getTracks().forEach(t => t.stop());
    if (!send) return;
    if (ms < 800) return say('Hold the microphone button while you speak, then let go to send.');
    sendVoice(new Blob(r.chunks, { type: r.type.split(';')[0] }), ms, r.to);
  };
  try { r.recorder.stop(); } catch { r.stream.getTracks().forEach(t => t.stop()); }
}
$('micBtn').addEventListener('pointerdown', e => {
  e.preventDefault();
  holding = true;
  wantCancel = false;
  startX = e.clientX;
  try { $('micBtn').setPointerCapture(e.pointerId); } catch {}
  startRec();
});
$('micBtn').addEventListener('pointermove', e => {
  if (!rec) return;
  wantCancel = e.clientX - startX < -70;
  $('recBar').classList.toggle('cancel', wantCancel);
});
['pointerup', 'pointercancel'].forEach(type => $('micBtn').addEventListener(type, e => {
  holding = false;
  stopRec(type === 'pointerup' && !wantCancel);
}));
$('micBtn').addEventListener('contextmenu', e => e.preventDefault());
$('micBtn').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') say('Press and hold the microphone button with your finger to record.'); });

function sendVoice(blob, ms, to) {
  const id = crypto.randomUUID();
  const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
  const m = { sender: me, recipient: to.id, body: '🎤 Voice note', audio_path: me + '/' + id + '.' + ext, audio_ms: ms,
    client_id: id, created_at: new Date().toISOString(), blob, localUrl: URL.createObjectURL(blob) };
  messages.set(m.client_id + me, m);
  deliverVoice(m);
}
async function deliverVoice(m) {
  m.failed = false;
  draw(true);
  let error = null;
  const up = await db.storage.from('voice').upload(m.audio_path, m.blob, { contentType: m.blob.type });
  if (up.error && !/exist|duplicate/i.test(up.error.message)) error = up.error;
  else {
    const reply = await db.rpc('send_voice', { to_id: m.recipient, path: m.audio_path, ms: m.audio_ms, client_id: m.client_id });
    if (reply.error) error = reply.error; else keep(reply.data);
  }
  if (!me) return;
  if (error) { m.failed = true; say('Voice note was not sent. Tap it to try again.', true); }
  draw(true);
}
const deliverText = deliver;
deliver = m => m.audio_path ? deliverVoice(m) : deliverText(m);

// ---------- playing voice notes ----------
async function voiceUrl(m) {
  if (m.localUrl) return m.localUrl;
  if (voiceCache.has(m.audio_path)) return voiceCache.get(m.audio_path);
  const { data, error } = await db.storage.from('voice').createSignedUrl(m.audio_path, 300);
  if (error) throw error;
  const reply = await fetch(data.signedUrl);
  if (!reply.ok) throw new Error('download failed');
  const url = URL.createObjectURL(await reply.blob());
  voiceCache.set(m.audio_path, url);
  return url;
}
async function togglePlay(m) {
  const key = m.client_id + m.sender;
  if (playing && playing.key === key) {
    if (playing.audio.paused) playing.audio.play(); else playing.audio.pause();
    return vnUI();
  }
  if (playing) { playing.audio.pause(); playing = null; }
  loadingKey = key;
  vnUI();
  try {
    const audio = new Audio(await voiceUrl(m));
    playing = { key, audio };
    audio.ontimeupdate = audio.onpause = audio.onplay = vnUI;
    audio.onended = () => { playing = null; vnUI(); };
    await audio.play();
  } catch { playing = null; say('Could not play this voice note. Check your internet.', true); }
  loadingKey = null;
  vnUI();
}
function vnUI() {
  document.querySelectorAll('.vn').forEach(node => {
    const key = node.dataset.key, ms = +node.dataset.ms, mine = playing && playing.key === key;
    node.querySelector('.vn-play').textContent = loadingKey === key ? '…' : mine && !playing.audio.paused ? '❚❚' : '▶';
    node.querySelector('.vn-bar i').style.width = mine ? Math.min(100, playing.audio.currentTime * 1000 / ms * 100) + '%' : '0%';
    node.querySelector('.vn-time').textContent = mmss(mine ? playing.audio.currentTime * 1000 : ms);
  });
}
function voiceNode(m) {
  const button = h('button', { type: 'button', class: 'vn-play', 'aria-label': 'Play or pause voice note' }, '▶');
  button.onclick = e => { e.stopPropagation(); togglePlay(m); };
  return h('div', { class: 'vn', 'data-key': m.client_id + m.sender, 'data-ms': m.audio_ms || 1000 },
    button, h('div', { class: 'vn-bar' }, h('i')), h('span', { class: 'vn-time' }, mmss(m.audio_ms || 0)));
}

// same chat drawing as before, with voice note bubbles added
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
    const content = m.audio_path ? [voiceNode(m), meta]
      : m.gift ? [h('span', { class: 'art' }, giftInfo(m.gift)[2]), h('strong', null, giftInfo(m.gift)[1]), meta] : [m.body, meta];
    const bubble = h('div', { class: 'bubble' + (mine ? ' mine' : '') + (m.failed ? ' failed' : '') + (m.gift ? ' present' : '') + (m.audio_path ? ' voice' : '') }, ...content);
    if (m.failed) bubble.onclick = () => deliver(m);
    nodes.push(bubble);
  });
  thread.replaceChildren(...(nodes.length ? nodes : [empty('Say hello', 'Send your first message to ' + friend.display_name + '.')]));
  if (toBottom || atBottom) thread.scrollTop = thread.scrollHeight;
  vnUI();
}

// ---------- emojis ----------
const EMOJIS = '😀 😂 🥰 😍 😘 😊 😎 🤩 😢 😭 😡 😮 🤔 🙄 😴 🤗 👍 👎 👏 🙏 💪 🔥 ✨ 🎉 ❤️ 💜 💔 💯 🌹 🎁 🎂 ☀️ 🌙 ⭐ 🍕 ⚽ 🚗 ✈️ 🌍 😅'.split(' ');
$('emojiPanel').replaceChildren(...EMOJIS.map(e => h('button', { type: 'button', onclick: () => {
  const box = $('text'), at = box.selectionStart ?? box.value.length;
  if (box.value.length + e.length > 2000) return;
  box.value = box.value.slice(0, at) + e + box.value.slice(box.selectionEnd ?? at);
  box.focus();
  box.setSelectionRange(at + e.length, at + e.length);
  box.oninput();
} }, e)));
$('emojiBtn').onclick = () => $('emojiPanel').hidden = !$('emojiPanel').hidden;

const typingInput = $('text').oninput;
$('text').oninput = e => { typingInput(e); swapButtons(); };
$('sendForm').addEventListener('submit', () => { swapButtons(); $('emojiPanel').hidden = true; });
