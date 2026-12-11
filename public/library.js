/* learnOVA Library: reads stories and short books inside the app. Data: window.LIB (library-data.js).
   Progress (last chapter, finished, font size) is kept on this device in localStorage 'ln_lib'. */
(function(){
var LIB=window.LIB;if(!LIB)return;
var S={f:'all',open:null,ch:0,size:1};
try{var sv=JSON.parse(localStorage.getItem('ln_lib')||'{}');S.p=sv.p||{};S.size=sv.size||1}catch(e){S.p={}}
function save(){try{localStorage.setItem('ln_lib',JSON.stringify({p:S.p,size:S.size}))}catch(e){}}
function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function item(id){return LIB.items.filter(function(i){return i.id===id})[0]}
function stopRead(){try{window.stopReadAloud&&window.stopReadAloud()}catch(e){}}

var css=document.createElement('style');
css.textContent='#liblist .lbcard{display:flex;gap:14px;align-items:stretch;width:100%;text-align:left;border:0;background:var(--card);color:var(--text);font-family:inherit;border-radius:22px;padding:16px;margin-bottom:12px;cursor:pointer}'+
'#liblist .lbcard h3{margin:4px 0 6px;font-size:18px}#liblist .lbtag{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--chip);color:var(--text)}'+
'#liblist .lbrow{display:flex;gap:8px;overflow-x:auto;margin:10px 0 14px}#liblist .lbrow .chip.on{background:var(--btn);color:var(--btn-ink)}'+
'#liblist .lbtext{line-height:1.75;font-size:calc(17px*var(--lbs,1))}#liblist .lbtext p{margin:0 0 1.1em}'+
'#liblist .lbbar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}#liblist .lbprog{height:6px;border-radius:6px;background:var(--c3);overflow:hidden;margin-top:10px}#liblist .lbprog i{display:block;height:100%;background:var(--orange)}'+
'#liblist .lbnav{display:flex;gap:10px;margin:18px 0 28px}#liblist .lbnav .btn{flex:1;padding:14px}';
css.textContent+='#liblist .lbcov{flex:none;width:112px;aspect-ratio:3/4;border-radius:12px;box-shadow:0 6px 16px rgba(0,0,0,.35);object-fit:cover}#liblist .lbinfo{flex:1;min-width:0;display:block}#liblist .lbhero{display:block;width:min(220px,62%);aspect-ratio:3/4;margin:6px auto 14px;border-radius:14px;box-shadow:0 10px 26px rgba(0,0,0,.4)}';
document.head.appendChild(css);

var view=document.createElement('div');view.id='liblist';view.style.display='none';
var anchor=$('clist');if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(view,anchor.nextSibling);else document.body.appendChild(view);


/* Generated covers: every story and book gets its own bold SVG cover from its title and category. */
var PAL={'Folktale':['#f59e0b','#92400e'],'Mystery':['#6366f1','#1e1b4b'],'Sci-fi':['#06b6d4','#0b1220'],'Comedy':['#f472b6','#f59e0b'],'Inspiring':['#10b981','#064e3b'],'Fantasy':['#a855f7','#3b0764'],'Moral tale':['#ef4444','#7c2d12'],'Adventure':['#3b82f6','#9a3412'],'Money':['#22c55e','#14532d'],'Learning':['#38bdf8','#1e3a8a'],'Fiction':['#94a3b8','#1e293b']};
function hash(t){var h=7;for(var k=0;k<t.length;k++)h=(h*31+t.charCodeAt(k))>>>0;return h}
function xml(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;').replace(/"/g,'&quot;')}
function wrap(t){var w=t.toUpperCase().split(/\s+/),L=[],c='';w.forEach(function(x){if(c&&(c+' '+x).length>9){L.push(c);c=x}else c=c?c+' '+x:x});if(c)L.push(c);return L}
var CV={};
function coverPlain(i){
  if(CV[i.id])return CV[i.id];
  var pal=PAL[i.cat]||['#36aff6','#0b1622'],h=hash(i.id+i.t),L=wrap(i.t),mx=Math.max.apply(null,L.map(function(x){return x.length})),
      fs=Math.min(64,Math.floor(256/(mx*.7)),Math.floor(240/(L.length*1.08))),lh=fs*1.1,y0=205-(L.length*lh)/2+fs*.85,sh='',tx='';
  for(var k=0;k<7;k++){var r=22+((h>>(k*3))&63),cx=((h>>(k+2))*37+k*83)%300,cy=((h>>(k+5))*53+k*61)%400;sh+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#fff" opacity="'+(k%2?.08:.14)+'"/>'}
  sh+='<path d="M-20 330 L320 250 L320 420 L-20 420Z" fill="#000" opacity=".22"/>';
  L.forEach(function(x,n){var y=y0+n*lh;tx+='<text x="153" y="'+(y+4)+'" text-anchor="middle" font-size="'+fs+'" fill="#000" opacity=".45">'+xml(x)+'</text><text x="150" y="'+y+'" text-anchor="middle" font-size="'+fs+'" fill="#fff" stroke="'+pal[1]+'" stroke-width="'+Math.max(2,fs/12)+'" paint-order="stroke">'+xml(x)+'</text>'});
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+pal[0]+'"/><stop offset="1" stop-color="'+pal[1]+'"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/>'+sh+
   '<rect x="0" y="0" width="14" height="400" fill="#000" opacity=".25"/>'+
   '<g font-family="Impact,\'Arial Black\',\'Helvetica Neue\',Arial,sans-serif" font-weight="900">'+
   '<rect x="30" y="26" width="'+(i.kind==='book'?74:88)+'" height="26" rx="13" fill="#fff"/><text x="'+(i.kind==='book'?67:74)+'" y="44" text-anchor="middle" font-size="14" fill="'+pal[1]+'" letter-spacing="1.5">'+(i.kind==='book'?'BOOK':'STORY')+'</text>'+tx+
   '<text x="150" y="372" text-anchor="middle" font-size="13" fill="#fff" opacity=".9" letter-spacing="2">'+xml(i.cat.toUpperCase())+' · learnOVA</text></g></svg>';
  return CV[i.id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
/* Illustrated cover: the first scene of the story or book fills the top, the title sits on a dark band below. */
function wrapT(t,n){var w=t.toUpperCase().split(/\s+/),R=[],c='';w.forEach(function(x){if(c&&(c+' '+x).length>n){R.push(c);c=x}else c=c?c+' '+x:x});if(c)R.push(c);return R}
function cover(i){
  if(CV[i.id])return CV[i.id];
  var key=i.kind==='book'?i.id+':0':i.id,sc=window.LIBART&&LIBART.list(key)[0];
  if(!sc)return coverPlain(i);
  var pal=PAL[i.cat]||['#36aff6','#0b1622'],R=wrapT(i.t,14),mx=Math.max.apply(null,R.map(function(x){return x.length})),
      fs=Math.max(18,Math.min(34,Math.floor(262/(mx*.64)),Math.floor(104/(R.length*1.12)))),lh=fs*1.12,y0=300+(104-R.length*lh)/2+fs*.82,tt='';
  R.forEach(function(x,n){tt+='<text x="150" y="'+(y0+n*lh)+'" text-anchor="middle" font-size="'+fs+'" fill="#fff">'+xml(x)+'</text>'});
  var art=LIBART.svg(sc.spec).replace(/^<svg [^>]*>/,'<svg x="0" y="0" width="300" height="292" viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice">');
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+pal[1]+'"/><stop offset="1" stop-color="#000"/></linearGradient></defs>'+
   '<rect width="300" height="400" fill="url(#cb)"/>'+art+'<rect y="286" width="300" height="8" fill="'+pal[0]+'"/>'+
   '<g font-family="Impact,\'Arial Black\',\'Helvetica Neue\',Arial,sans-serif" font-weight="900">'+
   '<rect x="14" y="14" width="'+(i.kind==='book'?66:78)+'" height="24" rx="12" fill="#fff"/><text x="'+(i.kind==='book'?47:53)+'" y="31" text-anchor="middle" font-size="13" fill="'+pal[1]+'" letter-spacing="1.4">'+(i.kind==='book'?'BOOK':'STORY')+'</text>'+tt+
   '<text x="150" y="391" text-anchor="middle" font-size="11" fill="#fff" opacity=".8" letter-spacing="2">'+xml(i.cat.toUpperCase())+' · learnOVA</text></g></svg>';
  return CV[i.id]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}

function pct(i){var p=S.p[i.id]||{};if(p.done)return 100;if(i.kind==='book')return Math.round(((p.ch||0)/i.chapters.length)*100);return 0}
function draw(){
  stopRead();S.open=null;
  var list=LIB.items.filter(function(i){return S.f==='all'||i.kind===S.f});
  var chips=[['all','All'],['story','Stories'],['book','Books']].map(function(c){return '<button class="chip'+(S.f===c[0]?' on':'')+'" data-lf="'+c[0]+'">'+c[1]+'</button>'}).join('');
  view.innerHTML='<p class="mute">Free stories and short books to read anywhere. Your place is saved on this device.</p><div class="lbrow">'+chips+'</div>'+
  list.map(function(i){var p=pct(i),st=i.kind==='book'?i.chapters.length+' chapters':'Story';
    return '<button class="lbcard" data-lo="'+i.id+'"><img class="lbcov" src="'+cover(i)+'" alt="Cover of '+esc(i.t)+'"><span class="lbinfo"><span class="lbtag">'+(i.kind==='book'?'Book':'Story')+' · '+esc(i.cat)+'</span><h3>'+esc(i.t)+'</h3><p class="mute" style="margin:0">'+esc(i.blurb)+'</p><p class="mute" style="margin:8px 0 0;font-size:13px">'+st+' · about '+i.mins+' min'+(p===100?' · Finished':(p>0?' · '+p+'% read':''))+'</p>'+(p>0&&p<100?'<div class="lbprog"><i style="width:'+p+'%"></i></div>':'')+'</span></button>'}).join('')+
  '<div class="lesson">More stories and books are added over time.</div>'}
function paras(a){return a.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')}
/* paragraphs with the illustrations placed after the paragraph each one belongs to */
function bodyHtml(i,body,ch){
  var key=i.kind==='book'?i.id+':'+ch:i.id,sc=(window.LIBART&&LIBART.list(key))||[],out='';
  body.forEach(function(t,k){out+='<p>'+esc(t)+'</p>';sc.forEach(function(s){if(s.after===k){try{out+='<figure class="lbfig">'+LIBART.svg(s.spec)+'<figcaption>'+esc(s.cap)+'</figcaption></figure>'}catch(e){}}})});
  return out}
function read(id,ch){
  var i=item(id);if(!i)return;stopRead();S.open=i;S.ch=ch||0;
  var isB=i.kind==='book',c=isB?i.chapters[S.ch]:null,body=isB?c.body:i.body,last=isB&&S.ch===i.chapters.length-1;
  var p=S.p[i.id]||(S.p[i.id]={});if(isB){p.ch=Math.max(p.ch||0,S.ch)}
  view.style.setProperty('--lbs',S.size);
  view.innerHTML='<button class="chip" data-lback="1">Back to Library</button><img class="lbhero" src="'+cover(i)+'" alt="Cover of '+esc(i.t)+'"><h1>'+esc(i.t)+'</h1>'+(isB?'<p class="mute">'+esc(i.author)+' · '+esc(c.t)+' (part '+(S.ch+1)+' of '+i.chapters.length+')</p>':'<p class="mute">'+esc(i.cat)+' story · about '+i.mins+' min</p>')+
  '<div class="lbbar"><button class="chip" data-lsz="-1" aria-label="Smaller text">A-</button><button class="chip" data-lsz="1" aria-label="Larger text">A+</button></div>'+
  '<div class="lbtext">'+bodyHtml(i,body,S.ch)+'</div>'+
  (isB?'<div class="lbnav">'+(S.ch>0?'<button class="btn dark" data-lch="'+(S.ch-1)+'">Previous</button>':'')+(!last?'<button class="btn" data-lch="'+(S.ch+1)+'">Next chapter</button>':'<button class="btn" data-ldone="1">Finish book</button>')+'</div>':'<div class="lbnav"><button class="btn" data-ldone="1">Finished</button></div>');
  save();window.scrollTo(0,0)}
function done(){var i=S.open;if(!i)return;(S.p[i.id]||(S.p[i.id]={})).done=true;save();var t=document.getElementById('toast');if(t){t.textContent='Nice reading! Added to finished.';t.className='toast on';setTimeout(function(){t.className='toast'},1800)}draw();window.scrollTo(0,0)}
view.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.lf){S.f=d.lf;draw()}
  else if(d.lo){var i=item(d.lo),p=S.p[d.lo]||{};read(d.lo,i.kind==='book'&&!p.done?Math.min(p.ch||0,i.chapters.length-1):0)}
  else if(d.lch!==undefined)read(S.open.id,+d.lch);
  else if(d.lback){draw();window.scrollTo(0,0)}
  else if(d.lsz){S.size=Math.max(.85,Math.min(1.6,S.size+(+d.lsz)*.15));view.style.setProperty('--lbs',S.size);save()}
  else if(d.ldone)done();
});

/* Library is the third tab in Courses: Courses | Free courses | Library */
var tabs=$('ctabs');
if(tabs&&!tabs.querySelector('[data-ct="lib"]')){var tb=document.createElement('button');tb.setAttribute('role','tab');tb.setAttribute('data-ct','lib');tb.setAttribute('aria-selected','false');tb.textContent='Library';tabs.appendChild(tb);
  var pt=tabs.querySelector('[data-ct="paid"]');if(pt)pt.textContent='Courses'}
var _dc=window.drawCourses;
function hideIds(on){['chips','csearch','catalog-tools','clist'].forEach(function(id){var e=$(id);if(e)e.style.display=on?'none':''})}
window.drawCourses=function(){
  if(typeof ctab!=='undefined'&&ctab==='lib'){
    hideIds(true);view.style.display='';
    Array.prototype.forEach.call(tabs.children,function(b){var on=b.dataset.ct==='lib';b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
    if(!S.open)draw();return}
  stopRead();view.style.display='none';hideIds(false);_dc.apply(this,arguments)};
try{drawCourses=window.drawCourses}catch(e){}
window.openLibrary=function(){ctab='lib';S.open=null;if(typeof go==='function')go('courses');window.drawCourses()};
})();
