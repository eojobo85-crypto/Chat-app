//////////////////////////////////////////////////////////////////
// ---------- ZOLVIA v14: Wallet page (real coins, real history, no cash-out) ----------
(() => {
  const fmt = n => Number(n).toLocaleString('en-US');
  let all = false;
  const css = document.createElement('style');
  css.textContent = '#tab-mygifts.zv-w .sub-head h1{flex:1}#zvW{display:grid;gap:12px}' +
    '.zw-card{border:1.5px solid #5a26c9;background:#05020c;border-radius:20px;padding:14px;box-shadow:0 0 18px #6a2ff033}' +
    '.zw-hero{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#2a0f66,#10062b 70%);padding:16px}.zw-hero svg{width:84px;height:84px;flex:none;filter:drop-shadow(0 6px 14px #9b30ff99)}' +
    '.zw-hero small{display:block;font-size:14px;color:#cdbbff}.zw-hero b{display:block;font-size:34px;line-height:1.2;font-weight:800;white-space:nowrap}' +
    '.zw-claim{width:100%;margin-top:10px;padding:11px;border-radius:14px;border:1.5px solid #6a2ff0;background:#0d0720;color:#fff;font-weight:700;font-size:14px}.zw-claim.go{background:linear-gradient(90deg,#6a2ff0,#a24bff);border-color:transparent}' +
    '.zw-card h2{margin:0 0 10px;font-size:17px;display:flex;justify-content:space-between;align-items:center}.zw-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}' +
    '.zw-tiles button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:16px;border:1.5px solid #5a26c9;background:#0d0720;color:#fff;font-weight:700;font-size:13px}.zw-tiles button span{font-size:34px;line-height:1}' +
    '.zw-tx{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #2a1659}.zw-tx:first-of-type{border-top:0}.zw-tx i{font-style:normal;font-size:28px;width:46px;height:46px;border-radius:12px;background:#12082b;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.zw-tx .m{flex:1;min-width:0}.zw-tx strong{display:block;font-size:15px}.zw-tx .s{font-size:12.5px;color:#a99bd6}.zw-tx .a{text-align:right;font-size:13px;color:#a99bd6;white-space:nowrap}.zw-tx .a b{display:block;font-size:15px;color:#ff6b7a}' +
    '.zw-see{background:none;border:1.5px solid #5a26c9;color:#fff;border-radius:14px;padding:4px 12px;font-size:13px;font-weight:700}.zw-note{text-align:center;font-size:12.5px;color:#a99bd6;padding:0 8px}';
  document.head.append(css);
  const wallet_svg = '<svg viewBox="0 0 96 96"><defs><linearGradient id="zwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c06bff"/><stop offset="1" stop-color="#5a1fd6"/></linearGradient></defs><rect x="8" y="20" width="70" height="58" rx="14" fill="url(#zwg)"/><rect x="48" y="38" width="40" height="26" rx="10" fill="#2a0f66" stroke="#e0b8ff" stroke-width="2"/><circle cx="62" cy="51" r="5" fill="#ffd45c"/><text x="22" y="62" font-size="34" font-weight="800" fill="#fff" font-family="sans-serif">Z</text><circle cx="78" cy="78" r="11" fill="#ffd45c"/><circle cx="78" cy="78" r="7" fill="none" stroke="#c98a00" stroke-width="2"/></svg>';
  const tx = g => {
    const [, name, art, price] = giftInfo(g.gift);
    return h('div', { class: 'zw-tx' }, h('i', null, art),
      h('div', { class: 'm' }, h('strong', null, g.received ? 'Received a Gift' : 'Sent a Gift'),
        h('div', { class: 's' }, h('span', null, g.received ? 'From' : 'To'), ' ' + g.other_name + ' · ' + name)),
      h('div', { class: 'a' }, g.received ? '' : h('b', null, '-' + fmt(price) + ' ', h('span', null, 'Coins')), when(g.created_at)));
  };
  function paint() {
    const box = $('walletBox'), tab = $('tab-mygifts'); if (!box || !tab) return;
    tab.classList.add('zv-w');
    const t = tab.querySelector('.sub-head h1'); if (t) t.textContent = 'ZOLVIA Wallet';
    const hist = $('giftHistory');
    if (hist) [...hist.children].forEach(c => { if (c.id !== 'buyHistory') c.remove(); });
    if (giftState !== 'ready') return;          // the original message (loading / not switched on) stays
    const claim = h('button', { type: 'button', class: 'zw-claim' + (wallet.can_claim ? ' go' : ''), onclick: () => claimFree() },
      wallet.can_claim ? '🎁 Claim 50 free coins' : '🎁 Claimed today. Come back tomorrow 💜');
    const buy = h('button', { type: 'button', hidden: true, onclick: () => { const b = $('buyBtn'); if (b) b.click(); } }, h('span', null, '🪙'), 'Buy Coins');
    const free = h('button', { type: 'button', onclick: () => claimFree() }, h('span', null, '🎁'), 'Free Coins');
    const store = h('button', { type: 'button', onclick: () => go('gifts') }, h('span', null, '🛍️'), 'Gift Store');
    const list = all ? gifts.slice(0, 30) : gifts.slice(0, 3);
    const hidden = h('div', { class: 'welcome-card', hidden: true }, h('div', { class: 'sub' }, ''));   // the buy-coins add-on hooks in here
    fill('walletBox', h('div', { id: 'zvW' },
      h('div', { class: 'zw-card zw-hero-wrap' }, h('div', { class: 'zw-hero', style: 'padding:0;background:none' },
        h('span', { html: 1, ref: 'svg' }), h('div', null, h('small', null, 'My Coins'), h('b', null, '🪙 ' + fmt(wallet.coins)))), claim),
      h('div', { class: 'zw-card' }, h('h2', null, 'More Options'), h('div', { class: 'zw-tiles' }, buy, free, store)),
      h('div', { class: 'zw-card' }, h('h2', null, 'Recent Transactions', gifts.length > 3 ? h('button', { type: 'button', class: 'zw-see', onclick: () => { all = !all; paint(); } }, all ? 'Show less' : 'See All') : ''),
        ...(list.length ? list.map(tx) : [h('div', { class: 's', style: 'color:#a99bd6;padding:6px 0' }, 'No gifts yet. Gifts you send and receive appear here.')])),
      h('p', { class: 'zw-note' }, 'Coins are for gifts in ZOLVIA. They have no cash value and cannot be changed back to money.'),
      hidden));
    const svg = box.querySelector('[ref=svg]'); if (svg) { svg.innerHTML = wallet_svg; svg.style.cssText = 'display:flex'; }
    const sync = () => { buy.hidden = !$('buyBtn'); };
    sync(); new MutationObserver(sync).observe(hidden, { childList: true, subtree: true });
  }
  async function claimFree() {
    if (giftState !== 'ready') return say('Gifts are not available right now.', true);
    if (!wallet.can_claim) return say('You already claimed today. Come back tomorrow.');
    const { error } = await db.rpc('claim_daily');
    if (error) return fail(error);
    say('50 free coins added.'); await loadGifts();
  }
  const before = drawGifts;
  drawGifts = () => { before(); paint(); };
  paint();
})();
;(function () {
  function findNav() {
    var all = document.querySelectorAll('body *');
    var best = null;
    for (var i = 0; i < all.length; i++) {
      var t = all[i].innerText || '';
      if (t.length < 60 && /Home/.test(t) && /Explore/.test(t) &&
          /Gifts/.test(t) && /Wallet/.test(t) && /More/.test(t)) {
        best = all[i];
      }
    }
    var el = best;
    while (el && el !== document.body) {
      if (getComputedStyle(el).position === 'fixed') return el;
      el = el.parentElement;
    }
    return best;
  }
  function isTyping() {
    var a = document.activeElement;
    return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
  }
  function update() {
    var nav = findNav();
    if (nav) nav.style.display = isTyping() ? 'none' : '';
  }
  document.addEventListener('focusin', update);
  document.addEventListener('focusout', function () {
    setTimeout(update, 150);
  });
})();
;(function () {
  var css = document.createElement('style');
  css.textContent =
  '#callScreen{position:fixed;inset:0;z-index:9999;display:none;flex-direction:column;align-items:center;color:#fff;background:radial-gradient(circle at 50% 30%,rgba(110,30,255,.28),rgba(0,0,0,0) 60%),#030008}' +
  '#callScreen:not([hidden]){display:flex}' +
  '#callScreen>*:not(.zc){display:none!important}' +
  '.zc{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:56px 18px 28px;box-sizing:border-box}' +
  '.zc-top{font-size:13px;letter-spacing:.2em;color:#a98bff}' +
  '.zc-mid{display:flex;flex-direction:column;align-items:center;gap:14px}' +
  '.zc-av{position:relative;width:150px;height:150px;border-radius:50%;box-shadow:0 0 0 8px rgba(140,60,255,.14),0 0 70px rgba(140,60,255,.55)}' +
  '.zc-av>*{width:100%!important;height:100%!important;border-radius:50%;font-size:64px}' +
  '.zc-av::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:2px solid rgba(160,90,255,.6);opacity:0;pointer-events:none}' +
  '#callScreen[data-state=ringing] .zc-av::after,#callScreen[data-state=incoming] .zc-av::after,#callScreen[data-state=connecting] .zc-av::after{animation:zcPulse 1.6s ease-out infinite}' +
  '@keyframes zcPulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.45);opacity:0}}' +
  '.zc-name{font-size:30px;font-weight:700}' +
  '.zc-st{font-size:18px;color:#cdbcff}' +
  '.zc-panel{width:100%;max-width:420px;box-sizing:border-box;padding:22px 14px 18px;border:1.5px solid #5a2de0;border-radius:32px;background:rgba(10,4,24,.92);display:grid;grid-template-columns:repeat(3,1fr);gap:20px 6px;box-shadow:0 0 30px rgba(120,50,255,.25)}' +
  '.zc-b{background:none;border:0;color:#fff;display:flex;flex-direction:column;align-items:center;gap:8px;font:inherit;font-size:15px}' +
  '.zc-c{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#150a2c;border:1px solid #3a1d86}' +
  '.zc-b.on .zc-c{background:#fff;color:#1b0b3d;border-color:#fff}' +
  '.zc-b.dim .zc-c{opacity:.45}' +
  '.zc-b.end .zc-c,.zc-in .dec .zc-c{background:#ff1148;border-color:#ff1148}' +
  '.zc-in .acc .zc-c{background:#19c37d;border-color:#19c37d}' +
  '.zc-in{display:none;gap:70px;margin-bottom:34px;justify-content:center}' +
  '.zc-in .zc-c{width:76px;height:76px}' +
  '#callScreen[data-state=incoming] .zc-panel{display:none}' +
  '#callScreen[data-state=incoming] .zc-in{display:flex}' +
  '.zc-sheet{position:absolute;inset:0;background:rgba(0,0,0,.6);display:none;align-items:flex-end}' +
  '.zc-sheet:not([hidden]){display:flex}' +
  '.zc-card{width:100%;margin:16px;padding:8px;border:1.5px solid #5a2de0;border-radius:24px;background:#0b0614}' +
  '.zc-card button{display:block;width:100%;padding:16px;background:none;border:0;color:#fff;font:inherit;font-size:17px;text-align:left}' +
  '#zcBar{position:fixed;top:0;left:0;right:0;z-index:10000;padding:12px 14px;background:linear-gradient(90deg,#4b1fd0,#8b2cff);color:#fff;text-align:center;font-weight:600}' +
  '#zcBar[hidden]{display:none}';
  document.head.append(css);

  function svg(inner) {
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }
  var PH = 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z';
  var IC = {
    spk: svg('<path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/>'),
    vid: svg('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 10l6-3v10l-6-3"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'),
    micoff: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M4 4l16 16"/>'),
    more: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'),
    share: svg('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>'),
    end: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" style="transform:rotate(135deg)"><path d="' + PH + '"/></svg>',
    acc: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="' + PH + '"/></svg>'
  };
  function B(id, cls, icon, label) {
    return '<button type="button" class="zc-b ' + cls + '" id="' + id + '"><span class="zc-c">' + icon + '</span><span class="zc-l">' + label + '</span></button>';
  }

  var el = function (id) { return document.getElementById(id); };
  var minimized = false, lastId = null;

  function build() {
    var s = el('callScreen');
    var root = document.createElement('div');
    root.className = 'zc';
    root.innerHTML =
      '<div class="zc-top">ZOLVIA · VOICE CALL</div>' +
      '<div class="zc-mid"><div class="zc-av" id="zcAvatar"></div><div class="zc-name" id="zcName"></div><div class="zc-st" id="zcState"></div></div>' +
      '<div style="width:100%;display:flex;flex-direction:column;align-items:center">' +
        '<div class="zc-in">' + B('zcDecline', 'dec', IC.end, 'Decline') + B('zcAccept', 'acc', IC.acc, 'Accept') + '</div>' +
        '<div class="zc-panel">' +
          B('zcSpeaker', 'on', IC.spk, 'Speaker') + B('zcVideo', 'dim', IC.vid, 'Video') + B('zcMute', '', IC.mic, 'Mute') +
          B('zcMore', '', IC.more, 'More') + B('zcShare', '', IC.share, 'Share') + B('zcEnd', 'end', IC.end, 'End') +
        '</div>' +
      '</div>' +
      '<div class="zc-sheet" id="zcSheet" hidden><div class="zc-card">' +
        '<button type="button" id="zcMin">Minimize call</button>' +
        '<button type="button" id="zcHist">View call history</button>' +
        '<button type="button" id="zcClose">Close</button></div></div>';
    s.appendChild(root);

    var bar = document.createElement('div');
    bar.id = 'zcBar'; bar.hidden = true;
    document.body.appendChild(bar);
    bar.onclick = function () { minimized = false; paint(); };

    el('zcAccept').onclick = function () { acceptCall(); };
    el('zcDecline').onclick = function () { hangup(); };
    el('zcEnd').onclick = function () { hangup(); };
    el('zcVideo').onclick = function () { say('Video calls are coming soon.'); };
    el('zcMute').onclick = function () {
      if (!call || !call.stream) return;
      call.muted = !call.muted;
      call.stream.getAudioTracks().forEach(function (t) { t.enabled = !call.muted; });
      paint();
    };
    el('zcSpeaker').onclick = function () {
      if (speakerOptions.length > 1) el('callSpeaker').click();
      else say('Your call plays through the loudspeaker. Use your volume buttons to adjust.');
    };
    el('zcShare').onclick = function () {
      var link = location.origin + location.pathname.replace(/[^\/]*$/, '');
      var text = 'Join me on ZOLVIA - Connect Beyond Borders';
      if (navigator.share) navigator.share({ title: 'ZOLVIA', text: text, url: link }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + link).then(function () { say('Invite link copied.'); });
    };
    el('zcMore').onclick = function () { el('zcSheet').hidden = false; };
    el('zcClose').onclick = function () { el('zcSheet').hidden = true; };
    el('zcMin').onclick = function () { el('zcSheet').hidden = true; minimized = true; paint(); };
    el('zcHist').onclick = function () {
      el('zcSheet').hidden = true; minimized = true; paint();
      try { go('calls'); } catch (e) {}
    };
  }

  function paint() {
    var s = el('callScreen'), bar = el('zcBar');
    if (!call) {
      minimized = false; lastId = null;
      s.hidden = true; bar.hidden = true; el('zcSheet').hidden = true;
      return;
    }
    if (lastId !== call.id) {
      lastId = call.id; minimized = false;
      fill('zcAvatar', avatar(call.other, 'xl'));
    }
    var secs = call.startedAt ? Math.round((Date.now() - call.startedAt) / 1000) : 0;
    var txt = {
      incoming: 'Incoming voice call', ringing: 'Ringing...', connecting: 'Connecting...',
      active: clock(secs), reconnecting: 'Reconnecting... ' + clock(secs)
    }[call.state] || '';
    el('zcName').textContent = call.other.display_name;
    el('zcState').textContent = txt;
    s.dataset.state = call.state;
    s.hidden = minimized;
    el('zcMute').classList.toggle('on', !!call.muted);
    el('zcMute').querySelector('.zc-c').innerHTML = call.muted ? IC.micoff : IC.mic;
    el('zcMute').querySelector('.zc-l').textContent = call.muted ? 'Unmute' : 'Mute';
    bar.hidden = !minimized;
    bar.textContent = 'Ongoing call · ' + call.other.display_name + ' · ' + txt + ' (tap to return)';
  }

  var tries = 0;
  var wait = setInterval(function () {
    tries++;
    if (typeof paintCall === 'function' && typeof acceptCall === 'function' && el('callScreen')) {
      clearInterval(wait);
      build();
      paintCall = paint;
      setInterval(function () { if (call) paint(); }, 1000);
      paint();
    } else if (tries > 60) clearInterval(wait);
  }, 300);
})();
