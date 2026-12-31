/* Simple home screen (greeting, daily goal, streak, challenge, quick actions, my courses), course search and Standard-tier helpers */
function stdIds(){return cart.filter(function(k){return k.split(':')[1]==='s'}).map(function(k){return +k.split(':')[0]})}
(function(){
var $=function(i){return document.getElementById(i)};
function api(u,b){return window.LNAPI?window.LNAPI(u,b):Promise.reject(new Error('This needs the server running.'))}
function el(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
function btn(c,f){var b=el('button',null,c);b.type='button';b.onclick=f;return b}
function icon(p){var s=el('span',null,'dic');s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';return s}
var home=$('home'),top=home.querySelector('.top'),box=el('div'),cards=el('div'),exhead=el('h3','Explore','sech');box.id='dash';cards.id='dcards';
var word=el('b','learnOVA');word.id='dword';top.appendChild(word);top.after(box);box.after(cards);
/* the Instagram and referral cards are built by the older home code; show the same cards under the dashboard */
function keepCards(){[exhead,home.querySelector('.tiles')||cards.querySelector('.tiles'),document.querySelector('.refer-card')].forEach(function(c){if(c&&c.parentNode!==cards){c.style.margin='0';cards.appendChild(c)}})}

function greetCard(){
  var h=new Date().getHours(),name=(CN||'').trim().split(' ')[0],c=el('section',null,'dhero');
  var ic=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
  var CAP='<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',PLAY='<path d="M8 5l11 7-11 7z"/>',BARS='<path d="M6 20v-6M12 20V9M18 20V4"/>';
  var top=el('div',null,'dh-top');top.appendChild(el('span',(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(name?', '+name:''),'dh-hi'));
  var s=btn('dh-search',function(){go('search');find()});s.setAttribute('aria-label','Search courses');s.innerHTML=ic('<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>');top.appendChild(s);c.appendChild(top);
  var t=el('h2','Learn Anytime, ');t.appendChild(el('b','Anywhere'));c.appendChild(t);
  var mid=el('div',null,'dh-mid'),left=el('div',null,'dh-left');
  left.appendChild(el('p','Explore courses, build real skills and reach your goals.'));
  var go_=btn('dh-go',function(){ctab='paid';go('courses')});go_.textContent=owned.length?'Continue':'Start Learning';go_.appendChild(el('span',' \u2192'));left.appendChild(go_);mid.appendChild(left);
  var art=el('div',null,'dh-art');art.innerHTML='<i class="dh-blob"></i><i class="dh-sun"></i><img src="img/photos/course-complete.jpg" alt="A learner celebrating a finished course"><span class="dh-fl f1">'+ic(PLAY)+'</span><span class="dh-fl f2">'+ic(CAP)+'</span><span class="dh-fl f3">'+ic(BARS)+'</span>';mid.appendChild(art);c.appendChild(mid);
  var st=el('div',null,'dh-stats');[[PLAY,String(courses.length),'Courses'],['<circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 22l5-3 5 3-1.500-8"/>','Earn','Certificates'],['<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>','Self-Paced','Learning']].forEach(function(x){var d=el('div');d.innerHTML=ic(x[0]);var w=el('span');w.appendChild(el('b',x[1]));w.appendChild(el('small',x[2]));d.appendChild(w);st.appendChild(d)});c.appendChild(st);
  return c;
}
function statCards(done){
  var row=el('div',null,'dtwo'),pct=Math.round(done/DQ*100),st=streakNow();
  var g=btn('dcd dgoal',function(){go('daily')});g.appendChild(el('span','Daily goal','dk'));
  var w=el('span',null,'dgr'),ring=el('span',pct+'%','dring');ring.style.setProperty('--p',pct);w.appendChild(ring);
  var n=el('span',null,'dnum');n.appendChild(el('b',done+' / '+DQ));n.appendChild(el('small','Questions'));w.appendChild(n);g.appendChild(w);
  var s=btn('dcd dstreak',function(){go('daily')});s.appendChild(el('span','\ud83d\udd25 Current streak','dk'));
  var v=el('span',null,'dbig');v.appendChild(el('b',String(st)));v.appendChild(el('small',st===1?' Day':' Days'));s.appendChild(v);
  s.appendChild(el('small','Best streak: '+Math.max(+DLY.b||0,st)+(Math.max(+DLY.b||0,st)===1?' day':' days')));
  row.appendChild(g);row.appendChild(s);return row;
}
function challengeCard(done){
  var c=el('section',null,'dcd dchal'),left=Math.max(0,DQ-done);c.appendChild(el('span','Daily challenge','dk'));
  c.appendChild(el('p',left?left+(left===1?' question':' questions')+' waiting for you':'Done for today. Come back tomorrow.'));
  c.appendChild(btn('dgo',function(){go('daily')}));c.lastChild.textContent=left?(done?'Continue challenge':'Start challenge'):'See my answers';
  return c;
}
function tile(cls,svg,title,sub,f){var b=btn('dcd dtile '+cls,f);b.appendChild(icon(svg));b.appendChild(el('b',title));b.appendChild(el('small',sub));return b}
function quick(){
  var w=el('div',null,'dtwo');
  w.appendChild(tile('t1','<path d="M2 9l10-5 10 5-10 5zM6 12v5c3 2 9 2 12 0v-5"/>','Courses','Start learning',function(){ctab='paid';go('courses')}));
  w.appendChild(tile('t2','<rect x="4" y="9" width="16" height="11" rx="3"/><path d="M12 9V5M9 14h.01M15 14h.01"/>','Ask OVA','Your study buddy',function(){toggleChat(true)}));
  w.appendChild(tile('t3','<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>','Builder mode','Build real projects',function(){go('build')}));
  w.appendChild(tile('t4','<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>','Wallet','Add money',function(){go('deposit')}));
  return w;
}
function mine(){
  var w=el('div'),head=el('div',null,'dhead');head.appendChild(el('h3','My courses'));
  var list=courses.filter(function(c){return owned.indexOf(c.id)>-1});
  if(list.length){var a=btn('dall',function(){go('mylearn')});a.textContent='View all';head.appendChild(a)}
  w.appendChild(head);
  if(!list.length){var e=el('section',null,'dcd');e.appendChild(el('p','You have no courses yet.'));var b=btn('dgo',function(){ctab='paid';go('courses')});b.textContent='Browse courses';e.appendChild(b);w.appendChild(e);return w}
  list.sort(function(a,b){return ((prog[a.id]||0)>3)-((prog[b.id]||0)>3)}).slice(0,3).forEach(function(c){
    var p=Math.min(4,prog[c.id]||0),r=btn('dcd dcourse',function(){openC(c.id)});
    r.appendChild(el('b',(c.e?c.e+' ':'')+c.t));r.appendChild(el('small',p+' of 4 levels passed'));
    var bar=el('span',null,'dbar'),i=el('i');i.style.width=(p*25)+'%';bar.appendChild(i);r.appendChild(bar);w.appendChild(r);
  });
  return w;
}
var ig=null;
function workCard(){
  var c=btn('dwork',function(){window.WT='';go('work')});
  c.style.cssText='display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;text-align:left;border:2px solid #fde68a;border-radius:22px;padding:18px;margin:0;cursor:pointer;color:#fff;background:linear-gradient(120deg,#047857,#0f766e 55%,#1d4ed8);box-shadow:0 10px 26px rgba(16,185,129,.45)';
  
  var w=el('span');w.style.cssText='flex:1;display:block';
  var t=el('b','Explore work opportunities');t.style.cssText='display:block;font-size:19px;line-height:1.25';w.appendChild(t);
  var p=el('small','Find work, apply, or post a job of your own.');p.style.cssText='display:block;margin-top:4px;color:#ecfdf5;font-size:13px';w.appendChild(p);c.appendChild(w);
  var a=el('span','\u2192');a.style.cssText='flex:none;width:38px;height:38px;border-radius:50%;background:#fde68a;color:#064e3b;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700';c.appendChild(a);
  return c;
}
function paint(){
  var done=dtoday().a.filter(function(x){return x>=0}).length;
  ig=$('igfollow')||ig;box.textContent='';
  [greetCard(),workCard(),ig,statCards(done),window.weeklyCard&&window.weeklyCard(),challengeCard(done),cards,el('h3','Quick actions'),quick(),mine()].forEach(function(n){if(n)box.appendChild(n)});
}
function safePaint(){try{paint();keepCards()}catch(e){console.error(e)}}
var base=window.drawHome;window.drawHome=function(){base.apply(this,arguments);safePaint()};
setInterval(function(){if(home.classList.contains('on'))safePaint()},60000);

function find(){
  var q=$('pq').value.trim().toLowerCase(),R=$('pres');R.textContent='';
  courses.filter(function(c){return c.t.toLowerCase().indexOf(q)>-1&&(GONE.indexOf(c.id)<0||owned.indexOf(c.id)>-1)}).slice(0,q?20:10).forEach(function(c){R.appendChild(btn('chip',function(){ctab='paid';go('courses');$('csearch').value=c.t;$('csearch').dispatchEvent(new Event('input'))}));R.lastChild.textContent=(c.e?c.e+' ':'')+c.t});
  if(!R.firstChild)R.appendChild(el('p','No courses found.'));
}
$('pq').oninput=find;
$('clist').addEventListener('click',function(e){
  var b=e.target.closest('[data-up]');if(!b||!confirm(b.textContent+' from your wallet?'))return;
  api('/api/buy',{ids:[+b.dataset.up]}).then(function(r){window.STD=r.std;EARN=r.balance;showBal();drawCourses();toast('Builder mode unlocked')}).catch(function(x){toast(x.message)});
});
document.addEventListener('DOMContentLoaded',function(){safePaint();api('/api/tiers',{}).then(function(d){window.STD=d.std;drawCourses()}).catch(function(){})});
})();
