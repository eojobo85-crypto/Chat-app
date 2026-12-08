// Adds the friends area to the home screen. Uses db, $, say and pretty from index.html.
(() => {
  const home = $('home');
  const box = document.createElement('div');
  box.innerHTML = `
    <label>Add a friend by number<input id="findNum" inputmode="numeric" maxlength="14" placeholder="99 1234 5678"></label>
    <button class="alt" id="findBtn">Search</button>
    <div id="found"></div>
    <div id="friendList"></div>`;
  home.insertBefore(box, $('newName').parentElement);

  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };

  const card = (person, ...buttons) => {
    const node = el('div');
    node.style.cssText = 'border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:10px';
    const number = el('div', pretty(person.app_number));
    number.style.color = 'var(--muted)';
    node.append(el('strong', person.display_name), number, ...buttons);
    return node;
  };

  const button = (text, action, alt) => {
    const node = el('button', text);
    if (alt) node.className = 'alt';
    node.onclick = async () => {
      node.disabled = true;
      await action();
      node.disabled = false;
    };
    return node;
  };

  let latest = 0;
  async function load() {
    const turn = ++latest;
    const { data, error } = await db.rpc('my_friends');
    if (turn !== latest || home.hidden) return;
    if (error) return say(error.message);
    const list = $('friendList');
    list.replaceChildren();
    const group = (title, status, buttons) => {
      const people = data.filter(p => p.status === status);
      if (!people.length) return;
      const heading = el('p', title);
      heading.style.margin = '18px 0 0';
      list.append(heading, ...people.map(p => card(p, ...buttons(p))));
    };
    group('Friend requests', 'incoming', p => [
      button('Accept', () => answer(p.id, true)),
      button('Decline', () => answer(p.id, false), true)
    ]);
    group('My friends', 'friend', () => []);
    group('Waiting for reply', 'sent', () => []);
  }

  async function answer(id, accept) {
    const { error } = await db.rpc('answer_friend_request', { from_id: id, accept });
    say(error ? error.message : accept ? 'Friend added.' : 'Request declined.');
    await load();
  }

  const results = {
    sent: 'Friend request sent.',
    pending: 'You already sent a request.',
    friends: 'You are already friends.',
    accepted: 'You are now friends.',
    self: 'That is your own number.',
    not_found: 'No user has that number.'
  };

  $('findBtn').onclick = async () => {
    say();
    $('found').replaceChildren();
    const num = $('findNum').value.replace(/\D/g, '');
    if (num.length !== 10) return say('Enter the full 10-digit number.');
    const { data, error } = await db.rpc('find_by_number', { num });
    if (error) return say(error.message);
    if (!data.length) return say(results.not_found);
    $('found').replaceChildren(card(data[0], button('Add friend', async () => {
      const reply = await db.rpc('send_friend_request', { num });
      say(reply.error ? reply.error.message : results[reply.data]);
      if (!reply.error) $('found').replaceChildren();
      await load();
    })));
  };

  const refresh = () => {
    if (!home.hidden) return load();
    latest++;
    $('findNum').value = '';
    $('found').replaceChildren();
    $('friendList').replaceChildren();
  };
  new MutationObserver(refresh).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  setInterval(() => { if (!home.hidden && !document.hidden) load(); }, 15000);
  refresh();
})();
