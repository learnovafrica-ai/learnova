/* learnOVA E-books: every story and short book is a PDF with a designed cover (made on the device by lib-pdf.js, no images).
   You swipe left and right to turn pages, so up and down keeps scrolling the app. Your page is saved on this device in localStorage 'ln_lib'. */
(function(){
var LIB=window.LIB;if(!LIB)return;
var S={f:'all',open:null},CACHE={};
try{var sv=JSON.parse(localStorage.getItem('ln_lib')||'{}');S.p=sv.p||{}}catch(e){S.p={}}
function save(){try{localStorage.setItem('ln_lib',JSON.stringify({p:S.p}))}catch(e){}}
function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function item(id){return ADM.concat(LIB.items).filter(function(i){return i.id===id})[0]}
function stopRead(){try{window.stopReadAloud&&window.stopReadAloud()}catch(e){}}
function toast(m){var t=$('toast');if(t){t.textContent=m;t.className='toast on';setTimeout(function(){t.className='toast'},1800)}}

var css=document.createElement('style');
css.textContent='#liblist .lbcard{display:flex;gap:14px;align-items:stretch;width:100%;text-align:left;border:0;background:var(--card);color:var(--text);font-family:inherit;border-radius:22px;padding:16px;margin-bottom:12px;cursor:pointer}'+
'#liblist .lbcard h3{margin:4px 0 6px;font-size:18px}#liblist .lbtag{display:inline-block;font-size:12px;font-weight:800;padding:3px 10px;border-radius:999px;background:var(--chip);color:var(--text)}'+
'#liblist .lbrow{display:flex;gap:8px;overflow-x:auto;margin:10px 0 14px}#liblist .lbrow .chip.on{background:var(--btn);color:var(--btn-ink)}'+
'#liblist .lbprog{height:6px;border-radius:6px;background:var(--c3);overflow:hidden;margin-top:10px}#liblist .lbprog i{display:block;height:100%;background:var(--orange)}'+
/* the cover in the list is drawn with CSS: colour, shapes and type, no image */
'#liblist .lbcov{position:relative;flex:none;width:104px;aspect-ratio:3/4;border-radius:10px;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.35);color:#fff;display:flex;flex-direction:column;justify-content:flex-end;padding:10px 9px 9px 14px;box-sizing:border-box;font-family:Georgia,"Times New Roman",serif}'+
'#liblist .lbcov:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--c0)}'+
'#liblist .lbcov:after{content:"";position:absolute;right:-26px;top:-26px;width:90px;height:90px;border-radius:50%;background:var(--c0);opacity:.35;box-shadow:0 0 0 14px #ffffff12,0 0 0 30px #ffffff0d}'+
'#liblist .lbcov b{position:relative;z-index:1;font-size:15px;line-height:1.08;font-weight:700;overflow-wrap:anywhere}#liblist .lbcov i{position:relative;z-index:1;font:800 7px/1 system-ui,sans-serif;letter-spacing:1.6px;text-transform:uppercase;opacity:.85;margin-bottom:5px;font-style:normal}'+
'#liblist .lbcov u{position:relative;z-index:1;display:block;width:22px;height:2.5px;background:var(--c0);margin-bottom:6px}'+
'#liblist .lbcov.art{padding:0;width:112px;aspect-ratio:600/850;align-self:flex-start;background:#172948}#liblist .lbcov.art:before,#liblist .lbcov.art:after{display:none}#liblist .lbcov img{display:block;width:100%;height:100%;object-fit:cover}'+
'#liblist .lbinfo{flex:1;min-width:0;display:block}'+
/* reader: pages sit side by side and snap, swipe left and right */
'#liblist .lbv{display:flex;gap:12px;align-items:flex-start;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;background:var(--c3);border-radius:18px;padding:12px;margin:10px 0;overscroll-behavior-x:contain;touch-action:pan-x pan-y;scrollbar-width:thin;min-height:300px;position:relative;-webkit-overflow-scrolling:touch}'+
'#liblist .lbpg{position:relative;flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always;background:#fff;box-shadow:0 2px 10px #0004;width:100%;max-width:560px;margin:0 auto;aspect-ratio:419.53/595.28}'+
'#liblist .lbpg canvas{display:block;width:100%;height:100%}#liblist .lbv iframe{flex:0 0 100%;width:100%;height:70vh;border:0;background:#fff}'+
'#liblist .lbst{position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:var(--mute);font-size:14px;padding:20px}'+
'#liblist .lbhint{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 2px 8px;font-size:13px}#liblist .lbhint b{font-weight:800}'+
'#liblist .lbbar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}';
document.head.appendChild(css);

var view=document.createElement('div');view.id='liblist';view.style.display='none';
var anchor=$('clist');if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(view,anchor.nextSibling);else document.body.appendChild(view);

function pdfOf(i){return CACHE[i.id]||(CACHE[i.id]=window.LIBPDF.build(i))}
function coverHtml(i){var p=window.LIBPDF.pal(i.cat);
  if(!i.adm)return '<span class="lbcov art" aria-hidden="true"><img src="img/covers/'+i.id+'.jpg" alt="" loading="lazy" width="600" height="850"></span>';
  return '<span class="lbcov" aria-hidden="true" style="--c0:'+p[0]+';background:linear-gradient(165deg,'+p[1]+','+p[1]+' 55%,#000)"><i>'+(i.kind==='book'?'Book':'Story')+'</i><u></u><b>'+esc(i.t)+'</b></span>'}
function total(i){var b=CACHE[i.id];return b?b.pages:0}
function pct(i){var p=S.p[i.id]||{};if(p.done)return 100;return p.n?Math.round(((p.pg||1)/p.n)*100):0}
/* PDFs the admin posted: fetched from the server and listed first */
var ADM=[];
function tok(){return localStorage.getItem('ln_token')||''}
function loadAdmin(){if(!window.LNAPI)return;window.LNAPI('/api/homepdf',{}).then(function(j){
  ADM=((j&&j.pdfs)||[]).map(function(x){return {id:'adm-'+x.id,sid:x.id,adm:true,kind:'book',cat:'learnOVA',t:x.title,blurb:'Posted by learnOVA',chapters:[]}});
  if(!S.open&&view.style.display!=='none')draw(true)}).catch(function(){})}
function openAdmin(i){if(CACHE[i.id])return read(i.id);toast('Opening PDF...');
  fetch('/api/homepdf/file',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok()},body:JSON.stringify({id:i.sid})})
  .then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){CACHE[i.id]={blob:b,pages:1};read(i.id)}).catch(function(){toast('That PDF is not available right now.')})}
