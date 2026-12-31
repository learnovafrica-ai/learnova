// Home page for visitors who are not signed in. claude-shim.js calls it on top of the sign in screen.
window.LNLanding=function(auth){
  var popular=[['/img/land-c-anime.jpg','Anime Creation','Turn your drawings and stories into anime, and build work you can show to clients.',35],
    ['/img/photos/cyber-security.jpg','Cyber Security','Learn to spot scams and protect accounts. A strong first step for anyone aiming for security or IT support work.',12],
    ['/img/photos/trading-chart.jpg','Trading for Beginners','Understand charts and how to manage risk before putting money in. Trading can lose money.',5]];
  var courses=[['/img/photos/design-tablet.jpg','Graphic Design with Canva','Design posters and social posts that businesses pay for.',14],['web','Web Design Basics','Build websites you can show employers.',1],['/img/photos/digital-marketing.jpg','Digital Marketing','Help businesses find customers online.',3],['/img/photos/doctor-stethoscope.jpg','Health & Wellbeing','Build healthy habits for life and work.',23],['/img/photos/business-admin.jpg','Business Administration','Get ready for office and admin roles.',11],['/img/photos/excel-work.jpg','Excel for Work','A skill many office jobs ask for.',13],['/img/photos/data-science.jpg?v=2','Data Science','Turn numbers into decisions employers value.',30],['/img/photos/food-course.jpg?v=1','Food and Nutrition','Learn food skills you can use at home or in business.',36]];
  // line icons, drawn as SVG so they show on every phone
  var P={anime:'M12 3a9 9 0 100 18c2 0 1-3 3-3h3a3 3 0 003-3c0-7-5-12-9-12zM7 11h.01M11 7h.01M16 9h.01',brush:'M19 3l2 2-9 10-3-3zM8 14c-3 0-2 5-5 6 4 2 8 0 8-3',code:'M8 7l-5 5 5 5M16 7l5 5-5 5',chart:'M4 20h16M6 16v-4M11 16V8M16 16V5',steps:'M4 19h5v-5h5V9h6',tools:'M14 6a4 4 0 005 5l-8 8a3 3 0 01-4-4zM5 4l5 5',job:'M4 8h16v11H4zM9 8V5h6v3',shop:'M4 9l2-5h12l2 5M5 9v11h14V9M9 20v-6h6v6'};
  var cats=[['anime','Anime creation'],['brush','Graphic design'],['code','Web design'],['chart','Digital marketing']];
  var why=[['steps','Learn step by step'],['tools','Build real projects'],['job','Find work'],['shop','Sell your skills']];
  var ic=function(n){return '<svg class="n-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P[n]+'"/></svg>'};
  var stars=function(id){return '<div class="n-st" data-r="'+id+'" hidden><b aria-hidden="true"></b> <span></span></div>'};
  var el=document.createElement('div');el.id='lnl';
  var btn=function(t,c){return '<button type="button" class="'+'n-'+(c||'go')+'" data-ask>'+t+'</button>'};
  var head=function(t){return '<div class="n-h"><h2>'+t+'</h2>'+btn('View all','txt')+'</div>'};
  el.innerHTML='<style>#lnl{position:fixed;inset:0;z-index:150;overflow-y:auto;background:var(--bg);color:var(--text);font-family:Lexend,system-ui,sans-serif;text-align:left}#lnl *{box-sizing:border-box}#lnl .n-w{max-width:520px;margin:auto}#lnl button{font:inherit;cursor:pointer;border:0}#lnl h1,#lnl h2,#lnl h3,#lnl p{margin:0}'+
  '#lnl header{position:sticky;top:0;z-index:2;background:var(--card);display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;font-weight:800;font-size:20px}#lnl header b{color:#e97022}#lnl .n-menu{background:none;color:var(--text);font-size:28px;width:44px;height:44px}'+
  '#lnl nav{position:absolute;right:12px;top:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:6px;min-width:170px;box-shadow:0 8px 24px #0006}#lnl nav button{display:block;width:100%;text-align:left;padding:12px;background:none;color:var(--text)}'+
  '#lnl .n-hero{position:relative;background:#152643;color:#fff;padding:26px 18px;overflow:hidden;border-radius:0 0 28px 28px}#lnl .n-hero img{position:absolute;right:0;top:0;height:100%;object-fit:cover;object-position:top;width:52%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 35%);mask-image:linear-gradient(90deg,transparent,#000 35%)}#lnl .n-hero div{position:relative;width:60%}#lnl h1{font-size:clamp(27px,8vw,40px);line-height:1.1}#lnl h1 span{color:#e97022}#lnl .n-hero p{margin:12px 0;font-size:13px;line-height:1.5}'+
  '#lnl .n-go{background:#e97022;color:#fff;font-weight:700;border-radius:999px;padding:11px 18px}#lnl .n-txt{background:none;color:#e97022;font-weight:700;padding:8px 0}#lnl .n-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px}#lnl .n-tile{background:var(--card);color:var(--text);border-radius:14px;padding:12px 2px;font-size:11px}#lnl .n-ic{display:block;width:30px;height:30px;margin:0 auto 6px;fill:none;stroke:#e97022;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
  '#lnl .n-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 14px}#lnl .n-box{background:#152643;color:#fff;border-radius:18px;padding:16px 10px;text-align:center;display:flex;flex-direction:column;gap:8px;justify-content:space-between}#lnl .n-box:last-child{background:#ab4e11}#lnl .n-box:last-child .n-go{background:#fff;color:#152643}#lnl .n-box p{font-size:12px}'+
  '#lnl .n-h{display:flex;justify-content:space-between;align-items:center;padding:20px 14px 8px}#lnl h2{font-size:20px}#lnl .n-pop{margin:0 14px;background:var(--card);border-radius:18px;padding:10px;display:flex;gap:12px}#lnl .n-pop img{width:42%;object-fit:cover;border-radius:12px}#lnl .n-pop p{font-size:12px;margin:6px 0 10px;color:var(--mute)}'+
  '#lnl .n-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 14px}#lnl .n-c{background:var(--card);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}#lnl .n-c img{width:100%;aspect-ratio:11/10;object-fit:cover}#lnl .n-c h3{font-size:12px;padding:8px;flex:1}#lnl .n-c .n-go{margin:0 6px 8px;padding:9px 4px;font-size:12px}'+
  '#lnl .n-st{font-size:11px;color:var(--mute);margin:4px 0}#lnl .n-st b{color:#e97022;font-size:13px}#lnl .n-c .n-st{padding:0 8px}'+
  '#lnl .n-pop+.n-pop{margin-top:10px}#lnl .n-pop>div{flex:1}#lnl .n-c h3{flex:none}#lnl .n-c p{font-size:11px;line-height:1.45;color:var(--mute);padding:0 8px 8px;flex:1}'+
  '#lnl .n-q{margin:0 14px 10px;background:#152643;color:#fff;border-radius:18px;padding:16px;overflow-wrap:anywhere}#lnl .n-q b{color:#e97022}#lnl .n-q p{margin:6px 0;line-height:1.5}#lnl .n-q small{opacity:.8}'+
  '#lnl .n-poster{display:block;width:calc(100% - 28px);margin:14px 14px 0;padding:0;background:none;border-radius:20px;overflow:hidden}#lnl .n-poster img,#lnl .n-cta img{display:block;width:100%;height:auto}#lnl .n-cta img{margin-bottom:14px}'+
  '#lnl .n-work{position:fixed;inset:64px 0 0;overflow-y:auto;background:var(--bg);padding:8px 14px 30px;z-index:1}#lnl .n-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#lnl .n-chips button{background:var(--card);color:var(--text);border-radius:999px;padding:10px 14px;border:1px solid var(--line)}#lnl .n-chips [aria-pressed=true]{background:#e97022;color:#fff}'+
  '#lnl .n-job{background:var(--card);border-radius:16px;padding:14px;margin-bottom:10px;overflow-wrap:anywhere}#lnl .n-job p{margin:8px 0;line-height:1.5;white-space:pre-line}#lnl .n-job small{color:var(--mute)}#lnl .n-job a,#lnl .n-job button{display:inline-block;background:#e97022;color:#fff;border-radius:999px;padding:9px 16px;text-decoration:none;font-weight:700}'+
  '#lnl .n-bot{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2;max-width:496px;margin:auto;display:flex;gap:10px;align-items:flex-end}#lnl .n-bot>.ova{flex:none;margin:0}#lnl .n-say2{flex:1;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;box-shadow:0 8px 28px #0007}#lnl .n-say2 p{line-height:1.5}#lnl .n-say2 div{display:flex;gap:8px;margin-top:10px}#lnl .n-say2 button{flex:1;border-radius:999px;padding:10px;font-weight:700;background:#e97022;color:#fff}#lnl .n-say2 button+button{background:none;color:var(--text);border:1px solid var(--line)}'+
  '#lnl .n-faq summary{cursor:pointer;font-weight:700;line-height:1.5}'+
  '#lnl .n-cta{margin:22px 14px;background:#fbc54a;color:#152643;border-radius:20px;overflow:hidden;padding:0 0 22px;text-align:center}#lnl .n-cta .n-go{background:#152643;color:#fff;margin-top:12px}#lnl footer{background:#152643;color:#fff;text-align:center;padding:22px 14px calc(22px + env(safe-area-inset-bottom,0px));font-size:13px}#lnl footer a{color:#fff;margin:0 8px}'+
  '#lnl .n-ask{position:fixed;inset:0;z-index:3;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px}#lnl [hidden]{display:none}#lnl .n-ask div{background:var(--card);border-radius:22px;padding:24px;text-align:center;max-width:340px;width:100%}#lnl .n-ask p{margin:10px 0 16px;color:var(--mute)}#lnl .n-ask button{display:block;width:100%;margin-top:8px}</style>'+
  '<header><span>learn<b>OVA</b> Africa</span><button type="button" class="n-menu" aria-label="Menu" aria-expanded="false">☰</button><nav hidden><button type="button" data-home>Home</button><button type="button" data-work="jobs">Work</button><button type="button" data-practice>Practice</button><button type="button" data-faq>FAQs</button></nav></header>'+
  '<div class="n-w"><section class="n-hero"><img src="/img/land-hero-2.jpg" alt=""><div><h1>Learn skills.<br><span>Build your future.</span></h1><p>Practical online courses, job opportunities and hands-on practice.</p>'+btn('Explore courses →')+'</div></section>'+
  '<div class="n-g">'+cats.map(function(c){return btn(ic(c[0])+c[1],'tile')}).join('')+'</div>'+
  '<div class="n-two"><div class="n-box"><h3>Explore job opportunities</h3><p>Find your next career move.</p>'+'<button type="button" class="n-go" data-work="jobs">View jobs</button>'+'</div><div class="n-box"><h3>Practise your skills</h3><p>Take on tasks and projects.</p>'+'<button type="button" class="n-go" data-practice>Start practising</button>'+'</div></div>'+
  '<button type="button" class="n-poster" data-ask><img src="/img/land-weekly.jpg" loading="lazy" alt="You can win a premium course by taking part in the weekly challenge. learnovafrica.com"></button>'+
  head('Popular courses')+popular.map(function(c){return '<div class="n-pop"><img src="'+c[0]+'" alt="" loading="lazy"><div><h3>'+c[1]+'</h3>'+stars(c[3])+'<p>'+c[2]+'</p>'+btn('Enrol now')+'</div></div>'}).join('')+
  head('More courses')+'<div class="n-row">'+courses.map(function(c){return '<div class="n-c"><img src="'+(c[0].charAt(0)==='/'?c[0]:'/img/land-c-'+c[0]+'.jpg')+'" alt="" loading="lazy"><h3>'+c[1]+'</h3>'+stars(c[3])+'<p>'+c[2]+'</p>'+btn('Enrol now')+'</div>'}).join('')+'</div>'+
  '<div class="n-h"><h2>Why choose learnOVA?</h2></div><div class="n-g">'+why.map(function(c){return btn(ic(c[0])+c[1],'tile')}).join('')+'</div>'+
  '<section class="n-say" hidden><div class="n-h"><h2>What our learners say</h2></div></section>'+
  '<div class="n-cta"><img src="/img/land-think.jpg" loading="lazy" alt=""><div style="padding:4px 18px 16px;line-height:1.55"><p><b>Every expert was once a beginner.</b> With learnOVA, one lesson today can open a door tomorrow. Start small, stay consistent and watch yourself grow.</p><p style="margin-top:10px">learnOVA is also a place to <b>connect with other learners</b>. Follow friends, chat, share your progress and grow together. Learn. Connect. Grow.</p></div><h2>Ready to start learning?</h2><p>Create your free account today.</p>'+btn('Get started free →')+'</div>'+
  '<footer><b>Learn. Build. Grow.</b><p style="margin-top:10px"><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a></p></footer></div>'+
  '<div class="n-work" hidden><div class="n-w"><button type="button" class="n-txt" data-home>← Home</button><h2>Work</h2><div class="n-chips">'+
  [['jobs','Jobs'],['prog','Programmes'],['guides','Guides']].map(function(x){return '<button type="button" data-work="'+x[0]+'">'+x[1]+'</button>'}).join('')+
  '<button type="button" data-ask>Post work</button><button type="button" data-ask="training">Company training</button></div><div class="n-list" aria-live="polite"></div></div></div>'+
  '<div class="n-work n-faq" hidden><div class="n-w"><button type="button" class="n-txt" data-home>← Home</button><h2>Frequently asked questions</h2>'+
  [['What is learnOVA Africa?','A place to learn skills online, practise them with real tasks, connect with other learners and find job opportunities.'],
   ['Do I need an account?','You can look around this page, see posted jobs and use Practice without one. You need a free account to open courses, have essays marked, apply for work posted on learnOVA or request company training.'],
   ['Is it free?','Creating an account is free and there are free courses. Other courses are a one-time payment in US dollars, and the price differs by course. It covers all 4 levels, with no subscription.'],
   ['What is the difference between Standard and Premium?','Premium costs more and adds full lessons and a practical build project. Standard does not include them.'],
   ['How do I pay for a course?','Add money to your learnOVA wallet: create a deposit, choose a merchant, send the money (for example by mobile money) and enter your payment reference. When the deposit is approved, buy the course from your wallet.'],
   ['How do I get a certificate?','For courses with levels, pass all 4 levels, then upload the final practical task as a PDF. Your certificate unlocks when the admin approves it.'],
   ['Can I get a refund?','Contact the merchant within 7 days of buying a course and before completing the first level. Refunds are at the merchant’s discretion.'],
   ['Is there a discount?','If you sign up with a friend code, you get 15% off your first course.'],
   ['I forgot my password. What do I do?','On the sign in screen, type your email and tap “Forgot password? Email me a code”.'],
   ['Can my company request training?','Yes. Sign in, then open Work and Company training. Sending a request is free and does not commit you to anything.'],
   ['How can I contact learnOVA?','Email learnovafrica@gmail.com.']
  ].map(function(q){return '<details class="n-job"><summary>'+q[0]+'</summary><p>'+q[1]+'</p></details>'}).join('')+'</div></div>'+
  '<div class="n-ask" role="dialog" aria-modal="true" aria-label="Sign up to continue" hidden><div><h2>Sign up to continue</h2><p>Create a free account to open courses and apply for work.</p><button type="button" class="n-go" data-to="up">Sign up</button><button type="button" class="n-txt" data-to="in">I already have an account</button><button type="button" class="n-txt" data-close>Not now</button></div></div>';
  var work=function(tab){
    el.querySelector('.n-faq').hidden=true;
    var p=el.querySelector('.n-work'),list=p.querySelector('.n-list');p.hidden=false;el.scrollTop=0;list.dataset.tab=tab;
    p.querySelectorAll('[data-work]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.work===tab)});
    if(tab==='guides')return window.wguides(list);
    var card=function(title,by,desc,link,apply){
      var c=document.createElement('div');c.className='n-job';
      var add=function(t,x){if(!x)return;var n=document.createElement(t);n.textContent=x;c.appendChild(n);return n};
      add('h3',title);add('small',by);add('p',desc);
      if(link){var a=add('a',apply);a.href=link;a.target='_blank';a.rel='noopener noreferrer'}else add('button',apply).setAttribute('data-ask','');
      list.appendChild(c)};
    list.textContent='Loading...';
    fetch('/api/jobs/public',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
      if(list.dataset.tab!==tab)return;list.textContent='';
      d.jobs.filter(function(x){return (x.type==='programme')===(tab==='prog')}).forEach(function(x){
        card(x.title,[x.org,x.budget,x.deadline&&'Apply by '+x.deadline].filter(Boolean).join(', '),x.desc,x.link,x.link?'Apply on their site':'Sign up to apply')});
      if(tab==='prog')(window.LNPROGRAMMES||[]).forEach(function(x){card(x[0],x[1],x[2],x[3],'Official page')});
      if(!list.firstChild)list.textContent='No jobs posted yet. Check back soon.';
    }).catch(function(){list.textContent='Could not load. Please try again.'});
  };
  var next=function(v){try{v?sessionStorage.setItem('ln_next',v):sessionStorage.removeItem('ln_next')}catch(e){}};
  /* The app's own Practice page, open to visitors. The essay test is left out: marking it needs an account. */
  var practise=function(){
    var view=document.getElementById('practice');if(!view||document.getElementById('guestp'))return;
    var home=document.createComment('practice'),g=document.createElement('div');g.id='guestp';
    g.innerHTML='<style>#guestp{position:fixed;inset:0;z-index:160;overflow-y:auto;background:var(--bg);color:var(--text);padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px))}#guestp>*{max-width:520px;margin-left:auto;margin-right:auto}#guestp .es-box{display:none}</style><div><button type="button" class="chip">← Home</button></div>';
    view.parentNode.replaceChild(home,view);g.appendChild(view);document.body.appendChild(g);
    g.querySelector('button').onclick=function(){
      var stop=view.querySelector('button.chip');if(stop&&stop.textContent==='Stop practice')stop.click();
      try{speechSynthesis.cancel()}catch(e){}
      view.classList.remove('on');home.parentNode.replaceChild(view,home);g.remove();
    };
    window.go('practice');
  };
  var menu=el.querySelector('.n-menu'),nav=el.querySelector('nav'),ask=el.querySelector('.n-ask');
  el.addEventListener('click',function(e){
    var b=e.target.closest('button');
    var open=b===menu&&nav.hidden;nav.hidden=!open;menu.setAttribute('aria-expanded',open);
    if(e.target===ask)ask.hidden=true;
    if(!b)return;
    if(b.hasAttribute('data-ask')){
      var t=b.dataset.ask==='training';next(t?'training':'');
      ask.querySelector('h2').textContent=t?'Sign in to request a training':'Sign up to continue';
      ask.querySelector('p').textContent=t?'You need a learnOVA account to request company training.':'Create a free account to open courses and apply for work.';
      ask.setAttribute('aria-label',ask.querySelector('h2').textContent);
      ask.hidden=false;
    }
    if(b.hasAttribute('data-practice'))practise();
    if(b.hasAttribute('data-faq')){el.querySelector('.n-work').hidden=true;el.querySelector('.n-faq').hidden=false;el.scrollTop=0}
    if(b.hasAttribute('data-close'))ask.hidden=true;
    if(b.dataset.work)work(b.dataset.work);
    if(b.hasAttribute('data-home'))el.querySelectorAll('.n-work').forEach(function(p){p.hidden=true});
    if(b.hasAttribute('data-home'))el.scrollTo({top:0,behavior:'smooth'});
    if(b.dataset.to){el.remove();auth(b.dataset.to)}
  });
  el.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Escape'){ask.hidden=true;nav.hidden=true}});
  document.body.appendChild(el);
  /* The bot greets each visitor and offers a short tour. It reads each line aloud as well as showing it. */
  (function(){
    if(!window.bot3d)return;
    var box=document.createElement('div');box.className='n-bot';box.setAttribute('role','region');box.setAttribute('aria-label','learnOVA buddy');
    box.innerHTML=window.bot3d(' wave',1)+'<div class="n-say2"><p aria-live="polite"></p><div><button type="button"></button><button type="button"></button></div></div>';
    var text=box.querySelector('p'),b=box.querySelectorAll('button'),bot=box.querySelector('.ova');
    /* Phones often block sound until the page is touched: if so, say the current line on the first tap. */
    var line='',waiting=false;
    var voice=function(){try{window.speak(line,function(){
      if(waiting)return;waiting=true;
      el.addEventListener('pointerup',function(e){waiting=false;if(box.isConnected&&!e.target.closest('button'))voice()},{once:true});
    })}catch(e){}};
    var close=function(){box.remove();try{speechSynthesis.cancel()}catch(e){}};
    var stops=[['.n-hero','Start here. Learn practical skills with online courses.'],
      ['.n-pop','These are popular courses. You need a free account to open them.'],
      ['.n-two','View jobs to find opportunities, or practise straight away without an account.'],
      ['.n-cta','learnOVA is also for connecting with other learners. Create your free account to join them.']];
    var say=function(t,yes,no,onYes){text.textContent=line=t;voice();b[0].textContent=yes;b[1].textContent=no;b[0].onclick=onYes;b[1].onclick=close};
    var go=function(i){
      var s=stops[i],last=i===stops.length-1;
      el.querySelector(s[0]).scrollIntoView({behavior:'smooth',block:'start'});el.scrollBy(0,-70);
      say(s[1],last?'Done':'Next','Stop',last?function(){close();el.scrollTo({top:0,behavior:'smooth'})}:function(){go(i+1)});
    };
    say('Hi, I\u2019m your learning and opportunity finding buddy. Should I take you around?','Yes','No',function(){go(0)});
    el.appendChild(box);
    /* get out of the way as soon as the visitor goes somewhere else */
    el.addEventListener('click',function(e){if(box.isConnected&&!box.contains(e.target)&&e.target.closest('[data-work],[data-faq],[data-practice],[data-to]'))close()},true);
  })();
  fetch('/api/course/ratings',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(d){
    el.querySelectorAll('[data-r]').forEach(function(s){var x=d.ratings[s.dataset.r];if(!x)return;var f=Math.round(x.avg);s.querySelector('b').textContent='★★★★★'.slice(0,f)+'☆☆☆☆☆'.slice(f);s.querySelector('span').textContent=x.avg.toFixed(1)+' ('+x.n+')';s.hidden=false});
    var box=el.querySelector('.n-say');
    (d.comments||[]).forEach(function(c){var q=document.createElement('div');q.className='n-q';
      var add=function(t,x){var n=document.createElement(t);n.textContent=x;q.appendChild(n)};
      add('b','★★★★★'.slice(0,c.stars)+'☆☆☆☆☆'.slice(c.stars));add('p',c.text);add('small',c.name+', '+c.course);box.appendChild(q);box.hidden=false});
  }).catch(function(){});
};
