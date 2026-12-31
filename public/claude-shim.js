// Connects the app's storage and user calls to server.js, with a sign-in screen.
(function(){
  var tok=localStorage.getItem('ln_token'),uid=localStorage.getItem('ln_uid'),ready=null;
  function call(u,b){
    return fetch(u,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(tok||'')},body:JSON.stringify(b||{})})
      .then(function(r){
        /* a sleeping Render service answers with an HTML page or a 5xx, not JSON: keep the status so callers can tell "server asleep" from "not signed in" */
        return r.json().then(function(j){return j},function(){return null}).then(function(j){
          if(!r.ok||j===null){var e=new Error((j&&j.error)||'Request failed');e.status=r.ok?502:r.status;throw e}
          return j});
      });
  }
  /* "Waking up" banner shown while a sleeping server starts (Render free plan takes up to a minute) */
  function wakeNote(on){
    var id='ln-wake',el=document.getElementById(id);
    if(!on){if(el)el.remove();return}
    if(el||!document.body)return;
    el=document.createElement('div');el.id=id;el.setAttribute('role','status');
    el.style.cssText='position:fixed;left:0;right:0;top:0;z-index:98;background:#152643;color:#fff;text-align:center;font:700 14px system-ui,sans-serif;padding:10px 14px';
    el.textContent='Waking up the server, this can take up to a minute. You are still signed in.';
    document.body.appendChild(el);
  }
  function login(){
    return new Promise(function(done){
      var qref=(new URLSearchParams(location.search).get('ref')||'').toUpperCase().slice(0,30);
      var mode=qref?'up':'in',resetting=false;
      var o=document.createElement('div');
      o.style.cssText='position:fixed;inset:0;z-index:99;background:#0f1d36;display:flex;justify-content:center;padding:20px;font-family:system-ui,sans-serif;color:#fff;overflow-y:auto';
      var f='width:100%;padding:16px;border-radius:16px;border:0;background:#fff;color:#152643;font-size:16px;margin-bottom:10px;box-sizing:border-box';
      var tab='flex:1;padding:12px;border:0;border-radius:999px;font-weight:800;font-size:15px;cursor:pointer;';
      var bot='';
      o.innerHTML='<div style="width:100%;max-width:380px;margin:auto 0;height:max-content">'+bot+'<img src="/img/logo-card.jpg" alt="learnOVA" style="display:block;width:min(56vw,240px);height:auto;margin:0 auto 18px;border-radius:20px">'+
        '<h1 style="font-size:22px;line-height:1.3;text-align:center;margin:0 0 8px">Practical online courses from learnOVA Africa</h1><p style="text-align:center;line-height:1.5;margin:0 0 18px">Learn new skills step by step, build real projects and earn certificates.</p>'+
        '<div role="group" aria-label="Sign in or sign up" style="display:flex;gap:6px;background:#ffffff33;border-radius:999px;padding:4px;margin-bottom:16px"><button id="tin" style="'+tab+'">Sign in</button><button id="tup" style="'+tab+'">Sign up</button></div>'+
        '<p id="lt" style="color:#fff;margin:0 0 16px;text-align:center;line-height:1.5"></p>'+
        '<input id="ln" type="text" autocomplete="name" maxlength="60" placeholder="Your name" aria-label="Your name" style="'+f+';display:none">'+
        '<input id="le" type="email" autocomplete="email" placeholder="Email" aria-label="Email" style="'+f+'">'+
        '<div id="lw" style="position:relative"><input id="lp" type="password" placeholder="Password (6+ characters)" aria-label="Password" style="'+f+';padding-right:56px">'+
        '<button type="button" id="leye" aria-label="Show password" aria-pressed="false" style="position:absolute;right:6px;top:0;height:calc(100% - 10px);width:46px;border:0;background:none;color:#4e5e74;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:12px"></button></div>'+
        '<div id="lr" style="display:none"><input id="lc" type="text" autocomplete="off" placeholder="Friend code (optional)" aria-label="Friend code, optional" style="'+f+';text-transform:uppercase;letter-spacing:1px;margin-bottom:6px"><div style="font-size:13px;line-height:1.4;margin:0 4px 10px;color:#fff">Optional. Got a code from a friend? Enter it for 15% off your first course. You can skip this.</div></div>'+
        '<div id="lx" role="alert" style="color:#fff;font-weight:700;min-height:22px;font-size:14px"></div>'+
        '<button id="lgo" style="width:100%;padding:16px;border:0;border-radius:999px;background:#fff;color:#ab4e11;font-weight:800;font-size:16px;margin-top:6px;cursor:pointer"></button>'+
        '<button id="lf" style="width:100%;padding:12px;border:0;background:none;color:#fff;font-weight:700;font-size:14px;margin-top:6px;cursor:pointer;text-decoration:underline">Forgot password? Email me a code</button>'+
        '<div id="lg" style="display:none;margin-top:10px"><div style="text-align:center;font-size:13px;font-weight:700;margin-bottom:10px">or</div><div id="lgb" style="display:flex;justify-content:center;min-height:44px"></div></div>'+
        '<a href="/terms.html" style="display:block;text-align:center;color:#fff;font-size:13px;margin-top:8px">Terms and refund policy</a>'+
        '<a href="/privacy.html" style="display:block;text-align:center;color:#fff;font-size:13px;margin-top:8px">Privacy policy</a></div>';
      document.body.appendChild(o);
      /* welcome screen first: the waving bot, "Welcome to learnOVA", then the sign up page (tap to skip) */
      var seen=false;try{seen=sessionStorage.getItem('ln_splash')==='1'}catch(e){}
      if(!seen&&!window.LNLanding&&typeof window.bot3d==='function'){
        var sp=document.createElement('div');sp.setAttribute('role','dialog');sp.setAttribute('aria-label','Welcome to learnOVA');sp.tabIndex=0;
        sp.style.cssText='position:fixed;inset:0;z-index:100;background:#101f37;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:Lexend,system-ui,sans-serif;color:#fff;cursor:pointer;opacity:1;transition:opacity .5s ease;padding:20px;text-align:center';
        sp.innerHTML='<div id="spbot" aria-hidden="true" style="pointer-events:none;width:min(94vw,640px)"><img src="/img/logo-full.jpg" alt="learnOVA" style="display:block;width:100%;height:auto"></div>'+
          '<div style="position:absolute;bottom:calc(36px + env(safe-area-inset-bottom));font-size:13px;color:#fff;font-weight:700">Tap to continue</div>';
        document.body.appendChild(sp);
        /* the bot flies in from a distance to the front, then waves hello */
        var sb=sp.querySelector('#spbot'),ova=sb.querySelector('.ova'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
        function hello(){if(ova)ova.classList.add('wave')}
        if(calm||!sb.animate)hello();
        else{
          sb.animate([{transform:'translateY(-70px) scale(.28)',opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0)',offset:.35},{transform:'translateY(14px) scale(1.06)',offset:.8},{transform:'translateY(0) scale(1)',opacity:1,filter:'blur(0)'}],{duration:1500,easing:'cubic-bezier(.22,.8,.3,1)',fill:'both'}).onfinish=hello;
          Array.prototype.forEach.call(sp.children,function(c){if(c!==sb)c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:600,delay:1100,easing:'ease-out',fill:'backwards'})});
        }
        var gone=false,leave=function(){if(gone)return;gone=true;try{sessionStorage.setItem('ln_splash','1')}catch(e){}sp.style.opacity='0';setTimeout(function(){sp.remove();var f=o.querySelector('#le');if(f&&matchMedia('(hover:hover)').matches)f.focus()},500)};
        sp.onclick=leave;sp.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '||e.key==='Escape'){e.preventDefault();leave()}});
        setTimeout(leave,4800);
      }
      var $=function(i){return o.querySelector('#'+i)};
var EYE='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
          EYEOFF='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10.7 10.7 0 0 0 4.3-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
      function eye(show){$('lp').type=show?'text':'password';$('leye').innerHTML=show?EYEOFF:EYE;$('leye').setAttribute('aria-pressed',show?'true':'false');$('leye').setAttribute('aria-label',show?'Hide password':'Show password')}
      $('leye').onclick=function(){eye($('lp').type==='password');$('lp').focus()};
      eye(false);
      function paint(){
        var up=mode==='up';
        $('tin').style.cssText=tab+(up?'background:none;color:#fff':'background:#fff;color:#ab4e11');
        $('tup').style.cssText=tab+(up?'background:#fff;color:#ab4e11':'background:none;color:#fff');
        $('tin').setAttribute('aria-pressed',!up);$('tup').setAttribute('aria-pressed',up);
        $('lt').textContent=up?'Create your free account to save your courses and progress.':'Welcome back. Sign in to continue.';
        $('ln').style.display=up?'block':'none';
        $('lr').style.display=up?'block':'none';
        $('lf').style.display=up?'none':'block';
        $('lgo').textContent=up?'Create account':'Sign in';
        $('lp').autocomplete=up?'new-password':'current-password';
        $('lx').textContent='';
        gDraw();
      }
      function post(path,body){
        return fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
          .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Something went wrong');return j})});
      }
      function signedIn(j,isNew){tok=j.token;uid=j.id;localStorage.setItem('ln_token',tok);localStorage.setItem('ln_uid',uid);if(isNew)localStorage.setItem('ln_tour',uid);o.remove();done();
        /* someone who came here to request company training goes straight to the form */
        try{if(sessionStorage.getItem('ln_next')==='training'){sessionStorage.removeItem('ln_next');location.assign('/training.html')}}catch(e){}}
      /* Google (Gmail) button: shown only when the server has a Google client ID and Google's script loads */
      var gReady=false;
      function gDraw(){
        if(!gReady||!o.isConnected)return;
        $('lg').style.display=resetting?'none':'block';$('lgb').textContent='';
        window.google.accounts.id.renderButton($('lgb'),{theme:'outline',size:'large',shape:'pill',text:mode==='up'?'signup_with':'signin_with',width:Math.min(380,$('lgo').offsetWidth||320)});
      }
      fetch('/api/config',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(cfg){
        if(!cfg.google)return;
        var sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;
        sc.onload=function(){
          window.google.accounts.id.initialize({client_id:cfg.google,callback:function(res){
            $('lx').textContent='Signing you in...';
            post('/api/google',{credential:res.credential,ref:mode==='up'?$('lc').value.trim():''}).then(function(j){signedIn(j,j.new)}).catch(function(x){$('lx').textContent=x.message});
          }});
          gReady=true;gDraw();
        };
        document.head.appendChild(sc);
      }).catch(function(){});
      function codePage(body){
        var v=document.createElement('div');v.setAttribute('role','dialog');v.setAttribute('aria-label','Enter your code');
        v.style.cssText='position:absolute;top:0;left:0;right:0;bottom:0;z-index:5;background:#101f37;color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:14px;padding:24px;text-align:center';
        v.innerHTML='<h2 style="margin:0">Check your email</h2><p id="vm" role="status" style="margin:0;max-width:320px"></p><input id="vc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Six digit code" style="font-size:28px;letter-spacing:10px;text-align:center;width:240px;padding:12px;border-radius:12px;border:0"><button id="vg" type="button" style="width:240px;padding:14px;border:0;border-radius:12px;background:#ab4e11;color:#fff;font-size:16px;font-weight:700">Verify and create account</button><button id="vr" type="button" style="background:none;border:0;color:#fff;text-decoration:underline">Send a new code</button><button id="vb" type="button" style="background:none;border:0;color:#fff;text-decoration:underline">Back</button>';
        o.appendChild(v);o.scrollTop=0;
        var q=function(i){return v.querySelector('#'+i)},say=function(t){q('vm').textContent=t},busy=false;
        say('Enter the six numbers we sent to '+body.email+'. Check spam too.');$('lx').textContent='';q('vc').focus();
        function check(){
          var c=q('vc').value.replace(/\D/g,'');if(c.length!==6)return say('Type all six numbers.');
          if(busy)return;busy=true;
          post('/api/signup',Object.assign({code:c},body)).then(function(j){signedIn(j,true)}).catch(function(x){busy=false;say(x.message)});
        }
        q('vg').onclick=check;
        v.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'&&ev.target===q('vc'))check()});
        q('vr').onclick=function(){post('/api/signup',body).then(function(){say('A code was sent to '+body.email+'. You can ask again after one minute.')}).catch(function(x){say(x.message)})};
        q('vb').onclick=function(){v.remove()};
      }
      function submit(){
        var e=$('le').value,p=$('lp').value,m=$('lx');
        if(resetting){
          post('/api/reset',{email:e,code:$('lrc').value,password:p}).then(function(){resetting=false;$('lrc').remove();m.textContent='Password changed. Sign in with your new password.';$('lgo').textContent='Sign in';$('lp').placeholder='Password (6+ characters)';gDraw()}).catch(function(x){m.textContent=x.message});
          return;
        }
        var up=mode==='up',body={email:e,password:p};
        if(up){body.name=$('ln').value.trim();body.ref=$('lc').value.trim()}
        post(up?'/api/signup':'/api/login',body)
          .then(function(j){if(j.needCode)return codePage(body);signedIn(j,up)})
          .catch(function(x){m.textContent=x.message});
      }
      $('tin').onclick=function(){if(resetting)return;mode='in';paint()};
      $('tup').onclick=function(){if(resetting)return;mode='up';paint()};
      $('lgo').onclick=submit;
      o.addEventListener('keydown',function(ev){if(ev.key==='Enter')submit()});
      $('lf').onclick=function(){
        var em=$('le').value.trim(),note=$('lx');
        if(!/^\S+@\S+\.\S+$/.test(em)){note.textContent='Type your email above, then tap Forgot password again.';$('le').focus();return}
        note.textContent='Sending your code...';
        post('/api/forgot',{email:em}).then(function(){note.textContent='If that email has an account, a code is on its way. Check your inbox and spam.'}).catch(function(x){note.textContent=x.message});
        var c=document.createElement('input');resetting=true;
        c.id='lrc';c.placeholder='Reset code from your email';c.setAttribute('aria-label','Reset code');c.style.cssText=$('le').style.cssText;
        $('lp').placeholder='New password (6+ characters)';$('lw').before(c);$('lgo').textContent='Reset password';this.style.display='none';$('lg').style.display='none';
      };
      $('lc').value=qref;
      paint();
      var direct='';try{direct=sessionStorage.getItem('ln_auth')||'';sessionStorage.removeItem('ln_auth')}catch(e){}
      if(direct){mode=direct==='up'?'up':'in';paint()}
      else if(window.LNLanding){o.inert=true;window.LNLanding(function(m){o.inert=false;mode=m;paint()})}
    });
  }
  /* Only a real 401 means "sign in again". Network errors and 5xx (server waking) are retried and never drop the saved login. */
  function verify(n){
    return call('/api/me').then(function(j){uid=j.id;wakeNote(false)}).catch(function(e){
      if(e&&e.status===401){wakeNote(false);try{localStorage.removeItem('ln_token')}catch(x){}tok=null;return login()}
      if(n>=40){wakeNote(false);throw e}
      wakeNote(true);
      return new Promise(function(r){setTimeout(r,Math.min(1000+n*500,5000))}).then(function(){return verify(n+1)});
    });
  }
  function ensure(){
    if(!ready)ready=(tok?verify(0):login()).catch(function(e){ready=null;throw e});
    return ready;
  }
  function snap(id,d){return{id:id,exists:!!d,data:function(){return d||undefined}}}
  var DB={
    doc:function(p){return{
      get:function(){return call('/api/db',{op:'get',path:p}).then(function(j){return snap(p.split('/').pop(),j.data)})},
      set:function(d){return call('/api/db',{op:'set',path:p,data:d}).then(function(){})}
    }},
    collection:function(p){return{
      get:function(){return call('/api/db',{op:'list',path:p}).then(function(j){var docs=j.docs.map(function(x){return snap(x.id,x.data)});return{docs:docs,size:docs.length,empty:!docs.length}})},
      add:function(d){return call('/api/db',{op:'add',path:p,data:d})}
    }}
  };
  document.addEventListener('DOMContentLoaded',function(){
    ensure().then(function(){return call('/api/wallet')}).then(function(d){window.EARN=d.balance;try{showBal()}catch(e){}}).catch(function(){});
  });
  window.LNAPI=function(u,b){return ensure().then(function(){return call(u,b)})};
  window.claude={use:function(n){return ensure().then(function(){
    if(n==='user')return{id:function(){return Promise.resolve(uid)}};
    if(n==='db')return DB;return null;
  })}};
})();
