/* learnOVA read-aloud: an optional "Let learnOVA read this to you" box at the top of every course topic
   (paid and free) and every Library story or chapter. Tapping it brings the bot on screen and it reads the text aloud.
   Works with the browser's built-in speech. Reading never starts by itself. */
(function(){
function $(i){return document.getElementById(i)}
/* where each topic or chapter was left, kept on this device so reading continues instead of starting over */
function hkey(kind,text){var h=7,t=String(text).slice(0,300);for(var k=0;k<t.length;k++)h=(h*31+t.charCodeAt(k))>>>0;return kind+h+'_'+String(text).length}
function getPos(k){try{return +((JSON.parse(localStorage.getItem('ln_ra')||'{}'))[k])||0}catch(e){return 0}}
function setPos(k,v){try{var o=JSON.parse(localStorage.getItem('ln_ra')||'{}');if(v>0)o[k]=v;else delete o[k];var ks=Object.keys(o);if(ks.length>80)delete o[ks[0]];localStorage.setItem('ln_ra',JSON.stringify(o))}catch(e){}}
var SYNTH=window.speechSynthesis,CAN=!!(SYNTH&&window.SpeechSynthesisUtterance);
var R=null; /* current reading: {btn, chunks, i, paused, token} */
var ICON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';

var css=document.createElement('style');
css.textContent='.ra-box{margin:0 0 14px;padding:14px 16px;border-radius:20px;background:var(--card);border-left:4px solid var(--orange,#08609f)}'+
'.ra-box b{display:block;font-size:15px}.ra-box .ra-sub{display:block;font-size:13px;margin:2px 0 10px;color:var(--mute)}'+
'.ra-row{display:flex;gap:8px;flex-wrap:wrap}.ra-box .chip{background:var(--chip);border:0}.ra-box .chip.on{background:var(--btn);color:var(--btn-ink)}';
css.textContent+='@keyframes readL{0%,100%{transform:rotate(10deg)}25%{transform:rotate(80deg)}50%{transform:rotate(30deg)}75%{transform:rotate(95deg)}}@keyframes readR{0%,100%{transform:rotate(-10deg)}25%{transform:rotate(-30deg)}50%{transform:rotate(-85deg)}75%{transform:rotate(-40deg)}}'+
'#robot.reading .arm-l,#robot.reading .b3-arm.l,#robot.reading .arm.l{transform-box:view-box;transform-origin:51px 129px;animation:readL 1.7s ease-in-out infinite!important}'+
'#robot.reading .arm-r,#robot.reading .b3-arm.r,#robot.reading .arm.r{transform-box:view-box;transform-origin:129px 129px;animation:readR 1.7s ease-in-out .35s infinite!important}'+
'html.rm #robot.reading .arm-l,html.rm #robot.reading .arm-r{animation:none!important}@media (prefers-reduced-motion:reduce){#robot.reading .arm-l,#robot.reading .arm-r{animation:none!important}}';
document.head.appendChild(css);

function box(){
  var d=document.createElement('div');d.className='ra-box';
  d.innerHTML='<b>'+ICON+'Let learnOVA read this to you</b><span class="ra-sub">Optional. The bot will read this aloud while you follow along.</span>'+
   '<div class="ra-row"><button type="button" class="chip" data-ra="start">Start reading</button><button type="button" class="chip" data-ra="pause" style="display:none">Pause</button><button type="button" class="chip" data-ra="restart" style="display:none">Start over</button></div>';
  return d}

/* split text into speakable chunks */
function chunk(t){
  var s=(window.plainSpeech?plainSpeech(t):t).replace(/\s+/g,' ').trim().match(/[^.!?]+[.!?]*\s*/g)||[t],out=[],cur='';
  s.forEach(function(x){if((cur+x).length>120&&cur){out.push(cur.trim());cur=x}else cur+=x});if(cur.trim())out.push(cur.trim());return out}

function textFrom(el,kind){
  if(kind==='lib'){var h=el.querySelector('h1'),sub=el.querySelector('.mute'),tx=el.querySelector('.lbtext');
    return (h?h.textContent+'. ':'')+(tx?Array.prototype.map.call(tx.querySelectorAll('p'),function(p){return p.textContent}).join(' '):'')}
  var ls=Array.prototype.slice.call(el.querySelectorAll('.lesson')),main=null,extra='';
  ls.forEach(function(l){var b=l.querySelector('b'),bt=b?b.textContent:'';
    if(!main&&/Topic\s+\d+\s+of\s+\d+/.test(l.textContent)&&(/^Topic/.test(bt)||/^Level/.test(bt)))main=l;
    else if(main&&/^Try it/.test(bt)){extra=' Now try it. '+tmp(l.innerHTML.split(/<br\s*\/?>/i).slice(1).join(' '))}});
  if(!main)return '';
  var parts=main.innerHTML.split(/<br\s*\/?>/i),head=tmp(parts[0]),body=tmp(parts.slice(1).join(' '));
  var m=head.match(/Topic\s+(\d+)\s+of\s+\d+:?\s*(.*)$/);head=m?('Topic '+m[1]+'.'+(m[2]?' '+m[2].replace(/[.]+$/,'')+'.':'')):head;
  return head+' '+body+extra}
function tmp(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent.trim()}

/* the bot comes to the top of the screen and talks */
function showBot(){
  try{
    if(document.body.classList.contains('norobo'))return;
    if(typeof chatOpen!=='undefined'&&chatOpen&&window.toggleChat)toggleChat(false);
    if(typeof asleep!=='undefined'&&asleep&&window.wake)wake();
    var r=$('robot'),wr=$('botwrap');if(!r||!wr)return;
    r.classList.remove('sleep');r.style.left=Math.max(0,wr.clientWidth-78)+'px';r.style.top='84px';
    if(window.robo)robo('wave');
    if(window.bubble)bubble('Reading to you now. Tap Pause or Stop any time.',5000)
  }catch(e){}}
function talk(on){try{if(window.talking)talking(on)}catch(e){}}
function arms(on){try{var b=$('robot');if(b){b.classList.toggle('reading',!!on);if(on)b.classList.add('talk')}}catch(e){}}

function ui(btnBox,state){
  if(!btnBox)return;var s=btnBox.querySelector('[data-ra="start"]'),p=btnBox.querySelector('[data-ra="pause"]'),rs=btnBox.querySelector('[data-ra="restart"]');if(!s||!p)return;
  var saved=btnBox.getAttribute('data-saved')==='1';
  s.textContent=state==='idle'?(saved?'Continue reading':'Start reading'):'Stop reading';s.classList.toggle('on',state!=='idle');
  p.style.display=state==='idle'?'none':'';p.textContent=state==='paused'?'Resume':'Pause';
  if(rs)rs.style.display=(state==='idle'&&saved)?'':'none'}

function stop(msg,finished){
  var r=R;R=null;try{if(CAN)SYNTH.cancel()}catch(e){}try{if(window.LNSpeech)LNSpeech.stopOnline()}catch(e){}talk(false);arms(false);
  if(r&&r.key){var at=finished?0:r.i;setPos(r.key,at);if(r.box)r.box.setAttribute('data-saved',at>0?'1':'')}
  if(r&&r.box&&document.contains(r.box))ui(r.box,'idle');
  if(msg&&window.bubble)bubble(msg,3500)}

function speakNext(tok){
  if(!R||R.token!==tok)return;
  if(R.i>=R.chunks.length){stop('All done! Tap Start reading to hear it again.',true);return}
  talk(true);arms(true);
  /* split the sentence into language runs so French, Spanish and Chinese words get a voice for that language */
  var segs;try{segs=window.LNSpeech?LNSpeech.segments(R.chunks[R.i],R.lang):null}catch(e){segs=null}
  if(!segs||!segs.length)segs=[{lang:'en',text:R.chunks[R.i]}];
  playSeg(tok,segs,0)}

function playSeg(tok,segs,j){
  if(!R||R.token!==tok)return;
  if(j>=segs.length){R.i++;setPos(R.key,R.i);speakNext(tok);return}
  var seg=segs[j],LS=window.LNSpeech,foreign=LS&&seg.lang!=='en',nextSeg=function(){playSeg(tok,segs,j+1)};
  /* no voice for this language on the device: use the online voice so the words are not read in English */
  if(foreign&&LS.canOnline()&&!LS.voiceFor(seg.lang)){
    var failed=false;
    R.stopOnline=LS.online(seg,function(){if(R&&R.token===tok)nextSeg()},function(){if(R&&R.token===tok){speakVoice(tok,segs,j,true)}});
    return}
  speakVoice(tok,segs,j,false)}

function speakVoice(tok,segs,j,noOnline){
  if(!R||R.token!==tok)return;
  var seg=segs[j],LS=window.LNSpeech,u=new SpeechSynthesisUtterance(seg.text),nextSeg=function(){playSeg(tok,segs,j+1)};
  try{if(LS)LS.style(u,seg);else if(window.applyVoice)applyVoice(u);else{u.lang='en-US';u.rate=.92;u.pitch=.9;u.volume=1}}catch(e){u.lang='en-US'}
  u.onstart=function(){talk(true)};
  u.onend=nextSeg;
  u.onerror=function(e){
    if(!R||R.token!==tok||!e||e.error==='interrupted'||e.error==='canceled')return;
    /* the device voice for this language failed: try the online voice once before giving up */
    if(LS&&seg.lang!=='en'&&!noOnline&&LS.canOnline()){
      R.stopOnline=LS.online(seg,function(){if(R&&R.token===tok)nextSeg()},function(){if(R&&R.token===tok)stop('Sorry, I could not read that out loud.')});return}
    stop('Sorry, I could not read that out loud.')};
  try{SYNTH.speak(u)}catch(e){stop()}}

function start(boxEl,text,fresh){
  if(!CAN){if(window.toast)toast('Read aloud is not supported in this browser');return}
  if(!text){if(window.toast)toast('Nothing to read here');return}
  stop();var tok=Date.now(),ch=chunk(text),key=hkey(boxEl.getAttribute('data-kind')||'x',text),pos=fresh?0:getPos(key);
  if(pos>=ch.length)pos=0;
  R={box:boxEl,chunks:ch,i:pos,token:tok,paused:false,key:key,lang:(window.LNSpeech&&boxEl.getAttribute('data-kind')==='course')?LNSpeech.hintFor():''};
  ui(boxEl,'playing');showBot();
  if(pos>0&&window.bubble)setTimeout(function(){bubble('Continuing where you stopped.',3500)},400);
  setTimeout(function(){speakNext(tok)},350)}

/* click handling, in the capture phase so the page's own handlers never re-render and cut the reading off */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.ra-box [data-ra]');if(!b)return;
  e.stopPropagation();e.preventDefault();
  var boxEl=b.closest('.ra-box'),kind=boxEl.getAttribute('data-kind'),host=boxEl.parentNode,act=b.getAttribute('data-ra');
  if(act==='start'){
    if(R&&R.box===boxEl){stop();return}
    start(boxEl,textFrom(host,kind))}
  else if(act==='restart'){start(boxEl,textFrom(host,kind),true)}
  else if(act==='pause'&&R&&CAN){
    /* Phones (Android Chrome especially) cannot truly pause speech: resume() does nothing. So Pause stops the voice and
       remembers the spot, and Resume starts again from the sentence it stopped in. */
    if(R.paused){R.paused=false;var t2=Date.now()+Math.random();R.token=t2;ui(boxEl,'playing');talk(true);arms(true);setTimeout(function(){speakNext(t2)},150)}
    else{R.paused=true;R.token=Date.now()+Math.random();try{SYNTH.cancel()}catch(e){}try{if(window.LNSpeech)LNSpeech.stopOnline()}catch(e){}ui(boxEl,'paused');talk(false);arms(false)}}
},true);

