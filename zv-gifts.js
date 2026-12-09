// ---------- gifts and free coins ----------
const GIFTS = [
  ['rose', 'Rose', '🌹', 10, ['popular', 'love']], ['heart', 'Heart', '❤️', 20, ['popular', 'love']],
  ['teddy', 'Teddy Bear', '🧸', 30, ['popular', 'love']], ['cake', 'Cake', '🎂', 50, ['fun']],
  ['crown', 'Crown', '👑', 100, ['popular', 'fun']], ['diamond', 'Diamond', '💎', 200, ['love']],
  ['car', 'Car', '🚗', 500, ['fun']], ['luxury', 'Luxury Gift', '🎁', 1000, ['popular']],
  ['galaxy', 'Galaxy Gift', '🌌', 2000, ['fun']]
];
const giftInfo = code => GIFTS.find(g => g[0] === code) || [code, 'Gift', '🎁', 0, []];
let wallet = null, gifts = [], giftState = 'loading', category = 'all', picked = null, giftTarget = null;
async function loadGifts() {
  const session = epoch;
  const [w, g] = await Promise.all([db.rpc('my_wallet'), db.rpc('my_gifts')]);
  if (session !== epoch) return;
  const error = w.error || g.error;
  if (error) {
    // PGRST202 means the gifts database step has not been run yet
    giftState = error.code === 'PGRST202' || /could not find the function/i.test(error.message) ? 'off' : 'error';
  } else {
    giftState = 'ready';
    wallet = w.data[0];
    gifts = g.data;
  }
  drawGifts();
  render();
}
function drawGifts() {
  const ready = giftState === 'ready';
  $('coinCount').textContent = ready ? wallet.coins : '–';
  $('statCoins').textContent = ready ? wallet.coins : '–';
  $('walletText').textContent = ready ? '🪙 ' + wallet.coins : '';
  $('statGifts').textContent = ready ? gifts.filter(g => g.received).length : '–';
  const problem = giftState === 'off' ? 'Gifts are not switched on yet. The gifts database step still has to be run.'
    : giftState === 'error' ? 'Could not load your coins. Check your internet and open Gifts again.' : '';
  const forWho = giftTarget ? 'Choosing a gift for ' + giftTarget.display_name + '.' : '';
  fill('giftNote', ...(problem || forWho ? [h('div', { class: 'note' }, problem || forWho)] : []));
  fill('giftCats', ...[['all', 'All Gifts'], ['popular', 'Popular'], ['love', 'Love'], ['fun', 'Fun']].map(([id, label]) =>
    h('button', { type: 'button', class: category === id ? 'active' : '', onclick: () => { category = id; drawGifts(); } }, label)));
  fill('giftGrid', ...GIFTS.filter(g => category === 'all' || g[4].includes(category)).map(([code, name, art, price]) =>
    h('button', { type: 'button', class: 'gift' + (picked === code ? ' picked' : ''), 'data-gift': code, 'aria-pressed': picked === code,
      onclick: () => { picked = code; drawGifts(); } },
      h('span', { class: 'art' }, art), h('span', { class: 'line' }, name), h('small', null, '🪙 ' + price))));
  const history = (title, list) => list.length ? [h('h2', null, title), ...list.slice(0, 30).map(g => giftRow(g))] : [];
  fill('walletBox', ...(ready ? [h('div', { class: 'welcome-card', style: 'display:block;text-align:center' },
    h('div', null, 'My coins'), h('div', { style: 'font-size:34px;font-weight:800' }, '🪙 ' + wallet.coins),
    h('button', { class: 'btn', type: 'button', onclick: claim }, wallet.can_claim ? 'Claim 50 free coins' : 'Claimed today. Come back tomorrow'),
    h('div', { class: 'sub', style: 'margin-top:8px' }, 'Coins are free and have no money value.'))] : [h('div', { class: 'note' }, problem || 'Loading...')]));
  fill('giftHistory', ...(ready ? [
    ...history('Received', gifts.filter(g => g.received)),
    ...history('Sent', gifts.filter(g => !g.received)),
    ...(gifts.length ? [] : [empty('No gifts yet', 'Gifts you send and receive appear here.')])] : []));
}
function giftRow(g) {
  const [, name, art] = giftInfo(g.gift);
  return h('div', { class: 'row' }, h('span', { class: 'emoji-dot' }, art),
    h('div', { class: 'grow' }, h('strong', { class: 'line', style: 'display:block' }, name),
      h('div', { class: 'sub line' }, (g.received ? 'From ' : 'To ') + g.other_name)),
    h('span', { class: 'sub' }, when(g.created_at)));
}
async function claim() {
  if (giftState !== 'ready') return say('Gifts are not available right now.', true);
  if (!wallet.can_claim) return say('You already claimed today. Come back tomorrow.');
  const { error } = await db.rpc('claim_daily');
  if (error) return fail(error);
  say('50 free coins added.');
  await loadGifts();
}
$('walletPill').onclick = claim;
function closeSheet() { $('sheet').hidden = true; $('drawer').hidden = true; }
function openSheet(...nodes) {
  fill('sheetBody', ...nodes, h('button', { class: 'btn ghost', type: 'button', onclick: closeSheet }, 'Cancel'));
  $('sheet').hidden = false;
}
$('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); };
$('drawer').onclick = e => { if (e.target === $('drawer')) closeSheet(); };
function confirmGift(to) {
  const [code, name, art, price] = giftInfo(picked);
  const clientId = crypto.randomUUID(); // the same id on retry, so a gift is never charged twice
  const send = h('button', { class: 'btn', type: 'button' }, 'Send for ' + price + ' coins');
  send.onclick = async () => {
    send.disabled = true;
    const { data, error } = await db.rpc('send_gift', { to_id: to.id, gift_code: code, client_id: clientId });
    send.disabled = false;
    if (error) {
      if (/not enough coins/i.test(error.message)) return say('Not enough coins. Claim your free daily coins.', true);
      return fail(error);
    }
    keep(data);
    closeSheet();
    picked = giftTarget = null;
    say(name + ' sent to ' + to.display_name + ' ' + art);
    await Promise.all([loadGifts(), refresh()]);
  };
  openSheet(h('div', { class: 'center' }, h('div', { style: 'font-size:64px' }, art),
    h('h1', null, name), h('p', { class: 'muted' }, 'To ' + to.display_name + '. You have ' + wallet.coins + ' coins.')), send);
}
$('sendGift').onclick = () => {
  if (giftState !== 'ready') return say('Gifts are not switched on yet.', true);
  if (!picked) return say('Choose a gift first.', true);
  if (giftTarget) return confirmGift(giftTarget);
  const list = (friends || []).filter(p => p.status === 'friend');
  if (!list.length) return say('Add a friend first, then you can send gifts.', true);
  openSheet(h('h2', { style: 'margin-top:0' }, 'Send to which friend?'),
    h('div', { class: 'list' }, ...list.map(p => clickable(person(p, pretty(p.app_number)), () => confirmGift(p)))));
};
function giftFor(p) { giftTarget = p; go('gifts'); }

// ---------- friend profile ----------
let viewing = null;
const photoUrl = p => /^[0-9a-f-]{36}\/[a-z0-9-]+\.jpg$/.test(p.avatar_path || '') ? SUPABASE_URL + '/storage/v1/object/public/avatars/' + p.avatar_path : null;
function cover(id, p) {
  const url = photoUrl(p);
  if (!url) return fill(id, (p.display_name.trim()[0] || '?').toUpperCase());
  const img = h('img', { alt: '', src: url });
  img.onerror = () => img.remove();
  fill(id, img);
}
async function openPerson(p) {
  viewing = p;
  cover('personCover', p);
  fill('personAvatar', avatar(p, 'xl'));
  $('personName').textContent = p.display_name;
  $('personNumber').textContent = pretty(p.app_number);
  $('personState').textContent = !known.has(p.id) ? '' : online.has(p.id) ? '🟢 Online' : 'Offline';
  $('personBio').textContent = '';
  $('personGifts').textContent = $('personSince').textContent = '–';
  go('person');
  const { data, error } = await db.rpc('friend_profile', { friend_id: p.id });
  if (viewing !== p || error || !data.length) return;
  $('personBio').textContent = data[0].bio;
  $('personGifts').textContent = data[0].gifts_received;
  $('personSince').textContent = new Date(data[0].joined).toLocaleDateString([], { month: 'short', year: 'numeric' });
}
$('personChat').onclick = () => openChat(viewing);
$('personGift').onclick = () => giftFor(viewing);
$('personCopy').onclick = () => copy(pretty(viewing.app_number), 'Number copied.');
function leaveChat() { friend = null; $('chat').hidden = true; }
$('chatWho').onclick = () => { const p = friend; leaveChat(); openPerson(p); };
$('chatGift').onclick = () => { const p = friend; leaveChat(); giftFor(p); };

// ---------- assistant: ready-made tips, no AI service yet ----------
const STARTERS = ['What made you smile today?', 'What is your favourite song right now?', 'If you could visit any country, where would you go?', 'What food could you eat every day?'];
const RATHER = ['Would you rather be able to fly or be invisible?', 'Would you rather live by the sea or in the mountains?', 'Would you rather have more time or more money?', 'Would you rather only sing or only dance for a day?', 'Would you rather meet your past self or your future self?'];
let ratherAt = 0;
function assist(topic) {
  document.querySelectorAll('.topic').forEach(b => b.classList.toggle('active', b.dataset.topic === topic));
  const card = (...nodes) => h('div', { class: 'card' }, ...nodes);
  if (topic === 'help') fill('aiAnswer', card(h('strong', null, 'How can ZOLVIA help?')),
    ...[['Add a friend', 'friends'], ['Send a gift', 'gifts'], ['Edit my profile', 'settings'], ['Change my password', 'prefs']].map(([label, page]) =>
      h('button', { class: 'btn ghost', type: 'button', onclick: () => page === 'prefs' ? openSecurity() : go(page) }, label)));
  if (topic === 'ideas') fill('aiAnswer', card(h('strong', null, 'Conversation starters. Tap one to copy.')),
    ...STARTERS.map(text => h('button', { class: 'btn ghost', type: 'button', onclick: () => copy(text, 'Copied. Paste it into a chat.') }, text)));
  if (topic === 'fun') {
    const text = RATHER[ratherAt++ % RATHER.length];
    fill('aiAnswer', card(h('div', { style: 'font-size:17px;font-weight:700' }, text),
      h('button', { class: 'btn', type: 'button', onclick: () => assist('fun') }, 'Another one'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => copy(text, 'Copied. Send it to a friend.') }, 'Copy question')));
  }
}
document.querySelectorAll('.topic').forEach(b => b.onclick = () => assist(b.dataset.topic));

