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
css.textContent='.ra-box{margin:0 0 14px;padding:14px 16px;border-radius:20px;background:var(--card);border-left:4px solid var(--orange,#cd5a17)}'+
'.ra-box b{display:block;font-size:15px}.ra-box .ra-sub{display:block;font-size:13px;margin:2px 0 10px;color:var(--mute)}'+
'.ra-row{display:flex;gap:8px;flex-wrap:wrap}.ra-box .chip{background:var(--chip);border:0}.ra-box .chip.on{background:var(--btn);color:var(--btn-ink)}';
css.textContent+='@keyframes readL{0%,100%{transform:rotate(10deg)}25%{transform:rotate(80deg)}50%{transform:rotate(30deg)}75%{transform:rotate(95deg)}}@keyframes readR{0%,100%{transform:rotate(-10deg)}25%{transform:rotate(-30deg)}50%{transform:rotate(-85deg)}75%{transform:rotate(-40deg)}}'+
'#robot.reading .ova-arm.l{animation:readL 1.7s ease-in-out infinite!important}'+
'#robot.reading .ova-arm.r{animation:readR 1.7s ease-in-out .35s infinite!important}'+
'html.rm #robot.reading .ova-arm{animation:none!important}@media (prefers-reduced-motion:reduce){#robot.reading .ova-arm{animation:none!important}}';
document.head.appendChild(css);

function box(){
  var d=document.createElement('div');d.className='ra-box';
  d.innerHTML='<b>'+ICON+'Let learnOVA read this to you</b><span class="ra-sub">Optional. The bot will read this aloud while you follow along.</span>'+
   '<div class="ra-row"><button type="button" class="chip" data-ra="start">Start reading</button><button type="button" class="chip" data-ra="pause" style="display:none">Pause</button><button type="button" class="chip" data-ra="back" style="display:none" aria-label="Hear the last sentence again">Back a sentence</button><button type="button" class="chip" data-ra="restart" style="display:none">Start over</button><button type="button" class="chip" data-ra="ask">Ask a question</button></div>';
  return d}

/* ---------- turning text into sentences with real pauses ----------
   Problem this fixes: the old splitter glued headings, list items and sentences together, so the voice ran on
   ("The basics Health is physical...", "Step by step 1. Wash hands 2. Eat well") and never paused at a full stop.
   Now every sentence is its own utterance (so the voice lands its full stop) and each one carries its own pause:
   sentence end, line end, list item, heading, paragraph. */
var HEAD='\u0001';                                   /* marks a heading line in the text from textFrom() */
var GAP={sent:420,ques:460,line:560,head:600,para:950,clause:230};
var ABBR=/^(mr|mrs|ms|dr|prof|sr|jr|st|vs|fig|inc|ltd|approx|dept|vol|pp)$/i;
function speedK(){var v=(window.ST&&window.ST.vspeed)||'normal';return v==='slow'?1.35:v==='fast'?.8:1}

/* small clean-ups so numbers, dashes and brackets are read the way a person would say them */
/* code and maths symbols that plainSpeech would delete: say their names so "multiplies with *" is not read as "multiplies with" */
function sym(t){var E='(?=[\\s,.;:)]|$)',B='(^|[\\s(])';
  return t.replace(new RegExp(B+'\\*\\*'+E,'g'),'$1double asterisk').replace(new RegExp(B+'//'+E,'g'),'$1double slash')
    .replace(new RegExp(B+'\\*'+E,'g'),'$1asterisk').replace(new RegExp(B+'/'+E,'g'),'$1slash').replace(new RegExp(B+'#'+E,'g'),'$1hash')
    .replace(new RegExp(B+'\\+'+E,'g'),'$1plus').replace(new RegExp(B+'-(?=[,.;:)]|$)','g'),'$1minus')
    .replace(new RegExp(B+'%'+E,'g'),'$1percent')
    .replace(/==/g,' double equals ').replace(/!=/g,' not equals ').replace(/>=/g,' greater than or equal to ').replace(/<=/g,' less than or equal to ')
    .replace(new RegExp(B+'>'+E,'g'),'$1greater than').replace(new RegExp(B+'<'+E,'g'),'$1less than')}
