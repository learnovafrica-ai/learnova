/* Independently authored learner enhancements. Existing account and commerce flows are retained. */
(function(){
'use strict';
var EN={bank:[],difficulty:'beginner',run:null,config:{instagram:'https://www.instagram.com/learnova_africa/'},courses:[]};window.LN_ENHANCEMENTS=EN;
var escape=esc2;
var profileBase=drawProfile;
drawProfile=function(){profileBase();$('profile').insertAdjacentHTML('beforeend','<button class="btn profile-chat" data-bot-chat="1">Chat with learnOVA bot</button>')};
// About us lives in its own page, reached from the account menu under Mentor.
function drawAbout(){$('about').innerHTML='<button class="chip" data-go="home">Back</button>'+banner('learn','About us','Who we are and what learnOVA is for')+'<div class="about-panel"><img class="about-photo" src="img/photos/community-globe.jpg" alt="Hands from many different people holding a globe together" loading="lazy"><h2>About us</h2><p>learnOVA helps learners build practical skills through step-by-step courses, level tests and hands-on projects. Learn at your pace, celebrate your progress and connect with a learning community.</p><p>Explore digital skills, business, languages, health awareness and trades. Our games help you practise and check what you have learned.</p><p>Our bot is a study companion for lesson explanations, app help, quizzes and jokes. It is not a clinician or licensed tradesperson. Health and trade courses are educational, not professional licences.</p><button class="chip" data-go="courses">Explore courses</button></div>'}
var aboutNavBase=go;go=function(v){aboutNavBase(v);if(v==='about')drawAbout()};
function drawInstagram(){if($('igfollow'))return;var x=document.createElement('div');x.id='igfollow';x.className='ig-follow';x.innerHTML='<div><b>Follow us on Instagram</b><small>Learning tips, community updates and inspiration.</small><small id="igstatus">Channel link awaiting setup.</small></div><a id="iglink" aria-disabled="true">Follow us ↗</a>';$('learn').after(x);updateInstagram()}
function updateInstagram(){var a=$('iglink'),status=$('igstatus');if(!a)return;var link=String(EN.config.instagram||'').split(/[?#]/)[0].replace(/\/$/,'')+'/';if(!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]+\/$/.test(link)){link='https://www.instagram.com/learnova_africa/'}a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.removeAttribute('aria-disabled');status.textContent='@learnova_africa \u00b7 Join the community.'}
fetch('/api/config',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(c){EN.config=Object.assign({},EN.config,c);updateInstagram()}).catch(function(){});
var oldHome=drawHome;drawHome=function(){oldHome();drawInstagram()};drawInstagram();applyAv();
var menu=document.createElement('button');menu.setAttribute('role','menuitem');menu.dataset.botChat='1';menu.textContent='Chat with learnOVA bot';$('pop').querySelector('[data-go="profile"]').after(menu);
document.addEventListener('click',function(e){if(e.target.closest('[data-bot-chat]')){pop(false);toggleChat(true)}});
// Rounded humanoid robot with shaded surfaces, articulated limbs and a face.
bot3d=function(cls,scale){return '<div class="robot-stage '+escape(cls||'')+'" style="--s:'+(scale||1)+'"><svg class="robot-humanoid" viewBox="0 0 180 270" role="img" aria-label="learnOVA rounded robot"><defs><linearGradient id="r-metal" x1="0" x2="1" y2=".7"><stop stop-color="#ffffff"/><stop offset=".46" stop-color="#e8ebef"/><stop offset=".76" stop-color="#9ba7b3"/><stop offset="1" stop-color="#f4f6f8"/></linearGradient><radialGradient id="r-shell" cx=".32" cy=".26" r=".9"><stop stop-color="#ffffff"/><stop offset=".5" stop-color="#eef0f3"/><stop offset="1" stop-color="#8a97a4"/></radialGradient><linearGradient id="r-face" x2="0" y2="1"><stop stop-color="#242b36"/><stop offset="1" stop-color="#0a0d14"/></linearGradient><linearGradient id="r-flame" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset=".25" stop-color="#fff0d0"/><stop offset=".6" stop-color="#ff9d2e"/><stop offset="1" stop-color="#ff9d2e" stop-opacity="0"/></linearGradient><radialGradient id="r-palm"><stop stop-color="#ffffff"/><stop offset=".35" stop-color="#ffe3b0"/><stop offset=".7" stop-color="#ff9d2e"/><stop offset="1" stop-color="#ff9d2e" stop-opacity="0"/></radialGradient></defs><ellipse class="r-shadow" cx="90" cy="259" rx="43" ry="7" fill="#222" opacity=".18"/><path d="M90 29v-12" stroke="#9aa6b2" stroke-width="6"/><circle cx="90" cy="13" r="8" fill="#ffb84d"/><g class="r-flames"><g transform="translate(71 250)"><g class="fl-s"><path d="M-11 0C-13 34-6 84 0 160C6 84 13 34 11 0Z" fill="url(#r-flame)"/><path d="M-4 0C-5 22-2 50 0 82C2 50 5 22 4 0Z" fill="#fff" opacity=".9"/></g></g><g transform="translate(110 250)"><g class="fl-s"><path d="M-11 0C-13 34-6 84 0 160C6 84 13 34 11 0Z" fill="url(#r-flame)"/><path d="M-4 0C-5 22-2 50 0 82C2 50 5 22 4 0Z" fill="#fff" opacity=".9"/></g></g></g><g class="leg-l"><rect x="62" y="188" width="23" height="57" rx="11" fill="url(#r-metal)"/><circle cx="73" cy="216" r="9" fill="#7c8996"/><ellipse cx="71" cy="244" rx="23" ry="11" fill="url(#r-shell)"/></g><g class="leg-r"><rect x="96" y="188" width="23" height="57" rx="11" fill="url(#r-metal)"/><circle cx="107" cy="216" r="9" fill="#7c8996"/><ellipse cx="110" cy="244" rx="23" ry="11" fill="url(#r-shell)"/></g><rect x="71" y="99" width="38" height="20" rx="10" fill="#8a97a4"/><g class="arm-l"><circle cx="51" cy="129" r="14" fill="#7c8996"/><path d="M49 126l-13 40" stroke="url(#r-metal)" stroke-width="21" stroke-linecap="round"/><g transform="translate(34 178)"><g class="palm-fl"><path d="M-8 4C-9 36-4 90 0 140C4 90 9 36 8 4Z" fill="url(#r-flame)"/><path d="M-3 4C-3 26 -1 54 0 80C1 54 3 26 3 4Z" fill="#fff" opacity=".85"/></g></g><circle cx="34" cy="178" r="14" fill="url(#r-shell)"/><circle class="palm" cx="34" cy="178" r="15" fill="url(#r-palm)"/></g><g class="arm-wave arm-r"><circle cx="129" cy="129" r="14" fill="#7c8996"/><path d="M130 130l17 39" stroke="url(#r-metal)" stroke-width="21" stroke-linecap="round"/><g transform="translate(151 178)"><g class="palm-fl"><path d="M-8 4C-9 36-4 90 0 140C4 90 9 36 8 4Z" fill="url(#r-flame)"/><path d="M-3 4C-3 26 -1 54 0 80C1 54 3 26 3 4Z" fill="#fff" opacity=".85"/></g></g><circle cx="151" cy="178" r="14" fill="url(#r-shell)"/><circle class="palm" cx="151" cy="178" r="15" fill="url(#r-palm)"/></g><path d="M50 133q0-25 40-25q40 0 40 25l-5 42q-4 29-35 29q-31 0-35-29z" fill="url(#r-shell)"/><ellipse cx="90" cy="149" rx="27" ry="26" fill="#e8791a"/><ellipse cx="90" cy="147" rx="20" ry="20" fill="#5a2a08"/><circle cx="90" cy="147" r="11" fill="#ffb84d"/><circle cx="86" cy="143" r="4" fill="white"/><rect x="34" y="56" width="15" height="29" rx="7" fill="url(#r-metal)"/><rect x="131" y="56" width="15" height="29" rx="7" fill="url(#r-metal)"/><rect x="42" y="27" width="96" height="77" rx=" thirty " fill="url(#r-shell)"/><rect x="51" y="43" width="78" height="47" rx="21" fill="url(#r-face)"/><ellipse cx="72" cy="61" rx="7" ry="10" fill="#ffc866"/><ellipse cx="107" cy="61" rx="7" ry="10" fill="#ffc866"/><path d="M78 77q12 9 24 0" fill="none" stroke="#ffcf70" stroke-width="3" stroke-linecap="round"/><path d="M59 36q21-8 46-3" fill="none" stroke="white" stroke-width="4" opacity=".8"/><g class="r-back"><path d="M50 133q0-25 40-25q40 0 40 25l-5 42q-4 29-35 29q-31 0-35-29z" fill="url(#r-shell)"/><rect x="72" y="128" width="36" height="42" rx="10" fill="#aab4be"/><path d="M78 138h24M78 148h24M78 158h24" stroke="#6f7b87" stroke-width="3" stroke-linecap="round"/><rect x="42" y="27" width="96" height="77" rx="30" fill="url(#r-shell)"/><path d="M70 52h40M70 64h40M70 76h40" stroke="#aab4be" stroke-width="4" stroke-linecap="round"/></g></svg></div>'.replace(' thirty ','30')};
$('robot').innerHTML=bot3d('',.95);
var chatBase=toggleChat;toggleChat=function(o){document.body.classList.toggle('bot-chat-open',o);$('chat').setAttribute('aria-modal',o?'true':'false');chatBase(o);if(!o)requestAnimationFrame(function(){window.keepBotOnScreen&&keepBotOnScreen()})};
// Educational answers come from the installed lesson library; no pretend AI service.
var brainBase=brain;
brain=function(q){var t=q.toLowerCase();if(/health|wellbeing|plumbing|electrical/.test(t)){var c=EN.courses.find(function(c){return t.includes(c.id===23?'health':c.id===24?'electrical':'plumbing')});if(c&&/course|cost|price|learn|start/.test(t))return c.t+' costs $'+c.p+' for all four levels. It covers '+c.levels[0].map(function(a){return a[0]}).join(', ')+'. Health and trade lessons are educational, not professional qualifications.'}var words=t.replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>3&&!['what','does','about','please','explain','tell','with','this','that','would','could'].includes(w)});if(words.length){var best=null,score=0;Object.keys(D).forEach(function(id){D[id].forEach(function(l){l.filter(function(x){return !x.includes('|')&&x[0]!=='@'}).forEach(function(s){var n=words.filter(function(w){return s.toLowerCase().includes(w)}).length;if(n>score){score=n;best=s}})})});if(best&&score>=Math.min(2,words.length)&&/what|why|how|explain|define|meaning/.test(t))return best+' If you want, ask me for a course recommendation or a quiz.'}return brainBase(q)};
var topicBase=topicDone;topicDone=function(title,done,total,course){document.body.classList.add('topic-celebration');topicBase(title,done,total,course)};var closeBase=closeCele;closeCele=function(){closeBase();document.body.classList.remove('topic-celebration')};
// Artwork inside lessons — new courses have authored, local labelled diagrams.
function illustrate(id,l,i,text){var c=EN.courses.find(function(c){return c.id===id});if(c&&i<10)return '<figure class="topic-image"><img src="img/topics/'+id+'-'+l+'-'+i+'.svg" alt="'+escape(c.levels[l][i][0])+' learning diagram"><figcaption>'+escape(c.levels[l][i][0])+': '+escape(c.levels[l][i][3])+'.</figcaption></figure>';var title=(text||'Practical learning').replace(/^@/,'').split(':')[0].slice(0,65),sentences=(text||'').replace(/^@/,'').split(/[.!?]\s+/).filter(Boolean).slice(0,3);var icon=ILL.learn;if(/python|program|code|html|css|web|debug/i.test(text))icon=ILL.work;else if(/money|budget|debt|invest|saving|price/i.test(text))icon=ILL.coins;else if(/client|business|market|team/i.test(text))icon=ILL.mentor;var nodes=sentences.map(function(s,n){var label=s.split(' ').slice(0,9).join(' ');return '<rect x="168" y="'+(76+n*57)+'" width="445" height="44" rx="12" fill="white"/><text x="185" y="'+(103+n*57)+'" font-size="13" fill="#17384f">'+escape(label)+'</text>'}).join('');return '<figure class="topic-image"><svg viewBox="0 0 640 280" role="img" aria-label="'+escape(title)+' concept illustration"><rect width="640" height="280" rx="20" fill="#e7f4ff"/><rect width="640" height="54" rx="20" fill="#087be0"/><text x="20" y="34" font-family="sans-serif" font-size="17" fill="white">'+escape(title)+'</text><g transform="translate(18 100)">'+icon+'</g><g font-family="sans-serif">'+nodes+'</g></svg><figcaption>Visual learning notes: '+escape(title)+'. Read the explanation and try the activity below.</figcaption></figure>'}
// Topic photos: topic-images.json maps each topic (courseId-level-lessonIndex) to an image; empty slots keep the built-in diagram.
var TI={};fetch('topic-images.json').then(function(r){return r.json()}).then(function(j){TI=j.topics||{}}).catch(function(){});
var illustrateBase=illustrate;
illustrate=function(id,l,i,text){var e=TI[id+'-'+l+'-'+i];if(!e||!e.src)return illustrateBase(id,l,i,text);var c=EN.courses.find(function(c){return c.id===id}),authored=c&&i<5,credit=e.credit&&e.credit.indexOf('learnOVA')<0?' Photo: '+e.credit:'';
var fig='<figure class="topic-image topic-photo"><img src="'+escape(e.src)+'" alt="'+escape(e.alt||e.title||'')+'" loading="lazy" onerror="var f=this.parentNode,n=f.nextElementSibling;if(n&&n.hidden)n.hidden=false;f.remove()"><figcaption>'+escape(e.caption||e.title||'')+escape(credit)+'</figcaption></figure>';
return authored?fig+illustrateBase(id,l,i,text):fig+'<div hidden>'+illustrateBase(id,l,i,text)+'</div>'};
var playerBase=drawP;drawP=function(){playerBase();if(!cur)return;var c=EN.courses.find(function(c){return c.id===cur.id});if(cur.m==='l'){var lessons=D[cur.id][cur.lv].filter(function(s){return !s.includes('|')});var el=$('player').querySelector('.lesson');if(el)el.insertAdjacentHTML('beforebegin',illustrate(cur.id,cur.lv,cur.li||0,lessons[cur.li||0]))}if(c&&cur.m==='o')$('player').insertAdjacentHTML('beforeend','<div class="source-links"><b>Trusted references and further reading</b>'+c.sources.map(function(s){return '<a target="_blank" rel="noopener noreferrer" href="'+escape(s[1])+'">'+escape(s[0])+' ↗</a>'}).join('')+'<small>Original educational lessons. No diagnosis, live mains work, gas work or professional licence is provided.</small></div>')};
var freeBase=drawF;drawF=function(){freeBase();if(fcur&&fcur.i!==null){var c=FREE.find(function(c){return c.id===fcur.id}),el=$('fplayer').querySelector('.lesson');if(c&&el)el.insertAdjacentHTML('beforebegin',illustrate(c.id,0,fcur.i,c.topics[fcur.i].t+': '+c.topics[fcur.i].x))}};
// Two added games with independent difficulty banks, explanations and source links.
drawGames=function(){stopGames();EN.run=null;$('games').innerHTML='<button class="chip" data-go="home">Back</button><h1>Play. Discover. Grow.</h1><p class="mute">Three games and three difficulty levels. Practise what you learn and watch your score grow.</p><div class="level-choice" role="group" aria-label="Game difficulty">'+['beginner','normal','advanced'].map(function(l){return '<button class="chip'+(EN.difficulty===l?' on':'')+'" data-difficulty="'+l+'" aria-pressed="'+(EN.difficulty===l)+'">'+(l==='advanced'?'Advanced':l.charAt(0).toUpperCase()+l.slice(1))+'</button>'}).join('')+'</div>'+[['sprint','Brain Sprint','Fast mixed-topic recall with timed questions.','\u26A1'],['safari','Knowledge Safari','Explore health, science and safer trades. Every answer includes an explanation.','\uD83E\uDDED'],['math','Math Quest','Build arithmetic, multiplication and discount skills.','\uD83D\uDD22']].map(function(g){return '<button class="gcard" data-'+(g[0]==='math'||g[0]==='safari'?'newgame':'g')+'="'+g[0]+'" style="width:100%;border:0;text-align:left;font-family:inherit;cursor:pointer"><span class="gi" aria-hidden="true">'+g[3]+'</span><span><h3>'+g[1]+'</h3><p class="mute">'+g[2]+'</p><span class="game-difficulty">'+EN.difficulty+'</span></span></button>'}).join('')+'<div class="lesson"><b>Your learning wins</b><br>Games played: '+(STT.gp||0)+' · Best sprint: '+(STT.gb||0)+'/10<br>'+EN.bank.length+' original questions in the two new games, with WHO, OSHA, EPA and science references.<br>Each new game samples 10 questions per round.</div>'};
function startNew(game){stopGames();var pool=EN.bank.filter(function(x){return x.game===game&&x.level===EN.difficulty});if(pool.length<10){toast('Questions are loading. Please try again.');return}EN.run={game:game,level:EN.difficulty,questions:shuf(pool.slice()).slice(0,10).map(function(q){return Object.assign({},q,{options:shuf(q.options.slice())})}),i:0,score:0,answered:false};renderNew()}
function renderNew(){var r=EN.run;if(!r)return;if(r.i>=r.questions.length)return endNew();var q=r.questions[r.i];$('games').innerHTML='<button class="chip" data-quitnew="1">Quit game</button><div class="gstat"><span>'+escape(r.game==='math'?'Math Quest':'Knowledge Safari')+' · '+escape(r.level)+'</span><span>'+(r.i+1)+' / '+r.questions.length+' · Score '+r.score+'</span></div><div class="bar"><i style="width:'+Math.round(r.i/r.questions.length*100)+'%"></i></div><h2 class="gq">'+escape(q.q)+'</h2>'+q.options.map(function(a,i){return '<button class="gopt" data-newanswer="'+i+'">'+escape(a)+'</button>'}).join('')+'<div id="newfeedback" aria-live="polite"></div>'}
function answerNew(i){var r=EN.run;if(!r||r.answered)return;r.answered=true;var q=r.questions[r.i],correct=q.options[i]===q.a;if(correct)r.score++;document.querySelectorAll('#games [data-newanswer]').forEach(function(b,n){b.disabled=true;if(q.options[n]===q.a)b.classList.add('ok');else if(n===i)b.classList.add('no')});$('newfeedback').innerHTML='<div class="game-feedback'+(correct?'':' wrong')+'"><b>'+(correct?'Correct — well done!':'Keep learning! The answer is '+escape(q.a)+'.')+'</b><p>'+escape(q.explain)+'</p><a href="'+escape(q.source[1])+'" target="_blank" rel="noopener noreferrer">'+escape(q.source[0])+' ↗</a></div><button class="btn" data-newnext="1">'+(r.i===9?'See my result':'Next question')+'</button>'}
function endNew(){var r=EN.run;if(!r)return;STT.gp=(STT.gp||0)+1;STT.newBest=STT.newBest||{};var key=r.game+':'+r.level;STT.newBest[key]=Math.max(STT.newBest[key]||0,r.score);saveP();$('games').innerHTML='<div class="game-summary"><div class="congrats-seal">✓</div><h1>Great effort!</h1><div class="score">'+r.score+'/10</div><p>'+escape(r.level)+' · '+escape(r.game==='math'?'Math Quest':'Knowledge Safari')+'</p><p>'+(r.score>=8?'Excellent work! Try a harder level next.':'Every explanation helps you improve. Try another round!')+'</p></div><button class="btn" data-newgame="'+r.game+'">Play again</button><button class="btn dark" style="margin-top:12px" data-quitnew="1">Back to games</button>';EN.run=null}
$('games').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;if(d.difficulty){EN.difficulty=d.difficulty;drawGames()}else if(d.newgame)startNew(d.newgame);else if(d.newanswer!==undefined)answerNew(+d.newanswer);else if(d.newnext&&EN.run){EN.run.i++;EN.run.answered=false;renderNew()}else if(d.quitnew){EN.run=null;drawGames()}});
// The original sprint game also respects difficulty.
startSprint=function(){var lv=EN.difficulty,pool=EN.bank.filter(function(q){return q.level===lv}),q=shuf(pool.slice()).slice(0,10).map(function(q){return {t:q.q,a:q.a,o:shuf(q.options.slice())}});if(q.length<10){toast('Questions are still loading');return}SP={q:q,i:0,sc:0,left:lv==='beginner'?25:lv==='normal'?18:12,limit:lv==='beginner'?25:lv==='normal'?18:12,lock:false,tm:0};sprintQ()};
sprintQ=function(){var q=SP.q[SP.i];$('games').innerHTML='<div class="gstat"><span>Brain Sprint · '+EN.difficulty+' · '+(SP.i+1)+'/10</span><span>Score '+SP.sc+'</span></div><div class="gbar"><i id="gbi"></i></div><div class="gq">'+escape(q.t)+'</div>'+q.o.map(function(o,i){return '<button class="gopt" data-ga="'+i+'">'+escape(o)+'</button>'}).join('')+'<button class="chip" data-gh="1">Quit</button>';SP.left=SP.limit||12;SP.lock=false;clearInterval(SP.tm);SP.tm=setInterval(function(){SP.left-=.1;var b=$('gbi');if(b)b.style.transform='scaleX('+Math.max(0,SP.left/(SP.limit||12))+')';if(SP.left<=0)sprintA(-1)},100)};
sprintEnd=function(){if(!SP)return;var score=SP.sc;STT.gp=(STT.gp||0)+1;STT.gb=Math.max(STT.gb||0,score);saveP();$('games').innerHTML='<div class="game-summary"><div class="congrats-seal">✓</div><h1>Brain Sprint complete!</h1><div class="score">'+score+'/10</div><p>Keep practising to build your confidence.</p></div><button class="btn" data-g="sprint">Play again</button><button class="btn dark" style="margin-top:12px" data-gh="1">Back to games</button>'};
var goBase=go;go=function(v){EN.run=null;goBase(v)};
Promise.all([fetch('new-courses.json').then(function(r){return r.json()}),fetch('game-bank.json').then(function(r){return r.json()})]).then(function(data){EN.courses=data[0];EN.bank=data[1];EN.courses.forEach(function(c){if(!cById(c.id))courses.push({id:c.id,t:c.t,c:c.c,p:c.p,o:c.o,e:c.e,bg:c.bg,m:c.m});D[c.id]=c.levels.map(function(rows,l){var lessons=rows.map(function(t){return t[0]+': '+t[1]});if(!lessons.some(function(t){return t.includes('@')}))lessons.push('@Practical: create a paper learning checklist for '+c.t+' at '+LV[l]+' level. Include three principles, safe boundaries and one question for a qualified professional.');lessons=lessons.map(function(t){return t.includes(': @')?'@'+t.replace(': @',': '):t});return lessons.concat(rows.map(function(t){return t[2]+'?|'+t.slice(3,6).join('|')}))});cById(c.id).m=D[c.id].reduce(function(n,l){return n+l.filter(function(s){return !s.includes('|')}).length},0)+' illustrated lessons · 4 levels';BI[c.id]=c.levels[0].map(function(t){return t[0]}).join(', ')});['Health','Trades','Social Science','Data','Agriculture','Engineering','Lifestyle'].forEach(function(c){if(!cats.includes(c))cats.push(c)});drawChips();drawCourses();drawHome();if($('games').classList.contains('on'))drawGames();EN.ready=true}).catch(function(){toast('Could not load the new course library. Please refresh.')});
})();

