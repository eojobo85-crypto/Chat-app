//////////////// ZOLVIA v7: install as an app (if the first line looks odd, that is fine)
let installEvent = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}
const installBtn = h('button', { type: 'button', class: 'btn', id: 'installBtn', hidden: true }, 'Install ZOLVIA app');
const installNote = h('p', { class: 'sub', id: 'installNote' });
const installPanel = h('details', null, h('summary', null, '📲 Install ZOLVIA app'), h('div', { class: 'panel' }, installNote, installBtn));
document.querySelector('#bgChips').closest('details').before(installPanel);
function paintInstall() {
  if (standalone()) { installNote.textContent = 'ZOLVIA is installed on this phone. You are using the app now. ✓'; installBtn.hidden = true; return; }
  if (installEvent) { installNote.textContent = 'Put ZOLVIA on your home screen so it opens like a normal app, full screen.'; installBtn.hidden = false; return; }
  installBtn.hidden = true;
  installNote.textContent = 'To install: open the Chrome menu (the three dots) and tap "Install app" or "Add to Home screen". If you do not see it, open this page in Chrome first.';
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; paintInstall(); });
addEventListener('appinstalled', () => { installEvent = null; installBtn.hidden = true; installNote.textContent = 'ZOLVIA was added to your home screen. ✓'; say('ZOLVIA installed.'); });
installBtn.onclick = async () => {
  if (!installEvent) return;
  installEvent.prompt();
  await installEvent.userChoice.catch(() => {});
  installEvent = null; paintInstall();
};
paintInstall();
// load the fast-start add-on (v8-fast.js) right after this file
{ const s = document.createElement('script'); s.src = 'v8-fast.js'; s.async = false; document.body.append(s); }