/* put the box at the top of each topic */
function inject(host,kind){
  if(!host||host.querySelector('.ra-box'))return;
  var anchor=null;
  if(kind==='lib'){var tx=host.querySelector('.lbtext');if(!tx)return;anchor=host.querySelector('.lbbar')||tx}
  else{
    var ls=host.querySelectorAll('.lesson');
    for(var i=0;i<ls.length;i++){var l=ls[i],b=l.querySelector('b'),bt=b?b.textContent:'';
      if(/Topic\s+\d+\s+of\s+\d+/.test(l.textContent)&&(/^Topic/.test(bt)||/^Level/.test(bt))){anchor=l;break}}}
  if(!anchor)return;
  var bx=box();bx.setAttribute('data-kind',kind);anchor.parentNode.insertBefore(bx,anchor);
  try{var tx0=textFrom(host,kind);if(tx0&&getPos(hkey(kind,tx0))>0){bx.setAttribute('data-saved','1');ui(bx,'idle')}}catch(e){}}

function watch(id,kind){
  var h=$(id);if(!h||!window.MutationObserver)return;var busy=false;
  new MutationObserver(function(){
    if(busy)return;busy=true;
    try{
      if(R&&!document.body.contains(R.box))stop();
      inject(h,kind)}finally{busy=false}
  }).observe(h,{childList:true,subtree:true})}
watch('player','course');watch('fplayer','course');watch('liblist','lib');

/* leaving the page or switching views stops the voice */
document.addEventListener('visibilitychange',function(){if(document.hidden&&R)stop()});
window.addEventListener('pagehide',function(){stop()});
var _go=window.go;if(typeof _go==='function'){window.go=function(v){stop();return _go.apply(this,arguments)};try{go=window.go}catch(e){}}
var _dc=window.drawCourses;
window.stopReadAloud=stop;
})();
