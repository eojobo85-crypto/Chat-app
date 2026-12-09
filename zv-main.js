
const $ = id => document.getElementById(id);
let toastTimer;
function say(text, bad) {
  clearTimeout(toastTimer);
  $('toast').hidden = !text;
  $('toast').textContent = text || '';
  $('toast').className = bad ? 'bad' : '';
  if (text) toastTimer = setTimeout(() => $('toast').hidden = true, 4000);
}
const fail = error => say(/fetch|network/i.test(error.message) ? 'No connection. Check your internet and try again.' : error.message, true);
const show = id => ['loading', 'welcome', 'auth', 'recovery', 'main'].forEach(s => $(s).hidden = s !== id);

if (!window.supabase) {
  show('auth');
  say('Could not load. Check your internet and refresh the page.', true);
  throw new Error('library not loaded');
}
// The publishable key is meant to be public. Database rules protect the data.
const SUPABASE_URL = 'https://zrhxudfktxmubxafrmru.supabase.co';
const db = window.supabase.createClient(SUPABASE_URL, 'sb_publishable_Kp6_SzHoS9FHUqxPYi1dvg_xkhcZfsm');
const LOGO = 'data:image/jpeg;base64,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';
// Hidden placeholder address built from the username. No email is ever sent to it.
const emailFor = u => u + '@eojobo85-crypto.github.io';
const pretty = n => n.slice(0, 2) + ' ' + n.slice(2, 6) + ' ' + n.slice(6);

let signingUp = false, me = null, profile = null, epoch = 0, tab = 'home';
let friends = null, recent = null, unread = {}, loadError = false;
let friend = null, channels = [], live = false, typingUntil = 0, typingSent = 0, drawn = '';
const online = new Set();
const known = new Set(); // friends whose status the server has actually answered
let unreadOnly = false, onlineOnly = false;
// privacy choices saved on this phone
const pref = key => { try { return localStorage.getItem(key) !== 'off'; } catch { return true; } };
const setPref = (key, on) => { try { localStorage.setItem(key, on ? 'on' : 'off'); } catch {} };
const messages = new Map();

// ---------- small building blocks (user text is only ever added as text) ----------
function h(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === 'onclick') node.onclick = value; else node.setAttribute(key, value);
  }
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}
function avatar(person, extra) {
  const node = h('div', { class: 'avatar ' + (extra || '') + (online.has(person.id) ? ' on' : '') },
    (person.display_name.trim()[0] || '?').toUpperCase());
  if (/^[0-9a-f-]{36}\/[a-z0-9-]+\.jpg$/.test(person.avatar_path || '')) {
    const img = h('img', { alt: '', src: SUPABASE_URL + '/storage/v1/object/public/avatars/' + person.avatar_path });
    img.onerror = () => img.remove();
    node.append(img);
  }
  return node;
}
const icon = path => {
  const box = document.createElement('span');
  box.innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
  return box.firstChild;
};
const CHAT = 'M4 5h16v11H9l-5 4z', ADD = 'M10 11a4 4 0 100-8 4 4 0 000 8zM3 21c0-8 14-8 14 0M19 8v6M16 11h6';
const empty = (title, text) => h('div', { class: 'empty' }, icon(CHAT), h('strong', null, title), text);
const skeleton = () => [h('div', { class: 'skel' }), h('div', { class: 'skel' })];
const errorBox = () => h('div', { class: 'empty' }, h('strong', null, 'Could not load'), 'Check your internet connection.',
  h('button', { class: 'btn ghost', onclick: () => refresh() }, 'Try again'));
const fill = (id, ...nodes) => $(id).replaceChildren(...nodes);
const when = iso => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
};
function button(text, kind, action) {
  const node = h('button', { class: 'btn small ' + kind, type: 'button' }, text);
  node.onclick = async () => { node.disabled = true; await action(); node.disabled = false; };
  return node;
}
function person(p, sub, ...right) {
  return h('div', { class: 'row' }, avatar(p),
    h('div', { class: 'grow' }, h('strong', { class: 'line', style: 'display:block' }, p.display_name), h('div', { class: 'sub line' }, sub)),
    ...right);
}

