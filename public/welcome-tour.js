/* First sign-up only: a short, skippable tour through profile, wallet, deposit and mobile money. */
(function(){
var STEPS=[['profile','Set up your profile','Type your full name and tap Save name. It appears on your certificates.'],
['wallet','Meet your wallet','Your balance lives here. You buy courses with the money in your wallet.'],
['deposit','Add money when you are ready','Enter an amount, then tap a merchant to pay. You do not have to deposit now.'],
['cash','Save your mobile money number','Add your number and tap Save number, so cashing out is quicker later.']];
function pending(){try{var t=localStorage.getItem('ln_tour');return t&&t===localStorage.getItem('ln_uid')}catch(e){return false}}
function start(){
  var i=0,box=document.createElement('div');
  box.setAttribute('role','dialog');box.setAttribute('aria-label','Getting started');
  box.style.cssText='position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:500px;margin:0 auto;z-index:1300;background:var(--pop);color:var(--text);border:2px solid var(--orange);border-radius:20px;padding:16px;box-shadow:0 12px 30px #0008';
  document.body.appendChild(box);document.body.style.paddingBottom='240px';window.LNTOUR=true;
  function end(){try{localStorage.removeItem('ln_tour')}catch(e){}window.LNTOUR=false;box.remove();document.body.style.paddingBottom='';go('home')}
  function draw(){
    var s=STEPS[i];go(s[0]);
    box.innerHTML='<small style="color:var(--mute)">Step '+(i+1)+' of '+STEPS.length+'</small><h3 style="margin:4px 0">'+s[1]+'</h3><p style="margin:0 0 12px;line-height:1.45">'+s[2]+'</p><div style="display:flex;justify-content:space-between;gap:10px"><button type="button" class="chip" data-t="skip">Skip tour</button><button type="button" class="chip" data-t="next" style="background:var(--btn);color:var(--btn-ink)">'+(i===STEPS.length-1?'Finish':'Next')+'</button></div>';
  }
  box.onclick=function(e){var b=e.target.closest('[data-t]');if(!b)return;if(b.dataset.t==='skip'||++i>=STEPS.length)end();else draw()};
  draw();
}
var ready=0,timer=setInterval(function(){
  if(!pending()){return}
  var intro=document.getElementById('intro');
  if((intro&&intro.style.display==='block')||typeof go!=='function'){ready=0;return}
  if(++ready>=3){clearInterval(timer);start()}
},700);
})();