function draw(cached){
  if(!cached)loadAdmin();
  stopRead();S.open=null;killView();
  var list=ADM.concat(LIB.items).filter(function(i){return S.f==='all'||i.kind===S.f});
  var chips=[['all','All'],['story','Stories'],['book','Books']].map(function(c){return '<button class="chip'+(S.f===c[0]?' on':'')+'" data-lf="'+c[0]+'">'+c[1]+'</button>'}).join('');
  view.innerHTML='<p class="mute">Free stories and short books, each one a PDF. Swipe left and right to turn the pages. Your place is saved on this device.</p><div class="lbrow">'+chips+'</div>'+
  list.map(function(i){var p=pct(i),st=i.adm?'From learnOVA':i.kind==='book'?i.chapters.length+' chapters':'Story';
    return '<button class="lbcard" data-lo="'+i.id+'" aria-label="Read '+esc(i.t)+'">'+coverHtml(i)+'<span class="lbinfo"><span class="lbtag">'+(i.kind==='book'?'Book':'Story')+' · '+esc(i.cat)+'</span><h3>'+esc(i.t)+'</h3><p class="mute" style="margin:0">'+esc(i.blurb||'')+'</p><p class="mute" style="margin:6px 0 0;font-size:12px">PDF · '+st+' · '+(i.mins||'')+' min'+(p===100?' · Finished':p?' · '+p+'%':'')+'</p>'+(p&&p<100?'<span class="lbprog"><i style="width:'+p+'%"></i></span>':'')+'</span></button>'}).join('')+
  '<div class="lesson">More stories and books are added over time.</div>'}

