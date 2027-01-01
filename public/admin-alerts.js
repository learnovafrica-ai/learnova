/* Admin notifications: what needs approval, what is new, the cedi rate and phone alerts. */
(function(){
  var box=document.createElement('div'),last='',seen=0;
  app.parentNode.insertBefore(box,app);
  try{seen=+localStorage.getItem('ln_admin_seen')||0}catch(e){}
  var msg=h('div',{class:'mute',role:'status'});
  function row(x){return h('div',{class:'card',style:x.act?'border-left:6px solid #e97022':''},[h('b',{text:x.t}),h('div',{class:'mute',text:x.d+(x.at?' - '+new Date(x.at).toLocaleString():'')}),
    h('div',{class:'row'},[h('button',{text:'Open',on:function(){tab=x.tab;load();app.scrollIntoView()}})])])}
  function show(d){
    var todo=d.items.filter(function(x){return x.act}),news=d.items.filter(function(x){return !x.act&&x.at>seen});
    var n=todo.length+news.length;document.title=(n?'('+n+') ':'')+'learnOVA Admin';
    var sig=JSON.stringify([d.items,d.rate,seen]);if(sig===last||box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;last=sig;
    box.textContent='';
    var all=h('details',{class:'card'},[h('summary',{style:'font-weight:800;cursor:pointer',text:'Notifications: '+todo.length+' waiting for you, '+news.length+' new'})]);
    if(todo.length)all.open=true;
    todo.forEach(function(x){all.appendChild(row(x))});
    news.forEach(function(x){all.appendChild(row(x))});
    if(!n)all.appendChild(h('p',{class:'mute',text:'Nothing waiting. You are up to date.'}));
    if(news.length)all.appendChild(h('button',{text:'Mark new ones as seen',on:function(){seen=Date.now();try{localStorage.setItem('ln_admin_seen',seen)}catch(e){}last='';poll()}}));
    box.appendChild(all);
    var on=window.Notification&&Notification.permission==='granted';
    (on?all:box).appendChild(h('div',{class:'row'},[h('button',{class:'pri',text:on?'Set up this device again':'Turn on phone notifications',on:subscribe})]));
    box.appendChild(msg);
    var rate=h('input',{type:'number',step:'0.01',min:'5',max:'50',value:d.rate,'aria-label':'Cedis per 1 dollar'});
    box.appendChild(h('details',{class:'card'},[h('summary',{style:'font-weight:800;cursor:pointer',text:'Cedi rate for prices: $1 = GH\u20b5'+d.rate}),rate,
      h('button',{class:'ok',text:'Save rate',on:function(){api('/api/admin/rate',{rate:+rate.value}).then(function(){last='';rate.blur();poll()}).catch(function(e){alert(e.message)})}})]));
  }
  function poll(){if(!tok)return;api('/api/admin/alerts').then(show).catch(function(){box.textContent='';last=''})}
  function subscribe(){
    if(!('serviceWorker' in navigator)||!window.PushManager){msg.textContent='This browser cannot receive notifications. On iPhone, add the app to your Home Screen first.';return}
    Notification.requestPermission().then(function(p){
      if(p!=='granted'){msg.textContent='Notifications are blocked. Allow them in your browser settings.';return}
      return navigator.serviceWorker.register('/sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(reg){
        return api('/api/push/key').then(function(k){
          var raw=atob(k.key.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((k.key.length+3)%4)),a=new Uint8Array(raw.length);
          for(var i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);
          return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:a})});
        });
      }).then(function(s){return api('/api/admin/push',{sub:s.toJSON()})}).then(function(){msg.textContent='Done. This device will be notified.'});
    }).catch(function(e){msg.textContent='Could not turn them on: '+e.message});
  }
  setInterval(poll,20000);document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
  var l=load;load=function(){l();poll()};poll();
})();
