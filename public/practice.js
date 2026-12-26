/* Practice tab: choose level, course or subject, question type and number; the questions are picked for you. */
(function(){
var $=function(i){return document.getElementById(i)},box=$('practice'),BANK=[],bankErr=false,run=null,set={};
try{set=JSON.parse(localStorage.getItem('ln_prac'))||{}}catch(e){}
function save(){try{localStorage.setItem('ln_prac',JSON.stringify(set))}catch(e){}}
function el(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
function btn(t,c,f){var b=el('button',t,c);b.type='button';b.onclick=f;return b}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
var NAMES=['Beginner','Intermediate','Advanced','Mastery'];
function myCourses(){return courses.filter(function(c){return owned.indexOf(c.id)>-1&&D[c.id]})}
function myLevel(id){return Math.min(3,prog[id]||0)}
/* a course you own goes up to your level; any other course gives Beginner questions only, so paid lessons stay paid */
function topLevel(id){return owned.indexOf(id)>-1?myLevel(id):0}
function allCourses(){return courses.filter(function(c){return D[c.id]}).sort(function(a,b){return a.t.localeCompare(b.t)})}
function subjects(lv){var s=[];BANK.forEach(function(q){if(q.lvl===lv&&s.indexOf(q.sub)<0)s.push(q.sub)});return s}
/* every question that fits the choices: your own courses go up to the level you have reached */
function pool(topic){
  var out=[];
  var pick=String(set.sector),asCourse=set.level==='mine'||pick.indexOf('c:')===0;
  if(asCourse){var id=+pick.replace('c:',''),have=owned.indexOf(id)>-1;if(!D[id]||(set.level==='mine'&&!have))return out;
    for(var l=0;l<=topLevel(id)&&l<D[id].length;l++)D[id][l].forEach(function(x){if(x.charAt(0)==='@'||x.indexOf('|')<0)return;var p=x.split('|');out.push({q:p[0],right:p[1],o:p.slice(1),why:'',tag:NAMES[l]})})}
  else BANK.forEach(function(q){if(q.lvl!==set.level||q.sub!==set.sector)return;var right=q.o['ABCD'.indexOf(q.a)];out.push({q:q.q,right:right,o:q.o,why:q.x||'',tag:q.topic})});
  if(topic){var t=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.tag+' '+q.right).toLowerCase().indexOf(t)>-1})}
  return out;
}
function field(label,node){var w=el('label',null,'pf');w.appendChild(el('span',label));w.appendChild(node);return w}
function select(list,val,change){var s=el('select');list.forEach(function(o){var n=el('option',o[1]);n.value=o[0];s.appendChild(n)});s.value=val;if(s.selectedIndex<0)s.selectedIndex=0;s.onchange=function(){change(s.value)};return s}
function head(sub,step){
  box.appendChild(el('h1','Practice setup'));box.appendChild(el('p',sub,'mute'));
  var b=el('div',null,'psteps');b.appendChild(el('i',null,'on'));b.appendChild(el('i',null,step>1?'on':''));box.appendChild(b);
}
function setup(msg){
  run=null;box.textContent='';head('Configure your practice session',1);
  var mine=myCourses();
  if(!set.level||(set.level==='mine'&&!mine.length))set.level=mine.length?'mine':'shs';
  var list=set.level==='mine'?mine.map(function(c){return [String(c.id),(c.e?c.e+' ':'')+c.t]}):subjects(set.level).map(function(s){return [s,s]});
  var extra=set.level==='mine'?[]:allCourses().map(function(c){return ['c:'+c.id,(c.e?c.e+' ':'')+c.t]});
  if(!list.concat(extra).some(function(o){return o[0]===String(set.sector)}))set.sector=list.length?list[0][0]:extra.length?extra[0][0]:'';
  var f=el('form',null,'pcard2'),topic=el('input');topic.type='text';topic.placeholder='e.g. Photosynthesis, fractions';topic.value=set.topic||'';topic.oninput=function(){set.topic=topic.value};
  f.appendChild(field('Topic (optional)',topic));
  var levels=[['shs','Senior High School'],['uni','University']];if(mine.length)levels.unshift(['mine','My courses (my level)']);
  f.appendChild(field('Education level',select(levels,set.level,function(v){set.level=v;set.sector='';set.topic=topic.value;setup()})));
  var sel=select(list,String(set.sector),function(v){set.sector=v;set.topic=topic.value;setup()});
  if(extra.length){var g=el('optgroup');g.label='All courses';extra.forEach(function(o){var n=el('option',o[1]);n.value=o[0];g.appendChild(n)});sel.appendChild(g);sel.value=String(set.sector)}
  f.appendChild(field(set.level==='mine'?'Course':'Subject',sel));
  var cid=+String(set.sector).replace('c:','');
  if(cid)f.appendChild(el('p',owned.indexOf(cid)>-1?'Your level: '+NAMES[myLevel(cid)]+'. Questions are set up to this level.':'Beginner questions. Own this course to practise the higher levels.','mute'));
  f.appendChild(field('Question type',select([['mcq','Multiple choice'],['cards','Flashcards']],set.type||'mcq',function(v){set.type=v})));
  f.appendChild(field('Number of questions',select([['5','5 questions'],['10','10 questions'],['15','15 questions'],['20','20 questions']],String(set.n||10),function(v){set.n=+v})));
  var go2=el('button','Next \u203a','dgo');f.appendChild(go2);
  var note=el('p',msg||(bankErr&&set.level!=='mine'?'The exam questions could not load. Check your connection and open Practice again.':''),'pmsg');note.setAttribute('role','status');f.appendChild(note);
  f.onsubmit=function(e){e.preventDefault();set.topic=topic.value.trim();save();start()};
  box.appendChild(f);
}
function start(){
  var p=pool(set.topic);
  if(!p.length){setup(set.topic?'No questions found for that topic. Clear the topic or try another word.':'No questions are ready for this choice yet.');return}
  run={q:mix(p).slice(0,set.n||10).map(function(q){return {q:q.q,right:q.right,o:mix(q.o),why:q.why,tag:q.tag}}),i:0,score:0,type:set.type||'mcq',asked:set.n||10};
  question();window.scrollTo(0,0);
}
function question(){
  box.textContent='';
  if(run.i>=run.q.length)return result();
  var q=run.q[run.i];head('Question '+(run.i+1)+' of '+run.q.length+(run.i===0&&run.q.length<run.asked?' (all that fit your choice)':''),2);
  var c=el('div',null,'pcard2');c.appendChild(el('small',q.tag,'mute'));c.appendChild(el('h2',q.q));
  var after=el('div');after.setAttribute('role','status');
  function next(){after.appendChild(btn(run.i+1<run.q.length?'Next question':'See my score','dgo',function(){run.i++;question()}))}
  if(run.type==='cards'){
    var show=btn('Show answer','dgo',function(){show.remove();after.appendChild(el('p','Answer: '+q.right,'pans'));if(q.why)after.appendChild(el('p',q.why,'mute'));
      var row=el('div',null,'dtwo');[['I got it',1],['I missed it',0]].forEach(function(x){row.appendChild(btn(x[0],'popt',function(){run.score+=x[1];run.i++;question()}))});after.appendChild(row)});
    c.appendChild(show);
  }else{
    var opts=q.o.map(function(o){var b=btn(o,'popt',function(){
      opts.forEach(function(x){x.disabled=true;if(x.textContent===q.right)x.classList.add('ok')});
      if(o===q.right)run.score++;else b.classList.add('no');
      after.appendChild(el('p',o===q.right?'Correct!':'Not quite. The answer is '+q.right+'.','pans'));if(q.why)after.appendChild(el('p',q.why,'mute'));next()});c.appendChild(b);return b});
  }
  c.appendChild(after);box.appendChild(c);box.appendChild(btn('Stop practice','chip',function(){setup()}));
}
function result(){
  head('Session complete',2);var c=el('div',null,'pcard2');
  c.appendChild(el('h2','You got '+run.score+' of '+run.q.length));
  c.appendChild(el('p',run.score===run.q.length?'Full marks. Well done!':'Every round makes the next one easier.','mute'));
  c.appendChild(btn('Practice again','dgo',start));c.appendChild(btn('Change setup','popt',function(){setup()}));box.appendChild(c);
}
var base=window.go;window.go=function(v){if(v==='games')v='practice';base.call(this,v);if(v==='practice'&&!run)setup()};go=window.go;
fetch('practice-bank.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(b){BANK=b;if(!run&&box.classList.contains('on'))setup()}).catch(function(){bankErr=true});
})();
