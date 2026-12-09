<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<meta name="theme-color" content="#0a0512">
<title>ZOLVIA</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap">
<style>
:root{--bg:#08040f;--card:#150c27;--soft:#211439;--line:#37215c;--text:#f5f1ff;--muted:#b4a7d1;--blue:#b14cff;--purple:#9b30ff;--grad:linear-gradient(135deg,#7a1fff,#b027f5);--green:#34d399;--red:#ff8097;--warn:#ffd073}
*{box-sizing:border-box;margin:0;padding:0}
[hidden]{display:none!important}
html,body{height:100%}
body{font:15px/1.5 'Plus Jakarta Sans',system-ui,sans-serif;background:radial-gradient(circle at 20% 0,#2a0b52,var(--bg) 55%);color:var(--text)}
#shell{height:100vh;height:100dvh;max-width:560px;margin:auto;display:flex;flex-direction:column;position:relative;overflow:hidden}
h1{font-size:25px;font-weight:800;letter-spacing:-.02em}
h2{font-size:13px;font-weight:700;color:var(--muted);margin:22px 4px 10px}
.muted{color:var(--muted)}
button,input{font:inherit;color:inherit}
button{cursor:pointer;border:0;background:none}
button:disabled{opacity:.5;cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;padding:12px 16px;border-radius:16px;background:var(--grad);font-weight:700;margin-top:12px;transition:transform .12s}
.btn:active{transform:scale(.98)}
.btn.ghost{background:var(--soft);border:1px solid var(--line)}
.btn.small{width:auto;min-height:38px;margin:0;padding:7px 14px;border-radius:12px;font-size:13px}
.btn.danger{background:transparent;border:1px solid var(--red);color:var(--red)}
.field{display:block;margin-top:14px;font-size:13px;color:var(--muted)}
.input{width:100%;margin-top:6px;min-height:48px;padding:12px 16px;border-radius:16px;border:1px solid var(--line);background:var(--bg);color:var(--text);font-size:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px}
.scroll{flex:1;overflow-y:auto;padding:20px 16px}
.view{animation:in .25s ease}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;border-radius:18px;background:var(--card);border:1px solid var(--line);margin-bottom:8px}
.grow{flex:1;min-width:0}
.line{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:13px;color:var(--muted)}
.avatar{position:relative;flex:none;width:48px;height:48px;border-radius:50%;background:var(--grad);display:grid;place-items:center;font-weight:800;font-size:18px}
.avatar img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}
.avatar.on::after{content:'';position:absolute;right:0;bottom:0;width:13px;height:13px;border-radius:50%;background:var(--green);border:2px solid var(--card)}
.avatar.xl{width:104px;height:104px;font-size:38px;margin:0 auto}
.badge{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--purple);font-size:12px;font-weight:700;display:grid;place-items:center}
.number{font:800 26px ui-monospace,monospace;letter-spacing:.04em;margin:4px 0 6px}
.hero{background:var(--grad);border:0}
.hero .btn{background:rgba(255,255,255,.18);margin:0}
.two{display:flex;gap:10px;margin-top:10px}
.strip{display:flex;gap:14px;overflow-x:auto;padding:2px}
.strip button{width:64px;flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}
.strip span.line{max-width:64px}
.empty{text-align:center;color:var(--muted);padding:28px 16px;border:1px dashed var(--line);border-radius:22px}
.empty strong{display:block;color:var(--text);margin-bottom:4px}
.skel{height:74px;border-radius:18px;margin-bottom:8px;background:linear-gradient(90deg,var(--card),var(--soft),var(--card));background-size:200% 100%;animation:shine 1.2s infinite}
@keyframes shine{to{background-position:-200% 0}}
nav{display:flex;background:var(--card);border-top:1px solid var(--line);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;color:var(--muted);padding:6px 0;border-radius:14px;position:relative;min-width:0}
nav button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
nav button.active{color:#fff;background:var(--soft)}
nav .badge{position:absolute;top:2px;left:55%}
#main,#chat{flex:1;display:flex;flex-direction:column;min-height:0}
#chat{position:absolute;inset:0;background:var(--bg);z-index:3;animation:in .2s ease}
#chat header{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--card);border-bottom:1px solid var(--line)}
.round{flex:none;width:44px;height:44px;border-radius:50%;background:var(--soft);display:grid;place-items:center}
.round svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#thread{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:6px}
#thread .empty{margin:auto}
.day{align-self:center;font-size:12px;color:var(--muted);background:var(--card);padding:3px 12px;border-radius:12px;margin:8px 0}
.bubble{max-width:82%;align-self:flex-start;background:var(--soft);padding:9px 13px;border-radius:20px 20px 20px 6px;white-space:pre-wrap;overflow-wrap:anywhere}
.bubble.mine{align-self:flex-end;background:linear-gradient(135deg,#6a1be0,#9a22d6);border-radius:20px 20px 6px 20px}
.bubble small{display:block;text-align:right;font-size:11px;opacity:.75;white-space:nowrap}
.bubble .read{color:#8ff0ff;font-weight:700}
.bubble.failed{outline:1px solid var(--red);cursor:pointer}
#sendForm{display:flex;gap:8px;padding:10px 10px calc(10px + env(safe-area-inset-bottom));background:var(--card)}
#sendForm .input{margin:0;border-radius:24px}
#sendForm .round{background:var(--grad)}
#toast{position:absolute;left:16px;right:16px;bottom:84px;z-index:9;padding:12px 16px;border-radius:16px;background:#2e1857;border:1px solid var(--line);text-align:center;animation:in .2s ease}
#toast.bad{border-color:var(--red);color:#ffd5dc}
#offline{background:#5a2740;text-align:center;font-size:13px;padding:6px}
.logo{width:72px;height:72px;border-radius:24px;background:var(--grad);display:grid;place-items:center;margin:6vh auto 16px;font-size:32px}
.center{text-align:center}
.code{font:800 20px ui-monospace,monospace;text-align:center;padding:18px 8px;border:1px dashed var(--warn);border-radius:16px;margin:14px 0;overflow-wrap:anywhere}
.warn{color:var(--warn)}
.check{display:flex;gap:10px;margin-top:14px}
.check input{width:20px;height:20px;flex:none}
/* polish */
h1{line-height:1.25}
h2{display:flex;justify-content:space-between;align-items:center;margin:26px 4px 12px;text-transform:uppercase;letter-spacing:.07em;font-size:12px}
h2 button{color:#cf9bff;font-weight:700;font-size:12px;text-transform:none;letter-spacing:0;padding:4px 0}
.scroll{padding:22px 16px 28px}
.row{padding:13px 14px;margin-bottom:10px;border-radius:20px;transition:transform .12s,border-color .2s,background .2s}
.row[role=button]{cursor:pointer}
.row[role=button]:active{transform:scale(.98);background:var(--soft)}
.row.new{border-color:var(--purple);background:linear-gradient(135deg,#1f0f3d,#2d1157)}
.row.new .preview{color:var(--text);font-weight:700}
.meta{display:flex;flex-direction:column;align-items:flex-end;gap:5px;flex:none}
.on-text{color:var(--green)}
svg.i{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.search{position:relative;display:block;margin:0 0 14px}
.search svg{position:absolute;left:16px;top:14px;color:var(--muted)}
.search .input{margin:0;padding-left:46px;border-radius:24px;background:var(--card)}
.chips{display:flex;gap:8px;margin-bottom:14px}
.chips button{padding:7px 16px;border-radius:20px;background:var(--card);border:1px solid var(--line);font-size:13px;font-weight:700;color:var(--muted)}
.chips button.active{background:var(--grad);border-color:transparent;color:#fff}
.icon-btn{flex:none;width:42px;height:42px;border-radius:14px;background:var(--grad);display:grid;place-items:center}
.tile{width:48px;height:48px;flex:none;border-radius:16px;background:var(--grad);display:grid;place-items:center}
.pad{padding:18px;margin-bottom:10px}
.title-row{display:flex;align-items:center;gap:10px;font-weight:700;margin-bottom:6px}
.switch{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-top:16px;cursor:pointer}
.switch input{appearance:none;flex:none;width:46px;height:26px;border-radius:13px;background:var(--line);position:relative;cursor:pointer;transition:background .2s}
.switch input::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s}
.switch input:checked{background:var(--grad)}
.switch input:checked::after{left:23px}
nav button{transition:color .2s,background .2s}
nav button.active svg{stroke:#d19bff}
nav .badge{color:#fff}
.empty svg{display:block;margin:0 auto 10px;width:34px;height:34px;color:#a65cff}
@media (max-width:340px){nav button{font-size:10px}.scroll{padding-left:12px;padding-right:12px}}
/* ZOLVIA */
.word{font-weight:800;letter-spacing:.04em;font-style:italic}
.word.big{font-size:44px;line-height:1.1}
.brand{color:#c06bff}
.mark{display:block;margin:0 auto;width:190px;max-width:55%;-webkit-mask-image:radial-gradient(closest-side,#000 72%,transparent);mask-image:radial-gradient(closest-side,#000 72%,transparent)}
.mark.small{width:130px}
#welcome{display:flex;flex-direction:column;text-align:center;padding-top:6vh;overflow-x:hidden}
.planet{flex:1;min-height:90px;margin:18px -40px 0;border-top:2px solid #a53cff;border-radius:50% 50% 0 0/70px 70px 0 0;background:radial-gradient(#b14cff 1px,transparent 1.6px) 0 0/18px 18px,radial-gradient(ellipse at top,#4a0f8f,transparent 70%);box-shadow:0 -12px 40px -8px #8a1cff}
.tabs{display:flex;background:var(--card);border-radius:30px;padding:4px;margin:22px 0 4px}
.tabs button{flex:1;padding:11px;border-radius:26px;font-weight:700;color:var(--muted)}
.tabs button.active{background:var(--grad);color:#fff}
.with-icon{position:relative;display:block;margin-top:14px}
.with-icon>svg{position:absolute;left:16px;top:14px;color:#fff}
.with-icon .input{margin:0;padding-left:48px;background:var(--card)}
.eye{position:absolute;right:6px;top:4px;height:40px;padding:0 10px;font-size:12px;font-weight:700;color:var(--muted)}
.topbar{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.topbar .word{flex:1;font-size:23px}
.bell{position:relative;width:42px;height:42px;display:grid;place-items:center}
.bell .badge{position:absolute;top:2px;right:0}
.avatar-btn .avatar{width:42px;height:42px}
.welcome-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:18px;border-radius:22px;background:linear-gradient(120deg,#3b0a85,#7a1fd6);margin-bottom:6px}
.quick{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.quick button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 2px;border-radius:18px;background:var(--card);border:1px solid var(--line);font-size:11.5px;font-weight:700}
.quick svg.i{width:28px;height:28px;color:#c06bff}
.fab{position:absolute;right:18px;bottom:88px;width:56px;height:56px;border-radius:50%;background:var(--grad);display:grid;place-items:center;box-shadow:0 8px 24px #7a1fff88;z-index:2}
.menu{background:var(--card);border:1px solid var(--line);border-radius:22px;overflow:hidden;margin-top:16px}
.menu summary,.menu>button{display:flex;align-items:center;gap:12px;width:100%;padding:16px;cursor:pointer;list-style:none;font-weight:700;text-align:left;border-bottom:1px solid var(--line)}
.menu summary::-webkit-details-marker{display:none}
.menu summary::after,.menu>button::after{content:'›';margin-left:auto;font-size:20px;color:var(--muted);transition:transform .2s}
.menu details[open] summary::after{transform:rotate(90deg)}
.panel{padding:16px;border-bottom:1px solid var(--line);animation:in .2s ease}
.stats{margin:8px 0;color:var(--muted);font-size:13px}.stats strong{display:block;font-size:20px;color:var(--text)}
.shield{width:96px;height:96px;margin:4px auto 14px;border-radius:30px;background:var(--grad);display:grid;place-items:center;box-shadow:0 0 40px #8a1cff99}
.shield svg.i{width:52px;height:52px}
.alert-box{border:1px solid #8c6a1f;background:#2b1d10;color:var(--warn);border-radius:16px;padding:12px 14px;font-size:13px}
/* ZOLVIA 2 */
:root{--bg:#07040f;--card:#130d24;--soft:#1d1436;--line:#2d2150;--muted:#aca0c8;--violet:#b45cff}
body{background:radial-gradient(circle at 50% -10%,#24084a,var(--bg) 45%)}
.scroll{padding:16px 14px 24px}
h1{font-size:23px}
h2{text-transform:none;letter-spacing:0;font-size:15.5px;font-weight:800;color:var(--text);margin:18px 2px 10px}
h2 button{color:var(--violet);font-size:13px}
.btn{border-radius:24px;background:linear-gradient(135deg,#6d12ff,#9d1cf5);box-shadow:0 6px 18px #6d12ff40}
.btn.ghost,.btn.danger{box-shadow:none}
.btn.small{border-radius:20px}
.head{display:flex;align-items:center;gap:8px;margin-bottom:14px;min-height:42px}
.head h1{flex:1;min-width:0}
.head.sub-head h1{font-size:18px}
.back-btn{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:30px;line-height:1}
.bell svg.i{width:25px;height:25px}
.bell .badge{background:#ff2d55;color:#fff;top:0;right:-2px}
.topbar{gap:6px;margin-bottom:14px}
.topbar .word{text-align:center;font-size:25px}
.topbar .bell{width:38px}
.welcome-card{padding:16px;border:1px solid #7a2be6;background:linear-gradient(120deg,#2e0873,#6d17d9 70%,#4a0ca8);box-shadow:0 8px 28px #5b10c955;margin:0}
.crown{flex:none;width:58px;height:58px;border-radius:50%;border:2px solid #d9c4ff;background:#1a0840;display:grid;place-items:center;font-size:29px}
.hello{font-size:19px;font-weight:800}
.chev{font-size:28px;line-height:1}
.numbar{display:flex;align-items:center;gap:7px;margin-top:10px;padding:9px 10px 9px 14px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.number{font:800 19px ui-monospace,monospace;margin:0;white-space:nowrap}
.mini{flex:none;width:38px;height:38px;border-radius:12px;background:var(--soft);border:1px solid var(--line);display:grid;place-items:center}
.quick{gap:9px}
.quick button{background:linear-gradient(#1b1238,#100a22);padding:12px 2px 9px;font-size:11px;white-space:nowrap}
.quick svg{width:40px;height:40px;filter:drop-shadow(0 4px 8px #7a1fff99)}
.strip button{width:68px;font-weight:700}
.strip .avatar{width:64px;height:64px;font-size:22px;border:2px solid #4b2a86}
.strip img{border:0}
.strip small{font-size:11px;font-weight:500;color:var(--muted);margin-top:-5px}
.strip small.on-text{color:var(--green)}
.plus{width:64px;height:64px;border-radius:50%;border:2px dashed var(--violet);display:grid;place-items:center;font-size:28px;color:var(--violet)}
.banner{display:flex;align-items:center;gap:14px;width:100%;text-align:left;margin-top:16px;padding:14px 16px;border-radius:20px;border:1px solid #5a22b5;background:linear-gradient(100deg,#3d0d8a,#1d0a45)}
.banner strong{font-size:18px;display:block}
.banner-art{font-size:46px;line-height:1.1;filter:drop-shadow(0 0 14px #c05bff)}
.list .row{background:none;border:0;border-bottom:1px solid #1f1737;border-radius:0;margin:0;padding:12px 2px}
.list .row.new{background:none}
.list .avatar,#tab-alerts .avatar{width:56px;height:56px;font-size:21px}
.list strong{font-size:15.5px}
.avatar.on::after{width:15px;height:15px;background:#19e36b;border-color:var(--bg)}
.badge{background:linear-gradient(135deg,#7a1fff,#b027f5);color:#fff}
.preview.typing{color:var(--violet);font-style:italic}
.chips{overflow-x:auto}
.chips button{flex:1;white-space:nowrap;background:var(--soft);border-color:transparent;color:#fff;padding:9px 14px}
.search .input{background:var(--soft)}
.fab{bottom:84px;width:58px;height:58px}
nav{background:#0c0719;padding-top:4px}
nav button.active{background:none;color:var(--violet);font-weight:700}
nav button.active svg{stroke:var(--violet);fill:#b45cff55}
nav .badge{background:#ff2d55}
/* profile */
.cover{position:relative;height:230px;margin:-16px -14px 0;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 70% 20%,#9b30ff,#2c0a66 55%,#12072b);font-size:90px;font-weight:800;color:#ffffff30}
.cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cover::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 45%,var(--bg))}
.cover button{position:absolute;top:12px;z-index:2;background:#0008}
.cover .back-btn{left:12px}
.dots{right:12px;width:38px;height:38px;border-radius:50%;font-size:22px;font-weight:800}
.profile-card{position:relative;text-align:center;margin-top:-54px}
.profile-card .avatar.xl{width:92px;height:92px;border:3px solid var(--violet);box-shadow:0 0 24px #8a1cff88}
.profile-card h1{margin-top:8px;overflow-wrap:anywhere}
.bio{margin-top:6px;overflow-wrap:anywhere;white-space:pre-wrap}
.statline{display:flex;margin:12px 0 4px}
.statline div{flex:1;font-size:12px;color:var(--muted)}
.statline strong{display:block;font-size:18px;color:var(--text)}
.profile-card .menu,.profile-card .card{text-align:left}
.menu{border-radius:18px;margin-top:12px}
.menu summary,.menu>button{font-weight:500;padding:14px}
.menu summary svg.i,.menu>button svg.i{color:#fff}
.menu>button .end{margin-left:auto;color:var(--muted)}
.menu>button .end+*,.menu>button:has(.end)::after{margin-left:8px}
.me-card{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.me-card .avatar{width:60px;height:60px}
/* gifts */
.wallet{display:flex;align-items:center;gap:6px;padding:5px 5px 5px 12px;border-radius:22px;background:var(--soft);border:1px solid var(--line);font-weight:800;font-size:14px}
.wallet b{width:26px;height:26px;border-radius:50%;background:var(--grad);display:grid;place-items:center;font-size:18px}
.gift-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.gift{display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 4px 10px;border-radius:16px;background:linear-gradient(#1c1239,#0f0922);border:2px solid var(--line);font-size:12px;font-weight:700;min-width:0}
.gift .art{font-size:44px;line-height:1.25;filter:drop-shadow(0 6px 10px #8a1cff88)}
.gift small{color:#ffd45c;font-size:12px}
.gift.picked{border-color:var(--violet);background:linear-gradient(#3b1580,#1b0b40);box-shadow:0 0 18px #9b30ff88}
#sendGift{position:sticky;bottom:0;margin-top:16px}
.note{border:1px solid var(--line);background:var(--soft);border-radius:16px;padding:12px 14px;font-size:13px;margin-bottom:12px}
.emoji-dot{flex:none;width:48px;height:48px;border-radius:16px;background:var(--soft);display:grid;place-items:center;font-size:26px}
/* assistant */
.ai{text-align:center}
.robot{width:210px;max-width:62%;-webkit-mask-image:radial-gradient(closest-side,#000 68%,transparent);mask-image:radial-gradient(closest-side,#000 68%,transparent)}
.speech{margin:4px 18px 14px;padding:14px;border-radius:20px;border:1px solid #6a2fd0;background:#170c33}
.topic{display:block;margin:10px auto;min-width:170px;padding:12px 22px;border-radius:14px;background:#1b0f3a;border:1px solid #6a2fd0;font-weight:700}
.topic.active{background:var(--grad)}
.answer{text-align:left;margin:14px 0}
/* overlays */
.overlay{position:absolute;inset:0;z-index:6;background:#000a;display:flex}
#sheet{align-items:flex-end}
.sheet{width:100%;max-height:80%;overflow-y:auto;padding:18px 16px calc(18px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:#120a26;border-top:1px solid var(--line);animation:in .2s ease}
.drawer{width:78%;max-width:300px;height:100%;overflow-y:auto;padding:18px 14px;background:#100922;border-right:1px solid var(--line);animation:slide .2s ease}
@keyframes slide{from{transform:translateX(-30px);opacity:0}}
#toast{z-index:12}
/* chat */
#chat{background:radial-gradient(circle at 50% 0,#1b0838,var(--bg) 60%)}
.who{display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-align:left}
#sendForm .round.soft{background:var(--soft);font-size:22px}
.bubble.present{text-align:center;min-width:140px;border:1px solid var(--violet)}
.bubble.present .art{display:block;font-size:52px;line-height:1.3}
/* welcome and login */
#welcome{padding-top:4vh}
#welcome .mark{width:200px}
.globe{flex:1;min-height:120px;display:flex;align-items:center;justify-content:center;margin:8px -14px}
.globe img{width:100%;max-height:100%;object-fit:cover;-webkit-mask-image:linear-gradient(transparent,#000 18%,#000 80%,transparent);mask-image:linear-gradient(transparent,#000 18%,#000 80%,transparent)}
.or{display:flex;align-items:center;gap:12px;color:var(--muted);margin-top:16px}
.or::before,.or::after{content:'';flex:1;height:1px;background:var(--line)}
@media (max-width:340px){.quick button{font-size:10px}.quick svg{width:34px;height:34px}.number{font-size:16px}.gift .art{font-size:36px}}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d27bff"/><stop offset="1" stop-color="#5a12ff"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fc8ff"/><stop offset="1" stop-color="#3a2bff"/></linearGradient></defs></svg>
<div id="shell">
  <div id="offline" hidden>You are offline. Messages will not send until you reconnect.</div>
  <div id="loading" class="scroll"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>

  <section id="welcome" class="scroll view" hidden>
    <img class="mark logo-img" alt="ZOLVIA logo">
    <div class="word big">ZOL<span class="brand">VIA</span></div>
    <p>Connect Beyond Borders.</p>
    <div class="globe"><img id="globeImg" alt=""></div>
    <p>Chat • Share • Make Friends<br>Send Gifts • Have Fun</p>
    <button class="btn" id="getStarted">Get Started →</button>
  </section>

  <section id="auth" class="scroll view" hidden>
    <img class="mark small logo-img" alt="">
    <div class="center"><div class="word" style="font-size:34px">ZOL<span class="brand">VIA</span></div><p>Connect Beyond Borders.</p></div>
    <div class="tabs"><button type="button" id="loginTab" class="active">Login</button><button type="button" id="registerTab">Register</button></div>
    <h1 id="title" hidden></h1><p id="sub" hidden></p>
    <form id="form">
      <label class="with-icon" id="nameRow" hidden><svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg><input class="input" id="name" maxlength="40" autocomplete="name" placeholder="Display name" aria-label="Display name"></label>
      <label class="with-icon"><svg class="i" viewBox="0 0 24 24"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0"/></svg><input class="input" id="username" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="Username" aria-label="Username"></label>
      <div class="with-icon"><svg class="i" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM9 11V8a3 3 0 016 0v3"/></svg><input class="input" id="password" type="password" maxlength="72" autocomplete="current-password" required placeholder="Password" aria-label="Password" style="padding-right:70px"><button type="button" class="eye" id="eye">SHOW</button></div>
      <button class="btn" id="submit">Login</button>
    </form>
    <div class="or">or</div>
    <button class="btn ghost" id="switch">⭐ Create New Account</button>
    <p class="center" style="margin-top:18px"><strong class="brand">ZOLVIA 💜</strong><br><span class="muted">No phone number, no email needed</span></p>
  </section>

  <section id="recovery" class="scroll view center" hidden>
    <p style="font-weight:700;margin-bottom:14px">Recovery Code</p>
    <div class="shield"><svg class="i" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM9 11V8a3 3 0 016 0v3"/></svg></div>
    <h1>Your Recovery Code</h1>
    <div class="code" id="code"></div>
    <div class="alert-box"><strong>⚠️ Save this code now. It is shown only once.</strong><br>Password reset is coming soon, and you will need this code for it. Do not close this page yet.</div>
    <button class="btn" id="copyCode">Copy Code</button>
    <label class="check" style="justify-content:center"><input type="checkbox" id="saved">I have saved my recovery code</label>
    <button class="btn ghost" id="continue" disabled>Done</button>
    <p style="margin-top:16px"><strong class="brand">ZOLVIA</strong><br><span class="sub">Connect Beyond Borders. 💜</span></p>
  </section>

  <div id="main" hidden>
    <div class="scroll" id="scroller">
      <section id="tab-home" class="view">
        <div class="topbar">
          <button type="button" class="bell" id="menuBtn" aria-label="Menu"><svg class="i" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
          <div class="word">ZOL<span class="brand">VIA</span></div>
          <button type="button" class="bell" id="homeBell" data-go="alerts" aria-label="Notifications"><svg class="i" viewBox="0 0 24 24"><path d="M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4"/></svg></button>
          <button type="button" class="avatar-btn" id="homeAvatar" data-go="settings" aria-label="My profile"></button>
        </div>
        <button type="button" class="welcome-card" data-go="settings">
          <span class="crown">👑</span>
          <div class="grow"><div>Welcome Back,</div><div class="hello line"><span id="hello"></span> 💖</div><div class="sub" style="color:#e5d6ff">Connect • Chat • Enjoy!</div></div><span class="chev">›</span>
        </button>
        <div class="numbar">
          <div class="grow"><div class="sub line">My number · <span id="handle"></span></div><div class="number" id="number"></div></div>
          <button type="button" class="mini" id="copyNumber" aria-label="Copy my number"><svg class="i" viewBox="0 0 24 24"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg></button>
          <button type="button" class="mini" id="share" aria-label="Share my number"><svg class="i" viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/></svg></button>
          <button type="button" class="mini" id="searchToggle" aria-label="Search"><svg class="i" viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4"/></svg></button>
        </div>
        <label class="search" id="homeSearchBox" style="margin:10px 0" hidden><svg class="i" viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4"/></svg><input class="input" id="homeSearch" type="search" placeholder="Search friends or a number" aria-label="Search friends or a number" autocomplete="off"></label>
        <div id="homeResults" class="list" hidden></div>
        <div id="homeBody">
          <h2>Quick Access</h2>
          <div class="quick">
            <button type="button" data-go="chats"><svg viewBox="0 0 40 40"><path fill="url(#gb)" d="M20 4C10 4 3 10 3 18c0 4 2 8 5 10l-2 8 9-4c2 .5 3 .6 5 .6 10 0 17-6 17-14.600S30 4 20 4z"/><g fill="#fff"><circle cx="12" cy="18" r="2.4"/><circle cx="20" cy="18" r="2.4"/><circle cx="28" cy="18" r="2.4"/></g></svg>Chats</button>
            <button type="button" data-go="friends"><svg viewBox="0 0 40 40" fill="url(#g)"><circle cx="28" cy="13" r="6" opacity=".75"/><path opacity=".75" d="M25 22c9-1 14 4 14 12H29c0-5-1-9-4-12z"/><circle cx="15" cy="13" r="8"/><path d="M1 35c0-18 28-18 28 0z"/></svg>Friends</button>
            <button type="button" data-go="gifts"><svg viewBox="0 0 40 40"><path fill="url(#g)" d="M4 13h32v8H4zM7 23h26v14H7z"/><path fill="#ffd9ff" d="M17 13h6v24h-6z"/><path fill="none" stroke="#e7a6ff" stroke-width="3" d="M20 12C12 12 9 8 12 5s7 1 8 7c1-6 5-10 8-7s0 7-8 7z"/></svg>Gifts</button>
            <button type="button" data-go="ai"><svg viewBox="0 0 40 40"><path stroke="#c98bff" stroke-width="3" d="M20 10V5"/><circle cx="20" cy="4" r="3" fill="#d9a6ff"/><rect x="2" y="17" width="5" height="10" rx="2" fill="url(#g)"/><rect x="33" y="17" width="5" height="10" rx="2" fill="url(#g)"/><rect x="6" y="10" width="28" height="25" rx="10" fill="url(#g)"/><rect x="11" y="16" width="18" height="12" rx="6" fill="#140730"/><g fill="#6fe6ff"><circle cx="16" cy="22" r="2.4"/><circle cx="24" cy="22" r="2.4"/></g></svg>AI Assistant</button>
          </div>
          <h2>My Friends <button type="button" data-go="friends">See All ›</button></h2><div id="onlineList"></div>
          <button type="button" class="banner" data-go="gifts"><span class="banner-art">🎁</span><span class="grow"><strong>Send Gifts</strong>Show you care 💜</span><span class="chev">›</span></button>
          <h2>Recent Chats <button type="button" data-go="chats">See All ›</button></h2><div id="recentList" class="list"></div>
        </div>
      </section>

      <section id="tab-chats" class="view" hidden>
        <div class="head"><h1>Chats</h1><button type="button" class="bell" id="chatSearchToggle" aria-label="Search chats"><svg class="i" viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4"/></svg></button></div>
        <label class="search" id="chatSearchBox" hidden><svg class="i" viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4"/></svg><input class="input" id="chatFilter" type="search" placeholder="Search your chats" aria-label="Search your chats" autocomplete="off"></label>
        <div class="chips"><button type="button" id="allChats" class="active">All</button><button type="button" id="onlineChats">Online</button><button type="button" id="unreadChats">Unread</button></div>
        <div id="chatList" class="list" style="padding-bottom:70px"></div>
        <button type="button" class="fab" data-go="friends" aria-label="New chat"><svg class="i" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4zM12 7.500v6M9 10.500h6"/></svg></button>
      </section>

      <section id="tab-friends" class="view" hidden>
        <div class="head"><h1>Friends</h1><button type="button" class="btn small" id="addToggle">＋ Add Friend</button></div>
        <form id="findForm" class="card" style="margin-bottom:12px" hidden>
          <label class="field" style="margin:0">Add a friend by number<input class="input" id="findNum" inputmode="numeric" maxlength="14" placeholder="99 1234 5678"></label>
          <button class="btn" id="findBtn">Search</button>
        </form>
        <div id="found"></div>
        <div id="requestList"></div>
        <label class="search"><svg class="i" viewBox="0 0 24 24"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4"/></svg><input class="input" id="friendFilter" type="search" placeholder="Search your friends" aria-label="Search your friends" autocomplete="off"></label>
        <h2>My friends <span id="friendCount" class="muted"></span></h2>
        <div id="friendList" class="list"></div>
        <div id="sentList"></div>
      </section>

      <section id="tab-gifts" class="view" hidden>
        <div class="head sub-head"><button type="button" class="back-btn" data-back aria-label="Back">‹</button><h1>Gifts</h1><button type="button" class="wallet" id="walletPill" aria-label="My coins. Tap to claim free coins">🪙 <span id="coinCount">–</span><b>+</b></button></div>
        <div id="giftNote"></div>
        <div class="chips" id="giftCats"></div>
        <div class="gift-grid" id="giftGrid"></div>
        <button type="button" class="btn" id="sendGift">🎁 Send Gift</button>
        <p class="sub center" style="margin-top:10px">Coins are free. They have no money value.</p>
      </section>

      <section id="tab-settings" class="view" hidden>
        <div class="cover"><span id="myCover"></span><button type="button" class="dots" data-go="prefs" aria-label="Settings">⋮</button></div>
        <div class="profile-card">
          <div id="myAvatar"></div>
          <h1 id="profileName"></h1>
          <div class="muted" id="profileHandle"></div>
          <p class="bio" id="profileBio"></p>
          <div class="statline"><div><strong id="statFriends">0</strong>Friends</div><div><strong id="statGifts">–</strong>Gifts received</div><div><strong id="statCoins">–</strong>Coins</div></div>
          <button type="button" class="btn" id="editBtn">Edit Profile</button>
          <div id="editPanel" class="card" style="margin-top:12px" hidden>
            <div class="two" style="justify-content:center;margin:0"><button type="button" class="btn small ghost" id="pickPhoto">Change photo</button><button type="button" class="btn small ghost" id="removePhoto">Remove photo</button></div>
            <input type="file" id="photoFile" accept="image/*" hidden>
            <label class="field">Display name<input class="input" id="newName" maxlength="40"></label>
            <label class="field" id="bioRow">About me (up to 120 letters)<input class="input" id="newBio" maxlength="120" placeholder="Chat • Laugh • Make Friends"></label>
            <button type="button" class="btn" id="saveName">Save profile</button>
          </div>
          <div class="menu">
            <button type="button" data-go="mygifts"><svg class="i" viewBox="0 0 24 24"><path d="M4 9h16v4H4zM6 13h12v8H6zM12 9v12M12 9C7 9 7 3 12 9c5-6 5 0 0 0"/></svg>My Gifts</button>
            <button type="button" data-go="mygifts"><svg class="i" viewBox="0 0 24 24"><path d="M4 7h16v12H4zM4 7l12-3v3M15 13h5"/></svg>My Wallet<span class="end" id="walletText"></span></button>
            <button type="button" id="toSecurity"><svg class="i" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/></svg>Account Security</button>
            <button type="button" data-go="prefs"><svg class="i" viewBox="0 0 24 24"><path d="M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>Settings</button>
          </div>
          <div class="two"><button type="button" class="btn ghost" id="profileCopy" style="margin:0">Copy number</button><button type="button" class="btn ghost" id="profileShare" style="margin:0">Share</button></div>
        </div>
      </section>

      <section id="tab-prefs" class="view" hidden>
        <div class="head sub-head"><button type="button" class="back-btn" data-back aria-label="Back">‹</button><h1>Settings</h1></div>
        <button type="button" class="me-card" data-go="settings"><div id="prefsAvatar"></div><div class="grow"><strong class="line" id="prefsName" style="display:block"></strong><div class="sub" id="prefsHandle"></div><div class="sub" id="prefsState"></div></div><span class="chev">›</span></button>
        <div class="menu">
          <details><summary><svg class="i" viewBox="0 0 24 24"><path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-8 16-8 16 0"/></svg>Account Information</summary><div class="panel">
            <div class="sub">Username</div><div id="myUsername"></div><div class="sub" style="margin-top:10px">ZOLVIA number (permanent)</div><div id="myNumber"></div></div></details>
          <details id="securityPanel"><summary><svg class="i" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/></svg>Account Security (password)</summary><div class="panel">
            <form id="passForm">
              <input type="text" id="passUser" autocomplete="username" hidden>
              <label class="field" style="margin:0">Current password<input class="input" id="oldPass" type="password" autocomplete="current-password" maxlength="72"></label>
              <label class="field">New password (8 or more characters)<input class="input" id="newPass" type="password" autocomplete="new-password" maxlength="72"></label>
              <label class="field">Type the new password again<input class="input" id="newPass2" type="password" autocomplete="new-password" maxlength="72"></label>
              <button class="btn" id="passBtn">Change password</button>
            </form>
            <button class="btn ghost" id="logoutOthers" type="button">Log out my other devices</button></div></details>
          <details><summary><svg class="i" viewBox="0 0 24 24"><path d="M14 10a4 4 0 10-3.500 4L9 16H7v2H5v2H3v-3l6-6"/></svg>Recovery Code</summary><div class="panel sub">Your code was shown once when you registered and cannot be shown again. Keep it private. Password reset with this code is not available yet.</div></details>
          <button type="button" data-go="alerts"><svg class="i" viewBox="0 0 24 24"><path d="M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4"/></svg>Notifications</button>
          <details><summary><svg class="i" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM9 11V8a3 3 0 016 0v3"/></svg>Privacy &amp; Safety</summary><div class="panel">
            <div class="sub">Someone who has your exact number can see your name and photo and send a request. Only accepted friends can message you, send gifts, see your bio or see that you are online. Messages are not end-to-end encrypted.</div>
            <label class="switch"><span>Show when I am online<span class="sub" style="display:block">Applies to this phone</span></span><input type="checkbox" id="showOnline"></label>
            <label class="switch"><span>Show when I am typing<span class="sub" style="display:block">Applies to this phone</span></span><input type="checkbox" id="showTyping"></label></div></details>
          <details><summary><svg class="i" viewBox="0 0 24 24"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM9.500 9.500c0-3 5-3 5 0 0 2-2.500 2-2.500 4M12 17v.500"/></svg>Help &amp; Support</summary><div class="panel sub">Add a friend: open Friends, tap Add Friend and type their 10-digit number.<br><br>Send a gift: open Gifts, choose one, tap Send Gift.<br><br>A message says "Not sent": check your internet and tap the message.</div></details>
          <details><summary><svg class="i" viewBox="0 0 24 24"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7v.500"/></svg>About ZOLVIA</summary><div class="panel sub">ZOLVIA. Connect Beyond Borders. Private messaging with your own ZOLVIA number, with no phone number or email needed.</div></details>
        </div>
        <button class="btn danger" id="logout"><svg class="i" viewBox="0 0 24 24"><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/></svg>Log Out</button>
      </section>

      <section id="tab-alerts" class="view" hidden>
        <div class="head sub-head"><button type="button" class="back-btn" data-back aria-label="Back">‹</button><h1>Notifications</h1></div>
        <div id="alertList"></div>
        <p class="sub center" style="margin-top:16px">Updates show while the app is open. Phone push alerts are not available yet.</p>
      </section>

      <section id="tab-mygifts" class="view" hidden>
        <div class="head sub-head"><button type="button" class="back-btn" data-back aria-label="Back">‹</button><h1>My Gifts &amp; Wallet</h1></div>
        <div id="walletBox"></div>
        <div id="giftHistory" class="list"></div>
      </section>

      <section id="tab-ai" class="view ai" hidden>
        <div class="head sub-head"><button type="button" class="back-btn" data-back aria-label="Back">‹</button><h1>AI Assistant</h1></div>
        <img class="robot" id="robot" alt="Assistant robot">
        <div class="speech" id="aiHello"></div>
        <button type="button" class="topic" data-topic="help">Get help 💡</button>
        <button type="button" class="topic" data-topic="ideas">Get ideas ✨</button>
        <button type="button" class="topic" data-topic="fun">Have fun 🎲</button>
        <div id="aiAnswer" class="answer"></div>
        <p class="sub">Live AI chat is not connected yet. These are ready-made ZOLVIA tips, not AI replies.</p>
      </section>

      <section id="tab-person" class="view" hidden>
        <div class="cover"><span id="personCover"></span><button type="button" class="back-btn" data-back aria-label="Back">‹</button></div>
        <div class="profile-card">
          <div id="personAvatar"></div>
          <h1 id="personName"></h1>
          <div class="sub" id="personState"></div>
          <p class="bio" id="personBio"></p>
          <div class="statline"><div><strong id="personGifts">–</strong>Gifts received</div><div><strong id="personSince">–</strong>Joined</div></div>
          <button type="button" class="btn" id="personChat">Message</button>
          <button type="button" class="btn ghost" id="personGift">🎁 Send Gift</button>
          <div class="menu"><button type="button" id="personCopy">Copy number<span class="end" id="personNumber"></span></button></div>
        </div>
      </section>
    </div>
    <nav id="nav"></nav>
  </div>

  <div id="chat" hidden>
    <header>
      <button class="round" id="back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button type="button" class="who" id="chatWho"><div id="chatAvatar"></div>
        <div class="grow"><strong class="line" id="chatName" style="display:block"></strong><div class="sub" id="chatState"></div></div></button>
    </header>
    <div id="thread"></div>
    <form id="sendForm">
      <button type="button" class="round soft" id="chatGift" aria-label="Send a gift">🎁</button>
      <input class="input" id="text" maxlength="2000" placeholder="Type your message..." aria-label="Message" autocomplete="off">
      <button class="round" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-3-6z"/></svg></button>
    </form>
  </div>

  <div id="drawer" class="overlay" hidden><div class="drawer" id="drawerBody"></div></div>
  <div id="sheet" class="overlay" hidden><div class="sheet" id="sheetBody"></div></div>
  <div id="toast" role="alert" hidden></div>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>
<script src="z3-images.js"></script>
<script src="z3-main.js"></script>
<script src="z3-gifts.js"></script>

</body>
</html>