// ---------- navigation ----------
const TABS = [
  ['home', 'Home', 'M3 11l9-8 9 8M5 10v10h14V10'],
  ['chats', 'Chats', 'M4 5h16v11H9l-5 4z'],
  ['friends', 'Friends', 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 15c3 1 4 3 4 6'],
  ['gifts', 'Gifts', 'M4 9h16v4H4zM6 13h12v8H6zM12 9v12M12 9C7 9 7 3 12 9c5-6 5 0 0 0'],
  ['settings', 'Profile', 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0']
];
const PAGES = [...TABS.map(t => t[0]), 'alerts', 'prefs', 'mygifts', 'ai', 'person'];
TABS.forEach(([id, label, path]) => {
  const b = h('button', { 'data-go': id, type: 'button' });
  b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${path}"/></svg><span>${label}</span>`;
  $('nav').append(b);
});
function showPage(id) {
  tab = id;
  PAGES.forEach(t => $('tab-' + t).hidden = t !== id);
  $('homeSearch').value = '';
  $('homeSearchBox').hidden = true;
  if (id !== 'gifts') giftTarget = null;
  [...$('nav').children].forEach(b => b.classList.toggle('active', b.dataset.go === id));
  $('scroller').scrollTop = 0;
  say();
  if (!me) return;
  drawGifts();
  refresh();
  if (['home', 'gifts', 'mygifts', 'settings', 'alerts'].includes(id)) loadGifts();
}
// every screen is added to the browser history, so the phone's back button works
function go(id) {
  if (me && (id !== tab || !$('chat').hidden)) history.pushState({ page: id }, '');
  showPage(id);
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));

// ---------- sign up, log in, recovery code ----------
function setMode(register) {
  signingUp = register;
  $('loginTab').classList.toggle('active', !register);
  $('registerTab').classList.toggle('active', register);
  $('title').textContent = signingUp ? 'Create account' : 'Welcome back';
  $('sub').textContent = signingUp ? 'No phone number or email needed.' : 'Log in with your username and password.';
  $('nameRow').hidden = !signingUp;
  $('submit').textContent = signingUp ? 'Create account' : 'Login';
  $('switch').textContent = signingUp ? 'I already have an account' : '⭐ Create New Account';
  $('password').autocomplete = signingUp ? 'new-password' : 'current-password';
  say();
}
$('switch').onclick = () => setMode(!signingUp);
$('loginTab').onclick = () => setMode(false);
$('registerTab').onclick = () => setMode(true);
$('getStarted').onclick = () => show('auth');
function hidePassword() { $('password').type = 'password'; $('eye').textContent = 'SHOW'; }
$('eye').onclick = () => {
  if ($('password').type !== 'password') return hidePassword();
  $('password').type = 'text';
  $('eye').textContent = 'HIDE';
};
document.querySelectorAll('.logo-img').forEach(img => img.src = LOGO);
$('globeImg').src = GLOBE;
$('robot').src = ROBOT;
$('form').onsubmit = async e => {
  e.preventDefault();
  say();
  const username = $('username').value.trim().toLowerCase();
  const password = $('password').value;
  const name = $('name').value.trim();
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return say('Username: 3 to 20 letters, numbers or _ (no spaces).', true);
  if (signingUp && !name) return say('Enter a display name.', true);
  if (signingUp && password.length < 8) return say('Password must be at least 8 characters.', true);
  $('submit').disabled = true;
  const { data, error } = signingUp
    ? await db.auth.signUp({ email: emailFor(username), password, options: { data: { username, display_name: name } } })
    : await db.auth.signInWithPassword({ email: emailFor(username), password });
  $('submit').disabled = false;
  if (error) {
    if (/already registered/i.test(error.message)) return say('That username is taken.', true);
    if (/invalid login/i.test(error.message)) return say('Wrong username or password.', true);
    return fail(error);
  }
  if (!data.session) return say('Account created but not signed in. Check that "Confirm email" is off.', true);
  $('password').value = '';
  hidePassword();
  enter();
};
async function enter() {
  show('loading');
  // Succeeds only the first time for each account.
  const { data: code, error } = await db.rpc('create_recovery_code');
  if (code) {
    $('code').textContent = code.match(/.{1,4}/g).join('-');
    show('recovery');
    return;
  }
  if (error && !/already created/i.test(error.message)) fail(error);
  openApp();
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); say(done); }
  catch { say('Could not copy. Please write it down.', true); }
}
$('copyCode').onclick = () => copy($('code').textContent, 'Code copied.');
$('saved').onchange = () => $('continue').disabled = !$('saved').checked;
$('continue').onclick = () => { $('code').textContent = ''; $('saved').checked = false; $('continue').disabled = true; openApp(); };
addEventListener('beforeunload', e => { if (!$('recovery').hidden) e.preventDefault(); });