// ---------- menu, search toggles, shortcuts ----------
function openSecurity() { go('prefs'); $('securityPanel').open = true; $('securityPanel').scrollIntoView(); }
$('toSecurity').onclick = openSecurity;
$('menuBtn').onclick = () => {
  const item = (label, action) => h('button', { type: 'button', onclick: () => { closeSheet(); action(); } }, label);
  fill('drawerBody', h('div', { class: 'word', style: 'font-size:24px' }, 'ZOL', h('span', { class: 'brand' }, 'VIA')),
    h('div', { class: 'sub' }, profile.display_name + ' · @' + profile.username),
    h('div', { class: 'menu' },
      item('👤  My Profile', () => go('settings')), item('🔔  Notifications', () => go('alerts')),
      item('🎁  My Gifts & Wallet', () => go('mygifts')), item('🤖  AI Assistant', () => go('ai')),
      item('⚙️  Settings', () => go('prefs'))),
    h('button', { class: 'btn danger', type: 'button', onclick: () => { closeSheet(); $('logout').onclick(); } }, 'Log Out'));
  $('drawer').hidden = false;
};
function toggleSearch(box, input) {
  $(box).hidden = !$(box).hidden;
  if (!$(box).hidden) return $(input).focus();
  $(input).value = '';
  render();
}
$('searchToggle').onclick = () => toggleSearch('homeSearchBox', 'homeSearch');
$('chatSearchToggle').onclick = () => toggleSearch('chatSearchBox', 'chatFilter');
function openAdd() { $('findForm').hidden = false; $('findNum').focus(); }
$('addToggle').onclick = () => { if ($('findForm').hidden) return openAdd(); $('findForm').hidden = true; fill('found'); };
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => history.back());
$('editBtn').onclick = () => $('editPanel').hidden = !$('editPanel').hidden;

db.auth.getSession().then(({ data }) => { if (data.session) enter(); else show('welcome'); });
