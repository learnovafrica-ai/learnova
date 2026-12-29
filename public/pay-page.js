/* Tap a merchant on Deposit -> full screen transfer page. */
(function(){
var css=document.createElement('style');
css.textContent='.pp{position:fixed;inset:0;z-index:1500;background:var(--bg);color:var(--text);overflow-y:auto}'+
'.pp-in{max-width:520px;min-height:100%;margin:0 auto;box-sizing:border-box;display:flex;flex-direction:column;gap:16px;padding:calc(14px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))}'+
'.pp button{font:inherit;cursor:pointer;border:0;color:inherit}.pp button:focus-visible,.pp input:focus-visible{outline:3px solid var(--orange)}'+
'.pp-top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;text-align:center}.pp-top h2{margin:0;font-size:20px}.pp-back{background:none;font-size:28px!important;height:44px}'+
'.pp-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:4px 18px}'+
'.pp-row{display:flex;align-items:center;gap:12px;padding:12px 0}.pp-row div{flex:1;min-width:0;overflow-wrap:anywhere}.pp-row small{display:block;color:var(--mute)}.pp-row b{font-size:20px}'+
'.pp-copy{background:var(--c2);border-radius:10px;padding:8px 12px;font-size:13px!important}'+
'.pp-note{background:var(--c2);color:var(--orange);border-radius:999px;padding:12px 18px;font-weight:700;font-size:14px}'+
'.pp-mer{display:flex;align-items:center;gap:12px}.pp-av{width:54px;height:54px;border-radius:50%;background:#ab4e11;color:#fff;display:grid;place-items:center;font-weight:800;font-size:22px;flex:none;position:relative}'+
'.pp-mer div:nth-child(2){flex:1;min-width:0}.pp-mer b{font-size:18px}.pp-mer small{display:block;color:var(--mute)}.pp-ok{position:absolute;right:-3px;bottom:-3px;width:21px;height:21px}'+
'.pp-chat{width:52px;height:52px;border-radius:50%;background:var(--c2);flex:none;display:grid;place-items:center}'+
'.pp input{box-sizing:border-box;width:100%;font:inherit;font-size:16px;padding:13px 16px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--text)}'+
'.pp-foot{margin-top:auto;text-align:center}.pp-btns{display:flex;gap:12px;margin-top:12px}.pp-btns button{flex:1;border-radius:999px;padding:17px 8px;font-weight:800;background:var(--c2)}.pp-btns .pp-paid{background:var(--btn);color:var(--btn-ink)}';
document.head.appendChild(css);
function e(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function row(label,val){return '<div class="pp-row"><div><small>'+label+'</small><b>'+e(val)+'</b></div><button type="button" class="pp-copy" data-c="'+e(val)+'">Copy</button></div>'}
var busy=false;
function show(dep,m){
  var amt=dep.ghs?'GHS'+(+dep.ghs).toFixed(2):'$'+(+dep.amount).toFixed(2),end=(dep.at||Date.now())+15*60000,o=document.createElement('div');
  o.className='pp';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Transfer '+amt);
  o.innerHTML='<div class="pp-in"><div class="pp-top"><button type="button" class="pp-back" aria-label="Back">&#8592;</button><h2>Transfer '+amt+'</h2><span></span></div>'+
  '<p style="margin:14px 0 0;font-size:18px;font-weight:700">Transfer exactly '+amt+' to the payment information below.</p>'+
  '<div class="pp-card">'+(m.number?row(e(m.network||'Mobile Money'),m.number)+row('Name',m.account||m.name):'<div class="pp-row"><div><small>How to pay</small><b>'+e(m.info||'Tap the chat button to ask for the number')+'</b></div></div>')+row('Reference',dep.code)+'</div>'+
  '<div class="pp-note">Use '+e(dep.code)+' as your payment reference.</div>'+
  '<div class="pp-mer"><div class="pp-av">'+e(m.name.charAt(0).toUpperCase())+'<svg class="pp-ok" viewBox="0 0 24 24" role="img" aria-label="Verified merchant"><path fill="#e97022" d="M12 1l3 2.5 4-.2 1.200 3.800 3.300 2.200-1.400 3.700 1.400 3.700-3.300 2.200-1.200 3.800-4-.2L12 23l-3-2.500-4 .2-1.200-3.800L.5 14.700 1.900 11 .5 7.300l3.300-2.200L5 1.300l4 .2z"/><path fill="none" stroke="#fff" stroke-width="2.500" d="M7.500 12l3 3 6-6"/></svg></div><div><b>'+e(m.name)+'</b><small>Verified learnOVA merchant</small></div>'+
  '<button type="button" class="pp-chat" data-omsg="'+e(dep.code)+'" aria-label="Chat with '+e(m.name)+'"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v12H10l-5 4v-4H4z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg></button></div>'+
  '<input maxlength="120" placeholder="Sender name (optional)" aria-label="Sender name">'+
  '<div class="pp-foot"><div class="pp-time" style="color:var(--mute)"></div><div class="pp-btns"><button type="button" class="pp-x">Cancel payment</button><button type="button" class="pp-paid">I\'ve paid</button></div></div></div>';
  document.body.appendChild(o);
  var time=o.querySelector('.pp-time'),t=setInterval(tick,1000);
  function tick(){var s=Math.max(0,Math.round((end-Date.now())/1000));time.textContent=s?'Time remaining '+Math.floor(s/60)+':'+('0'+s%60).slice(-2):'Time is up. If you already sent the money, tap I\'ve paid.'}
  tick();
  function close(){clearInterval(t);o.remove();drawDeposit()}
  function send(url,body,msg){var bs=o.querySelectorAll('.pp-btns button');bs.forEach(function(b){b.disabled=true});
    wapi(url,body).then(function(){toast(msg);close()}).catch(function(x){toast(x.message);bs.forEach(function(b){b.disabled=false})})}
  o.querySelector('.pp-back').onclick=close;
  o.querySelector('.pp-paid').onclick=function(){send('/api/deposit/paid',{code:dep.code,ref:o.querySelector('input').value.trim()||'Ref '+dep.code},'Sent. We will approve it soon.')};
  o.querySelector('.pp-x').onclick=function(){if(confirm('Cancel this payment? Only cancel if you have not sent any money.'))send('/api/deposit/cancel',{code:dep.code},'Payment cancelled')};
  o.addEventListener('click',function(ev){var b=ev.target.closest('[data-c]');if(b)navigator.clipboard.writeText(b.getAttribute('data-c')).then(function(){b.textContent='Copied'}).catch(function(){toast('Could not copy. Press and hold the text.')})});
}
function open(code){
  wapi('/api/deposit/mine').then(function(d){
    var dep=d.deposits.filter(function(x){return x.code===code})[0];if(!dep)return;
    var m=d.merchants.filter(function(x){return x.id===dep.mid})[0]||{name:dep.merchant||'Merchant',info:dep.info};
    show(dep,m);
  }).catch(function(x){toast(x.message)});
}
document.addEventListener('click',function(ev){
  var c=ev.target.closest('[data-payopen]');if(c){open(c.getAttribute('data-payopen'));return}
  var r=ev.target.closest('input[name=dmer]');if(!r||busy)return;
  var a=document.getElementById('da');
  if(!(+a.value>=(window.LNDEP||{}).min)){toast('Enter an amount first (minimum $'+(window.LNDEP||{}).min+')');r.checked=false;a.focus();return}
  busy=true;
  wapi('/api/deposit/create',{amount:a.value,merchant:r.value}).then(function(j){open(j.code)}).catch(function(x){toast(x.message);r.checked=false}).then(function(){busy=false});
});
})();