// ---------- profile ----------
async function loadProfile() {
  const { data, error } = await db.from('profiles').select('*').single();
  if (error) throw error;
  profile = data;
  const mine = { ...data, id: null };
  fill('homeAvatar', avatar(mine));
  fill('myAvatar', avatar(mine, 'xl'));
  fill('prefsAvatar', avatar(mine));
  cover('myCover', data);
  $('prefsName').textContent = data.display_name;
  $('prefsHandle').textContent = '@' + data.username;
  $('prefsState').textContent = pref('showOnline') ? '🟢 Online' : 'Online status hidden';
  $('bioRow').hidden = typeof data.bio !== 'string';
  $('newBio').value = $('profileBio').textContent = data.bio || '';
  $('aiHello').textContent = 'Hello ' + data.display_name.split(' ')[0] + '! 👋 I\'m your ZOLVIA Assistant. Pick a topic below.';
  $('passUser').value = data.username;
  $('hello').textContent = $('profileName').textContent = data.display_name;
  $('profileHandle').textContent = '@' + data.username;
  $('handle').textContent = $('myUsername').textContent = '@' + data.username;
  $('number').textContent = $('myNumber').textContent = pretty(data.app_number);
  $('newName').value = data.display_name;
  $('removePhoto').hidden = !data.avatar_path;
}
async function openApp() {
  const turn = ++epoch;
  show('loading');
  const { data } = await db.auth.getSession();
  if (turn !== epoch) return;
  if (!data.session) return show('auth');
  me = data.session.user.id;
  try { await loadProfile(); }
  catch (error) {
    show('auth');
    return fail(error);
  }
  if (turn !== epoch) return;
  show('main');
  history.replaceState({ page: 'home' }, '');
  showPage('home');
  connect(data.session.access_token);
  beat();
}
$('copyNumber').onclick = () => copy(pretty(profile.app_number), 'Number copied.');
$('share').onclick = async () => {
  const text = 'Add me on ZOLVIA. My number is ' + pretty(profile.app_number);
  if (!navigator.share) return copy(text, 'Copied.');
  try { await navigator.share({ text }); } catch {}
};
$('profileCopy').onclick = () => $('copyNumber').onclick();
$('profileShare').onclick = () => $('share').onclick();
async function saveProfile(changes, done) {
  const { error } = await db.from('profiles').update(changes).eq('id', me);
  if (error) { fail(error); return false; }
  await loadProfile().catch(fail);
  say(done);
  return true;
}
$('saveName').onclick = () => {
  const display_name = $('newName').value.trim();
  if (!display_name) return say('Enter a display name.', true);
  const changes = { display_name };
  if (typeof profile.bio === 'string') changes.bio = $('newBio').value.trim();
  saveProfile(changes, 'Profile saved.');
};
// Crops the picture to a small square before uploading, to save data and storage.
async function squarePhoto(file) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = h('canvas', { width: 320, height: 320 });
  canvas.getContext('2d').drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, 320, 320);
  return new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/jpeg', 0.85));
}
$('pickPhoto').onclick = () => $('photoFile').click();
$('photoFile').onchange = async () => {
  const file = $('photoFile').files[0];
  $('photoFile').value = '';
  if (!file) return;
  $('pickPhoto').disabled = true;
  say('Uploading photo...');
  try {
    const path = me + '/' + Date.now() + '.jpg';
    const old = profile.avatar_path;
    const { error } = await db.storage.from('avatars').upload(path, await squarePhoto(file), { contentType: 'image/jpeg' });
    if (error) throw error;
    if (await saveProfile({ avatar_path: path }, 'Photo updated.') && old) await db.storage.from('avatars').remove([old]);
  } catch (error) {
    say('Photo was not uploaded. ' + (error.message || ''), true);
  }
  $('pickPhoto').disabled = false;
};
$('removePhoto').onclick = async () => {
  const old = profile.avatar_path;
  if (old && await saveProfile({ avatar_path: null }, 'Photo removed.')) await db.storage.from('avatars').remove([old]);
};
async function signedOut() {
  epoch++;
  channels.forEach(c => db.removeChannel(c));
  channels = [];
  me = profile = friends = recent = friend = null;
  known.clear();
  unreadOnly = onlineOnly = false;
  $('passForm').reset();
  document.querySelectorAll('.menu details').forEach(d => d.open = false);
  wallet = picked = giftTarget = viewing = null;
  gifts = [];
  giftState = 'loading';
  category = 'all';
  closeSheet();
  ['editPanel', 'findForm', 'chatSearchBox', 'homeSearchBox'].forEach(id => $(id).hidden = true);
  ['aiAnswer', 'giftHistory', 'walletBox'].forEach(id => fill(id));
  unread = {};
  live = false;
  online.clear();
  messages.clear();
  ['found', 'friendList', 'requestList', 'sentList', 'chatList', 'recentList', 'onlineList', 'alertList', 'thread'].forEach(id => fill(id));
  ['findNum', 'chatFilter', 'friendFilter', 'homeSearch', 'text'].forEach(id => $(id).value = '');
  $('chat').hidden = true;
  say();
  show('auth');
}
$('logout').onclick = async () => {
  $('logout').disabled = true;
  await db.rpc('go_offline');
  await db.auth.signOut({ scope: 'local' });
  $('logout').disabled = false;
  signedOut();
};
db.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT' && me) setTimeout(signedOut); });

