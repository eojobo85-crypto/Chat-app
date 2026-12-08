// One-to-one chat. Uses db, $, say and pretty from index.html. Load after friends.js.
(() => {
  const home = $('home');
  const style = document.createElement('style');
  style.textContent = `
    #msg{color:var(--text)}
    #chat{position:fixed;top:0;bottom:0;left:0;right:0;max-width:520px;margin:auto;background:var(--bg);display:flex;flex-direction:column;z-index:5}
    #chat header{display:flex;gap:12px;align-items:center;padding:10px 12px;background:var(--card);border-bottom:1px solid var(--line)}
    #chat header button{width:auto;margin:0;padding:8px 14px}
    #chatState{font-size:12px;color:var(--muted)}
    #thread{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px}
    .bubble{max-width:80%;align-self:flex-start;background:var(--card);padding:8px 12px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}
    .bubble.mine{align-self:flex-end;background:#3d4bc4}
    .bubble small{display:block;text-align:right;font-size:11px;opacity:.75}
    .read{color:#6fe3ff;opacity:1;font-weight:700}
    #sendForm{display:flex;gap:8px;padding:10px;background:var(--card)}
    #sendForm input{margin:0;flex:1}
    #sendForm button{width:auto;margin:0}`;
  document.head.append(style);

  const chat = document.createElement('div');
  chat.id = 'chat';
  chat.hidden = true;
  chat.innerHTML = `
    <header><button class="alt" id="back" type="button">Back</button>
      <div><strong id="chatName"></strong><div id="chatState"></div></div></header>
    <div id="thread"></div>
    <form id="sendForm"><input id="text" maxlength="2000" placeholder="Message" autocomplete="off"><button>Send</button></form>`;
  document.body.append(chat);

  let me = null, friend = null, channel = null, live = false, starting = false;
  const messages = new Map(); // client_id -> message

  const state = () => { $('chatState').textContent = live ? 'Live' : 'Connecting...'; };

  function draw(toBottom) {
    if (!friend) return;
    const thread = $('thread');
    const atBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 80;
    const mine = m => m.sender === me;
    const rows = [...messages.values()]
      .filter(m => (mine(m) ? m.recipient : m.sender) === friend.id)
      .sort((a, b) => (a.id || Infinity) - (b.id || Infinity));
    thread.replaceChildren(...rows.map(m => {
      const bubble = document.createElement('div');
      bubble.className = mine(m) ? 'bubble mine' : 'bubble';
      const meta = document.createElement('small');
      meta.textContent = new Date(m.created_at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      if (mine(m)) {
        const tick = document.createElement('span');
        tick.textContent = m.failed ? ' Not sent. Tap to retry' : !m.id ? ' Sending' : m.read_at ? ' ✓✓ Read' : m.delivered_at ? ' ✓✓ Delivered' : ' ✓ Sent';
        if (m.read_at) tick.className = 'read';
        meta.append(tick);
      }
      bubble.append(m.body, meta);
      if (m.failed) bubble.onclick = () => deliver(m);
      return bubble;
    }));
    if (toBottom || atBottom) thread.scrollTop = thread.scrollHeight;
  }

  function keep(m) {
    const old = messages.get(m.client_id + m.sender) || {};
    messages.set(m.client_id + m.sender, {
      ...old, ...m, failed: false,
      delivered_at: m.delivered_at || old.delivered_at,
      read_at: m.read_at || old.read_at
    });
  }

  async function markRead() {
    if (!friend || document.hidden) return;
    const unread = [...messages.values()].some(m => m.sender === friend.id && !m.read_at);
    if (unread) await db.rpc('mark_read', { from_id: friend.id });
  }

  async function sync() {
    const who = friend;
    if (!who) return;
    const { data, error } = await db.from('messages').select('*')
      .or(`and(sender.eq.${me},recipient.eq.${who.id}),and(sender.eq.${who.id},recipient.eq.${me})`)
      .order('id', { ascending: false }).limit(100);
    if (friend !== who) return;
    if (error) { $('chatState').textContent = 'Could not load messages'; return; }
    data.forEach(keep);
    state();
    draw();
    await markRead();
  }

  async function deliver(m) {
    m.failed = false;
    draw(true);
    const { data, error } = await db.rpc('send_message', { to_id: m.recipient, body: m.body, client_id: m.client_id });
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

  function open(person) {
    friend = person;
    $('chatName').textContent = person.display_name;
    $('text').value = '';
    chat.hidden = false;
    history.pushState({ chat: true }, '');
    state();
    draw(true);
    sync().then(() => { $('thread').scrollTop = $('thread').scrollHeight; });
  }

  const close = () => { friend = null; chat.hidden = true; };
  $('back').onclick = () => history.back();
  addEventListener('popstate', close);

  async function start() {
    if (channel || starting) return;
    starting = true;
    const { data } = await db.auth.getSession();
    starting = false;
    if (!data.session || home.hidden || channel) return;
    me = data.session.user.id;
    db.realtime.setAuth(data.session.access_token);
    channel = db.channel('my-messages')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, change => {
        const m = change.new;
        if (!m || !m.client_id) return;
        keep(m);
        draw();
        if (change.eventType === 'INSERT' && m.recipient === me) db.rpc('mark_delivered').then(markRead);
      })
      .subscribe(status => {
        live = status === 'SUBSCRIBED';
        if (friend) { state(); sync(); }
      });
    await db.rpc('mark_delivered');
  }

  function stop() {
    if (channel) db.removeChannel(channel);
    channel = null;
    live = false;
    messages.clear();
    $('thread').replaceChildren();
    close();
  }

  // Make accepted friends tappable.
  const list = $('friendList');
  const decorate = () => {
    let section = '';
    [...list.children].forEach(node => {
      if (node.tagName === 'P') { section = node.textContent; return; }
      if (section !== 'My friends') return;
      const number = node.children[1].textContent;
      const hint = document.createElement('div');
      hint.textContent = 'Tap to chat';
      hint.style.color = 'var(--accent)';
      node.append(hint);
      node.style.cursor = 'pointer';
      node.onclick = async () => {
        const { data, error } = await db.rpc('my_friends');
        if (error) return say(error.message);
        const person = data.find(p => p.status === 'friend' && pretty(p.app_number) === number);
        if (!person) return;
        await start();
        say();
        open(person);
      };
    });
  };
  new MutationObserver(decorate).observe(list, { childList: true });
  decorate();

  new MutationObserver(() => home.hidden ? stop() : start())
    .observe(home, { attributes: true, attributeFilter: ['hidden'] });
  if (!home.hidden) start();

  const catchUp = () => {
    if (home.hidden || document.hidden || !me) return;
    db.rpc('mark_delivered').then(sync);
  };
  document.addEventListener('visibilitychange', catchUp);
  addEventListener('online', catchUp);
  setInterval(catchUp, 10000); // backup in case the live connection drops
})();
