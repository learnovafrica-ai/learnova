/* Text the merchant: a small chat on every deposit and cash out. Works in the app (learner side) and on the merchant page.
   Any button with data-omsg="DEP-XXXXXX" or "PAY-XXXXXX" opens the thread for that order. */
(function(){
var css=document.createElement('style');
css.textContent='.omc{position:fixed;inset:0;z-index:2000;background:#000a;display:flex;align-items:flex-end;justify-content:center}'+
'.omc-box{width:100%;max-width:560px;height:min(86vh,640px);display:flex;flex-direction:column;background:#152643;color:#f8f8f8;border-radius:22px 22px 0 0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}'+
'@media(min-width:700px){.omc{align-items:center}.omc-box{border-radius:22px}}'+
'.omc-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #ffffff1f}.omc-h div{flex:1;min-width:0}.omc-h b{display:block;font-size:16px}.omc-h small{color:#a5b2c3;font-size:12px}'+
'.omc-x{border:0;background:#ffffff1f;color:#fff;width:36px;height:36px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer}'+
'.omc-l{flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}'+
'.omc-m{max-width:80%;padding:9px 13px;border-radius:18px;font-size:15px;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap;background:#1d345c;align-self:flex-start;border-bottom-left-radius:6px}'+
'.omc-m.me{align-self:flex-end;background:#ab4e11;border-bottom-left-radius:18px;border-bottom-right-radius:6px}.omc-m small{display:block;font-size:11px;opacity:.65;margin-top:3px}'+
'.omc-e{margin:auto;text-align:center;color:#a5b2c3;font-size:14px;line-height:1.5;padding:0 20px}'+
'.omc-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #ffffff1f}'+
'.omc-f input{flex:1;min-width:0;border:0;border-radius:999px;background:#1d345c;color:#fff;font:inherit;font-size:16px;padding:12px 16px}'+
'.omc-f button{border:0;border-radius:999px;background:#ab4e11;color:#fff;font:inherit;font-weight:800;padding:0 20px;cursor:pointer}.omc-f button[disabled]{opacity:.5}'+
'.omc-x:focus-visible,.omc-f input:focus-visible,.omc-f button:focus-visible{outline:3px solid #fff}';
document.head.appendChild(css);

function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function call(u,b){
  if(window.LNAPI)return window.LNAPI(u,b);
  var tok=''; try{tok=localStorage.getItem('ln_merchant_token')||''}catch(e){}
  return fetch(u,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(b||{})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Error');return j})});
}
function when(t){var d=new Date(t),n=new Date(),hm=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});return d.toDateString()===n.toDateString()?hm:d.toLocaleDateString([],{month:'short',day:'numeric'})+' '+hm}

function open(code,opener){
  var prev=opener||document.activeElement,o=document.createElement('div'),poll=0,sig='';
  o.className='omc';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Messages for '+code);
  o.innerHTML='<div class="omc-box"><div class="omc-h"><div><b>Message</b><small>'+esc(code)+'</small></div><button type="button" class="omc-x" aria-label="Close">&times;</button></div>'+
    '<div class="omc-l" aria-live="polite"><div class="omc-e">Loading...</div></div>'+
    '<form class="omc-f"><input maxlength="400" placeholder="Write a message..." aria-label="Message" autocomplete="off"><button type="submit" disabled>Send</button></form></div>';
  document.body.appendChild(o);
  var list=o.querySelector('.omc-l'),form=o.querySelector('form'),inp=form.querySelector('input'),btn=form.querySelector('button'),title=o.querySelector('.omc-h b'),sub=o.querySelector('.omc-h small');
  function close(){clearInterval(poll);document.removeEventListener('keydown',key);o.remove();if(prev&&prev.focus)try{prev.focus()}catch(e){}}
  function key(e){if(e.key==='Escape')close()}
  document.addEventListener('keydown',key);
  o.querySelector('.omc-x').onclick=close;o.addEventListener('click',function(e){if(e.target===o)close()});
  function draw(d){
    title.textContent=d.with||'Merchant';sub.textContent=d.order.code+' · $'+(+d.order.amount).toFixed(2)+' · '+d.order.status;
    var s=d.msgs.length+':'+(d.msgs.length?d.msgs[d.msgs.length-1].at:0);if(s===sig)return;sig=s;
    var near=list.scrollHeight-list.scrollTop-list.clientHeight<80;
    list.innerHTML=d.msgs.length?d.msgs.map(function(m){return '<div class="omc-m'+(m.mine?' me':'')+'">'+esc(m.text)+'<small>'+when(m.at)+'</small></div>'}).join(''):'<div class="omc-e">No messages yet. Say hello, or ask about this order.</div>';
    if(near||d.msgs.length<2)list.scrollTop=list.scrollHeight;
  }
  function load(){call('/api/ordermsg/list',{code:code}).then(draw).catch(function(e){list.innerHTML='<div class="omc-e">'+esc(e.message)+'</div>'})}
  load();poll=setInterval(function(){if(!document.hidden)load()},6000);
  inp.oninput=function(){btn.disabled=!inp.value.trim()};
  form.onsubmit=function(e){e.preventDefault();var t=inp.value.trim();if(!t)return;btn.disabled=true;
    call('/api/ordermsg/send',{code:code,text:t}).then(function(d){inp.value='';sig='';draw(d);list.scrollTop=list.scrollHeight;inp.focus()}).catch(function(x){btn.disabled=false;list.insertAdjacentHTML('beforeend','<div class="omc-e">'+esc(x.message)+'</div>');list.scrollTop=list.scrollHeight})};
  setTimeout(function(){inp.focus()},50);
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-omsg]');if(b){e.preventDefault();open(b.getAttribute('data-omsg'),b)}});
window.OrderChat={open:open};
})();
