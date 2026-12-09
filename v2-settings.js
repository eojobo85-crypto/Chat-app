// ---------- privacy, blocking, sounds, chat look, recovery code (added on top) ----------
let settings = { show_online: true, show_last_seen: true, profile_visible: 'friends' };
let settingsReady = false, blocked = new Set(), blockedList = [];
const lastSeen = {};
const keep1 = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const put1 = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

async function loadSettings() {
  const session = epoch;
  const [s, b] = await Promise.all([db.rpc('my_settings'), db.rpc('my_blocks')]);
  if (session !== epoch) return;
  if (!s.error && s.data && s.data[0]) { settings = s.data[0]; settingsReady = true; setPref('showOnline', true); }
  if (!b.error && b.data) { blockedList = b.data; blocked = new Set(b.data.map(x => x.id)); }
  paintSettings();
  header();
}
function paintSettings() {
  $('privacyNote').hidden = settingsReady;
  $('showOnline').checked = settingsReady ? settings.show_online : pref('showOnline');
  $('showLastSeen').checked = settings.show_last_seen;
  $('profileVisible').value = settings.profile_visible;
  ['showLastSeen', 'profileVisible'].forEach(id => $(id).disabled = !settingsReady);
  $('prefsState').textContent = $('showOnline').checked ? '🟢 Online' : 'Online status hidden';
  $('notifyMsg').checked = pref('notifyMsg');
  $('soundOn').checked = pref('sound');
  $('blockCount').textContent = blockedList.length || '';
  fill('blockedList', ...(blockedList.length ? blockedList.map(p => h('div', { class: 'row' }, avatar(p),
    h('div', { class: 'grow' }, h('strong', { class: 'line', style: 'display:block' }, p.display_name), h('div', { class: 'sub' }, pretty(p.app_number))),
    button('Unblock', 'ghost', () => setBlock(p, false)))) : [h('div', { class: 'sub' }, 'You have not blocked anyone.')]));
  const bg = keep1('chatBg', '0'), size = keep1('chatSize', 'm');
  $('chat').dataset.bg = bg;
  $('chat').dataset.size = size;
  fill('bgChips', ...[['0', 'Purple night'], ['1', 'Deep black'], ['2', 'Violet glow'], ['3', 'Midnight blue']].map(([id, label]) =>
    h('button', { type: 'button', class: bg === id ? 'active' : '', onclick: () => { put1('chatBg', id); paintSettings(); } }, label)));
  fill('sizeChips', ...[['s', 'Small'], ['m', 'Normal'], ['l', 'Large']].map(([id, label]) =>
    h('button', { type: 'button', class: size === id ? 'active' : '', onclick: () => { put1('chatSize', id); paintSettings(); } }, label)));
}
async function saveSettings(patch) {
  const next = { ...settings, ...patch };
  const { error } = await db.rpc('save_settings', { p_online: next.show_online, p_last_seen: next.show_last_seen, p_profile: next.profile_visible });
  if (error) { fail(error); paintSettings(); return false; }
  settings = next;
  paintSettings();
  say('Saved.');
  return true;
}
const onlineLocal = $('showOnline').onchange;
$('showOnline').onchange = () => settingsReady ? saveSettings({ show_online: $('showOnline').checked }) : onlineLocal();
$('showLastSeen').onchange = () => saveSettings({ show_last_seen: $('showLastSeen').checked });
$('profileVisible').onchange = () => saveSettings({ profile_visible: $('profileVisible').value });
$('notifyMsg').onchange = () => { setPref('notifyMsg', $('notifyMsg').checked); say($('notifyMsg').checked ? 'Message alerts on.' : 'Message alerts off.'); };
$('soundOn').onchange = () => { setPref('sound', $('soundOn').checked); if ($('soundOn').checked) beep(true); say($('soundOn').checked ? 'Sounds on.' : 'Sounds off.'); };

// ---------- blocking ----------
async function setBlock(p, on) {
  const { error } = await db.rpc(on ? 'block_user' : 'unblock_user', { target: p.id });
  if (error) return fail(error);
  closeSheet();
  const list = await db.rpc('my_blocks');
  if (!list.error) { blockedList = list.data; blocked = new Set(list.data.map(x => x.id)); }
  else on ? blocked.add(p.id) : blocked.delete(p.id);
  say(on ? p.display_name + ' is blocked.' : p.display_name + ' is unblocked.');
  paintSettings();
  paintPerson();
  header();
}
$('personBlock').onclick = () => {
  const p = viewing;
  if (blocked.has(p.id)) return setBlock(p, false);
  const yes = h('button', { class: 'btn danger', type: 'button', onclick: () => setBlock(p, true) }, 'Block ' + p.display_name);
  openSheet(h('h2', { style: 'margin-top:0' }, 'Block ' + p.display_name + '?'),
    h('p', { class: 'sub' }, 'They will not be able to message you, send gifts or see when you are online. They are not told. You can unblock them any time in Settings.'), yes);
};
function paintPerson() {
  if (!viewing) return;
  $('personBlock').textContent = blocked.has(viewing.id) ? 'Unblock ' + viewing.display_name : 'Block';
  const seen = lastSeen[viewing.id];
  if (blocked.has(viewing.id)) $('personState').textContent = 'Blocked';
  else if (known.has(viewing.id) && !online.has(viewing.id)) $('personState').textContent = seen ? lastSeenText(seen) : 'Offline';
}
const openPersonBase = openPerson;
openPerson = p => { openPersonBase(p); paintPerson(); loadLastSeen(p).then(paintPerson); };

