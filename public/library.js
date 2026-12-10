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
css.textContent='#liblist .lbcard{display:block;width:100%;text-align:left;border:0;background:var(--card);color:var(--text);font-family:inherit;border-radius:22px;padding:16px;margin-bottom:12px;cursor:pointer}'+
'#liblist .lbcard h3{margin:4px 0 6px;font-size:18px}#liblist .lbtag{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--chip);color:var(--text)}'+
'#liblist .lbrow{display:flex;gap:8px;overflow-x:auto;margin:10px 0 14px}#liblist .lbrow .chip.on{background:var(--btn);color:var(--btn-ink)}'+
'#liblist .lbtext{line-height:1.75;font-size:calc(17px*var(--lbs,1))}#liblist .lbtext p{margin:0 0 1.1em}'+
'#liblist .lbbar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}#liblist .lbprog{height:6px;border-radius:6px;background:var(--c3);overflow:hidden;margin-top:10px}#liblist .lbprog i{display:block;height:100%;background:var(--orange)}'+
'#liblist .lbnav{display:flex;gap:10px;margin:18px 0 28px}#liblist .lbnav .btn{flex:1;padding:14px}';
document.head.appendChild(css);

var view=document.createElement('div');view.id='liblist';view.style.display='none';
var anchor=$('clist');if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(view,anchor.nextSibling);else document.body.appendChild(view);

function pct(i){var p=S.p[i.id]||{};if(p.done)return 100;if(i.kind==='book')return Math.round(((p.ch||0)/i.chapters.length)*100);return 0}
function draw(){
  stopRead();S.open=null;
  var list=LIB.items.filter(function(i){return S.f==='all'||i.kind===S.f});
  var chips=[['all','All'],['story','Stories'],['book','Books']].map(function(c){return '<button class="chip'+(S.f===c[0]?' on':'')+'" data-lf="'+c[0]+'">'+c[1]+'</button>'}).join('');
  view.innerHTML='<p class="mute">Free stories and short books to read anywhere. Your place is saved on this device.</p><div class="lbrow">'+chips+'</div>'+
  list.map(function(i){var p=pct(i),st=i.kind==='book'?i.chapters.length+' chapters':'Story';
    return '<button class="lbcard" data-lo="'+i.id+'"><span class="lbtag">'+(i.kind==='book'?'Book':'Story')+' · '+esc(i.cat)+'</span><h3>'+esc(i.t)+'</h3><p class="mute" style="margin:0">'+esc(i.blurb)+'</p><p class="mute" style="margin:8px 0 0;font-size:13px">'+st+' · about '+i.mins+' min'+(p===100?' · Finished':(p>0?' · '+p+'% read':''))+'</p>'+(p>0&&p<100?'<div class="lbprog"><i style="width:'+p+'%"></i></div>':'')+'</button>'}).join('')+
  '<div class="lesson">More stories and books are added over time.</div>'}
function paras(a){return a.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')}
function read(id,ch){
  var i=item(id);if(!i)return;stopRead();S.open=i;S.ch=ch||0;
  var isB=i.kind==='book',c=isB?i.chapters[S.ch]:null,body=isB?c.body:i.body,last=isB&&S.ch===i.chapters.length-1;
  var p=S.p[i.id]||(S.p[i.id]={});if(isB){p.ch=Math.max(p.ch||0,S.ch)}
  view.style.setProperty('--lbs',S.size);
  view.innerHTML='<button class="chip" data-lback="1">Back to Library</button><h1>'+esc(i.t)+'</h1>'+(isB?'<p class="mute">'+esc(i.author)+' · '+esc(c.t)+' (part '+(S.ch+1)+' of '+i.chapters.length+')</p>':'<p class="mute">'+esc(i.cat)+' story · about '+i.mins+' min</p>')+
  '<div class="lbbar"><button class="chip" data-lsz="-1" aria-label="Smaller text">A-</button><button class="chip" data-lsz="1" aria-label="Larger text">A+</button></div>'+
  '<div class="lbtext">'+paras(body)+'</div>'+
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
