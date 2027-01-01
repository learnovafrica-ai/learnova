/* Install the merchant page as its own app, separate from the learner app. */
(function(){
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  var ask=null,note=h('div',{class:'mute',role:'status'});
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var btn=h('button',{class:'pri',text:'Install merchant app',on:function(){
    if(ask){ask.prompt();ask.userChoice.then(function(){ask=null});return}
    note.textContent=ios?'On iPhone or iPad: open this page in Safari, tap the Share button, then "Add to Home Screen".'
      :'Open your browser menu (the three dots) and tap "Install app" or "Add to Home screen".';
  }});
  var card=h('div',{class:'card'},[btn,note]);
  app.parentNode.insertBefore(card,app.previousSibling&&app.previousSibling.tagName==='DIV'?app.previousSibling:app);
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ask=e});
  window.addEventListener('appinstalled',function(){card.remove()});
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
})();