// ---------- friends, chat list, notifications ----------
let refreshing = 0;
async function refresh() {
  if (!me) return;
  const turn = ++refreshing, session = epoch;
  render();
  const [f, m, u] = await Promise.all([
    db.rpc('my_friends'),
    db.from('messages').select('*').order('id', { ascending: false }).limit(300),
    db.from('messages').select('sender').eq('recipient', me).is('read_at', null).limit(500)
  ]);
  if (turn !== refreshing || session !== epoch) return;
  loadError = !!(f.error || m.error || u.error);
  if (!f.error) friends = f.data;
  if (!m.error) recent = m.data;
  if (!u.error) { unread = {}; u.data.forEach(x => unread[x.sender] = (unread[x.sender] || 0) + 1); }
  render();
  checkOnline();
}
async function checkOnline() {
  if (!me || !friends || document.hidden) return;
  const session = epoch;
  const list = friends.filter(p => p.status === 'friend');
  const answers = await Promise.all(list.map(p => db.rpc('is_online', { friend_id: p.id })));
  if (session !== epoch) return;
  list.forEach((p, i) => {
    if (answers[i].error) known.delete(p.id); else known.add(p.id);
    answers[i].data === true ? online.add(p.id) : online.delete(p.id);
  });
  render();
  header();
}
function conversations() {
  return friends.filter(p => p.status === 'friend').map(p => {
    const last = (recent || []).find(m => m.sender === p.id || m.recipient === p.id);
    return { p, last };
  }).sort((a, b) => (b.last ? b.last.id : 0) - (a.last ? a.last.id : 0));
}
function clickable(row, action) {
  row.setAttribute('role', 'button');
  row.tabIndex = 0;
  row.onclick = action;
  row.onkeydown = e => { if (e.key === 'Enter' && e.target === row) action(); };
  return row;
}
const presence = p => !known.has(p.id) ? null : online.has(p.id) ? h('span', { class: 'on-text' }, 'Online') : h('span', null, 'Offline');
const typingFrom = {};
function chatRow({ p, last }) {
  const mine = last && last.sender === me;
  const typing = Date.now() < (typingFrom[p.id] || 0);
  const tick = mine ? (last.read_at || last.delivered_at ? '✓✓ ' : '✓ ') : '';
  const preview = last ? tick + (mine ? 'You: ' : '') + last.body : 'Tap to say hello';
  const row = person(p, typing ? 'typing...' : preview,
    h('div', { class: 'meta' },
      h('span', { class: 'sub' }, last ? when(last.created_at) : ''),
      unread[p.id] ? h('span', { class: 'badge', 'aria-label': unread[p.id] + ' unread' }, unread[p.id] > 99 ? '99+' : String(unread[p.id])) : null));
  row.querySelector('.sub').classList.add('preview');
  if (typing) row.querySelector('.sub').classList.add('typing');
  if (unread[p.id]) row.classList.add('new');
  return clickable(row, () => openChat(p));
}
function friendRow(p) {
  const state = presence(p);
  const message = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Message ' + p.display_name }, icon(CHAT));
  const row = person(p, '', message);
  row.querySelector('.sub').replaceChildren(...(state ? [state, ' · '] : []), pretty(p.app_number));
  message.onclick = e => { e.stopPropagation(); openChat(p); };
  return clickable(row, () => openPerson(p));
}
async function answer(id, accept) {
  const { error } = await db.rpc('answer_friend_request', { from_id: id, accept });
  if (error) return fail(error);
  say(accept ? 'Friend added.' : 'Request rejected.');
  await refresh();
}
const requestRow = p => h('div', null, person(p, pretty(p.app_number)),
  h('div', { class: 'two', style: 'margin:0 0 12px' },
    button('Accept', '', () => answer(p.id, true)), button('Reject', 'ghost', () => answer(p.id, false))));

