/* learnOVA December referral pop-up.
   Shows once each time the app is opened, right after the person signs in (until the end date below), covers at most half the screen, closes with the x,
   the Escape key, a tap outside the card, or a tap outside the card. To change the offer, edit PROMO. */
(function(){
var PROMO={
  end:new Date(2026,11,31,23,59,59),            /* stops showing after this date */
  key:'ln_promo_dec26',                           /* change the key to show it again to people who already saw it */
  badge:'DECEMBER OFFER',
  title:'Refer friends. Earn money.',
  sub:'Your friends get a discount this December. Don\u2019t miss out!',
  points:['<b>$1</b> for every friend who signs up with your code and buys a course','Your code and link are in the Refer tab. Cash out from your wallet.'],
  cta:'Get my referral link'
};
if(new Date()>PROMO.end)return;
try{if(sessionStorage.getItem(PROMO.key))return}catch(e){}

var css=document.createElement('style');
css.textContent='#lnpromo{position:fixed;inset:0;z-index:9000;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,17,31,.55);opacity:0;transition:opacity .25s}'+
'#lnpromo.on{opacity:1}'+
'#lnpromo .pm-card{position:relative;width:min(94vw,440px);max-height:50vh;max-height:50dvh;margin:0 0 max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:column;overflow:hidden;border-radius:24px;color:#fff;background:linear-gradient(160deg,#e50914,#8e0610);box-shadow:0 18px 50px rgba(0,0,0,.5);transform:translateY(40px);transition:transform .3s cubic-bezier(.2,.8,.2,1)}'+
'#lnpromo.on .pm-card{transform:none}'+
'#lnpromo .pm-top{position:relative;flex:none;height:clamp(100px,20vh,150px);overflow:hidden}'+
'#lnpromo .pm-top img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}'+
'#lnpromo .pm-top:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(142,6,16,0) 40%,#a30711 100%)}'+
'#lnpromo .pm-badge{position:absolute;left:14px;bottom:8px;z-index:1;padding:4px 10px;border-radius:99px;background:#fff;color:#b00610;font:800 11px/1 system-ui,sans-serif;letter-spacing:.08em}'+
'#lnpromo .pm-x{position:absolute;top:8px;right:8px;z-index:2;width:38px;height:38px;border:0;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font:400 26px/1 system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0 0 3px}'+
'#lnpromo .pm-x:focus-visible,#lnpromo .pm-go:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
'#lnpromo .pm-body{padding:4px 18px 12px;overflow:auto;display:flex;flex-direction:column;gap:5px}'+
'#lnpromo h2{margin:0;font:800 20px/1.1 system-ui,sans-serif}'+
'#lnpromo .pm-sub{margin:0;font:600 14px/1.35 system-ui,sans-serif;color:#ffe3e3}'+
'#lnpromo ul{margin:2px 0 0;padding:0;list-style:none;display:grid;gap:4px}'+
'#lnpromo li{position:relative;padding-left:20px;font:400 13px/1.3 system-ui,sans-serif;color:#fff}'+
'#lnpromo li:before{content:"";position:absolute;left:3px;top:.45em;width:8px;height:8px;border-radius:50%;background:#fff}'+
'#lnpromo li b{font-weight:800}'+
'#lnpromo .pm-go{margin-top:6px;border:0;border-radius:14px;padding:13px;background:#fff;color:#b00610;font:800 15px/1 system-ui,sans-serif;cursor:pointer}'+
'@media (max-height:520px){#lnpromo .pm-top{display:none}#lnpromo .pm-x{background:rgba(0,0,0,.35)}}'+
'@media (prefers-reduced-motion:reduce){#lnpromo,#lnpromo .pm-card{transition:none}}';
document.head.appendChild(css);

function show(){
  if(document.getElementById('lnpromo'))return;
  var d=document.createElement('div');d.id='lnpromo';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',PROMO.title);
  d.innerHTML='<div class="pm-card"><button type="button" class="pm-x" aria-label="Close">\u00D7</button>'+
    '<div class="pm-top"><img src="img/promo-friend.jpg" alt="" width="600" height="600"><span class="pm-badge">'+PROMO.badge+'</span></div>'+
    '<div class="pm-body"><h2>'+PROMO.title+'</h2><p class="pm-sub">'+PROMO.sub+'</p><ul>'+PROMO.points.map(function(p){return '<li>'+p+'</li>'}).join('')+'</ul>'+
    '<button type="button" class="pm-go">'+PROMO.cta+'</button></div></div>';
  document.body.appendChild(d);
  try{sessionStorage.setItem(PROMO.key,'1')}catch(e){}
  var prev=document.activeElement;
  function close(){document.removeEventListener('keydown',key);d.classList.remove('on');setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d);try{if(prev&&prev.focus)prev.focus()}catch(e){}},260)}
  function key(e){if(e.key==='Escape')close();
    if(e.key==='Tab'){var f=d.querySelectorAll('button'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  document.addEventListener('keydown',key);
  d.querySelector('.pm-x').onclick=close;
  d.addEventListener('click',function(e){if(e.target===d)close()});
  d.querySelector('.pm-go').onclick=function(){close();try{if(typeof go==='function')go('refer')}catch(e){}};
  requestAnimationFrame(function(){d.classList.add('on');try{d.querySelector('.pm-x').focus({preventScroll:true})}catch(e){}})}

/* only after sign-in: wait until the sign-in screen is gone and the account token is saved, and has stayed that way for a moment */
function signedIn(){var tok='';try{tok=localStorage.getItem('ln_token')||''}catch(e){}return !!tok&&!document.getElementById('lgo')}
var tries=0,ok=0,t=setInterval(function(){
  if(++tries>1000){clearInterval(t);return}
  var tour=false;try{var tu=localStorage.getItem('ln_tour');tour=!!tu&&tu===localStorage.getItem('ln_uid')}catch(e){}
  ok=signedIn()&&!tour?ok+1:0;
  if(ok>=2){clearInterval(t);setTimeout(function(){if(signedIn())show()},500)}},600);
})();
