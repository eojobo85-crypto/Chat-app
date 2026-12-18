(function () {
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