function badge(tabId, count) {
  const targets = [$('nav').querySelector(`[data-go="${tabId}"]`), tabId === 'alerts' ? $('homeBell') : null];
  targets.filter(Boolean).forEach(b => {
    const old = b.querySelector('.badge');
    if (old) old.remove();
    if (count) b.append(h('span', { class: 'badge' }, count > 99 ? '99+' : String(count)));
  });
}
function render() {
  if (!friends || !recent) {
    const state = () => loadError ? [errorBox()] : skeleton();
    ['onlineList', 'recentList', 'chatList', 'friendList', 'alertList'].forEach(id => fill(id, ...state()));
    searchHome();
    return;
  }
  const accepted = friends.filter(p => p.status === 'friend');
  const incoming = friends.filter(p => p.status === 'incoming');
  const sent = friends.filter(p => p.status === 'sent');
  const chats = conversations();
  const noFriends = () => {
    const box = empty('No friends yet', 'Add someone with their number.');
    box.append(h('button', { class: 'btn', type: 'button', onclick: () => { go('friends'); openAdd(); } }, 'Add Friend'));
    return box;
  };

  const strip = [...accepted].sort((a, b) => online.has(b.id) - online.has(a.id));
  fill('onlineList', h('div', { class: 'strip' },
    h('button', { type: 'button', onclick: () => { go('friends'); openAdd(); } }, h('span', { class: 'plus' }, '+'), h('span', { class: 'line' }, 'Add')),
    ...strip.map(p => h('button', { type: 'button', onclick: () => openPerson(p) }, avatar(p), h('span', { class: 'line' }, p.display_name),
      known.has(p.id) ? h('small', { class: online.has(p.id) ? 'on-text' : '' }, online.has(p.id) ? 'Online' : 'Offline') : null))));
  const started = chats.filter(c => c.last).slice(0, 5);
  fill('recentList', ...(started.length ? started.map(chatRow) : [empty('No messages yet', 'Your latest chats will appear here.')]));

  const q = $('chatFilter').value.trim().toLowerCase();
  const matches = chats.filter(c => c.p.display_name.toLowerCase().includes(q) && (!unreadOnly || unread[c.p.id]) && (!onlineOnly || online.has(c.p.id)));
  $('allChats').textContent = 'All (' + chats.length + ')';
  $('allChats').classList.toggle('active', !unreadOnly && !onlineOnly);
  $('onlineChats').classList.toggle('active', onlineOnly);
  $('unreadChats').classList.toggle('active', unreadOnly);
  fill('chatList', ...(matches.length ? matches.map(chatRow) : [!accepted.length ? noFriends() : unreadOnly && !q ? empty('Nothing unread', 'You have read all your messages.') : onlineOnly && !q ? empty('No one online', 'Friends who are online appear here.') : empty('No match', 'Try another name.')]));

  fill('requestList', ...(incoming.length ? [h('h2', null, 'Friend requests'), ...incoming.map(requestRow)] : []));
  const fq = $('friendFilter').value.trim().toLowerCase();
  const digits = fq.replace(/\s/g, '');
  const shown = accepted.filter(p => p.display_name.toLowerCase().includes(fq) || (digits && p.app_number.includes(digits)))
    .sort((a, b) => online.has(b.id) - online.has(a.id) || a.display_name.localeCompare(b.display_name));
  $('friendCount').textContent = accepted.length || '';
  fill('friendList', ...(shown.length
    ? shown.map(friendRow)
    : [accepted.length ? empty('No match', 'Try another name or number.') : noFriends()]));
  fill('sentList', ...(sent.length ? [h('h2', null, 'Waiting for reply'), ...sent.map(p => person(p, pretty(p.app_number)))] : []));

  const news = chats.filter(c => unread[c.p.id]);
  const card = (p, title, text, time, action) => clickable(h('div', { class: 'row new' }, avatar(p),
    h('div', { class: 'grow' }, h('strong', { style: 'display:block' }, title), h('div', { class: 'sub line preview' }, text)),
    h('div', { class: 'meta' }, h('span', { class: 'sub' }, time), h('span', { class: 'sub' }, '›'))), action);
  fill('alertList',
    ...(incoming.length ? [h('h2', null, 'Friend requests'), ...incoming.map(p => h('div', null,
      card(p, p.display_name + ' wants to be friends', pretty(p.app_number), '', () => go('friends')),
      h('div', { class: 'two', style: 'margin:0 0 14px' },
        button('Accept', '', () => answer(p.id, true)), button('Reject', 'ghost', () => answer(p.id, false)))))] : []),
    ...(news.length ? [h('h2', null, 'Unread messages'), ...news.map(c => card(c.p,
      unread[c.p.id] === 1 ? 'New message from ' + c.p.display_name : unread[c.p.id] + ' new messages from ' + c.p.display_name,
      c.last ? c.last.body : '', c.last ? when(c.last.created_at) : '', () => openChat(c.p)))] : []),
    ...(gifts.some(g => g.received) ? [h('h2', null, 'Gifts received'), ...gifts.filter(g => g.received).slice(0, 5).map(g => clickable(giftRow(g), () => go('mygifts')))] : []),
    ...(!incoming.length && !news.length && !gifts.some(g => g.received) ? [empty('All caught up', 'New requests, messages and gifts appear here.')] : []));
  searchHome();

  badge('chats', Object.values(unread).reduce((a, b) => a + b, 0));
  badge('alerts', incoming.length + news.length);
  badge('friends', incoming.length);
  $('statFriends').textContent = accepted.length;
}
$('chatFilter').oninput = $('friendFilter').oninput = () => render();
const chatView = (u, o) => { unreadOnly = u; onlineOnly = o; render(); };
$('allChats').onclick = () => chatView(false, false);
$('onlineChats').onclick = () => chatView(false, true);
$('unreadChats').onclick = () => chatView(true, false);
function searchHome() {
  const q = $('homeSearch').value.trim().toLowerCase();
  $('homeBody').hidden = !!q;
  $('homeResults').hidden = !q;
  if (!q) return fill('homeResults');
  if (!friends) return fill('homeResults', ...(loadError ? [errorBox()] : skeleton()));
  const digits = /^[\d\s]+$/.test(q) ? q.replace(/\s/g, '') : '';
  const found = friends.filter(p => p.status === 'friend' &&
    (p.display_name.toLowerCase().includes(q) || (digits && p.app_number.includes(digits))));
  const lookUp = digits.length === 10 && digits !== profile.app_number && !found.length;
  fill('homeResults', ...found.map(friendRow),
    ...(lookUp ? [h('button', { class: 'btn', type: 'button', onclick: () => {
      go('friends');
      openAdd();
      $('findNum').value = digits;
      $('findForm').requestSubmit();
    } }, icon(ADD), 'Find ' + pretty(digits))] : []),
    ...(!found.length && !lookUp ? [empty('No match', 'Type a friend\'s name, or a full 10-digit number to find someone new.')] : []));
}
$('homeSearch').oninput = searchHome;

