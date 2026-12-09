// ---------- voice calls (added on top of the earlier files) ----------
// Free STUN servers help two phones find each other. A paid relay (TURN) is not used.
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
let RING_MS = 45000;
let call = null, callsReady = false, callPrivacy = 'friends', callHistory = [];
const stash = {}; // signals that arrive while a call is still ringing
const PHONE = 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z';
PAGES.push('calls');

// ----- ring tones (made with the browser, no sound files) -----
let ringTimer = null;
function tone(freq, at, len) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + at;
    o.frequency.value = freq; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + len + 0.02);
  } catch {}
}
function ring(kind) {
  stopRing();
  const once = () => {
    if (kind === 'in') { tone(523, 0, 0.35); tone(659, 0.4, 0.35); tone(523, 0.9, 0.35); if (navigator.vibrate) navigator.vibrate([350, 150, 350]); }
    else tone(425, 0, 1);
  };
  once();
  ringTimer = setInterval(once, kind === 'in' ? 2000 : 3000);
}
function stopRing() { clearInterval(ringTimer); ringTimer = null; if (navigator.vibrate) navigator.vibrate(0); }

// ----- the call screen -----
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function paintCall() {
  $('callScreen').hidden = !call;
  if (!call) return;
  fill('callAvatar', avatar(call.other, 'xl'));
  $('callName').textContent = call.other.display_name;
  const text = { incoming: 'Incoming voice call', ringing: 'Ringing...', connecting: 'Connecting...', active: 'Connected', reconnecting: 'Reconnecting...' }[call.state];
  $('callState').textContent = text;
  $('callTime').textContent = call.state === 'active' || call.state === 'reconnecting' ? clock(Math.round((Date.now() - call.startedAt) / 1000)) : '';
  const incoming = call.state === 'incoming';
  $('callAccept').hidden = $('callDecline').hidden = !incoming;
  $('callMute').hidden = $('callEnd').hidden = incoming;
  $('callSpeaker').hidden = incoming || !speakerOptions.length;
  $('callMute').classList.toggle('on', !!call.muted);
  $('callMute').firstChild.textContent = call.muted ? '🔇' : '🎤';
}
setInterval(() => { if (call && call.state === 'active') paintCall(); }, 1000);

function stopStream(stream) { if (stream) stream.getTracks().forEach(t => t.stop()); }
function teardown(message, bad) {
  if (!call) return;
  const old = call;
  call = null;
  stopRing();
  clearTimeout(old.timer); clearTimeout(old.connectTimer); clearTimeout(old.dropTimer);
  if (old.pc) { old.pc.onconnectionstatechange = old.pc.onicecandidate = old.pc.ontrack = null; old.pc.close(); }
  stopStream(old.stream);
  $('remoteAudio').srcObject = null;
  delete stash[old.id];
  paintCall();
  if (message) say(message, bad);
  loadCalls();
  header();
}

