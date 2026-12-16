/* Home: learning dashboard (progress, your courses, subjects, reading) */
(function(){
var home=document.getElementById('home'),ex=home&&home.querySelector('.sech');if(!ex)return;
var st=document.createElement('style');
st.textContent='.hl-stats{display:grid;grid-template-columns:repeat(3,1fr);background:var(--card);border-radius:20px;padding:14px 6px;text-align:center}'+
'.hl-stats b{display:block;font-size:26px;color:var(--amber)}.hl-stats span{font-size:12px;color:var(--mute)}'+
'.hl-c{display:block;width:100%;text-align:left;border:0;border-radius:18px;background:var(--card);color:var(--text);font:inherit;padding:14px 16px;margin-bottom:10px;cursor:pointer}'+
'.hl-c small{display:block;color:var(--mute);margin-top:2px}.hl-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:10px}.hl-bar i{height:7px;border-radius:4px;background:var(--c3)}.hl-bar i.on{background:var(--amber)}'+
'.hl-sub{display:flex;flex-wrap:wrap;gap:8px}';
document.head.appendChild(st);
var box=document.createElement('div');home.insertBefore(box,ex);
function e(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function paint(){
  var mine=courses.filter(function(c){return owned.indexOf(c.id)>-1}),lv=0,done=0;
  mine.forEach(function(c){var p=Math.min(4,prog[c.id]||0);lv+=p;if(p===4)done++});
  var open=mine.filter(function(c){return (prog[c.id]||0)<4}).slice(0,3);
  box.innerHTML='<h3 class="sech">Your progress</h3><div class="hl-stats"><div><b>'+mine.length+'</b><span>Courses</span></div><div><b>'+lv+'</b><span>Levels passed</span></div><div><b>'+done+'</b><span>Completed</span></div></div>'+
  (open.length?'<h3 class="sech">Keep learning</h3>'+open.map(function(c){var p=prog[c.id]||0,b='';for(var k=0;k<4;k++)b+='<i'+(k<p?' class="on"':'')+'></i>';
    return '<button class="hl-c" data-hc="'+c.id+'"><b>'+e(c.t)+'</b><small>'+p+' of 4 levels passed</small><span class="hl-bar" aria-hidden="true">'+b+'</span></button>'}).join(''):'')+
  '<h3 class="sech">What do you want to learn?</h3><div class="hl-sub">'+cats.slice(1).map(function(c){return '<button class="chip" data-hs="'+e(c)+'">'+e(c)+'</button>'}).join('')+'</div>'+
  '<h3 class="sech">Read something today</h3><button class="hl-c" data-hl="1"><b>Open the Library</b><small>Stories and short books</small></button>';
}
box.addEventListener('click',function(ev){
  var b=ev.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.hc)openC(+d.hc);
  else if(d.hs){cat=d.hs;ctab='paid';go('courses');drawChips();drawCourses()}
  else if(d.hl&&window.openLibrary)window.openLibrary();
});
var old=window.drawHome;window.drawHome=function(){old.apply(this,arguments);paint()};
try{paint()}catch(x){}
})();