// ---------- password and privacy ----------
$('passForm').onsubmit = async e => {
  e.preventDefault();
  const current = $('oldPass').value, next = $('newPass').value;
  if (!current) return say('Enter your current password.', true);
  if (next.length < 8) return say('The new password must be at least 8 characters.', true);
  if (next !== $('newPass2').value) return say('The two new passwords do not match.', true);
  if (next === current) return say('Choose a password different from the current one.', true);
  $('passBtn').disabled = true;
  const check = await db.auth.signInWithPassword({ email: emailFor(profile.username), password: current });
  if (check.error) {
    if (/invalid login/i.test(check.error.message)) say('Your current password is wrong.', true); else fail(check.error);
  } else {
    const { error } = await db.auth.updateUser({ password: next });
    if (error) fail(error);
    else { $('passForm').reset(); say('Password changed.'); }
  }
  $('passBtn').disabled = false;
};
$('showOnline').checked = pref('showOnline');
$('showTyping').checked = pref('showTyping');
$('showOnline').onchange = async () => {
  const on = $('showOnline').checked;
  setPref('showOnline', on);
  $('prefsState').textContent = on ? '🟢 Online' : 'Online status hidden';
  const { error } = await db.rpc(on ? 'heartbeat' : 'go_offline');
  if (error) fail(error); else say(on ? 'Friends can see when you are online.' : 'Your online status is hidden.');
};
$('showTyping').onchange = () => {
  setPref('showTyping', $('showTyping').checked);
  say($('showTyping').checked ? 'Typing indicator on.' : 'Typing indicator off.');
};
$('logoutOthers').onclick = async () => {
  $('logoutOthers').disabled = true;
  const { error } = await db.auth.signOut({ scope: 'others' });
  $('logoutOthers').disabled = false;
  if (error) fail(error); else say('Other devices will be logged out within an hour.');
};

