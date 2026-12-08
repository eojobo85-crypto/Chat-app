(() => {
  const home = $('home'), chat = $('chat'), list = $('friendList');
  const line = document.createElement('div');
  line.style.cssText = 'font-size:12px;color:var(--accent)';
  $('chatName').parentElement.append(line);
  let friend = null, channel = null, online = false, until = 0, sent = 0, busy = false;

  const paint = () => {
    line.textContent = !friend ? '' : Date.now() < until ? 'typing...' : online ? 'Online' : 'Offline';
  };
  async function check() {
    const id = friend;
    if (!id || document.hidden) return;
    const { data, error } = await db.rpc('is_online', { friend_id: id });
    if (!error && friend === id) { online = data; paint(); }
  }
  async function start() {
    if (home.hidden || busy) return;
    busy = true;
    const { data } = await db.auth.getSession();
    if (data.session) {
      await db.rpc('heartbeat');
      if (!channel) {
        db.realtime.setAuth(data.session.access_token);
        channel = db.channel('typing-to-me')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'typing' }, change => {
            if (change.new.sender !== friend) return;
            until = Date.now() + 4000;
            paint();
            setTimeout(paint, 4100);
          })
          .subscribe();
      }
    }
    busy = false;
  }

  list.addEventListener('click', async e => {
    const card = [...list.children].find(n => n.contains(e.target));
    if (!card || card.tagName === 'P') return;
    const number = card.children[1].textContent;
    const { data } = await db.rpc('my_friends');
    const person = data && data.find(p => p.status === 'friend' && pretty(p.app_number) === number);
    if (!person) return;
    friend = person.id;
    online = false;
    until = 0;
    line.textContent = '';
    check();
  });

  $('text').addEventListener('input', () => {
    if (!friend || !$('text').value || Date.now() - sent < 2000) return;
    sent = Date.now();
    db.rpc('set_typing', { to_id: friend }).then();
  });

  new MutationObserver(() => { if (chat.hidden) { friend = null; paint(); } })
    .observe(chat, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => {
    if (!home.hidden) return start();
    if (channel) db.removeChannel(channel);
    channel = null;
  }).observe(home, { attributes: true, attributeFilter: ['hidden'] });
  $('logout').addEventListener('click', () => db.rpc('go_offline').then(), true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { start(); check(); } });
  setInterval(() => { if (!document.hidden) start(); }, 20000);
  setInterval(check, 5000);
  start();
})();