// Profile avatars: pick one of the cartoon avatars (saved with the profile).
var AVLIST=[['a1-curly','Curly hair and glasses'],['a2-fade','Short hair and beard'],['a3-afro','Afro and yellow top'],['a4-long','Long hair and round glasses'],['a5-puffs','Hair puffs and earrings']];
function avOk(id){return AVLIST.some(function(a){return a[0]===id})}
var applyAvBase=applyAv;applyAv=function(){applyAvBase();var b=document.querySelector('.top .av');if(!b)return;if(avOk(AV)){b.classList.add('has-img');b.style.backgroundImage='url(img/avatars/'+AV+'.svg)'}else{b.classList.remove('has-img');b.style.backgroundImage=''}};
var avProfileBase=drawProfile;drawProfile=function(){avProfileBase();
 var big=document.querySelector('#profile .center .av');if(big&&avOk(AV)){big.classList.add('has-img');big.style.backgroundImage='url(img/avatars/'+AV+'.svg)'}
 var pn=$('pn');if(pn&&!$('avgrid')){pn.insertAdjacentHTML('beforebegin','<div class="avpick"><b>Choose your avatar</b><div class="avgrid" id="avgrid" role="group" aria-label="Avatar choices">'+AVLIST.map(function(a,i){return '<button type="button" class="avopt'+(AV===a[0]?' on':'')+'" data-av="'+a[0]+'" aria-label="'+a[1]+'" aria-pressed="'+(AV===a[0])+'"><img src="img/avatars/'+a[0]+'.svg" alt="" loading="lazy"></button>'}).join('')+'<button type="button" class="avopt avletter'+(avOk(AV)?'':' on')+'" data-av="none" aria-label="Use my initial" aria-pressed="'+(!avOk(AV))+'">'+esc2(((CN||'K').trim().charAt(0)||'K').toUpperCase())+'</button></div></div>')}};
