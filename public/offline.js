/* Offline panel: when there is no internet, offers what still works on the device: Practice and the built-in E-books. */
(function(){
var off=false,panel=null,tab=null,moved=[];
var css=document.createElement('style');
css.textContent='body.ln-off .es-box,body.ln-off #liblist .pcard{display:none!important}'+
'#offp{position:fixed;inset:0;z-index:2147483000;overflow-y:auto;background:var(--bg,#fff);color:var(--text,#172948);padding:calc(12px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px))}'+
'#offp .of-in{max-width:560px;margin:0 auto}#offp .of-msg{background:#172948;color:#fff;border-radius:22px;padding:20px}#offp .of-msg h2{margin:0 0 6px;font-size:24px;color:#fff}#offp .of-msg p{margin:0;line-height:1.5;color:#d5deee}'+
'#offp button.of-b,#offt{min-height:44px;border-radius:999px;border:0;font:inherit;font-weight:700;cursor:pointer;padding:10px 18px}'+
'#offp .of-tabs{display:flex;gap:8px;margin:14px 0}#offp .of-tabs button{flex:1;background:var(--c3,#eee);color:var(--text,#172948)}#offp .of-tabs button[aria-selected=true]{background:#ab4e11;color:#fff}'+
'#offp button.of-x{margin-top:14px;background:#fff;color:#172948}'+
'#offt{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:2147483000;background:#172948;color:#fff;box-shadow:0 4px 14px #0006;white-space:nowrap}';
document.head.appendChild(css);
function el(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
/* borrows a part of the app into the panel and remembers where it came from */
function borrow(node,into){var mark=document.createComment('offline');node.parentNode.replaceChild(mark,node);into.appendChild(node);moved.push({node:node,mark:mark,cls:node.className,css:node.style.cssText})}
function giveBack(){moved.splice(0).forEach(function(m){m.node.className=m.cls;m.node.style.cssText=m.css;m.mark.parentNode.replaceChild(m.node,m.mark)})}
function close(){
  if(!panel)return;
  try{speechSynthesis.cancel()}catch(e){}
  try{window.stopReadAloud&&window.stopReadAloud()}catch(e){}
  giveBack();panel.remove();panel=null;
  if(off)showTab();
}
function showTab(){if(tab)return;tab=el('button','You are offline \u00b7 Practise or read');tab.id='offt';tab.type='button';tab.onclick=open;document.body.appendChild(tab)}
function hideTab(){if(tab){tab.remove();tab=null}}
function open(){
  if(panel)return;hideTab();
  panel=el('div');panel.id='offp';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','offh');
  panel.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  var inner=el('div',null,'of-in'),msg=el('div',null,'of-msg'),h=el('h2','You are offline'),p=el('p','You can still practise these subjects and read some e-books.');h.id='offh';
  var x=el('button','Close','of-b of-x');x.type='button';x.onclick=close;msg.appendChild(h);msg.appendChild(p);msg.appendChild(x);
  var tabs=el('div',null,'of-tabs');tabs.setAttribute('role','tablist');var prac=el('div'),books=el('div');
  function pick(i){[prac,books].forEach(function(d,k){d.hidden=k!==i;tabs.children[k].setAttribute('aria-selected',k===i?'true':'false')})}
  ['Practise','Read e-books'].forEach(function(t,i){var b=el('button',t,'of-b');b.type='button';b.setAttribute('role','tab');b.onclick=function(){pick(i)};tabs.appendChild(b)});
  inner.appendChild(msg);inner.appendChild(tabs);inner.appendChild(prac);inner.appendChild(books);panel.appendChild(inner);document.body.appendChild(panel);
  var view=document.getElementById('practice'),lib=document.getElementById('liblist');
  if(view){borrow(view,prac);window.go('practice');view.classList.add('on')}
  if(lib){borrow(lib,books);try{ctab='lib';window.drawCourses()}catch(e){}lib.style.display=''}
  pick(0);x.focus({preventScroll:true});
}
function goOffline(){if(off)return;off=true;document.body.classList.add('ln-off');open()}
function goOnline(){
  if(!off)return;off=false;document.body.classList.remove('ln-off');hideTab();
  if(panel){panel.querySelector('h2').textContent='You are back online';panel.querySelector('.of-msg p').textContent='Finish what you are doing, then return to the app.';panel.querySelector('.of-x').textContent='Return to the app'}
}
/* a phone can be on Wi-Fi with no internet, so ask the server. API calls are never answered from the saved copy. */
function check(){
  if(navigator.onLine===false)return goOffline();
  fetch('/api/course/ratings',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(goOnline,goOffline);
}
addEventListener('offline',goOffline);addEventListener('online',check);
if(location.protocol.indexOf('http')===0)addEventListener('load',check);
})();
