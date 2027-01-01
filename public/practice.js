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
function funPool(sub){var own=(FUN[sub]||[]).map(function(x){var p=x.split('|');return {q:p[0],right:p[1],o:p.slice(1,5),why:p[5],tag:sub}});return window.LNFun?own.concat(window.LNFun(sub,own)):own}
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
  if(set.diff){out=window.LNAdv(String(set.sector));if(topic){var z=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.tag).toLowerCase().indexOf(z)>-1})}return out}
  if(set.type==='acr'){var s=String(set.sector),id=+s.replace('c:',''),c=id&&courses.filter(function(x){return x.id===id})[0];
    out=window.LNAcr?window.LNAcr(c?c.t:s):[];if(topic){var w=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.right).toLowerCase().indexOf(w)>-1})}return out}
  if(set.level==='fun'){out=funPool(String(set.sector));if(topic){var k=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.right).toLowerCase().indexOf(k)>-1})}return out}
  var pick=String(set.sector),asCourse=set.level==='mine'||pick.indexOf('c:')===0;
  if(asCourse){var id=+pick.replace('c:',''),have=owned.indexOf(id)>-1;if(!D[id]||(set.level==='mine'&&!have))return out;
    for(var l=0;l<=topLevel(id)&&l<D[id].length;l++)D[id][l].forEach(function(x){if(x.charAt(0)==='@'||x.indexOf('|')<0)return;var p=x.split('|');out.push({q:p[0],right:p[1],o:p.slice(1),why:'',tag:NAMES[l]})})}
  else BANK.forEach(function(q){if(q.lvl!==set.level||q.sub!==set.sector)return;var right=q.o['ABCD'.indexOf(q.a)];out.push({q:q.q,right:right,o:q.o,why:q.x||'',tag:q.topic})});
  if(!asCourse&&window.LNGen)out=out.concat(window.LNGen(set.level,set.sector));
  if(topic){var t=topic.toLowerCase();out=out.filter(function(q){return (q.q+' '+q.tag+' '+q.right).toLowerCase().indexOf(t)>-1})}
  return out;
}
function field(label,node){var w=el('label',null,'pf');w.appendChild(el('span',label));w.appendChild(node);return w}
function select(list,val,change){var s=el('select');list.forEach(function(o){var n=el('option',o[1]);n.value=o[0];s.appendChild(n)});s.value=val;if(s.selectedIndex<0)s.selectedIndex=0;s.onchange=function(){change(s.value)};return s}
var TYPES=[['mcq','Multiple choice','Shade one of the answers'],['quick','Quick fire','20 seconds each'],['tf','True or false','Judge the proposed answer'],['cards','Flashcards','Think, then reveal'],['acr','Acronyms','What do the letters stand for?']];
var ICON={Mathematics:'\ud83d\udcd0',Calculus:'\u222b',Algebra:'\ud83d\udd22',Statistics:'\ud83d\udcca',English:'\ud83d\udcdd',Communication:'\ud83d\udde3\ufe0f',Science:'\ud83d\udd2c',Biology:'\ud83e\uddec',Chemistry:'\u2697\ufe0f',Physics:'\ud83e\uddf2',Social:'\ud83e\udd1d',Economics:'\ud83d\udcc8',Accounting:'\ud83e\uddfe',Geography:'\ud83c\udf0d',Government:'\ud83c\udfdb\ufe0f',History:'\ud83d\udcdc',ICT:'\ud83d\udcbb',Programming:'\ud83d\udcbb',Business:'\ud83d\udcbc',Mechanics:'\u2699\ufe0f',Teasers:'\ud83e\udde9',Money:'\ud83d\udcb0',Ghana:'\ud83c\udf0d'};
var openAll=false;
/* Senior High subjects shown before "Show all", in this order */
var FIRST=['Core Mathematics','English Language','Integrated Science','Social Studies','Biology','Chemistry','Economics','Geography','ICT','Physics'];
function icon(n){for(var k in ICON)if(n.indexOf(k)>-1)return ICON[k];return '\ud83d\udcd8'}
function count(id){var keep=set.sector;set.sector=id;var n=pool('').length;set.sector=keep;return n}
function head(title){var h=el('div',null,'pr-top');h.appendChild(el('h1',title));box.appendChild(h);return h}
function group(title){var g=el('fieldset',null,'pr-group');g.appendChild(el('legend',title));box.appendChild(g);return g}
/* one button in a set where exactly one is chosen */
function choice(key,on,cls,f){var b=btn('',cls,f);b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('data-k',key);return b}
function redraw(k){setup();var n=box.querySelector('[data-k="'+k+'"]');if(n)n.focus({preventScroll:true})}
function setup(msg){
  stopTimer();hush();run=null;box.textContent='';
  var mine=myCourses();
  if(!set.level||(set.level==='mine'&&!mine.length))set.level=mine.length?'mine':'shs';
  if(!set.type)set.type='mcq';if(set.diff){set.level='shs';if(set.type==='acr')set.type='mcq'}if(!set.n)set.n=10;
  var list=set.diff?window.LNAdv.keys.map(function(s){return [s,s]}):set.level==='mine'?mine.map(function(c){return [String(c.id),c.t]}):set.level==='fun'?Object.keys(FUN).map(function(s){return [s,s]}):subjects(set.level).map(function(s){return [s,s]});
  var extra=(set.diff||set.level==='mine'||set.level==='fun')?[]:allCourses().map(function(c){return ['c:'+c.id,(c.e?c.e+' ':'')+c.t]});
  if(!list.concat(extra).some(function(o){return o[0]===String(set.sector)}))set.sector=list.length?list[0][0]:extra.length?extra[0][0]:'';

  var h=head('Practice'),d=set.done;
  h.appendChild(el('p',d&&d.total?d.right+' of '+d.total+' answered correctly so far':'Pick a subject, then shade your answers.'));
  var dg=el('div',null,'pr-seg');dg.setAttribute('role','group');dg.setAttribute('aria-label','Difficulty');h.appendChild(dg);
  [['','Normal'],['adv','Advanced']].forEach(function(o){var on=(set.diff||'')===o[0],b=choice('d'+o[0],on,'',function(){set.diff=o[0];if(o[0]){set.level='shs';if(set.type==='acr')set.type='mcq'}set.sector='';openAll=false;save();redraw('d'+o[0])});b.textContent=o[1];dg.appendChild(b)});
  h.appendChild(btn('Surprise me','pr-surprise',surprise));

  var levels=[['fun','Fun and real life'],['shs','Senior High'],['uni','University']];if(mine.length)levels.unshift(['mine','My courses']);
  var lg=group('Level'),seg=el('div',null,'pr-seg');lg.appendChild(seg);
  levels.forEach(function(o){var b=choice('l'+o[0],set.level===o[0],'',function(){set.level=o[0];set.diff='';set.sector='';openAll=false;redraw('l'+o[0])});b.textContent=o[1];seg.appendChild(b)});

  var top=6;
  if(set.level==='shs'){var rank=function(o){var i=FIRST.indexOf(o[1]);return i<0?FIRST.length:i};list.sort(function(a,b){return rank(a)-rank(b)});top=FIRST.length}
  var sg=group(set.level==='mine'?'Course':'Subject'),grid=el('div',null,'pr-grid');sg.appendChild(grid);
  var at=list.map(function(o){return o[0]}).indexOf(String(set.sector)),shown=openAll||list.length<=top?list:list.slice(0,top);
  if(at>=shown.length)shown=shown.slice(0,top-1).concat([list[at]]);
  shown.forEach(function(o){var on=String(set.sector)===o[0],b=choice('s'+o[0],on,'pr-sub',function(){set.sector=o[0];redraw('s'+o[0])});
    var i=el('span',icon(o[1]),'pr-ico');i.setAttribute('aria-hidden','true');b.appendChild(i);b.appendChild(el('b',o[1]));
    b.appendChild(el('small',count(o[0]).toLocaleString('en-GB')+' questions'));grid.appendChild(b)});
  if(list.length>top){var more=btn(openAll?'Show fewer':'Show all '+list.length+' subjects','pr-link',function(){openAll=!openAll;redraw('more')});more.setAttribute('data-k','more');more.setAttribute('aria-expanded',openAll?'true':'false');sg.appendChild(more)}
  if(extra.length){var sel=select([['','Or practise from a course\u2026']].concat(extra),String(set.sector).indexOf('c:')===0?set.sector:'',function(v){if(v){set.sector=v;redraw('course')}});
    sel.className='pr-input';sel.setAttribute('aria-label','Practise from a course');sel.setAttribute('data-k','course');sg.appendChild(sel)}
  var cid=+String(set.sector).replace('c:','');
  if(cid)sg.appendChild(el('p',owned.indexOf(cid)>-1?'Your level: '+NAMES[myLevel(cid)]+'. Questions are set up to this level.':'Beginner questions. Own this course to practise the higher levels.','mute'));

  if(set.diff){var pg=group('Topic'),pr=el('div',null,'pr-grid'),tags=[];pg.appendChild(pr);
    window.LNAdv(String(set.sector)).forEach(function(q){if(tags.indexOf(q.tag)<0)tags.push(q.tag)});
    if(set.topic&&tags.indexOf(set.topic)<0)set.topic='';
    [''].concat(tags).forEach(function(t){var b=choice('g'+t,(set.topic||'')===t,'pr-type',function(){set.topic=t;redraw('g'+t)});b.appendChild(el('b',t||'All topics'));pr.appendChild(b)})}
  var tg=group('Question type'),types=el('div',null,'pr-grid');tg.appendChild(types);
  TYPES.forEach(function(t){if(set.diff&&t[0]==='acr')return;var b=choice('t'+t[0],set.type===t[0],'pr-type',function(){set.type=t[0];redraw('t'+t[0])});b.appendChild(el('b',t[1]));b.appendChild(el('small',t[2]));types.appendChild(b)});

  var ng=group('Number of questions'),row=el('div',null,'pr-nums');ng.appendChild(row);
  [5,10,15,20].forEach(function(n){var b=choice('n'+n,set.n===n,'',function(){set.n=n;redraw('n'+n)});b.textContent=n;row.appendChild(b)});

  var f=el('form',null,'pr-go'),topic=el('input');topic.type='text';topic.className='pr-input';topic.placeholder='e.g. Photosynthesis, fractions';topic.value=set.topic||'';topic.oninput=function(){set.topic=topic.value};
  if(!set.diff)f.appendChild(field('Topic (optional)',topic));
  var v=el('label',null,'pr-switch'),c=el('input');c.type='checkbox';c.checked=set.voice!==false;c.onchange=function(){set.voice=c.checked;save()};
  v.appendChild(el('span','learnOVA reads reactions aloud'));v.appendChild(c);f.appendChild(v);
  f.appendChild(el('button','Start '+set.n+' questions','pr-start'));
  var note=el('p',msg||(bankErr&&set.level!=='mine'&&set.level!=='fun'?'The exam questions could not load. Check your connection and open Practice again.':''),'pmsg');note.setAttribute('role','status');f.appendChild(note);
  f.onsubmit=function(e){e.preventDefault();set.topic=topic.value.trim();save();start()};
  box.appendChild(f);
}
/* a random subject at the current level, with the chosen type and number */
function surprise(){
  var list=set.diff?window.LNAdv.keys:set.level==='mine'?myCourses().map(function(c){return String(c.id)}):set.level==='fun'?Object.keys(FUN):subjects(set.level);
  var keep=set.sector;list=list.filter(function(id){return count(id)>0});set.sector=keep;
  if(!list.length){setup('No questions are ready for this choice yet.');return}set.sector=pick(list);set.topic='';save();start();
}
function start(){
  var p=pool(set.topic);
  if(!p.length){setup(set.topic?'No questions found for that topic. Clear the topic or try another word.':'No questions are ready for this choice yet.');return}
  begin(mix(p).slice(0,set.n||10),set.n||10);
}
function begin(list,asked){
  stopTimer();hush();
  run={q:list.map(function(q){return {q:q.q,right:q.right,o:mix(q.o),why:q.why,tag:q.tag}}),i:0,score:0,streak:0,top:0,points:0,missed:[],half:true,type:set.type||'mcq',asked:asked,marks:[],key:[set.level+(set.diff||''),set.sector,set.type||'mcq',list.length,set.topic||''].join('|')};
  question();window.scrollTo(0,0);
}
/* records one answer and returns what learnOVA says about it */
function mark(q,ok,secs,late){
  var wasMiss=run.last===false;run.last=ok;run.marks[run.i]=ok;
  if(ok){run.score++;run.streak++;run.top=Math.max(run.top,run.streak);run.points+=10+(run.streak>2?5:0)+(run.type==='quick'?Math.max(0,secs):0);
    if(run.streak>=3)return pick(SAY.streak).replace('{n}',run.streak);
    if(run.type==='quick'&&secs>=14)return pick(SAY.fast);
    return pick(wasMiss?SAY.back:SAY.good)}
  run.streak=0;run.missed.push(q);return pick(late?SAY.late:SAY.miss);
}
function question(){
  stopTimer();hush();box.textContent='';
  if(run.i>=run.q.length)return result();
  var q=run.q[run.i],h=head('Question '+(run.i+1)+' of '+run.q.length);h.classList.add('slim');
  if(run.i===0&&run.q.length<run.asked)h.appendChild(el('p','All that fit your choice.'));
  var track=el('div',null,'pr-track');track.setAttribute('aria-hidden','true');
  run.q.forEach(function(x,i){track.appendChild(el('i',null,i===run.i?'now':run.marks[i]===true?'ok':run.marks[i]===false?'no':''))});h.appendChild(track);
  var st=el('div',null,'pstats');st.appendChild(el('span','\u2b50 '+run.points+' points'));st.appendChild(el('span','\ud83d\udd25 '+run.streak+' streak'));
  var clock=el('span',null,'pclock');st.appendChild(clock);h.appendChild(st);
  var c=el('div',null,'pcard2');c.appendChild(el('small',q.tag,'mute'));c.appendChild(el('h2',q.q));
  var after=el('div');after.setAttribute('role','status');var left=20;
  function next(){var b=btn(run.i+1<run.q.length?'Next question':'See my score','dgo',function(){run.i++;question();window.scrollTo(0,0)});after.appendChild(b);b.focus({preventScroll:true})}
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
      var dot=box.querySelector('.pr-track i.now');if(dot)dot.className='now '+(chosen===good?'ok':'no');
      var ok=chosen===good;react(ok,mark(q,ok,left,late),q.right);
    }
    var opts=choices.map(function(o,i){var b=btn(o,'popt',function(){if(o!==good)b.classList.add('no');close(o)});b.setAttribute('data-l','ABCD'.charAt(i));c.appendChild(b);return b});
    var half=null;
    if(!tf&&run.half&&choices.length>3){half=btn('50:50 (once per round)','chip',function(){run.half=false;half.remove();half=null;
      mix(opts.filter(function(x){return x.textContent!==good})).slice(0,2).forEach(function(x){x.disabled=true;x.classList.add('gone')})});c.appendChild(half)}
    if(run.type==='quick'){clock.textContent='\u23f1 '+left+'s';
      timer=setInterval(function(){if(!box.classList.contains('on'))return;left--;clock.textContent='\u23f1 '+left+'s';if(left<=0)close(null,true)},1000)}
  }
  c.appendChild(after);box.appendChild(c);box.appendChild(btn('Stop practice','chip',function(){setup()}));
}
function result(){
  stopTimer();head('Round finished').classList.add('slim');
  var d=(set.done=set.done||{right:0,total:0});d.right+=run.score;d.total+=run.q.length;save();
  var n=run.q.length,pc=Math.round(100*run.score/n),best=(set.best=set.best||{}),old=best[run.key],record=old!=null&&run.points>old;
  if(old==null||run.points>old){best[run.key]=run.points;save()}
  var line=pc===100?'Outstanding! Every single one correct. I am proud of you.':
    pc>=80?'Excellent work! You clearly know this. Fix the last few and it is perfect.':
    pc>=60?'Good job! You are getting there. One more round will lift you higher.':
    pc>=40?'A solid start. Look through the ones you missed, then try them again.':
    'Well done for trying. Every expert started here. Let us go over the missed ones together.';
  if(record)line+=' And that is a new personal best!';
  var c=el('div',null,'pcard2 pr-result');
  var ring=el('div',null,'pr-ring');ring.style.setProperty('--p',pc);ring.appendChild(el('b',pc+'%'));c.appendChild(ring);
  c.appendChild(el('h2','You got '+run.score+' of '+n));
  c.appendChild(el('p',run.points+' points \u00b7 best streak '+run.top+(old!=null?' \u00b7 previous best '+old+' points':''),'mute'));
  c.appendChild(bubble(line,pc>=60?'ok':''));talk(line);
  if(run.missed.length){var d=el('details',null,'previs');d.appendChild(el('summary','Review '+run.missed.length+' missed'));
    run.missed.forEach(function(q){d.appendChild(el('p',q.q,'pans'));d.appendChild(el('p','Answer: '+q.right+(q.why?'. '+q.why:''),'mute'))});c.appendChild(d);
    var again=run.missed.slice();c.appendChild(btn('Retry the missed ones','dgo',function(){begin(mix(again),again.length)}))}
  c.appendChild(btn('New round',run.missed.length?'popt':'dgo',start));c.appendChild(btn('Change setup','popt',function(){setup()}));box.appendChild(c);
}
document.addEventListener('keydown',function(e){
  if(!run||!box.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  var i='1234'.indexOf(e.key);if(i<0)i='abcd'.indexOf(e.key.toLowerCase());if(i<0||e.key.length!==1)return;
  var o=box.querySelectorAll('.popt[data-l]')[i];if(o&&!o.disabled)o.click();
});
var base=window.go;window.go=function(v){if(v==='games')v='practice';if(v!=='practice')hush();base.call(this,v);if(v==='practice'&&!run)setup()};go=window.go;
fetch('practice-bank.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(b){BANK=b;if(!run&&box.classList.contains('on'))setup()}).catch(function(){bankErr=true});
})();