document.addEventListener('click',function(e){var b=e.target.closest('[data-av]');if(!b)return;AV=b.dataset.av==='none'?'':b.dataset.av;saveP();applyAv();drawProfile();toast('Avatar saved')});

// ===== Iron Man style flight: the bot flies, banks, dives into "space" and lands when roaming is allowed =====
(function(){
var r=$('robot'),wr=$('botwrap');if(!r||!wr)return;
// Iron Man rig: flames sit INSIDE the 3D boots (so they always come out of the feet) and glowing repulsors sit in the palms.
function ring(x,y,cls){var e=document.createElement('i');e.className=cls||'fring';e.style.left=x+'px';e.style.top=y+'px';wr.appendChild(e);setTimeout(function(){e.remove()},900)}
var flying=false,abortF=false,roll=0,yaw=-24;
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function bez(a,b,c,t){var u=1-t;return u*u*a+2*u*t*b+t*t*c}
function dbez(a,b,c,t){return 2*(1-t)*(b-a)+2*t*(c-b)}
function rig(){return r.querySelector('.b3-rig')}
function dot(x,y,sz){var e=document.createElement('i');e.className='ftrail';e.style.cssText='left:'+x+'px;top:'+y+'px;width:'+sz+'px;height:'+sz+'px';wr.appendChild(e);setTimeout(function(){e.remove()},800)}
function streak(x,y,a,dx,dy){var e=document.createElement('i');e.className='fstar';e.style.cssText='left:'+x+'px;top:'+y+'px;--a:'+a+'deg;--dx:'+dx+'px;--dy:'+dy+'px';wr.appendChild(e);setTimeout(function(){e.remove()},760)}
function stop(){return abortF||(typeof chatOpen!=='undefined'&&chatOpen)||(typeof asleep!=='undefined'&&asleep)}
function seg(x1,y1,o){return new Promise(function(done){
  var x0=r.offsetLeft,y0=r.offsetTop,dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy)||1,bend=(Math.random()*2-1)*Math.min(130,dist*.45),
  cx=(x0+x1)/2-dy/dist*bend,cy=(y0+y1)/2+dx/dist*bend,dur=o.dur||Math.max(1500,Math.min(3800,dist*9)),
  s0=o.s0==null?1:o.s0,s1=o.s1==null?1:o.s1,spin=0,t0=performance.now(),tl=t0,tr=0,ts=0;
  function frame(now){
    if(stop())return done(false);
    var p=Math.min(1,(now-t0)/dur),e=ease(p),dt=Math.max(1,now-tl)/1000;tl=now;
    var x=bez(x0,cx,x1,e),y=bez(y0,cy,y1,e),vx=dbez(x0,cx,x1,e),vy=dbez(y0,cy,y1,e),
    speed=Math.min(1,(ease(Math.min(1,p+.02))-ease(p))*50/1.4);
    var a=Math.atan2(vx,-vy)*180/Math.PI;if(a>90)a=180-a;if(a<-90)a=-180-a;a=Math.max(-80,Math.min(80,a))/80*9*speed;
    var k=1-Math.pow(.002,dt);roll+=(a-roll)*k;
    var ty=Math.abs(vx)>8?(vx>0?36:-36):-24;yaw+=(ty-yaw)*k;
    var sc=s0+(s1-s0)*e,rg=rig();
    r.style.left=x+'px';r.style.top=(y+Math.sin(now/260)*3*(1-speed*.6)).toFixed(1)+'px';
    r.style.transform='rotate('+(roll+spin*e).toFixed(1)+'deg) scale('+sc.toFixed(3)+')';
    r.style.opacity=(sc<.6?.78:1);
    if(rg){rg.style.setProperty('--ry',yaw.toFixed(1)+'deg');rg.style.setProperty('--rx',(-8+speed*14).toFixed(1)+'deg')}
    r.style.setProperty('--thr',(.75+speed*.9).toFixed(2));
    if(now-tr>38){tr=now;var th=roll*Math.PI/180,fx=x+32-34*sc*Math.sin(th),fy=y+42+34*sc*Math.cos(th);dot(fx,fy,Math.max(5,13*sc))}
    if(sc<.85&&now-ts>55){ts=now;var d=Math.atan2(vx,-vy),ox=x+32+(Math.random()-.5)*230,oy=y+38+(Math.random()-.5)*230;streak(ox,oy,(d*180/Math.PI).toFixed(0),(-Math.sin(d)*150).toFixed(0),(Math.cos(d)*150).toFixed(0))}
    if(p<1)requestAnimationFrame(frame);else done(true)}
  requestAnimationFrame(frame)})}
function wait(ms){return new Promise(function(res){setTimeout(res,ms)})}
function land(){
  // controlled landing: boots keep firing straight down while it settles, then the jets cut
  return seg(r.offsetLeft,r.offsetTop+40,{dur:900}).then(function(){
    r.classList.remove('fly');ring(r.offsetLeft+32,r.offsetTop+74,'fring');
    r.style.transition='transform .2s ease-out';r.style.transform='rotate(0deg) scale(1.04,.95)';
    return wait(220)}).then(function(){r.style.transform='rotate(0deg) scale(1)';return wait(500)})}
function cleanup(){
  r.classList.remove('go','fly','hero','ignite');r.style.removeProperty('--thr');r.style.transform='';r.style.opacity='';r.style.transformOrigin='';r.style.transition='';
  var g=rig();if(g){g.style.transition='';g.style.setProperty('--ry','-24deg');g.style.setProperty('--rx','-8deg')}
  roll=0;yaw=-24;flying=false;window.FLYING=false;hold=Date.now()+1800}
window.flyRoam=function(){
  if(flying)return true;
  flying=true;abortF=false;window.FLYING=true;hold=Date.now()+9000;
  var W=wr.clientWidth,H=wr.clientHeight;
  function pick(){return[Math.round(Math.random()*Math.max(0,W-70)),Math.round(70+Math.random()*Math.max(0,H-260))]}
  r.style.transition='none';r.style.transformOrigin='50% 55%';r.style.setProperty('--thr','1.2');
  // takeoff: boots ignite, arm goes up, ground blast
  r.classList.add('go','ignite');ring(r.offsetLeft+32,r.offsetTop+74,'fring');
  setTimeout(function(){r.classList.add('fly');r.classList.remove('ignite')},230);
  var tgt=pick(),dive=Math.random()<.3,ok=true;
  wait(520).then(function(){
    if(stop())return false;return seg(r.offsetLeft,Math.max(10,r.offsetTop-80),{dur:1100})}).then(function(k){
    if(!k||stop())return false;return wait(350).then(function(){return true})}).then(function(k){
    if(!k||stop())return false;
    if(dive)return seg(Math.round(30+Math.random()*Math.max(0,W-130)),8,{s1:.3,dur:2300}).then(function(k){return k?wait(250).then(function(){return true}):false}).then(function(k){return k&&seg(tgt[0],tgt[1],{s0:.3,s1:1,dur:2700})});
    return seg(tgt[0],tgt[1],{})
  }).then(function(k){ok=!!k;return ok?land():0}).then(cleanup,cleanup)
  return true};
r.addEventListener('pointerdown',function(){if(flying){abortF=true}});
})();

