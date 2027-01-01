/* Merchant notifications: what is waiting for you, and phone alerts. */
(function(){
  var box=document.createElement('div'),info=h('div',{class:'card',role:'status'}),msg=h('div',{class:'mute',role:'status'}),known=null;
  var btn=h('button',{type:'button',class:'pri',text:'Turn on phone notifications',on:subscribe});
  box.appendChild(info);box.appendChild(h('div',{class:'row'},[btn]));box.appendChild(msg);box.hidden=true;app.parentNode.insertBefore(box,app);
  function waiting(d){return d.list.filter(function(x){return x.status==='pending'}).concat((d.deposits||[]).concat(d.lessons||[]).filter(function(x){return x.status==='submitted'})).map(function(x){return x.code}).sort()}
  function show(d){
    var w=waiting(d);if(!known)known=w;
    var stale=w.some(function(c){return known.indexOf(c)<0});
    box.hidden=false;document.title=(w.length?'('+w.length+') ':'')+'learnOVA Merchant';
    btn.textContent=window.Notification&&Notification.permission==='granted'?'Set up this device again':'Turn on phone notifications';
    info.textContent='';info.style.borderLeft=w.length?'6px solid #e97022':'';
    info.appendChild(h('b',{text:w.length?w.length+(w.length===1?' request is':' requests are')+' waiting for you':'Nothing waiting. You are up to date.'}));
    if(stale)info.appendChild(h('div',{class:'row'},[h('button',{type:'button',text:'Show new requests',on:function(){known=null;load()}})]));
  }
  function poll(){if(!tok){box.hidden=true;known=null;return}api('/api/merchant/queue').then(show).catch(function(){box.hidden=true})}
  function subscribe(){
    if(!('serviceWorker' in navigator)||!window.PushManager){msg.textContent='This browser cannot receive notifications. On iPhone, add the page to your Home Screen first.';return}
    Notification.requestPermission().then(function(p){
      if(p!=='granted'){msg.textContent='Notifications are blocked. Allow them in your browser settings.';return}
      return navigator.serviceWorker.register('/sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(reg){
        return api('/api/push/key').then(function(k){
          var raw=atob(k.key.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((k.key.length+3)%4)),a=new Uint8Array(raw.length);
          for(var i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);
          return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:a})});
        });
      }).then(function(s){return api('/api/merchant/push',{sub:s.toJSON()})}).then(function(){msg.textContent='Done. This device will be notified.'});
    }).catch(function(e){msg.textContent='Could not turn them on: '+e.message});
  }
  /* signing out stops alerts for this merchant on this device */
  window.merOff=function(){var t=tok;if(!('serviceWorker' in navigator))return;navigator.serviceWorker.getRegistration().then(function(reg){return reg&&reg.pushManager&&reg.pushManager.getSubscription()}).then(function(s){if(s)fetch('/api/merchant/push',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({off:s.endpoint})})}).catch(function(){})};
  setInterval(poll,20000);document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
  var l=load;load=function(){l();poll()};poll();
})();
