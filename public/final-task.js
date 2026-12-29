/* learnOVA: final practical task. After all 4 levels (Standard and Premium) the learner uploads a PDF,
   and the certificate unlocks only when the admin approves it. */
(function(){
  var S=null,loading=false,TASK={},baseCert=cert,basePng=certPng,baseDraw=drawP;
  var WHY='This is to make sure you really got the skills. Your certificate should show what you can do, not only that you passed tests.';
  var css=document.createElement('style');
  css.textContent='.ft{background:var(--card);color:var(--text);border-radius:16px;padding:16px;margin:0 0 12px;line-height:1.6;overflow-wrap:anywhere}.ft h3{font-size:17px;margin:0 0 6px}.ft ol{padding-left:20px}'+
    '.ft pre{overflow-x:auto;background:#8882;border-radius:10px;padding:10px;font-size:13px;white-space:pre}.ft input[type=file]{display:block;width:100%;margin:10px 0;min-height:44px}.ft label{display:block;margin:8px 0 12px}.ft .st{border-left:4px solid #e97022;padding:2px 12px;margin:10px 0}';
  document.head.appendChild(css);
  function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function api(u,b){return window.LNAPI?window.LNAPI(u,b||{}):Promise.reject(new Error('This needs the online app.'))}
  function exempt(id){return !!S&&S.exempt.indexOf(id)>-1}
  window.finalPassed=function(id){var x=S&&S.list[id];return !!x&&x.status==='approved'};
  function unlocked(id){return exempt(id)||window.finalPassed(id)}
  function redraw(){if($('certs').classList.contains('on'))drawCerts();if(cur&&$('player').classList.contains('on')&&cur.m==='c')drawP()}
  function refresh(){
    if(loading)return;loading=true;
    api('/api/final/status').then(function(d){var before=JSON.stringify(S);S=d;loading=false;if(before!==JSON.stringify(S))redraw()},function(){loading=false});
  }
  function panel(c){
    var t=TASK[c.id];
    if(!t){
      api('/api/final/task',{course:c.id}).then(function(d){TASK[c.id]=d;if(!S)S={list:{},exempt:[]};if(d.sub)S.list[c.id]=d.sub;if(d.exempt&&!exempt(c.id))S.exempt.push(c.id);redraw()},
        function(e){var el=$('ftwait');if(el)el.textContent=e.message});
      return '<div class="ft" id="ftwait">Loading your final task...</div>';
    }
    var k=t.task,s=(S&&S.list[c.id])||t.sub,h='<div class="ft"><h3>One step left: your final practical task</h3><p>'+WHY+'</p>';
    if(s&&s.status==='pending')h+='<div class="st"><b>Waiting for admin approval</b><br>You sent '+esc(s.name)+'. We will email you when it is reviewed.</div><button class="btn dark" data-ftr="1">Check again</button><p>You can replace the file below while you wait.</p>';
    if(s&&s.status==='revise')h+='<div class="st"><b>Changes needed</b><br>'+esc(s.note)+'<br>Improve your work and upload it again.</div>';
    h+='<h3>'+esc(k.title)+'</h3><ol>'+k.steps.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol><p><b>Your PDF must contain:</b> '+esc(k.deliverable)+'</p>';
    if(k.starter)h+='<details><summary><b>Starting code</b></summary><pre>'+esc(k.starter)+'</pre></details>';
    h+='<p>Put your full name at the top. To make a PDF, write in any document app, then choose Share or Print and Save as PDF. PDF only, up to 4 MB. Do not include passwords or other private details.</p>'+
      '<input type="file" id="ftfile" accept="application/pdf,.pdf" aria-label="Your task PDF"><label><input type="checkbox" id="ftown"> This is my own work.</label>'+
      '<button class="btn" data-fts="'+c.id+'">Submit for approval</button><p id="ftmsg" role="alert"></p></div>';
    return h;
  }
  cert=function(c){
    if(!S){refresh();if(!TASK[c.id])return panel(c)}
    return unlocked(c.id)?baseCert(c):panel(c);
  };
  certPng=function(c){if(unlocked(c.id))basePng(c);else toast('Your certificate unlocks when your final task is approved')};
  drawCerts=function(){
    if(!S)refresh();
    var L=courses.filter(function(c){return (prog[c.id]||0)>3});
    $('certs').innerHTML='<button class="chip" data-go="home">Back</button>'+banner('cert','Certification','Your earned certificates','f')+'<div class="row"><span>To get a certificate, finish all 4 levels and submit the final practical task as a PDF. '+WHY+'</span></div>'+
      L.map(function(c){
        var ok=unlocked(c.id),s=S&&S.list[c.id],st=!S?'Checking...':ok?'All 4 levels completed':s&&s.status==='pending'?'Final task waiting for admin approval':s&&s.status==='revise'?'Final task needs changes':'Final task not submitted yet';
        return '<div class="course"><div class="cb"><h3>'+c.e+' '+c.t+'</h3><div class="meta">'+st+'</div><div class="buy"><button class="mini" data-cv="'+c.id+'">'+(ok?'View':'Final task')+'</button>'+(ok?'<button class="mini" data-cd="'+c.id+'">Download PNG</button>':'')+'</div></div></div>';
      }).join('');
  };
  drawP=function(){
    baseDraw.apply(this,arguments);
    if(!cur)return;
    var box=$('player');
    if(cur.m==='o'){
      var at=box.querySelector('.lesson');
      if(at){var n=document.createElement('div');n.className='ft';n.innerHTML='<b>How to get your certificate</b><br>Pass all 4 levels, then submit one practical task as a PDF. The admin must approve it. '+WHY;at.parentNode.insertBefore(n,at)}
    }else if(cur.m==='c'&&!unlocked(cur.id)){
      /* the name box and download button belong to the certificate, which is still locked */
      var i=box.querySelector('#certimg');if(i)i.remove();
    }
  };
  /* capture phase: the course screen redraws on every button, which would clear the chosen file */
  $('player').addEventListener('click',function(e){
    var b=e.target.closest('[data-fts],[data-ftr]');if(!b)return;e.stopPropagation();
    if(b.dataset.ftr!==undefined){refresh();toast('Checking...');return}
    var id=+b.dataset.fts,f=$('ftfile').files[0],msg=$('ftmsg'),own=$('ftown').checked;
    if(!f){msg.textContent='Choose your PDF first.';return}
    if(!(f.type==='application/pdf'||/\.pdf$/i.test(f.name))){msg.textContent='Only PDF files are allowed.';return}
    if(f.size>4000000){msg.textContent='That PDF is bigger than 4 MB. Make it smaller and try again.';return}
    if(!own){msg.textContent='Tick the box to confirm this is your own work.';return}
    b.disabled=true;msg.textContent='Uploading...';
    var rd=new FileReader();
    rd.onerror=function(){b.disabled=false;msg.textContent='That file could not be read.'};
    rd.onload=function(){api('/api/final/submit',{course:id,name:f.name,data:rd.result,own:own}).then(function(d){S=S||{list:{},exempt:[]};S.list[id]=d.sub;toast('Sent for approval');drawP()},function(x){b.disabled=false;msg.textContent=x.message})};
    rd.readAsDataURL(f);
  },true);
  /* check for the admin's decision whenever certificates are opened or the app comes back */
  document.addEventListener('click',function(e){if(e.target.closest('[data-go="certs"],[data-pcert],[data-cv]'))refresh()});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&S)refresh()});
})();
