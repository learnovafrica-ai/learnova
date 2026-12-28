/* Prices show in cedis by default, with a switch to dollars. The admin sets the rate on the admin page. */
(function(){
  var css=document.createElement('style');
  css.textContent='.cur-switch{display:flex;gap:8px;align-items:center;margin:8px 0 12px;font-size:13px;flex-wrap:wrap}.cur-switch button{min-height:40px;padding:8px 14px;border-radius:999px;border:2px solid #e97022;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}.cur-switch button[aria-pressed="true"]{background:#ab4e11;border-color:#ab4e11;color:#fff}';
  document.head.appendChild(css);
  function paint(){[].forEach.call(document.querySelectorAll('.cur-switch button'),function(b){b.setAttribute('aria-pressed',b.dataset.cur===CUR)})}
  function redraw(){paint();[showBal,drawCourses,drawCart].forEach(function(f){try{f()}catch(e){}})}
  ['clist','cart'].forEach(function(id){
    var at=document.getElementById(id);if(!at)return;
    if(id==='cart'&&at.parentNode.classList.contains('cart-layout'))at=at.parentNode;
    var box=document.createElement('div');box.className='cur-switch';box.setAttribute('role','group');box.setAttribute('aria-label','Price currency');
    box.innerHTML='<span>Show prices in</span><button type="button" data-cur="GHS">Cedis GH\u20b5</button><button type="button" data-cur="USD">Dollars $</button>';
    box.onclick=function(e){var b=e.target.closest('[data-cur]');if(!b)return;CUR=b.dataset.cur;try{localStorage.setItem('ln_cur',CUR)}catch(x){}redraw()};
    at.parentNode.insertBefore(box,at);
  });
  document.addEventListener('click',function(e){if(e.target.closest('#curtog'))setTimeout(redraw,0)});
  redraw();
  fetch('/api/rate',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(j){if(j.rate>0){GHS_RATE=j.rate;redraw()}}).catch(function(){});
})();
