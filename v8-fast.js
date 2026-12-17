//////////////////////////////////////////////////////////////////
// hide the app screen until the newest layout is ready (no flash of the old design); shows anyway after 3 seconds
{ const hold = document.createElement('style'); hold.id = 'zvHold'; hold.textContent = '#shell{visibility:hidden}'; document.head.append(hold);
  setTimeout(() => hold.remove(), 3000); }
// ---------- ZOLVIA v8: open instantly (shows your last chats first, updates from the internet behind them) ----------
const SB_KEY = 'sb-zrhxudfktxmubxafrmru-auth-token';
const snapKey = id => 'zv_snap_' + id;
function savedUser() {
  try { const s = JSON.parse(localStorage.getItem(SB_KEY)); return s && s.user && s.user.id ? s.user.id : null; } catch { return null; }
}
function readSnap(id) { try { return JSON.parse(localStorage.getItem(snapKey(id))); } catch { return null; } }
function writeSnap() {
  if (!me || !profile || !friends) return;
  try { localStorage.setItem(snapKey(me), JSON.stringify({ profile, friends, recent: (recent || []).slice(0, 150), unread, t: Date.now() })); } catch {}
}
function forgetSnap() { try { Object.keys(localStorage).filter(k => k.startsWith('zv_snap_')).forEach(k => localStorage.removeItem(k)); } catch {} }

const refreshBeforeFast = refresh;
refresh = async () => { await refreshBeforeFast(); writeSnap(); };
const signedOutBeforeFast = signedOut;
signedOut = () => { forgetSnap(); signedOutBeforeFast(); };

const openAppBeforeFast = openApp;
openApp = async function () {
  const id = savedUser(), snap = id && readSnap(id);
  if (!snap || !snap.profile || snap.profile.id !== id) return openAppBeforeFast();
  const turn = ++epoch;
  // 1. show the app straight away from what this phone remembers
  me = id; profile = snap.profile;
  friends = snap.friends || []; recent = snap.recent || []; unread = snap.unread || {};
  (snap.recent || []).forEach(m => { if (m && m.client_id) messages.set(m.client_id + m.sender, { ...m, failed: false }); });
  paintProfile();
  show('main');
  history.replaceState({ page: 'home' }, '');
  showPage('home');
  render();
  // 2. check the login and fetch fresh data behind the scenes
  let data;
  try { ({ data } = await db.auth.getSession()); } catch { data = null; }
  if (turn !== epoch) return;
  if (!data || !data.session) {
    if (data) { forgetSnap(); me = null; profile = null; friends = recent = null; messages.clear(); return show('auth'); }
    return;                                   // no internet: stay on the saved screen
  }
  me = data.session.user.id;
  try { await loadProfile(); } catch (error) { if (turn === epoch && navigator.onLine !== false) fail(error); }
  if (turn !== epoch) return;
  connect(data.session.access_token);
  beat();
};

// loadProfile paints the screen from the network; this paints it from memory
function paintProfile() {
  const data = profile, mine = { ...data, id: null };
  fill('homeAvatar', avatar(mine)); fill('myAvatar', avatar(mine, 'xl')); fill('prefsAvatar', avatar(mine));
  cover('myCover', data);
  $('prefsName').textContent = $('hello').textContent = $('profileName').textContent = data.display_name;
  $('prefsHandle').textContent = $('profileHandle').textContent = $('handle').textContent = $('myUsername').textContent = '@' + data.username;
  $('number').textContent = $('myNumber').textContent = pretty(data.app_number);
  $('profileBio').textContent = $('newBio').value = data.bio || '';
  $('newName').value = data.display_name; $('passUser').value = data.username;
  $('removePhoto').hidden = !data.avatar_path;
}

// tell the person when a newer version of the app has been downloaded
if ('serviceWorker' in navigator) {
  let told = false;
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data === 'zolvia-updated' && !told) { told = true; say('A new version of ZOLVIA is ready. Close the app and open it again.'); }
  });
}

// the app may already have started the slow way before this file loaded: switch to the fast way now
if (!me && savedUser() && readSnap(savedUser())) openApp();

// load the languages add-on (v9-i18n.js) after this file
{ const s = document.createElement('script'); s.src = 'v9-i18n.js'; s.async = false; document.body.append(s); }
      