// ----- connecting the two phones -----
async function microphone() {
  if (!navigator.mediaDevices || !window.RTCPeerConnection) { say('Calls are not supported in this browser.', true); return null; }
  try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (error) {
    say(error.name === 'NotAllowedError' ? 'Microphone is blocked. Tap the lock icon next to the address, allow the microphone, then try again.' : 'No microphone was found.', true);
    return null;
  }
}
function makePeer(c) {
  const pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: 'max-bundle', iceCandidatePoolSize: 2 });
  c.pc = pc;
  c.queue = [];
  c.stream.getTracks().forEach(t => pc.addTrack(t, c.stream));
  pc.onicecandidate = e => { if (e.candidate) db.rpc('send_signal', { call_id: c.id, signal_kind: 'ice', body: e.candidate.toJSON() }).then(); };
  pc.ontrack = e => { $('remoteAudio').srcObject = e.streams[0]; $('remoteAudio').play().catch(() => {}); };
  pc.onconnectionstatechange = () => {
    if (call !== c) return;
    clearTimeout(c.dropTimer);
    if (pc.connectionState === 'connected') {
      clearTimeout(c.connectTimer);
      if (c.state !== 'active') { c.state = 'active'; c.startedAt = c.startedAt || Date.now(); }
      else c.state = 'active';
      stopRing();
      paintCall();
    } else if (pc.connectionState === 'disconnected') {
      c.state = 'reconnecting'; paintCall();
      c.dropTimer = setTimeout(() => hangup('The connection was lost.'), 10000);
    } else if (pc.connectionState === 'failed') {
      hangup('The call could not connect. Your network may be blocking calls.', true);
    }
  };
  return pc;
}
async function takeSignal(c, row) {
  const pc = c.pc;
  try {
    if (row.kind === 'ice') {
      if (pc.remoteDescription) await pc.addIceCandidate(row.payload); else c.queue.push(row.payload);
      return;
    }
    await pc.setRemoteDescription(row.payload);
    for (const candidate of c.queue.splice(0)) await pc.addIceCandidate(candidate).catch(() => {});
    if (row.kind === 'offer') {
      await pc.setLocalDescription(await pc.createAnswer());
      await db.rpc('send_signal', { call_id: c.id, signal_kind: 'answer', body: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
    }
  } catch { /* a late or repeated signal is harmless */ }
}
function handleSignal(row) {
  if (!row || row.recipient !== me) return;
  if (call && call.id === row.call_id && call.pc) return takeSignal(call, row);
  (stash[row.call_id] = stash[row.call_id] || []).push(row);
}

async function startCall(p) {
  if (call) return say('You are already on a call.', true);
  if (!callsReady) return say('Calls are not switched on yet.', true);
  const stream = await microphone();
  if (!stream) return;
  const { data, error } = await db.rpc('start_call', { to_id: p.id, call_kind: 'voice' });
  if (error) {
    stopStream(stream);
    if (/busy/i.test(error.message)) return say(p.display_name + ' is on another call.', true);
    if (/not taking calls/i.test(error.message)) return say(p.display_name + ' is not accepting calls.', true);
    return fail(error);
  }
  const c = call = { id: data.id, other: p, outgoing: true, state: 'ringing', stream, muted: false };
  paintCall(); header();
  ring('out');
  c.timer = setTimeout(() => hangup(p.display_name + ' did not answer.'), RING_MS);
  const pc = makePeer(c);
  await pc.setLocalDescription(await pc.createOffer());
  db.rpc('send_signal', { call_id: c.id, signal_kind: 'offer', body: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } }).then();
}
function showIncoming(row, other) {
  if (call) { db.rpc('answer_call', { call_id: row.id, accept: false }).then(); return; }
  call = { id: row.id, other, outgoing: false, state: 'incoming', muted: false };
  call.timer = setTimeout(() => { if (call && call.id === row.id && call.state === 'incoming') teardown('Missed call from ' + other.display_name); }, 60000);
  paintCall(); header();
  ring('in');
  if (document.hidden) say('Incoming call from ' + other.display_name);
}
async function acceptCall() {
  const c = call;
  if (!c || c.state !== 'incoming') return;
  c.state = 'connecting'; stopRing(); paintCall();
  c.stream = await microphone();
  if (!c.stream) { db.rpc('answer_call', { call_id: c.id, accept: false }).then(); return teardown(); }
  const { error } = await db.rpc('answer_call', { call_id: c.id, accept: true });
  if (error) { stopStream(c.stream); c.stream = null; return teardown('This call is no longer available.', true); }
  c.connectTimer = setTimeout(() => hangup('The call could not connect. Your network may be blocking calls.', true), 25000);
  makePeer(c);
  const saved = await db.from('call_signals').select('*').eq('call_id', c.id).order('id', { ascending: true });
  const rows = [...(stash[c.id] || []), ...(saved.data || [])];
  const seen = new Set(), ordered = [];
  rows.forEach(r => { const key = JSON.stringify(r.payload) + r.kind; if (!seen.has(key)) { seen.add(key); ordered.push(r); } });
  ordered.sort((a, b) => (a.kind === 'offer' ? -1 : 0) - (b.kind === 'offer' ? -1 : 0));
  delete stash[c.id];
  for (const row of ordered) await takeSignal(c, row);
}
async function hangup(message, bad) {
  const c = call;
  if (!c) return;
  const ringing = c.state === 'incoming';
  teardown(message, bad);
  db.rpc(ringing ? 'answer_call' : 'end_call', ringing ? { call_id: c.id, accept: false } : { call_id: c.id }).then();
}
$('callAccept').onclick = acceptCall;
$('callDecline').onclick = () => hangup();
$('callEnd').onclick = () => hangup();
$('callMute').onclick = () => {
  if (!call || !call.stream) return;
  call.muted = !call.muted;
  call.stream.getAudioTracks().forEach(t => t.enabled = !call.muted);
  paintCall();
};

// speaker choice: only shown where the browser allows choosing an output (most Android phones play calls through the loudspeaker already)
let speakerOptions = [], speakerAt = 0;
async function findSpeakers() {
  try {
    if (!('setSinkId' in HTMLMediaElement.prototype)) return;
    speakerOptions = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput');
  } catch { speakerOptions = []; }
}
$('callSpeaker').onclick = async () => {
  if (!speakerOptions.length) return;
  speakerAt = (speakerAt + 1) % speakerOptions.length;
  try { await $('remoteAudio').setSinkId(speakerOptions[speakerAt].deviceId); say('Sound: ' + (speakerOptions[speakerAt].label || 'speaker ' + (speakerAt + 1))); }
  catch { say('Could not change the speaker.', true); }
};

// ----- messages from the server about calls -----
function onCallRow(change) {
  const row = change.new;
  if (!row || !row.id) return;
  const otherId = row.caller === me ? row.callee : row.caller;
  const other = (friends || []).find(p => p.id === otherId);
  if (!other) return;
  if (change.eventType === 'INSERT' && row.callee === me && row.status === 'ringing') return showIncoming(row, other);
  if (change.eventType !== 'UPDATE') return;
  if (!call || call.id !== row.id) { if (row.status === 'missed' && row.callee === me) { say('Missed call from ' + other.display_name); loadCalls(); } return; }
  if (row.status === 'accepted' && call.outgoing && call.state === 'ringing') {
    call.state = 'connecting'; clearTimeout(call.timer); stopRing(); paintCall();
    call.connectTimer = setTimeout(() => hangup('The call could not connect. Your network may be blocking calls.', true), 25000);
  } else if (row.status === 'declined') teardown(other.display_name + ' declined the call.');
  else if (row.status === 'missed') teardown(call.outgoing ? other.display_name + ' did not answer.' : 'Missed call from ' + other.display_name);
  else if (row.status === 'ended') teardown('Call ended.');
}
async function checkCalls() { // a call that rang while the app was closed or busy
  if (!me || !callsReady) return;
  await loadCalls();
  const open = callHistory.find(c => c.status === 'accepted');
  if (open && !call) db.rpc('end_call', { call_id: open.id }).then(); // clean up a call that never closed
  const ringingNow = callHistory.find(c => !c.outgoing && c.status === 'ringing' && Date.now() - new Date(c.created_at) < 40000);
  const other = ringingNow && (friends || []).find(p => p.id === ringingNow.other_id);
  if (ringingNow && other && !call) showIncoming(ringingNow, other);
}

// ----- call history and missed calls -----
async function loadCalls() {
  if (!me) return;
  const { data, error } = await db.rpc('my_calls');
  if (error || !data) return;
  callHistory = data;
  paintCalls();
  paintMissed();
}
const seenAt = () => +keep1('callsSeenAt', '0');
function callLine(c) {
  const kind = c.outgoing ? 'Outgoing' : 'Incoming';
  if (c.status === 'missed') return c.outgoing ? 'Outgoing · No answer' : 'Missed';
  if (c.status === 'declined') return kind + ' · Declined';
  if (c.status === 'ended' && c.seconds) return kind + ' · ' + clock(c.seconds);
  return kind;
}
function paintCalls() {
  const live = id => (friends || []).find(p => p.id === id && p.status === 'friend');
  fill('callList', ...(callHistory.length ? callHistory.map(c => {
    const missed = !c.outgoing && c.status === 'missed', friendNow = live(c.other_id);
    const row = h('div', { class: 'row' }, h('span', { class: 'emoji-dot call-ico' + (missed ? ' missed' : '') }, missed ? '↙' : c.outgoing ? '↗' : '↙'),
      h('div', { class: 'grow' }, h('strong', { class: 'line' + (missed ? ' bad' : ''), style: 'display:block' }, c.other_name), h('div', { class: 'sub line' }, callLine(c))),
      h('span', { class: 'sub' }, when(c.created_at)),
      friendNow ? h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Call ' + c.other_name, onclick: () => startCall(friendNow) }, icon(PHONE)) : null);
    return row;
  }) : [empty('No calls yet', 'Your voice calls will be listed here.')]));
}
function paintMissed() {
  const box = $('alertList');
  if (!box || !callsReady) return;
  box.querySelectorAll('.missed-block').forEach(n => n.remove());
  const missed = callHistory.filter(c => !c.outgoing && c.status === 'missed' && new Date(c.created_at) > seenAt());
  if (!missed.length) return;
  const block = h('div', { class: 'missed-block' }, h('h2', null, 'Missed calls'), ...missed.slice(0, 5).map(c =>
    clickable(h('div', { class: 'row new' }, h('span', { class: 'emoji-dot call-ico missed' }, '↙'),
      h('div', { class: 'grow' }, h('strong', { style: 'display:block' }, 'Missed call from ' + c.other_name), h('div', { class: 'sub' }, when(c.created_at))),
      h('span', { class: 'sub' }, '›')), () => go('calls'))));
  box.prepend(block);
  box.querySelectorAll('.empty').forEach(n => n.remove());
}
const renderBase = render;
render = () => { renderBase(); paintMissed(); if (tab === 'calls') paintCalls(); };
const showPageBase = showPage;
showPage = id => {
  showPageBase(id);
  if (id === 'calls') { loadCalls(); put1('callsSeenAt', String(Date.now())); }
};

// ----- buttons and settings -----
$('callBtn').onclick = () => friend && startCall(friend);
$('personCall').onclick = () => viewing && startCall(viewing);
const headerBase = header;
header = () => {
  headerBase();
  $('callBtn').hidden = !callsReady || !friend || blocked.has(friend.id) || !!call;
};
const paintPersonBase = paintPerson;
paintPerson = () => { paintPersonBase(); $('personCall').hidden = !callsReady || !viewing || blocked.has(viewing.id) || !!call; };
$('callPrivacy').onchange = async () => {
  const { error } = await db.rpc('set_call_privacy', { choice: $('callPrivacy').value });
  if (error) { fail(error); $('callPrivacy').value = callPrivacy; return; }
  callPrivacy = $('callPrivacy').value;
  say(callPrivacy === 'nobody' ? 'Nobody can call you now.' : 'Friends can call you.');
};
async function loadCallSettings() {
  const session = epoch;
  const { data, error } = await db.rpc('my_call_privacy');
  if (session !== epoch) return;
  callsReady = !error && typeof data === 'string';
  if (callsReady) { callPrivacy = data; $('callPrivacy').value = data; }
  $('callPrivacy').disabled = !callsReady;
  $('callNote').hidden = callsReady;
  header();
  paintPerson();
  findSpeakers();
  checkCalls();
}
const connectCalls = connect;
connect = token => {
  connectCalls(token);
  channels.push(
    db.channel('my-calls').on('postgres_changes', { event: '*', schema: 'public', table: 'calls' }, onCallRow).subscribe(),
    db.channel('my-signals').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_signals' }, change => handleSignal(change.new)).subscribe());
  loadCallSettings();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkCalls(); });
const signedOutCalls = signedOut;
signedOut = () => {
  if (call) { const id = call.id, ringing = call.state === 'incoming'; db.rpc(ringing ? 'answer_call' : 'end_call', ringing ? { call_id: id, accept: false } : { call_id: id }).then(); teardown(); }
  signedOutCalls();
  callsReady = false; callHistory = [];
  fill('callList');
  paintCall();
};
if (me) loadCallSettings(); // in case the session started before this file loaded