/* ---------- PDF reader ---------- */
var pdfjs=null,pdfjsTry=null,RV=null;
function loadLib(){
  if(pdfjs)return Promise.resolve(pdfjs);if(pdfjsTry)return pdfjsTry;
  var base=new URL('vendor/pdfjs/',document.baseURI).href;
  pdfjsTry=import(base+'pdf.min.mjs').then(function(m){m.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';pdfjs=m;return m}).catch(function(e){pdfjsTry=null;throw e});
  return pdfjsTry}
function killView(){if(RV){RV.dead=true;try{RV.io&&RV.io.disconnect()}catch(e){}try{RV.task&&RV.task.destroy()}catch(e){}RV=null}}
function fileName(i){return i.t.replace(/[^A-Za-z0-9 ]+/g,'').trim().replace(/\s+/g,'-')+'.pdf'}
function download(i){var b=pdfOf(i).blob,a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fileName(i);document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
/* the words of a story or book for the read-aloud bot; \u0001 marks a heading */
function speechText(i){
  var out=['\u0001'+i.t+'.',''];
  function add(p){out.push(p,'')}
  (i.body||[]).forEach(add);
  (i.chapters||[]).forEach(function(c){out.push('\u0001'+c.t+'.','');(c.body||[]).forEach(add)});
  return out.join('\n')}
function read(id){
  var i=item(id);if(!i)return;
  if(!i.adm&&i.img===undefined){ // fetch the cover once so it can be page 1 of the PDF
    fetch('img/covers/'+i.id+'.jpg').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){i.img=new Uint8Array(b)}).catch(function(){i.img=null}).then(function(){read(id)});return}
  stopRead();killView();S.open=i;
  var res=pdfOf(i),p=S.p[i.id]||(S.p[i.id]={});p.n=res.pages;
  view.innerHTML='<button class="chip" data-lback="1">Back to E-books</button><h1 style="margin:12px 0 4px">'+esc(i.t)+'</h1><p class="mute" style="margin:0 0 6px">'+(i.kind==='book'?esc(i.author||'learnOVA')+' · ':'')+esc(i.cat)+(i.adm?'':' · '+res.pages+' pages')+'</p>'+
    '<div class="lbhint"><span class="mute" id="lbpn">Page 1 of '+res.pages+'</span><span class="mute">Swipe left or right</span></div><div class="lbv" id="lbv" tabindex="0" role="document" aria-label="'+esc(i.t)+'"><div class="lbst"><div>Opening PDF...</div></div></div>'+
    '<div class="lbbar"><button class="chip" data-ldl="1">Save PDF</button><button class="chip" data-lbk="1">Back to cover</button></div>';
  window.scrollTo(0,0);
  var rt=document.createElement('div');rt.className='pcard';rt.style.cssText='display:none;text-align:center;margin-top:16px';view.appendChild(rt);
  if(window.rateBox&&window.LNAPI)window.rateBox(i.id,undefined,undefined,rt,i.kind==='story'?'story':'book');
  if(window.LNReadBox&&!i.adm){var bar=view.querySelector('.lbbar');bar.parentNode.insertBefore(window.LNReadBox('lib',function(){return speechText(i)}),view.querySelector('.lbhint'))}
  var box=$('lbv'),rv=RV={dead:false},url=URL.createObjectURL(res.blob);
  function frame(){if(rv.dead)return;box.innerHTML='';var f=document.createElement('iframe');f.title=i.t;f.src=url;box.appendChild(f)}
  loadLib().then(function(lib){
    return res.blob.arrayBuffer().then(function(buf){rv.task=lib.getDocument({data:new Uint8Array(buf)});return rv.task.promise}).then(function(doc){
      if(rv.dead){try{rv.task.destroy()}catch(e){}return}rv.doc=doc;var n=doc.numPages,pgs=[];p.n=res.pages=n;box.innerHTML='';
      function paint(k){var el=pgs[k];if(el._d)return;el._d=1;doc.getPage(k+1).then(function(pg){var v1=pg.getViewport({scale:1}),w=el.clientWidth||320,sc=(w/v1.width)*Math.min(window.devicePixelRatio||1,2),v=pg.getViewport({scale:sc}),cv=document.createElement('canvas');cv.width=Math.floor(v.width);cv.height=Math.floor(v.height);el.appendChild(cv);
        return pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise}).catch(function(){el._d=0})}
      for(var k=0;k<n;k++){var e=document.createElement('div');e.className='lbpg';e.setAttribute('data-i',k);box.appendChild(e);pgs.push(e)}
      rv.io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting)paint(+x.target.getAttribute('data-i'))})},{root:box,rootMargin:'0px 900px'});pgs.forEach(function(e){rv.io.observe(e)});
      var tick=0;function where(){tick=0;var x=box.scrollLeft+box.clientWidth/2,c=0;for(var k=0;k<n;k++){if(pgs[k].offsetLeft-box.offsetLeft<=x)c=k;else break}
        var pn=$('lbpn');if(pn)pn.textContent='Page '+(c+1)+' of '+n;p.pg=Math.max(1,c+1);if(c+1>=n&&!p.done){p.done=true;toast('Nice reading! Added to finished.')}save()}
      box.addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(where)},{passive:true});
      var start=(!p.done&&p.pg>1&&p.pg<=n)?p.pg-1:0;if(start)requestAnimationFrame(function(){box.scrollLeft=pgs[start].offsetLeft-box.offsetLeft-12});
    })}).catch(frame);
  save()}
view.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.lf){S.f=d.lf;draw()}
  else if(d.lo){var it=item(d.lo);if(it&&it.adm)openAdmin(it);else read(d.lo)}
  else if(d.lback){draw();window.scrollTo(0,0)}
  else if(d.ldl&&S.open)download(S.open);
  else if(d.lbk){var bx=$('lbv');if(bx)bx.scrollTo({left:0,behavior:'smooth'})}
});

/* Library is the third tab in Courses: Courses | Free courses | Library */
var tabs=$('ctabs');
if(tabs&&!tabs.querySelector('[data-ct="lib"]')){var tb=document.createElement('button');tb.setAttribute('role','tab');tb.setAttribute('data-ct','lib');tb.setAttribute('aria-selected','false');tb.textContent='E-books';tabs.appendChild(tb);
  var pt=tabs.querySelector('[data-ct="paid"]');if(pt)pt.textContent='Courses'}
var _dc=window.drawCourses;
function hideIds(on){['chips','csearch','catalog-tools','clist'].forEach(function(id){var e=$(id);if(e)e.style.display=on?'none':''})}
window.drawCourses=function(){
  if(typeof ctab!=='undefined'&&ctab==='lib'){
    hideIds(true);view.style.display='';
    Array.prototype.forEach.call(tabs.children,function(b){var on=b.dataset.ct==='lib';b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
    if(!S.open)draw();return}
  stopRead();killView();S.open=null;view.style.display='none';hideIds(false);_dc.apply(this,arguments)};
try{drawCourses=window.drawCourses}catch(e){}
window.openLibrary=function(){ctab='lib';S.open=null;if(typeof go==='function')go('courses');window.drawCourses()};
})();