const results = {
  sent: 'Friend request sent.',
  pending: 'You already sent a request.',
  friends: 'You are already friends.',
  accepted: 'You are now friends.',
  self: 'That is your own number.',
  not_found: 'No user has that number.'
};
$('findForm').onsubmit = async e => {
  e.preventDefault();
  say();
  fill('found');
  const num = $('findNum').value.replace(/\D/g, '');
  if (num.length !== 10) return say('Enter the full 10-digit number.', true);
  $('findBtn').disabled = true;
  const { data, error } = await db.rpc('find_by_number', { num });
  $('findBtn').disabled = false;
  if (error) return fail(error);
  if (!data.length) return say(results.not_found, true);
  fill('found', person(data[0], pretty(data[0].app_number), button('Add friend', '', async () => {
    const reply = await db.rpc('send_friend_request', { num });
    if (reply.error) return fail(reply.error);
    say(results[reply.data]);
    fill('found');
    await refresh();
  })));
};

// ---------- chat ----------
function header() {
  if (!friend) return;
  const typing = Date.now() < typingUntil;
  $('chatState').textContent = !navigator.onLine ? 'Waiting for network' : typing ? 'typing...'
    : online.has(friend.id) ? 'Online' : !live ? 'Connecting...' : known.has(friend.id) ? 'Offline' : '';
  fill('chatAvatar', avatar(friend));
}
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
    const content = m.gift ? [h('span', { class: 'art' }, giftInfo(m.gift)[2]), h('strong', null, giftInfo(m.gift)[1]), meta] : [m.body, meta];
    const bubble = h('div', { class: 'bubble' + (mine ? ' mine' : '') + (m.failed ? ' failed' : '') + (m.gift ? ' present' : '') }, ...content);
    if (m.failed) bubble.onclick = () => deliver(m);
    nodes.push(bubble);
  });
  thread.replaceChildren(...(nodes.length ? nodes : [empty('Say hello', 'Send your first message to ' + friend.display_name + '.')]));
  if (toBottom || atBottom) thread.scrollTop = thread.scrollHeight;
}
function keep(m) {
  const key = m.client_id + m.sender;
  const old = messages.get(key) || {};
  messages.set(key, { ...old, ...m, failed: false, delivered_at: m.delivered_at || old.delivered_at, read_at: m.read_at || old.read_at });
}
async function markRead() {
  if (!friend || document.hidden) return;
  const who = friend.id;
  if ([...messages.values()].some(m => m.sender === who && !m.read_at)) {
    const { error } = await db.rpc('mark_read', { from_id: who });
    if (!error) delete unread[who];
  }
}
async function sync() {
  const who = friend;
  if (!who) return;
  const { data, error } = await db.from('messages').select('*')
    .or(`and(sender.eq.${me},recipient.eq.${who.id}),and(sender.eq.${who.id},recipient.eq.${me})`)
    .order('id', { ascending: false }).limit(100);
  if (friend !== who) return;
  if (error) {
    if (!drawn) fill('thread', empty('Could not load messages', 'Check your internet. We will keep trying.'));
    return;
  }
  data.forEach(keep);
  draw();
  header();
  await markRead();
}
async function deliver(m) {
  m.failed = false;
  draw(true);
  const { data, error } = await db.rpc('send_message', { to_id: m.recipient, body: m.body, client_id: m.client_id });
  if (!me) return;
  if (error) m.failed = true; else keep(data);
  draw(true);
}
$('sendForm').onsubmit = e => {
  e.preventDefault();
  const body = $('text').value.trim();
  $('text').focus();
  if (!body || !friend) return;
  $('text').value = '';
  const m = { sender: me, recipient: friend.id, body, client_id: crypto.randomUUID(), created_at: new Date().toISOString() };
  messages.set(m.client_id + me, m);
  deliver(m);
};
$('text').oninput = () => {
  if (!friend || !pref('showTyping') || !$('text').value || Date.now() - typingSent < 2000) return;
  typingSent = Date.now();
  db.rpc('set_typing', { to_id: friend.id }).then();
};
function openChat(p) {
  friend = p;
  typingUntil = 0;
  drawn = '';
  say();
  $('chatName').textContent = p.display_name;
  $('text').value = '';
  fill('thread', ...skeleton());
  $('chat').hidden = false;
  history.pushState({ page: tab, chat: true }, '');
  header();
  if ([...messages.values()].some(m => m.sender === p.id || m.recipient === p.id)) draw(true);
  sync().then(() => { $('thread').scrollTop = $('thread').scrollHeight; });
  checkOnline();
}
$('back').onclick = () => history.back();
addEventListener('popstate', e => {
  if (!me) return;
  closeSheet();
  friend = null;
  $('chat').hidden = true;
  const page = (e.state && e.state.page) || 'home';
  showPage(page === 'person' && !viewing ? 'friends' : page);
});