// ---------- last seen and the chat header ----------
function lastSeenText(iso) {
  const d = new Date(iso), time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  return 'Last seen ' + (days <= 0 ? 'today at ' + time : days === 1 ? 'yesterday at ' + time : d.toLocaleDateString([], { day: 'numeric', month: 'short' }));
}
async function loadLastSeen(p) {
  const { data, error } = await db.rpc('last_seen', { friend_id: p.id });
  if (error) return;
  lastSeen[p.id] = data;
  header();
}
function header() {
  if (!friend) return;
  const typing = Date.now() < typingUntil, block = blocked.has(friend.id);
  $('chatState').textContent = block ? 'Blocked' : !navigator.onLine ? 'Waiting for network' : typing ? 'typing...'
    : online.has(friend.id) ? 'Online' : !live ? 'Connecting...'
    : known.has(friend.id) ? (lastSeen[friend.id] ? lastSeenText(lastSeen[friend.id]) : 'Offline') : '';
  $('sendForm').hidden = block;
  $('blockedNote').hidden = !block;
  fill('chatAvatar', avatar(friend));
}
const openChatBase = openChat;
openChat = p => { openChatBase(p); $('emojiPanel').hidden = true; swapButtons(); loadLastSeen(p); };
setInterval(() => { if (friend && !online.has(friend.id)) loadLastSeen(friend); }, 30000);

// ---------- sound and in-app alerts for new messages ----------
let audioCtx = null;
document.addEventListener('pointerdown', () => {
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch {}
}, { once: true });
function beep(force) {
  if (!force && !pref('sound')) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [[880, 0], [1175, 0.12]].forEach(([freq, at]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + at;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + 0.2);
    });
  } catch {}
}
const keepBase = keep;
keep = m => {
  const fresh = !messages.has(m.client_id + m.sender);
  keepBase(m);
  if (!fresh || m.recipient !== me || m.read_at || Date.now() - new Date(m.created_at) > 20000) return;
  beep();
  if (friend && friend.id === m.sender && !document.hidden) return;
  if (pref('notifyMsg')) {
    const who = (friends || []).find(p => p.id === m.sender);
    say((who ? who.display_name + ': ' : '') + m.body);
  }
};

// ---------- new recovery code ----------
$('rcForm').onsubmit = async e => {
  e.preventDefault();
  const pass = $('rcPass').value;
  if (!pass) return say('Enter your password first.', true);
  $('rcBtn').disabled = true;
  const check = await db.auth.signInWithPassword({ email: emailFor(profile.username), password: pass });
  if (check.error) {
    say(/invalid login/i.test(check.error.message) ? 'Your password is wrong.' : check.error.message, true);
  } else {
    const { data, error } = await db.rpc('new_recovery_code');
    if (error) fail(error);
    else { $('rcCode').textContent = data.match(/.{1,4}/g).join('-'); $('rcBox').hidden = false; $('rcPass').value = ''; }
  }
  $('rcBtn').disabled = false;
};
$('rcCopy').onclick = () => copy($('rcCode').textContent, 'Code copied.');
$('rcHide').onclick = () => { $('rcCode').textContent = ''; $('rcBox').hidden = true; };

// ---------- start and sign-out ----------
const connectBase = connect;
connect = token => { connectBase(token); loadSettings(); };
const signedOutBase = signedOut;
signedOut = () => {
  signedOutBase();
  settingsReady = false;
  settings = { show_online: true, show_last_seen: true, profile_visible: 'friends' };
  blocked = new Set(); blockedList = [];
  Object.keys(lastSeen).forEach(k => delete lastSeen[k]);
  if (playing) { playing.audio.pause(); playing = null; }
  if (rec) { holding = false; stopRec(false); }
  $('rcCode').textContent = ''; $('rcBox').hidden = true; $('rcForm').reset();
  $('emojiPanel').hidden = true;
  paintSettings();
};
paintSettings();
if (me) loadSettings(); // in case the session started before this file loaded
