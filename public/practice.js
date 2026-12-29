/* Practice tab: choose level, course or subject, question type and number; the questions are picked for you.
   learnOVA reacts to every answer and to the final score. */
(function(){
var $=function(i){return document.getElementById(i)},box=$('practice'),BANK=[],bankErr=false,run=null,set={};
try{set=JSON.parse(localStorage.getItem('ln_prac'))||{}}catch(e){}
function save(){try{localStorage.setItem('ln_prac',JSON.stringify(set))}catch(e){}}
function el(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
function btn(t,c,f){var b=el('button',t,c);b.type='button';b.onclick=f;return b}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
var NAMES=['Beginner','Intermediate','Advanced','Mastery'];
/* Fun and real-life questions. Each row: question | right answer | three wrong answers | why */
var FUN={
'Brain teasers':[
'A shirt costs GHS 80 after a 20% discount. What was the price before?|GHS 100|GHS 96|GHS 90|GHS 120|GHS 80 is 80% of the old price, and 80 \u00f7 0.8 = 100.',
'What comes next: 2, 6, 12, 20, 30, ...?|42|40|36|44|The gaps are 4, 6, 8, 10, so the next gap is 12.',
'3 machines make 3 items in 3 minutes. How long do 100 machines take to make 100 items?|3 minutes|100 minutes|33 minutes|1 minute|Each machine makes one item in 3 minutes.',
'A bat and a ball cost 110 together. The bat costs 100 more than the ball. What does the ball cost?|5|10|15|1|Ball 5 and bat 105 differ by 100 and add to 110.',
'You overtake the runner in second place. What place are you in now?|Second|First|Third|Last|You take that runner\u2019s place. The leader is still ahead.',
'A farmer has 17 goats and all but 9 wander off. How many are left?|9|8|17|26|"All but 9" means 9 stayed.'],
'Money sense':[
'You save GHS 5 every day for 30 days. How much do you have?|GHS 150|GHS 35|GHS 105|GHS 300|5 \u00d7 30 = 150.',
'You buy at GHS 40 and sell at GHS 50. What is the profit as a share of cost?|25%|20%|10%|50%|Profit 10 \u00f7 cost 40 = 25%.',
'A caller asks for your mobile money PIN to "reverse a mistake". What do you do?|Hang up and never share it|Share only two digits|Share it quickly|Send a small amount first|No genuine agent needs your PIN.',
'Which is a need rather than a want?|Food for the week|A newer phone|Concert tickets|Designer shoes|Needs keep you healthy and able to work.',
'Sales are GHS 500 and total costs are GHS 380. What is the profit?|GHS 120|GHS 880|GHS 500|GHS 380|Profit is sales minus costs.',
'An "investment" promises to double your money in a week. What is the best reading?|Very likely a scam|A normal savings rate|A safe bank product|A sure chance|Guaranteed fast returns are a classic warning sign.'],
'Everyday science':[
'Why does ice float on water?|It is less dense than water|It is heavier than water|It contains no water|It is warmer than water|Water expands as it freezes.',
'Which gas do plants take in to make food?|Carbon dioxide|Oxygen|Nitrogen|Hydrogen|Photosynthesis uses carbon dioxide, water and light.',
'What do you see first from far away: lightning or thunder?|Lightning|Thunder|Both together|It depends on the rain|Light travels far faster than sound.',
'Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury|Iron oxide gives Mars its colour.',
'How many bones does a typical adult human have?|206|106|306|150|Babies have more, and some fuse as they grow.',
'At sea level, pure water boils at what temperature?|100 \u00b0C|90 \u00b0C|120 \u00b0C|50 \u00b0C|It boils at a lower temperature high up.'],
'Ghana and Africa':[
'In what year did Ghana gain independence?|1957|1960|1963|1950|Ghana became independent on 6 March 1957.',
'Which is the longest river in Africa?|Nile|Congo|Niger|Volta|The Nile flows north to the Mediterranean.',
'What is the highest mountain in Africa?|Kilimanjaro|Mount Kenya|Mount Cameroon|Afadja|Kilimanjaro is in Tanzania.',
'Who was the first President of Ghana?|Kwame Nkrumah|J. B. Danquah|Kofi Annan|Jerry Rawlings|Nkrumah became President in 1960.',
'Which is the largest hot desert in Africa?|Sahara|Kalahari|Namib|Danakil|The Sahara stretches across North Africa.',
'What is the currency of Ghana?|Cedi|Naira|Shilling|Rand|The Ghana cedi is divided into 100 pesewas.']};
function funPool(sub){return (FUN[sub]||[]).map(function(x){var p=x.split('|');return {q:p[0],right:p[1],o:p.slice(1,5),why:p[5],tag:sub}})}
var SAY={
 good:['Correct! Nicely done.','Yes! You got it.','Spot on. Keep going!','That is right. I like your thinking.','Boom! Correct.'],
 fast:['Correct, and so fast!','Lightning quick. Well done!'],
 streak:['{n} in a row! You are on fire.','{n} straight! I am impressed.','A streak of {n}. Do not stop now!'],
 miss:['Not this one. Now you know it for next time.','Close! Read the answer once and carry on.','That one was tricky. You can get the next one.','No worries. Mistakes are how we learn.'],
 back:['Great comeback! That is the spirit.','You bounced back. Well done!'],
 late:['Time is up! Take a breath, the next one is yours.']};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
var timer=null;
function stopTimer(){clearInterval(timer);timer=null}
function hush(){try{speechSynthesis.cancel()}catch(e){}}
function talk(t){if(set.voice===false)return;hush();try{speak(t)}catch(e){}}
function bubble(text,mood){var b=el('div',null,'pbot '+(mood||''));var f=el('span','\ud83e\udd16','pface');f.setAttribute('aria-hidden','true');b.appendChild(f);b.appendChild(el('p',text));return b}

function myCourses(){return courses.filter(function(c){return owned.indexOf(c.id)>-1&&D[c.id]})}
function myLevel(id){return Math.min(3,prog[id]||0)}
/* a course you own goes up to your level; any other course gives Beginner questions only, so paid lessons stay paid */
function topLevel(id){return owned.indexOf(id)>-1?myLevel(id):0}
function allCourses(){return courses.filter(function(c){return D[c.id]&&(GONE.indexOf(c.id)<0||owned.indexOf(c.id)>-1)}).sort(function(a,b){return a.t.localeCompare(b.t)})}
function subjects(lv){var s=[];BANK.forEach(function(q){if(q.lvl===lv&&s.indexOf(q.sub)<0)s.push(q.sub)});return s}
/* every question that fits the choices: your own courses go up to the level you have reached */
function pool(topic){
  var out=[];
  if(set.level==='fun'){out=funPool(String(set.sector));if(topic){var k=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.right).toLowerCase().indexOf(k)>-1})}return out}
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
  stopTimer();hush();run=null;box.textContent='';head('Configure your practice session',1);
  var mine=myCourses();
  if(!set.level||(set.level==='mine'&&!mine.length))set.level=mine.length?'mine':'shs';
  var list=set.level==='mine'?mine.map(function(c){return [String(c.id),(c.e?c.e+' ':'')+c.t]}):set.level==='fun'?Object.keys(FUN).map(function(s){return [s,s]}):subjects(set.level).map(function(s){return [s,s]});
  var extra=(set.level==='mine'||set.level==='fun')?[]:allCourses().map(function(c){return ['c:'+c.id,(c.e?c.e+' ':'')+c.t]});
  if(!list.concat(extra).some(function(o){return o[0]===String(set.sector)}))set.sector=list.length?list[0][0]:extra.length?extra[0][0]:'';
  var f=el('form',null,'pcard2'),topic=el('input');topic.type='text';topic.placeholder='e.g. Photosynthesis, fractions';topic.value=set.topic||'';topic.oninput=function(){set.topic=topic.value};
  f.appendChild(field('Topic (optional)',topic));
  var levels=[['fun','Fun and real life'],['shs','Senior High School'],['uni','University']];if(mine.length)levels.unshift(['mine','My courses (my level)']);
  f.appendChild(field('Education level',select(levels,set.level,function(v){set.level=v;set.sector='';set.topic=topic.value;setup()})));
  var sel=select(list,String(set.sector),function(v){set.sector=v;set.topic=topic.value;setup()});
  if(extra.length){var g=el('optgroup');g.label='All courses';extra.forEach(function(o){var n=el('option',o[1]);n.value=o[0];g.appendChild(n)});sel.appendChild(g);sel.value=String(set.sector)}
  f.appendChild(field(set.level==='mine'?'Course':'Subject',sel));
  var cid=+String(set.sector).replace('c:','');
  if(cid)f.appendChild(el('p',owned.indexOf(cid)>-1?'Your level: '+NAMES[myLevel(cid)]+'. Questions are set up to this level.':'Beginner questions. Own this course to practise the higher levels.','mute'));
  f.appendChild(field('Question type',select([['mcq','Multiple choice'],['quick','Quick fire (20 seconds each)'],['tf','True or false'],['cards','Flashcards']],set.type||'mcq',function(v){set.type=v})));
  f.appendChild(field('learnOVA voice',select([['on','Speak to me'],['off','Text only']],set.voice===false?'off':'on',function(v){set.voice=v==='on'})));
  f.appendChild(field('Number of questions',select([['5','5 questions'],['10','10 questions'],['15','15 questions'],['20','20 questions']],String(set.n||10),function(v){set.n=+v})));
  var go2=el('button','Next \u203a','dgo');f.appendChild(go2);
  var note=el('p',msg||(bankErr&&set.level!=='mine'&&set.level!=='fun'?'The exam questions could not load. Check your connection and open Practice again.':''),'pmsg');note.setAttribute('role','status');f.appendChild(note);
  f.onsubmit=function(e){e.preventDefault();set.topic=topic.value.trim();save();start()};
  box.appendChild(f);
}
function start(){
  var p=pool(set.topic);
  if(!p.length){setup(set.topic?'No questions found for that topic. Clear the topic or try another word.':'No questions are ready for this choice yet.');return}
  begin(mix(p).slice(0,set.n||10),set.n||10);
}
function begin(list,asked){
  stopTimer();hush();
  run={q:list.map(function(q){return {q:q.q,right:q.right,o:mix(q.o),why:q.why,tag:q.tag}}),i:0,score:0,streak:0,top:0,points:0,missed:[],half:true,type:set.type||'mcq',asked:asked,key:[set.level,set.sector,set.type||'mcq',list.length,set.topic||''].join('|')};
  question();window.scrollTo(0,0);
}
/* records one answer and returns what learnOVA says about it */
function mark(q,ok,secs,late){
  var wasMiss=run.last===false;run.last=ok;
  if(ok){run.score++;run.streak++;run.top=Math.max(run.top,run.streak);run.points+=10+(run.streak>2?5:0)+(run.type==='quick'?Math.max(0,secs):0);
    if(run.streak>=3)return pick(SAY.streak).replace('{n}',run.streak);
    if(run.type==='quick'&&secs>=14)return pick(SAY.fast);
    return pick(wasMiss?SAY.back:SAY.good)}
  run.streak=0;run.missed.push(q);return pick(late?SAY.late:SAY.miss);
}
function question(){
  stopTimer();hush();box.textContent='';
  if(run.i>=run.q.length)return result();
  var q=run.q[run.i];head('Question '+(run.i+1)+' of '+run.q.length+(run.i===0&&run.q.length<run.asked?' (all that fit your choice)':''),2);
  var st=el('div',null,'pstats');st.appendChild(el('span','\u2b50 '+run.points+' points'));st.appendChild(el('span','\ud83d\udd25 '+run.streak+' streak'));
  var clock=el('span',null,'pclock');st.appendChild(clock);box.appendChild(st);
  var bar=el('div',null,'pbar'),fill=el('i');fill.style.width=Math.round(100*run.i/run.q.length)+'%';bar.appendChild(fill);box.appendChild(bar);
  var c=el('div',null,'pcard2');c.appendChild(el('small',q.tag,'mute'));c.appendChild(el('h2',q.q));
  var after=el('div');after.setAttribute('role','status');var left=20;
  function next(){after.appendChild(btn(run.i+1<run.q.length?'Next question':'See my score','dgo',function(){run.i++;question()}))}
  function react(ok,line,answer){
    after.appendChild(bubble(line,ok?'ok':'no'));
    if(!ok)after.appendChild(el('p','The answer is '+answer+'.','pans'));
    if(q.why)after.appendChild(el('p',q.why,'mute'));talk(line);next();
  }
  if(run.type==='cards'){
    var show=btn('Show answer','dgo',function(){show.remove();after.appendChild(el('p','Answer: '+q.right,'pans'));if(q.why)after.appendChild(el('p',q.why,'mute'));
      var row=el('div',null,'dtwo');[['I got it',true],['I missed it',false]].forEach(function(x){row.appendChild(btn(x[0],'popt',function(){
        row.remove();var line=mark(q,x[1],0);after.appendChild(bubble(line,x[1]?'ok':'no'));talk(line);next()}))});after.appendChild(row)});
    c.appendChild(show);
  }else{
    var tf=run.type==='tf',claim=q.right,choices=q.o;
    if(tf){if(Math.random()<.5){var wrong=q.o.filter(function(o){return o!==q.right});if(wrong.length)claim=pick(wrong)}
      c.appendChild(el('p','Proposed answer: '+claim,'pans'));choices=['True','False']}
    var good=tf?(claim===q.right?'True':'False'):q.right;
    function close(chosen,late){
      stopTimer();if(half)half.remove();
      opts.forEach(function(x){x.disabled=true;if(x.textContent===good)x.classList.add('ok')});
      var ok=chosen===good;react(ok,mark(q,ok,left,late),q.right);
    }
    var opts=choices.map(function(o){var b=btn(o,'popt',function(){if(o!==good)b.classList.add('no');close(o)});c.appendChild(b);return b});
    var half=null;
    if(!tf&&run.half&&choices.length>3){half=btn('50:50 (once per round)','chip',function(){run.half=false;half.remove();half=null;
      mix(opts.filter(function(x){return x.textContent!==good})).slice(0,2).forEach(function(x){x.disabled=true;x.classList.add('gone')})});c.appendChild(half)}
    if(run.type==='quick'){clock.textContent='\u23f1 '+left+'s';
      timer=setInterval(function(){if(!box.classList.contains('on'))return;left--;clock.textContent='\u23f1 '+left+'s';if(left<=0)close(null,true)},1000)}
  }
  c.appendChild(after);box.appendChild(c);box.appendChild(btn('Stop practice','chip',function(){setup()}));
}
function result(){
  stopTimer();head('Session complete',2);
  var n=run.q.length,pc=Math.round(100*run.score/n),best=(set.best=set.best||{}),old=best[run.key],record=old!=null&&run.points>old;
  if(old==null||run.points>old){best[run.key]=run.points;save()}
  var line=pc===100?'Outstanding! Every single one correct. I am proud of you.':
    pc>=80?'Excellent work! You clearly know this. Fix the last few and it is perfect.':
    pc>=60?'Good job! You are getting there. One more round will lift you higher.':
    pc>=40?'A solid start. Look through the ones you missed, then try them again.':
    'Well done for trying. Every expert started here. Let us go over the missed ones together.';
  if(record)line+=' And that is a new personal best!';
  var c=el('div',null,'pcard2');
  c.appendChild(el('div',pc===100?'\ud83c\udfc6':pc>=80?'\ud83c\udf89':pc>=60?'\ud83d\udc4f':'\ud83d\udcaa','pbig'));
  c.appendChild(el('h2','You got '+run.score+' of '+n+' ('+pc+'%)'));
  c.appendChild(el('p',run.points+' points \u00b7 best streak '+run.top+(old!=null?' \u00b7 previous best '+old+' points':''),'mute'));
  c.appendChild(bubble(line,pc>=60?'ok':''));talk(line);
  if(run.missed.length){var d=el('details',null,'previs');d.appendChild(el('summary','Review '+run.missed.length+' missed'));
    run.missed.forEach(function(q){d.appendChild(el('p',q.q,'pans'));d.appendChild(el('p','Answer: '+q.right+(q.why?'. '+q.why:''),'mute'))});c.appendChild(d);
    var again=run.missed.slice();c.appendChild(btn('Retry the missed ones','dgo',function(){begin(mix(again),again.length)}))}
  c.appendChild(btn('New round',run.missed.length?'popt':'dgo',start));c.appendChild(btn('Change setup','popt',function(){setup()}));box.appendChild(c);
}
var base=window.go;window.go=function(v){if(v==='games')v='practice';if(v!=='practice')hush();base.call(this,v);if(v==='practice'&&!run)setup()};go=window.go;
fetch('practice-bank.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(b){BANK=b;if(!run&&box.classList.contains('on'))setup()}).catch(function(){bankErr=true});
})();