// ---------- live connection ----------
function connect(token) {
  db.realtime.setAuth(token);
  const messageChannel = db.channel('my-messages')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, change => {
      const m = change.new;
      if (!m || !m.client_id) return;
      keep(m);
      if (m.sender === (friend && friend.id)) typingUntil = 0;
      draw();
      header();
      if (m.gift && change.eventType === 'INSERT') loadGifts();
      if (change.eventType === 'INSERT' && m.recipient === me) db.rpc('mark_delivered').then(markRead).then(refresh);
      else if (change.eventType === 'INSERT') refresh();
    })
    .subscribe(status => {
      live = status === 'SUBSCRIBED';
      header();
      if (live) sync();
    });
  const typingChannel = db.channel('typing-to-me')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'typing' }, change => {
      const from = change.new.sender;
      if (from) {
        typingFrom[from] = Date.now() + 4000;
        if (!friend) { render(); setTimeout(render, 4100); }
      }
      if (!friend || from !== friend.id) return;
      typingUntil = Date.now() + 4000;
      header();
      setTimeout(header, 4100);
    })
    .subscribe();
  channels = [messageChannel, typingChannel];
  db.rpc('mark_delivered').then();
}
function beat() { if (me && !document.hidden && pref('showOnline')) db.rpc('heartbeat').then(); }
function catchUp() {
  if (!me || document.hidden) return;
  db.rpc('mark_delivered').then(() => { sync(); if (!friend) refresh(); });
}
setInterval(beat, 20000);
setInterval(catchUp, 10000); // backup in case the live connection drops
setInterval(() => { if (friend) checkOnline(); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { beat(); catchUp(); } });
const network = () => { $('offline').hidden = navigator.onLine; header(); if (navigator.onLine) catchUp(); };
addEventListener('online', network);
addEventListener('offline', network);
$('offline').hidden = navigator.onLine;

