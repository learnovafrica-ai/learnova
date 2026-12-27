/* Weekly challenge card (under the hero) and its answer sheet */
(function(){
  function el(t,text,css){var e=document.createElement(t);if(text)e.textContent=text;if(css)e.style.cssText=css;return e}
  function resultText(r){return r.won?'\uD83C\uDF89 You won! '+r.course+' is now in your courses.':'Thank you for taking part. You didn\u2019t win this time, but keep going and try the next challenge. \uD83D\uDCAA'}
  function open(){
    var bg=el('div','','position:fixed;inset:0;z-index:90;background:var(--bg,#fff);color:var(--text,#111);overflow:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(24px + env(safe-area-inset-bottom,0px))');
    bg.setAttribute('role','dialog');bg.setAttribute('aria-label','Weekly challenge');
    var x=el('button','Close');x.className='chip';x.onclick=function(){bg.remove()};
    var body=el('div','Loading\u2026','max-width:560px;margin:12px auto 0');
    bg.appendChild(x);bg.appendChild(body);document.body.appendChild(bg);
    function draw(d){
      body.textContent='';
      body.appendChild(el('h2','Weekly challenge'));
      body.appendChild(el('p','Win and get one premium course for free. Choose the task for the course you want, then send your PDF (up to 4 MB) before '+new Date(d.ends).toLocaleString()+'.'));
      if(d.result)body.appendChild(el('p',resultText(d.result),'font-weight:700'));
      d.tasks.forEach(function(t,i){
        var c=el('div','','border:1px solid var(--line,#ccc);border-radius:16px;padding:14px;margin-top:12px');
        c.appendChild(el('b','Win '+t.course));c.appendChild(el('p',t.q,'line-height:1.5'));
        var f=el('input');f.type='file';f.accept='application/pdf';f.setAttribute('aria-label','PDF answer for '+t.course);
        var msg=el('p',d.sent.indexOf(i)>-1?'Sent to the admin. This is the course you are entering for.':'','margin:8px 0');
        var b=el('button','Send answer for this course');b.className='btn';
        b.onclick=function(){
          var file=f.files[0];
          if(!file){msg.textContent='Choose your PDF first.';return}
          if(file.size>4e6){msg.textContent='That PDF is over 4 MB.';return}
          b.disabled=true;msg.textContent='Uploading\u2026';
          var rd=new FileReader();
          rd.onload=function(){wapi('/api/weekly/submit',{week:d.week,task:i,name:file.name,data:rd.result}).then(function(n){d=n;draw(d)}).catch(function(e){msg.textContent=e.message;b.disabled=false})};
          rd.onerror=function(){msg.textContent='Could not read that file.';b.disabled=false};
          rd.readAsDataURL(file);
        };
        c.appendChild(f);c.appendChild(msg);c.appendChild(b);body.appendChild(c);
      });
    }
    wapi('/api/weekly').then(draw).catch(function(e){body.textContent=e.message});
  }
  var CSS='.wkc{position:relative;border-radius:22px;padding:12px 14px;background:#fdfcff;color:#41386b;box-shadow:0 6px 22px #5b21b626}'+
    '.wkc .wkk{display:inline-flex;align-items:center;gap:7px;background:#6431c4;color:#fff;border-radius:99px;padding:4px 11px;font-size:12px;font-weight:700}'+
    '.wkc h2{margin:8px 0 2px;width:72%;color:#101747;font-size:clamp(17px,5vw,21px);line-height:1.2;font-weight:800}'+
    '.wkc .wkl{display:block;width:46%;height:4px;margin:6px 0 10px;border-radius:9px;background:#fdc43f;transform:rotate(-1deg)}'+
    '.wkc p{margin:0 0 10px;font-size:13px;line-height:1.5}'+
    '.wkc .wka{position:absolute;right:6px;top:6px;width:24%;max-width:110px;animation:wkfloat 3s ease-in-out infinite}'+
    '.wkc .wks{animation:wktwinkle 1.6s ease-in-out infinite}'+
    '.wkc .wkf{display:flex;background:#eee7fd;border-radius:14px;margin:14px 0 10px;padding:10px 4px;font-size:13px;line-height:1.35}'+
    '.wkc .wkf div{flex:1;display:flex;align-items:center;justify-content:center;gap:8px}.wkc .wkf div+div{border-left:1px solid #b9a3ea}.wkc .wkf b{display:block;color:#3c1690}.wkc .wkf i{font-style:normal;font-size:22px;color:#fdbb2d}'+
    '.wkc button{width:100%;border:0;border-radius:99px;padding:10px;background:#5f22bd;color:#fff;font-weight:700;font-size:14px;cursor:pointer}'+
    '@keyframes wkfloat{50%{transform:translateY(-6px)}}@keyframes wktwinkle{50%{opacity:.25}}'+
    '@media(prefers-reduced-motion:reduce){.wkc .wka,.wkc .wks{animation:none}}';
  document.head.appendChild(el('style',CSS));
  var ART='<svg viewBox="0 0 200 210" aria-hidden="true" class="wka">'+
    '<ellipse cx="105" cy="115" rx="95" ry="62" fill="#e6dcfc"/>'+
    '<g stroke="#fdc43f" stroke-width="6" stroke-linecap="round"><path d="M30 28l18 14M70 8l7 22M145 10l-10 22M184 42l-18 12"/></g>'+
    '<g fill="#fdc43f" class="wks"><path d="M28 72l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM176 98l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/></g>'+
    '<rect x="24" y="166" width="156" height="32" rx="6" fill="#2a6fd0"/><path d="M118 172h62v20h-62z" fill="#fdeedd"/>'+
    '<rect x="40" y="137" width="128" height="30" rx="6" fill="#5b26ad"/><path d="M110 143h58v18h-58z" fill="#fdeedd"/>'+
    '<path d="M66 58c-28-4-24 44 16 46M140 58c28-4 24 44-16 46" fill="none" stroke="#f7a81b" stroke-width="9"/>'+
    '<path d="M62 42h82c0 45-14 70-33 76l3 15h12v10H80v-10h12l3-15C76 112 62 87 62 42z" fill="#fdbb2d"/>'+
    '<path d="M103 58l6 13 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#f0930f"/></svg>';
  function weekText(){
    var d=new Date(),m=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-(d.getUTCDay()+6)%7)),
      f=function(x){return x.toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})};
    return f(m)+' \u2013 '+f(new Date(+m+6*864e5));
  }
  window.weeklyCard=function(){
    var c=el('section');c.className='wkc';c.setAttribute('aria-label','Weekly challenge');
    c.innerHTML='<span class="wkk">\uD83C\uDFC6 Weekly Challenge</span>'+ART+
      '<h2>Win a free premium course</h2><p>'+weekText()+' \u00b7 One practical task</p>'+
      '<button type="button">Accept Challenge \u203a</button>';
    c.querySelector('button').onclick=open;
    wapi('/api/weekly').then(function(d){
      if(!d.result)return;
      var m=el('p',resultText(d.result),'margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#eee7fd;color:#3c1690;font-weight:700');
      m.setAttribute('role','status');c.appendChild(m);
    }).catch(function(){});
    return c;
  };
})();