// ===== Home: interactive hero card and progress card =====
var HTIPS=['Short daily sessions beat one long weekend session.','Explain what you just learned in your own words. It sticks better.','Do the practical tasks. Doing is how skills become yours.','Stuck? Ask the bot to explain it a different way.','Study, then rest. Sleep helps your memory.','Pass one level at a time. Small wins add up.','Spend two minutes reviewing yesterday before you start today.','Write one thing you learned today in your notes.'];
var htipI=Math.floor(Math.random()*HTIPS.length),htipT=0,lcFirst=true,lcOpen=false;
function curCourse(){return courses.filter(function(c){return owned.indexOf(c.id)>-1&&(prog[c.id]||0)<4})[0]}
function reduceMo(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches||ST.motion==='reduce'}catch(e){return false}}
function drawHero(){
  var h=$('hhero');if(!h||!$('hstreak'))return;
  var gh=new Date().getHours(),gn=(CN||'').trim().split(' ')[0],em=gh<12?'\u2600\uFE0F':gh<18?'\uD83C\uDF24\uFE0F':'\uD83C\uDF19';
  $('hgreet').textContent=(gh<12?'Good morning':gh<18?'Good afternoon':'Good evening')+(gn?', '+gn:'')+'\u00a0'+em;
  var c=curCourse(),p=c?Math.min(3,prog[c.id]||0):0,st=streakNow(),d=dtoday(),n=d.a.filter(function(x){return x>=0}).length,sb=$('hstreak');
  sb.innerHTML='<span aria-hidden="true">\uD83D\uDD25</span> '+(st?st+(st===1?' day':' days')+' streak':'Start a streak today');
  var hs=$('hsteps');
  if(c){
    $('hp').innerHTML='<span class="hh-course">'+esc2(c.e)+' '+esc2(c.t)+'</span><span class="hh-sub">'+(p?'Next up: '+LV[p]+' level':'Start with the Beginner level')+' \u00b7 '+(p*25)+'% complete</span>';
    hs.hidden=false;
    hs.innerHTML=LV.map(function(nm,i){var k=i<p?'done':i===p?'cur':'lock';return '<button type="button" class="hs hs-'+k+'" data-hs="'+i+'" aria-label="'+nm+' level, '+(k==='done'?'passed':k==='cur'?'current, tap to continue':'locked')+'"><b aria-hidden="true">'+(k==='done'?'\u2713':k==='cur'?'\u25B6':'\uD83D\uDD12')+'</b><span>'+nm+'</span></button>'}).join('');
  }else{hs.hidden=true;hs.innerHTML='';if(owned.length)$('hp').innerHTML='<span class="hh-course">All your courses are complete</span><span class="hh-sub">Well done! Pick your next challenge.</span>';else $('hp').innerHTML='<span class="hh-course">Ready to start learning?</span><span class="hh-sub">Pick a course and I will guide you.</span>'}
  $('hquick').innerHTML='<button type="button" class="hq" data-go="daily"><span aria-hidden="true">\uD83C\uDFAF</span> Daily practice <b>'+n+'/'+DQ+'</b></button><button type="button" class="hq" data-bot-chat="1"><span aria-hidden="true">\uD83E\uDD16</span> Ask the bot</button><button type="button" class="hq" data-go="mentor"><span aria-hidden="true">\uD83E\uDDD1\u200D\uD83C\uDFEB</span> Mentor</button>';
}
$('hhero').addEventListener('click',function(e){
  var s=e.target.closest('[data-hs]');
  if(s){var i=+s.dataset.hs,c=curCourse();if(!c)return;var p=Math.min(3,prog[c.id]||0);
    if(i<p){toast(LV[i]+' level passed \u2713');robo('cheer','Nice work! You passed the '+LV[i]+' level.')}
    else if(i===p)openC(c.id);else{toast('Pass the '+LV[p]+' level first');robo('hmm','Pass the '+LV[p]+' level to unlock '+LV[i]+'.')}
    return}
  if(e.target.closest('#htip')){var t=$('htipline');htipI=(htipI+1)%HTIPS.length;t.textContent=HTIPS[htipI];t.hidden=false;t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');clearTimeout(htipT);htipT=setTimeout(function(){t.hidden=true},9000)}
});
var homeBase2=drawHome;drawHome=function(){homeBase2();drawHero()};
function lcMilestone(got,tot){
  var M=[25,50,75,100],prev=0;
  for(var i=0;i<M.length;i++){var need=Math.ceil(tot*M[i]/100);if(got<need){var left=need-got;return{txt:left+' more level'+(left===1?'':'s')+' to reach '+M[i]+'%',frac:need>prev?(got-prev)/(need-prev):0}}prev=need}
  return{txt:'Every level passed. Amazing work!',frac:1}}
function lcTitle(pct,tot){return !tot?'Start your learning journey':pct===0?'Let\u2019s pass your first level':pct<25?'Great start, keep it up':pct<50?'You are building momentum':pct<75?'Over halfway there':pct<100?'Almost at the finish line':'Every level passed \uD83C\uDF89'}
drawLearn=function(){
  var el=$('learn');if(!el)return;el.className='pcard lc';
  var o=courses.filter(function(c){return owned.indexOf(c.id)>-1}),tot=o.length*4,got=o.reduce(function(a,c){return a+Math.min(4,prog[c.id]||0)},0),pct=tot?Math.round(100*got/tot):0,C=2*Math.PI*54,c=curCourse(),p=c?Math.min(3,prog[c.id]||0):0,anim=lcFirst&&!reduceMo(),ms=lcMilestone(got,tot);
  var ring='<button type="button" class="lc-ring" data-lcring="1" aria-label="Learning progress '+pct+' percent. Tap for encouragement"><svg viewBox="0 0 140 140" width="104" height="104" aria-hidden="true"><circle cx="70" cy="70" r="54" fill="none" style="stroke:var(--c2)" stroke-width="12"/><circle id="lcarc" class="lc-arc" cx="70" cy="70" r="54" fill="none" stroke="#33aefd" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(anim?0:(C*pct/100).toFixed(1))+' '+C.toFixed(1)+'" transform="rotate(-90 70 70)"/><text id="lcpct" x="70" y="68" text-anchor="middle" style="fill:var(--text)" font-size="30" font-weight="800">'+(anim?0:pct)+'%</text><text x="70" y="90" text-anchor="middle" style="fill:var(--mute)" font-size="11" font-weight="700">LEARNED</text></svg></button>';
  var head='<div class="lc-main">'+ring+'<div class="lc-txt"><div class="lc-title">'+lcTitle(pct,tot)+'</div><div class="lc-sub">'+(tot?got+' of '+tot+' levels passed':'Buy a course to begin')+'</div>';
  if(tot&&c)head+='<div class="lc-cap">'+esc2(c.e)+' '+esc2(c.t)+'</div>';
  head+='</div></div>';
  var path='';
  if(c)path='<div class="lc-path" role="group" aria-label="Level path for '+att(c.t)+'">'+LV.map(function(nm,i){var k=i<p?'done':i===p?'cur':'lock';return '<button type="button" class="lc-lv '+k+'" data-lv="'+i+'" aria-label="'+nm+' level, '+(k==='done'?'passed':k==='cur'?'current, tap to continue':'locked')+'"><b aria-hidden="true">'+(k==='done'?'\u2713':k==='cur'?'\u25B6':'\uD83D\uDD12')+'</b>'+nm+'</button>'}).join('')+'</div>';
  var next=tot?'<div class="lc-next"><div class="lc-nl"><span aria-hidden="true">\uD83C\uDFC1</span> '+ms.txt+'</div><div class="lc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(ms.frac*100)+'"><i style="width:'+Math.round(ms.frac*100)+'%"></i></div></div>':'<button type="button" class="btn lc-cta" data-go="courses">Browse courses</button>';
  var list='';
  if(o.length){list='<button type="button" class="lc-toggle" data-lct="1" aria-expanded="'+lcOpen+'" aria-controls="lclist">Your courses ('+o.length+') <span class="lc-chev" aria-hidden="true">\u25BE</span></button><div class="lc-list" id="lclist"'+(lcOpen?'':' hidden')+'>'+o.map(function(x){var q=Math.min(4,prog[x.id]||0);return '<button type="button" class="lc-row" data-oc="'+x.id+'" aria-label="'+att(x.t)+', '+(q>=4?'complete':q+' of 4 levels passed')+'"><span class="lc-e" aria-hidden="true">'+esc2(x.e)+'</span><span class="lc-t"><b>'+esc2(x.t)+'</b><span>'+(q>=4?'Complete \u2713':'Level '+(q+1)+' of 4 \u00b7 '+LV[q])+'</span></span><span class="lc-seg" aria-hidden="true">'+[0,1,2,3].map(function(i){return '<i'+(i<q?' class="on"':'')+'></i>'}).join('')+'</span></button>'}).join('')+'</div>'}
  el.innerHTML=head+path+next+list;
  if(anim){lcFirst=false;var arc=$('lcarc'),t=$('lcpct'),t0=performance.now();requestAnimationFrame(function(){requestAnimationFrame(function(){if(arc)arc.style.strokeDasharray=(C*pct/100).toFixed(1)+' '+C.toFixed(1)})});(function tick(now){var f=Math.min(1,(now-t0)/1100),e=1-Math.pow(1-f,3);if(t)t.textContent=Math.round(pct*e)+'%';if(f<1)requestAnimationFrame(tick)})(t0)}
  else lcFirst=false;
};
$('learn').addEventListener('click',function(e){
  var t;
  if((t=e.target.closest('[data-lcring]'))){t.classList.remove('pulse');void t.offsetWidth;t.classList.add('pulse');var o=courses.filter(function(c){return owned.indexOf(c.id)>-1}),tot=o.length*4,got=o.reduce(function(a,c){return a+Math.min(4,prog[c.id]||0)},0);robo('cheer',tot?'You have passed '+got+' of '+tot+' levels. Keep going!':'Pick your first course and I will cheer you on.');return}
  if((t=e.target.closest('[data-lv]'))){var c=curCourse();if(!c)return;var i=+t.dataset.lv,p=Math.min(3,prog[c.id]||0);if(i<p)toast(LV[i]+' level passed \u2713');else if(i===p)openC(c.id);else toast('Pass the '+LV[p]+' level first');return}
  if((t=e.target.closest('[data-lct]'))){lcOpen=!lcOpen;t.setAttribute('aria-expanded',lcOpen);var l=$('lclist');if(l)l.hidden=!lcOpen;return}
  if((t=e.target.closest('[data-oc]')))openC(+t.dataset.oc)
});
drawLearn();drawHero();
