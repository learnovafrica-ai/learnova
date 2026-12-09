/* Become a merchant: free 3-day training, final test + application, admin approval. */
(function(){
  var root=null,ST=null,TEST=null,busy=false;
  function api(u,b){return window.LNAPI(u,b||{})}
  function e(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function msg(m){if(window.toast)window.toast(m);else alert(m)}
  function left(ms){var s=Math.max(0,Math.ceil(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return d?d+'d '+h+'h':h?h+'h '+m+'m':Math.max(1,m)+'m'}
  function head(t,s){return '<button class="chip" data-go="home">Back</button><div class="ban"><div><h1>'+t+'</h1><p>'+s+'</p></div></div>'}
  function card(h){return '<div class="course"><div class="cb">'+h+'</div></div>'}
  function steps(a){return '<div class="row" style="flex-wrap:wrap;gap:6px;margin:8px 0">'+a.map(function(x,i){return '<span class="tag'+(x[1]?' ok':'')+'" style="padding:4px 10px">'+(i+1)+'. '+e(x[0])+(x[1]?' \u2713':'')+'</span>'}).join('')+'</div>'}
  function paint(h){root.innerHTML=h}
  function load(){
    root=document.getElementById('mapply');if(!root)return;
    paint(head('Become a merchant','Help learners deposit and cash out and earn from your rates')+'<div class="row"><span>Loading...</span></div>');
    api('/api/mapp/status').then(function(s){ST=s;TEST=null;draw()}).catch(function(x){paint(head('Become a merchant','')+'<div class="row"><span>'+e(x.message)+'</span></div>')});
  }
  function draw(){
    var s=ST,h=head('Become a merchant','Free 3-day training, a final test, then admin approval');
    if(s.state==='approved'){
      paint(head('You are a merchant','Your application was approved')+card('<h3>Welcome aboard</h3><p class="meta">Open your merchant page to set your name, cedi rates and handle deposits and cash outs.</p><a class="btn" style="display:inline-block;text-decoration:none;text-align:center" href="/merchant.html">Open merchant page</a>'));return;
    }
    if(s.state==='none'){
      paint(h+card('<h3>How it works</h3>'+steps([['Free training (3 days)'],['Final test + questions'],['Admin review'],['Start working']])+
        '<p class="meta">A learnOVA merchant sends and receives cedis for learners. To protect everyone, you first complete a free course that opens one day at a time over 3 days. The course has 10 short topics. After day 3 you take a final test (pass mark '+s.passPct+'%) and answer a few questions about yourself. The admin then reads your answers and approves or declines your application.</p><button class="btn" data-mstart="1">Start the free training</button>'));return;
    }
    if(s.state==='pending'){
      paint(h+card('<h3>Application sent</h3>'+steps([['Training',1],['Test passed ('+s.lastScore+'%)',1],['Admin review'],['Start working']])+'<p class="meta">Submitted '+new Date(s.submittedAt).toLocaleString()+'. The admin is reviewing your answers. You will see the result here.</p><button class="chip" data-mrefresh="1">Check status</button>'));return;
    }
    // training or rejected
    var now=s.now+(Date.now()-(s._t||Date.now())),done=s.days.every(function(d){return d.lessons.every(function(l){return l.read})}),open3=Date.now()>=s.finalAt;
    var out=h;
    if(s.state==='rejected')out+=card('<h3>Application not approved</h3><p class="meta">'+(s.note?e(s.note):'The admin did not approve this application.')+'</p><p class="meta">'+(s.nextAt>Date.now()?'You can take the test again in '+left(s.nextAt-Date.now())+'.':'You can take the test again now.')+'</p>');
    out+=card('<h3>Your free training</h3>'+steps([['Training',done&&open3],['Final test + questions'],['Admin review'],['Start working']])+'<p class="meta">One day opens every 24 hours. Read all 10 topics, then the final test opens after day 3.</p>');
    s.days.forEach(function(d){
      var body;
      if(!d.unlocked)body='<p class="meta">\ud83d\udd12 Opens in '+left(d.unlockAt-Date.now())+'</p>';
      else body=d.lessons.map(function(l){return '<div class="lesson"><b>'+e(l.t)+'</b><p style="margin:6px 0;line-height:1.5">'+e(l.x)+'</p>'+(l.read?'<span class="tag ok">Read</span>':'<button class="mini" data-mread="'+l.id+'">Mark as read</button>')+'</div>'}).join('');
      out+=card('<h3>'+e(d.t)+'</h3>'+body);
    });
    var can=s.canTest;
    out+=card('<h3>Final test</h3><p class="meta">'+(!open3?'Opens in '+left(s.finalAt-Date.now())+' (after day 3).':!done?'Read every lesson to open the test.':s.nextAt>Date.now()?'Next attempt in '+left(s.nextAt-Date.now())+'.':'Ready. Pass mark '+s.passPct+'%.')+(s.lastScore!=null?' Last score: '+s.lastScore+'%.':'')+'</p><button class="btn" data-mtest="1"'+(can?'':' disabled')+'>Take the final test</button>');
    paint(out);
  }
  function drawTest(){
    var t=TEST,h=head('Final test','Pass mark '+t.passPct+'%, then answer the questions about you');
    h+=t.questions.map(function(q,i){return card('<b>'+(i+1)+'. '+e(q.q)+'</b>'+q.o.map(function(o){return '<label class="row" style="margin-top:6px"><input type="radio" name="mq_'+q.id+'" value="'+e(o)+'"> <span>'+e(o)+'</span></label>'}).join(''))}).join('');
    h+=card('<h3>About you</h3><p class="meta">The admin reads these answers. Be honest and specific.</p>'+t.app.map(function(a){return '<label class="meta" for="ma_'+a.k+'">'+e(a.l)+'</label><textarea id="ma_'+a.k+'" class="fld" rows="'+(a.min>=40?4:2)+'"></textarea>'}).join('')+'<label class="row" style="margin-top:8px"><input type="checkbox" id="ma_agree"> <span>I will keep learner details private, confirm money only when I can see it, and follow the law and learnOVA merchant rules.</span></label><button class="btn" data-msubmit="1">Submit test and application</button>');
    paint(h);window.scrollTo(0,0);
  }
  function submit(){
    if(busy)return;var ans={},app={};
    TEST.questions.forEach(function(q){var c=root.querySelector('input[name="mq_'+q.id+'"]:checked');if(c)ans[q.id]=c.value});
    if(Object.keys(ans).length<TEST.questions.length){msg('Answer every test question');return}
    TEST.app.forEach(function(a){app[a.k]=root.querySelector('#ma_'+a.k).value});
    busy=true;
    api('/api/mapp/submit',{answers:ans,app:app,agree:root.querySelector('#ma_agree').checked}).then(function(r){
      busy=false;
      if(!r.passed){paint(head('Test result','')+card('<h3>Score: '+r.score+'%</h3><p class="meta">You need '+r.need+'% to pass. Review the lessons and try again in '+left(r.nextAt-Date.now())+'.</p><button class="btn" data-mrefresh="1">Back to training</button>'));return}
      msg('Application sent');load();
    }).catch(function(x){busy=false;msg(x.message)});
  }
  document.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('[data-mstart],[data-mread],[data-mtest],[data-msubmit],[data-mrefresh]');
    if(!b||!root||!root.contains(b))return;var d=b.dataset;
    if(d.mstart){api('/api/mapp/start').then(load).catch(function(x){msg(x.message)})}
    else if(d.mread){api('/api/mapp/read',{id:d.mread}).then(load).catch(function(x){msg(x.message)})}
    else if(d.mtest){api('/api/mapp/test').then(function(t){TEST=t;drawTest()}).catch(function(x){msg(x.message)})}
    else if(d.msubmit){submit()}
    else if(d.mrefresh){load()}
  });
  window.drawMapply=load;
})();