function prep(t){
  return sym(String(t))
    .replace(/\$(\d+)\.(\d\d)\b/g,'$1 dollars and $2 cents').replace(/\$(\d+(?:\.\d+)?)/g,'$1 dollars')
    .replace(/(\d)\.(\d)/g,'$1 point $2')
    .replace(/(\d)\s?[-\u2013]\s?(\d)/g,'$1 to $2')
    .replace(/\s*[\u2014\u2013]\s*|\s+-\s+/g,', ')
    .replace(/\s*(?:\u2192|->)\s*/g,' to ').replace(/\s=\s/g,' equals ').replace(/\s\+\s/g,' plus ').replace(/\s[\u00D7x]\s(?=\d)/g,' times ')
    .replace(/\u2026/g,'.').replace(/[\u2022\u00B7]/g,' ')
    .replace(/\s*\(([^()]{1,120})\)/g,function(m,a){return /[^\x00-\x7F]/.test(a)?m:', '+a+','})}
function tidy(t){return t.replace(/,\s*,+/g,',').replace(/,\s*([.!?])/g,'$1').replace(/^[\s,]+/,'').replace(/\s+([,.!?])/g,'$1').replace(/\s{2,}/g,' ').trim()}

/* split one line into sentences. A full stop only ends a sentence when a new sentence really starts after it */
function sentences(line){
  var out=[],re=/[.!?]+["')\]\u201D\u2019]*(?=\s+["'(\u201C\u2018]?[A-Z0-9\u00C0-\u00DE]|\s*$)/g,last=0,m;
  while((m=re.exec(line))){
    var end=m.index+m[0].length,before=line.slice(last,m.index),w=(before.match(/([A-Za-z]+)$/)||[])[1]||'';
    if(m[0].charAt(0)==='.'&&(ABBR.test(w)||/(^|\s)[A-Z]$/.test(before)))continue;
    out.push(line.slice(last,end).trim());last=end}
  if(line.slice(last).trim())out.push(line.slice(last).trim());
  return out}

/* a very long sentence gets one pause at its natural middle, so the listener can take it in */
function splitLong(s){
  if(s.length<=170)return [s];
  var best=-1,bs=1e9,mid=s.length/2,re=/,\s+(?:(and|but|which|so|because|while|when|if|then|or|that|where|who|as)\b)?/g,m;
  while((m=re.exec(s))){var i=m.index+1;if(i<45||s.length-i<45)continue;var sc=Math.abs(i-mid)-(m[1]?35:0);if(sc<bs){bs=sc;best=i}}
  return best<0?[s]:[s.slice(0,best).trim(),s.slice(best).trim()]}

/* text -> {chunks:[sentence], gaps:[ms after it], slow:[true for steps and the key point]} */
function chunk(t){
  var lines=String(t).split('\n'),ch=[],gp=[],sl=[],slowOn=false;
  function put(x,g,sw){if(!/[A-Za-z0-9\u00C0-\uFFFF]/.test(x))return;ch.push(x);gp.push(g);sl.push(!!sw)}
  for(var i=0;i<lines.length;i++){
    var raw=lines[i],head=raw.charAt(0)===HEAD;if(head)raw=raw.slice(1);
    if(!raw.trim()){if(gp.length)gp[gp.length-1]=Math.max(gp[gp.length-1],GAP.para);continue}
    var txt=tidy(window.plainSpeech?plainSpeech(prep(raw)):prep(raw));
    if(!txt)continue;
    if(head)slowOn=/^(remember|step|key)/i.test(txt);
    var ss=sentences(txt);
    ss.forEach(function(sn,k){
      var parts=splitLong(sn),lastS=k===ss.length-1;
      parts.forEach(function(p,q){
        var lastP=q===parts.length-1,g=!lastP?GAP.clause:(lastS?(head?GAP.head:GAP.line):(/\?["')]*$/.test(p)?GAP.ques:GAP.sent));
        put(p,g,!head&&(slowOn||/^(step|number)\s+\d+\b/i.test(p)))})})}
  if(!ch.length&&String(t).trim()){ch=[String(t).trim()];gp=[GAP.line];sl=[false]}
  return {chunks:ch,gaps:gp,slow:sl}}

/* one block of lesson html (lines separated by <br>) -> lines, keeping headings, steps and breaks */
function endPunct(s){s=String(s).trim();return s&&!/[.!?\u2026]["')\]\u201D\u2019]*$/.test(s)?s+'.':s}
function linesFrom(html,out,ctx){
  String(html).split(/<br\s*\/?>/i).forEach(function(part){
    var txt=tmp(part).replace(/\s+/g,' ').trim();
    if(!txt){if(out.length&&out[out.length-1]!=='')out.push('');return}
    var m=part.match(/^\s*<b>([\s\S]*?)<\/b>\s*:?\s*([\s\S]*)$/i);
    if(m){var lab=tmp(m[1]).replace(/\s+/g,' ').replace(/[:.\s]+$/,'').trim(),rest=tmp(m[2]).replace(/\s+/g,' ').trim();
      if(lab){ctx.head=lab;out.push(HEAD+lab+'.')}
      if(rest)out.push(endPunct(rest));return}
    var n=txt.match(/^(\d{1,2})[.)]\s+([\s\S]+)$/);
    if(n){out.push((/step|how to|method|process|procedure|instruction|recipe/i.test(ctx.head||'')?'Step ':'Number ')+n[1]+': '+endPunct(n[2]));return}
    var b=txt.match(/^[\u2022\u00B7*\-\u2013\u2014]\s+([\s\S]+)$/);
    out.push(endPunct(b?b[1]:txt))})}
function squash(out){var r=[];out.forEach(function(l){if(l===''&&(!r.length||r[r.length-1]===''))return;r.push(l)});while(r.length&&r[r.length-1]==='')r.pop();return r.join('\n')}

function textFrom(el,kind){
  var out=[],ctx={head:''};
  if(kind==='lib'){var h=el.querySelector('h1'),tx=el.querySelector('.lbtext');
    if(h)out.push(HEAD+endPunct(h.textContent.replace(/\s+/g,' ').trim()),'');
    if(tx)Array.prototype.forEach.call(tx.querySelectorAll('p'),function(p){var t=p.textContent.replace(/\s+/g,' ').trim();if(t)out.push(endPunct(t),'')});
    return squash(out)}
  var ls=Array.prototype.slice.call(el.querySelectorAll('.lesson')),main=null,extra=null;
  ls.forEach(function(l){var b=l.querySelector('b'),bt=b?b.textContent:'';
    if(!main&&/Topic\s+\d+\s+of\s+\d+/.test(l.textContent)&&(/^Topic/.test(bt)||/^Level/.test(bt)))main=l;
    else if(main&&/^Try it/.test(bt))extra=l});
  if(!main)return '';
  var parts=main.innerHTML.split(/<br\s*\/?>/i),head=tmp(parts[0]).replace(/\s+/g,' '),m=head.match(/Topic\s+(\d+)\s+of\s+\d+:?\s*(.*)$/);
  out.push(HEAD+(m?('Topic '+m[1]+'.'+(m[2]?' '+m[2].replace(/[.]+$/,'')+'.':'')):endPunct(head)));
  var body=parts.slice(1),first=tmp(body[0]||'').replace(/\s+/g,' ').trim(),hasMore=body.slice(1).some(function(x){return tmp(x).trim()}),tm=first.match(/^([^:.!?<>]{3,70}):\s*([\s\S]*)$/);
  /* the topic's title comes first: "Title:" on its own line, "Title: sentence..." in one line, or a short line with no full stop.
     Read it as a heading, then pause, then the lesson */
  if(tm&&!/<b>/i.test(body[0]||'')&&!tm[2].trim()&&hasMore){out.push(HEAD+tm[1].trim()+'.');body=body.slice(1)}
  else if(tm&&!/<b>/i.test(body[0]||'')&&tm[2].trim().length>=40){out.push(HEAD+tm[1].trim()+'.',endPunct(tm[2]));body=body.slice(1)}
  else if(first&&first.length<=100&&!/[.!?:]\s*$/.test(first)&&hasMore){out.push(HEAD+first+'.');body=body.slice(1)}
  linesFrom(body.join('<br>'),out,ctx);
  if(extra){out.push('',HEAD+'Now try it.');linesFrom(extra.innerHTML.split(/<br\s*\/?>/i).slice(1).join('<br>'),out,ctx)}
  fullFrom(el,out);
  return squash(out)}
/* Premium: the full lesson sits in its own .fl block under the short one, so read that too */
function fullFrom(el,out){
  var fl=el.querySelector('.fl');if(!fl)return;
  Array.prototype.forEach.call(fl.querySelectorAll('summary,h3,h4,p,li,pre,tr'),function(n){
    if(n.parentNode.closest('p,li,tr,pre'))return;
    if(n.tagName==='PRE'){out.push('There is a code example on the screen.','');return}
    var t=(n.tagName==='TR'?Array.prototype.map.call(n.children,function(c){return c.textContent}).join(', '):n.textContent).replace(/\s+/g,' ').trim();
    if(t)out.push((/^(SUMMARY|H3|H4)$/.test(n.tagName)?HEAD:'')+endPunct(t),'')})}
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
  if(!btnBox)return;var s=btnBox.querySelector('[data-ra="start"]'),p=btnBox.querySelector('[data-ra="pause"]'),rs=btnBox.querySelector('[data-ra="restart"]'),bk=btnBox.querySelector('[data-ra="back"]');if(!s||!p)return;
  var saved=btnBox.getAttribute('data-saved')==='1';
  s.textContent=state==='idle'?(saved?'Continue reading':'Start reading'):'Stop reading';s.classList.toggle('on',state!=='idle');
  p.style.display=state==='idle'?'none':'';p.textContent=state==='paused'?'Resume':'Pause';
  if(rs)rs.style.display=(state==='idle'&&saved)?'':'none';if(bk)bk.style.display=state==='idle'?'none':''}

function stop(msg,finished){
  var r=R;R=null;if(r&&r.timer)clearTimeout(r.timer);try{if(CAN)SYNTH.cancel()}catch(e){}try{if(window.LNSpeech)LNSpeech.stopOnline()}catch(e){}talk(false);arms(false);
  if(r&&r.key){var at=finished?0:r.i;setPos(r.key,at);if(r.box)r.box.setAttribute('data-saved',at>0?'1':'')}
  if(r&&r.box&&document.contains(r.box))ui(r.box,'idle');
  if(msg&&window.bubble)bubble(msg,3500)}

function speakNext(tok){
  if(!R||R.token!==tok)return;
  if(!document.body.contains(R.box)){stop();return}
  if(R.i>=R.chunks.length){var fin=R;stop('',true);try{document.dispatchEvent(new CustomEvent('ln:read-done',{detail:{kind:fin.box&&fin.box.getAttribute('data-kind'),text:fin.text||''}}))}catch(e){}return}
  talk(true);arms(true);
  /* split the sentence into language runs so French, Spanish and Chinese words get a voice for that language */
  var segs;try{segs=window.LNSpeech?LNSpeech.segments(R.chunks[R.i],R.lang):null}catch(e){segs=null}
  if(!segs||!segs.length)segs=[{lang:'en',text:R.chunks[R.i]}];
  playSeg(tok,segs,0)}

function playSeg(tok,segs,j){
  if(!R||R.token!==tok)return;
  if(j>=segs.length){var gap=(R.gaps&&R.gaps[R.i]||GAP.sent)*speedK();R.i++;setPos(R.key,R.i);R.timer=setTimeout(function(){speakNext(tok)},gap);return}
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
  if(R&&R.slow&&R.slow[R.i])u.rate=Math.max(.6,(u.rate||.9)*.9);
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
  stop();var tok=Date.now(),cc=chunk(text),ch=cc.chunks,key=hkey(boxEl.getAttribute('data-kind')||'x',text),pos=fresh?0:getPos(key);
  if(pos>=ch.length)pos=0;
  R={box:boxEl,text:text,chunks:ch,gaps:cc.gaps,slow:cc.slow,i:pos,token:tok,paused:false,key:key,lang:(window.LNSpeech&&boxEl.getAttribute('data-kind')==='course')?LNSpeech.hintFor():''};
  ui(boxEl,'playing');showBot();
  if(pos>0&&window.bubble)setTimeout(function(){bubble('Continuing where you stopped.',3500)},400);
  setTimeout(function(){speakNext(tok)},350)}

/* click handling, in the capture phase so the page's own handlers never re-render and cut the reading off */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.ra-box [data-ra]');if(!b)return;
  e.stopPropagation();e.preventDefault();
  var boxEl=b.closest('.ra-box'),kind=boxEl.getAttribute('data-kind'),host=boxEl.parentNode,act=b.getAttribute('data-ra');
  if(boxEl.lnSource&&(act==='start'||act==='restart')){
    if(act==='start'&&R&&R.box===boxEl){stop();return}
    if(boxEl.lnBusy)return;boxEl.lnBusy=true;stop();
    /* phones only allow speech that begins during a tap, so wake the voice before the PDF is opened */
    try{if(CAN)SYNTH.speak(new SpeechSynthesisUtterance(' '))}catch(x){}
    Promise.resolve().then(boxEl.lnSource).then(function(t){
      boxEl.lnBusy=false;if(!document.body.contains(boxEl)||!boxEl.offsetParent)return;
      if(!t){if(window.toast)toast('This PDF has no text to read. It may be scanned pictures.');return}
      start(boxEl,t,act==='restart')
    }).catch(function(){boxEl.lnBusy=false;if(window.toast)toast('I could not read that PDF right now')});
    return}
  if(act==='start'){
    if(R&&R.box===boxEl){stop();return}
    start(boxEl,textFrom(host,kind))}
  else if(act==='ask'){if(R)stop();try{document.dispatchEvent(new CustomEvent('ln:ask-topic',{detail:{kind:kind,text:textFrom(host,kind)}}))}catch(e){}}
  else if(act==='restart'){start(boxEl,textFrom(host,kind),true)}
  else if(act==='back'&&R&&R.box===boxEl&&CAN){
    /* hear the last sentence again: good for following a hard idea */
    var t3=Date.now()+Math.random();R.token=t3;if(R.timer)clearTimeout(R.timer);try{SYNTH.cancel()}catch(e){}try{if(window.LNSpeech)LNSpeech.stopOnline()}catch(e){}
    R.i=Math.max(0,R.i-1);R.paused=false;ui(boxEl,'playing');talk(true);arms(true);setTimeout(function(){speakNext(t3)},150)}
  else if(act==='pause'&&R&&CAN){
    /* Phones (Android Chrome especially) cannot truly pause speech: resume() does nothing. So Pause stops the voice and
       remembers the spot, and Resume starts again from the sentence it stopped in. */
    if(R.paused){R.paused=false;var t2=Date.now()+Math.random();R.token=t2;ui(boxEl,'playing');talk(true);arms(true);setTimeout(function(){speakNext(t2)},150)}
    else{R.paused=true;R.token=Date.now()+Math.random();if(R.timer)clearTimeout(R.timer);try{SYNTH.cancel()}catch(e){}try{if(window.LNSpeech)LNSpeech.stopOnline()}catch(e){}ui(boxEl,'paused');talk(false);arms(false)}}
},true);

/* a reading box for text that is not on the page (PDFs). source() returns the text, or a promise of it */
window.LNReadBox=function(kind,source){
  var b=box();b.setAttribute('data-kind',kind);b.lnSource=source;
  b.querySelector('.ra-sub').textContent='Optional. The bot will read this PDF aloud.';
  var q=b.querySelector('[data-ra="ask"]');if(q)q.remove();
  return b};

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
