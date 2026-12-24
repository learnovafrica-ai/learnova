/* learnOVA topic explainer.
   Adds, inside a lesson, a textbook-style labelled diagram (like the Save My Exams figures)
   plus a short "understand it" guide that follows parts of the 20-dimension method:
   definition, purpose, why it matters, how it works, components, types, 3 examples, how to use it, risks.

   Content lives in topic-explainer-data.js (window.TX). A topic is matched by course id and the
   words before the first colon, for example  '12|Phishing:'  . Topics with no entry are unchanged.
   Figures are small functions in window.TXF that return an SVG string. */
(function(){
  var TX=window.TX||{},TXF=window.TXF={};
  function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

  /* ---------- tiny SVG toolkit, drawn in the style of a revision-guide figure ---------- */
  var INK='#13223c',GREY='#8697ae',TAGBG='#f3f3f3',CY='#e6e6e6',CYS='#b0bbca',GR='#8fd3a0',GRS='#4a9a62',YE='#fff44f',YES='#8697ae',RD='#d7192d',BL='#d65e19';
  var FONT='font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif"';
  function lines(x,y,arr,o){
    o=o||{};var fs=o.fs||10,lh=o.lh||fs+3,a=o.a||'middle',c=o.c||INK,w=o.w||700;
    arr=[].concat(arr);var y0=y-(arr.length-1)*lh/2+fs*0.35;
    return '<text x="'+x+'" text-anchor="'+a+'" fill="'+c+'" font-size="'+fs+'" font-weight="'+w+'" '+FONT+'>'+arr.map(function(t,i){return '<tspan x="'+x+'" y="'+(y0+i*lh).toFixed(1)+'">'+esc(t)+'</tspan>'}).join('')+'</text>';
  }
  function box(x,y,w,h,txt,fill,stroke,o){o=o||{};
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(o.rx==null?6:o.rx)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(o.sw||1.2)+'"/>'+(txt?lines(x+w/2,y+h/2,txt,o):'');
  }
  function circ(cx,cy,r,txt,fill,stroke,o){o=o||{};
    return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+(stroke||'#445266')+'" stroke-width="'+(o.sw||1.4)+'"/>'+(txt?lines(cx,cy,txt,o):'');
  }
  function burst(cx,cy,r,txt,o){var p=[],n=12;for(var i=0;i<n*2;i++){var rr=i%2?r*0.68:r,an=Math.PI*i/n;p.push((cx+rr*Math.cos(an)).toFixed(1)+','+(cy+rr*Math.sin(an)).toFixed(1))}
    return '<polygon points="'+p.join(' ')+'" fill="'+YE+'" stroke="#e0a800" stroke-width="1.4"/>'+(txt?lines(cx,cy,txt,o):'');}
  /* label tag, optionally with a leader line from its dot to a target point */
  function tag(x,y,w,txt,to,o){o=o||{};var arr=[].concat(txt),h=arr.length*12+9,s='';
    if(to){var sx=o.from?o.from[0]:x,sy=o.from?o.from[1]:y+h/2;s+='<path d="M'+sx+' '+sy+' L'+to[0]+' '+to[1]+'" fill="none" stroke="#52637a" stroke-width="1"/>'+'<circle cx="'+sx+'" cy="'+sy+'" r="2.6" fill="#fff" stroke="#445266" stroke-width="1"/>'}
    return s+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2.5" fill="'+(o.fill||TAGBG)+'" stroke="'+(o.stroke||'#264377')+'" stroke-width="1"/>'+lines(x+w/2,y+h/2,arr,{fs:o.fs||8.6,lh:11,w:600,c:o.c||INK});
  }
  function arrow(d,col,o){o=o||{};var id={g:'mg',r:'mr',b:'mb',y:'my',k:'mk'}[o.m||'g'];
    return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(o.w||4)+'" stroke-linecap="round" stroke-linejoin="round"'+(o.dash?' stroke-dasharray="'+o.dash+'"':'')+' marker-end="url(#'+id+')"/>';
  }
  /* stage header: a tag with a bracket hanging under it, spanning x1..x2 */
  function stage(x1,x2,y,label){var cx=(x1+x2)/2,w=Math.max(label.length*6.1+16,90);
    return '<path d="M'+x1+' '+(y+34)+' L'+x1+' '+(y+26)+' L'+x2+' '+(y+26)+' L'+x2+' '+(y+34)+' M'+cx+' '+(y+20)+' L'+cx+' '+(y+26)+'" fill="none" stroke="#264377" stroke-width="1"/>'
      +'<rect x="'+(cx-w/2)+'" y="'+y+'" width="'+w+'" height="20" rx="2" fill="'+TAGBG+'" stroke="#264377"/>'+lines(cx,y+10,label,{fs:9,w:700});
  }
  function svg(w,h,body,label){
    var mk=function(id,c){return '<marker id="'+id+'" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="'+c+'"/></marker>'};
    return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label||'Diagram')+'" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto"><defs>'+mk('mg','#5fbf84')+mk('mr',RD)+mk('mb','#bc571b')+mk('my','#e3b800')+mk('mk','#445266')+'</defs><rect width="'+w+'" height="'+h+'" fill="#fff"/>'+body+'</svg>';
  }
  window.TXK={lines:lines,box:box,circ:circ,burst:burst,tag:tag,arrow:arrow,stage:stage,svg:svg,C:{INK:INK,CY:CY,CYS:CYS,GR:GR,GRS:GRS,YE:YE,YES:YES,RD:RD,BL:BL,TAGBG:TAGBG}};

  /* ---------- figures ---------- */
  TXF.phish=function(){
    var b='';
    b+=stage(14,170,6,'STAGE 1: THE BAIT')+stage(190,346,6,'STAGE 2: YOUR DEFENCE');
    b+='<rect x="12" y="66" width="336" height="250" rx="70" fill="'+CY+'" stroke="'+CYS+'" stroke-width="6"/>';
    b+=circ(76,84,25,['ATTACKER'],RD,'#8c0f1c',{c:'#fff',fs:8.4});
    b+='<path d="M76 110 L68 120 L84 130 L72 140 L78 150" fill="none" stroke="#f2c200" stroke-width="3.4" stroke-linejoin="round" marker-end="url(#my)"/>';
    b+=box(22,156,118,46,['FAKE EMAIL','OR TEXT MESSAGE'],YE,YES,{fs:9});
    b+=box(190,100,152,116,null,GR,GRS,{rx:10});
    b+=lines(266,118,['YOUR 4 QUICK CHECKS'],{fs:9.4});
    ['1  WHO SENT IT?','2  WHERE DOES THE LINK GO?','3  IS IT URGENT OR SCARY?','4  CAN I ASK ANOTHER WAY?'].forEach(function(t,i){b+=box(198,128+i*20,136,17,null,'#e9fbee','#6fb286',{rx:8})+lines(266,136.5+i*20,[t],{fs:7.7,w:700})});
    b+=arrow('M142 178 L186 168',"#5fbf84",{m:'g',w:5});
    b+=box(196,252,92,38,['DELETE AND','REPORT IT'],'#dfdfdf',BL,{fs:8.8});
    b+=arrow('M266 218 L250 248','#5fbf84',{m:'g',w:5});
    b+=circ(318,262,26,['DETAILS','STOLEN'],RD,'#8c0f1c',{c:'#fff',fs:8.2});
    b+=arrow('M128 204 C130 334, 240 336, 296 285',RD,{m:'r',w:3.4,dash:'7 5'});
    b+=tag(28,226,88,['URGENCY IS A','RED FLAG'],[60,203],{from:[60,226]});
    b+=tag(138,296,84,['IF YOU CLICK','AND TYPE'],null,{fill:'#ffe3e3',stroke:RD});
    return svg(360,336,b,'Phishing: the bait, the four quick checks, and what happens if you click');
  };

  TXF.cash=function(){
    var b='';
    b+=stage(14,112,6,'MONEY IN')+stage(248,346,6,'MONEY OUT');
    b+='<rect x="12" y="62" width="336" height="150" rx="60" fill="'+CY+'" stroke="'+CYS+'" stroke-width="6"/>';
    [['SALARY',76],['SALES',108],['GIFTS',140]].forEach(function(r){b+=box(24,r[1],78,24,[r[0]],YE,YES,{fs:9})+arrow('M104 '+(r[1]+12)+' L128 '+(r[1]+12+(r[1]<108?10:(r[1]>108?-10:0))),'#5fbf84',{m:'g',w:3.2})});
    b+=box(130,84,100,70,['YOUR WALLET','THIS WEEK'],GR,GRS,{fs:9.4,rx:12});
    [['RENT',76],['FOOD',108],['AIRTIME',140]].forEach(function(r){b+=box(258,r[1],78,24,[r[0]],'#ffd9d9',RD,{fs:9})+arrow('M232 '+(r[1]<108?102:(r[1]>108?136:119))+' L254 '+(r[1]+12),RD,{m:'r',w:3})});
    b+=tag(24,172,100,['EVERY SOURCE','COUNTS'],null);
    b+=tag(226,172,112,['FIXED: RENT','VARIABLE: FOOD, AIRTIME'],null);
    b+=box(70,230,220,30,['MONEY IN  -  MONEY OUT  =  CASH FLOW'],'#fff','#264377',{fs:9.4,rx:4,sw:1.4});
    b+=arrow('M110 262 L74 292','#5fbf84',{m:'g',w:4});
    b+=arrow('M180 262 L180 292',GREY,{m:'k',w:4});
    b+=arrow('M250 262 L286 292',RD,{m:'r',w:4});
    b+=box(18,294,106,44,['POSITIVE','SAVE THE REST'],'#dfdfdf',BL,{fs:8.8});
    b+=box(132,294,96,44,['ZERO','BREAK EVEN'],'#eee',GREY,{fs:8.8});
    b+=box(236,294,106,44,['NEGATIVE','DEBT RISK'],'#ffd9d9',RD,{fs:8.8});
    return svg(360,350,b,'Cash flow: money in, money out, and the three possible results');
  };

  TXF.copy=function(){
    var b='',cols=[40,110,180,250],cw=70,rh=28,top=78;
    b+=stage(14,170,6,'STEP 1: WRITE ONCE')+stage(190,346,6,'STEP 2: DRAG DOWN');
    ['A','B','C','D'].forEach(function(c,i){b+=box(cols[i],58,cw,16,[c],'#e5e5e5','#8596ad',{fs:8.6,rx:0,sw:.8})});
    var data=[['ITEM','QTY','PRICE','TOTAL'],['Pens','3','2'],['Books','2','5'],['Bags','1','8'],['Caps','4','3']];
    for(var r=0;r<5;r++){
      b+=box(14,top+r*rh,26,rh,[String(r+1)],'#e5e5e5','#8596ad',{fs:8.6,rx:0,sw:.8});
      for(var c=0;c<4;c++){
        var t=data[r][c],fill='#fff',txt=t?[t]:null;
        if(r===0)fill='#f2f2f2';
        if(c===3&&r>0){fill=r===1?YE:'#d4f5e0';txt=['=B'+(r+1)+'*C'+(r+1)]}
        b+=box(cols[c],top+r*rh,cw,rh,txt,fill,r===1&&c===3?'#264377':'#99a7bb',{fs:r===0?8.6:9,rx:0,sw:r===1&&c===3?2:.8,w:r===0?800:600});
      }
    }
    b+='<rect x="'+(cols[3]+cw-5)+'" y="'+(top+rh-5)+'" width="9" height="9" fill="#17a34a" stroke="#fff" stroke-width="1.2"/>';
    b+=arrow('M'+(cols[3]+cw-1)+' '+(top+rh+6)+' L'+(cols[3]+cw-1)+' '+(top+5*rh-2),'#5fbf84',{m:'g',w:4});
    b+=tag(40,238,104,['FORMULA CELL'],[cols[3]+8,top+rh+rh/2],{from:[144,246]});
    b+=tag(224,238,118,['FILL HANDLE:','DRAG IT DOWN'],[cols[3]+cw-1,top+rh+4],{from:[283,238]});
    b+=lines(180,292,['EACH COPY SHIFTS ONE ROW'],{fs:8.6,c:'#ab4e11'});
    ['B2*C2','B3*C3','B4*C4','B5*C5'].forEach(function(t,i){b+=box(16+i*86,304,68,24,[t],'#dfdfdf',BL,{fs:8.6})+(i<3?arrow('M'+(86+i*86)+' 316 L'+(100+i*86)+' 316','#bc571b',{m:'b',w:3}):'')});
    b+=tag(60,342,240,['TO STOP A REFERENCE MOVING, LOCK IT: $B$2'],null,{fill:'#ffe3e3',stroke:RD});
    return svg(360,372,b,'Copying a formula down a column: relative references shift one row each time');
  };

  /* ---------- the guide text under the figure ---------- */
  var CSS='.tx{margin:0 0 12px}.tx-fig{border-radius:16px;overflow:hidden;border:1px solid var(--line);background:#fff}.tx-cap{font-size:12px;color:var(--mute);margin:6px 4px 10px}'
   +'.tx-card{background:var(--card);border-radius:16px;padding:14px 16px;margin:0 0 10px;border-left:4px solid #ab4e11}.tx-card h4{margin:0 0 8px;font-size:15px}'
   +'.tx-row{margin:0 0 9px;font-size:14px;line-height:1.5}.tx-row:last-child{margin-bottom:0}.tx-k{display:inline-block;font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#fff;background:#ab4e11;border-radius:999px;padding:2px 9px;margin-bottom:3px}'
   +'.tx-row ul,.tx-row ol{margin:3px 0 0;padding-left:20px}.tx-row li{margin:2px 0}'
   +'.tx-ex{display:flex;gap:10px;margin:0 0 10px;font-size:14px;line-height:1.45}.tx-ex:last-child{margin-bottom:0}.tx-n{flex:none;width:24px;height:24px;border-radius:50%;background:#f59e0b;color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;margin-top:1px}.tx-ex b{display:block}'
   +'.tx-in{margin:10px 0 8px;padding-top:10px;border-top:1px solid var(--line)}.tx-in>b{display:block;margin-bottom:6px}.tx-in .tx-ex{font-size:13.5px;margin-bottom:8px}.tx-in .tx-n{width:22px;height:22px;font-size:12px}.tx-risk .tx-k{background:#d7192d}.tx-use .tx-k{background:#17a34a}.tx-ex-card{border-left-color:#f59e0b}';
  function inject(){if(document.getElementById('txcss'))return;var s=document.createElement('style');s.id='txcss';s.textContent=CSS;document.head.appendChild(s)}
  function val(v,ordered){var t=ordered?'ol':'ul';return '<'+t+'>'+v.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</'+t+'>'}
  function row(k,v,cls,ordered){return '<div class="tx-row '+(cls||'')+'"><span class="tx-k">'+esc(k)+'</span><div>'+(Array.isArray(v)?val(v,ordered):esc(v))+'</div></div>'}
  function render(d){
    inject();
    var h='<div class="tx" data-tx="1">';
    if(d.fig&&TXF[d.fig])h+='<div class="tx-fig">'+TXF[d.fig]()+'</div><div class="tx-cap">Figure: '+esc(d.cap||d.title)+'</div>';
    h+='<div class="tx-card"><h4>Understand it: '+esc(d.title)+'</h4>';
    (d.rows||[]).forEach(function(r){h+=row(r[0],r[1],'',r[2]==='ol')});
    h+='</div>';
    if(d.ex&&d.ex.length){h+='<div class="tx-card tx-ex-card"><h4>3 examples</h4>'+d.ex.map(function(e,i){return '<div class="tx-ex"><span class="tx-n">'+(i+1)+'</span><div><b>'+esc(e[0])+'</b>'+esc(e[1])+'</div></div>'}).join('')+'</div>'}
    if(d.use||d.risk){h+='<div class="tx-card">';if(d.use)h+=row('How to use it',d.use,'tx-use',true);if(d.risk)h+=row('Watch out for',d.risk,'tx-risk');h+='</div>'}
    return h+'</div>';
  }
  function renderEx(ex){inject();return '<div class="tx" data-tx="1"><div class="tx-card tx-ex-card"><h4>3 practical examples</h4>'+ex.map(function(e,i){return '<div class="tx-ex"><span class="tx-n">'+(i+1)+'</span><div><b>'+esc(e[0])+'</b>'+esc(e[1])+'</div></div>'}).join('')+'</div></div>'}
  window.txRender=render;

  function keyOf(s,id){s=String(s||'').replace(/^@/,'');var c=s.indexOf(':');return c>2&&c<=70?id+'|'+s.slice(0,c+1):''}
  function clip(t,n){t=String(t||'').trim();return t.length>n?t.slice(0,n-1).replace(/[\s,;:]+\S*$/,'')+'...':t}
  function dot(t){t=String(t||'').trim();return /[.!?]$/.test(t)?t:t+'.'}
  function lc(t){return t.charAt(0).toLowerCase()+t.slice(1)}
  /* Practical examples built from the course's own career data plus the topic's own sentences.
     Hand-written entries in TXE / TX replace these. */
  function autoEx(s,id,lv,li){
    var CBd=(window.CB||{})[id];if(!CBd||!CBd.j||!CBd.e)return null;
    var body=String(s).trim(),c=body.indexOf(': '),title=c>2&&c<=70?body.slice(0,c):'this topic';if(c>2&&c<=70)body=body.slice(c+2);
    var sn=body.replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(Boolean);if(!sn.length)return null;
    var a=sn[0],b=sn.length>1?sn[1]:'',z=sn.length>2?sn[2]:'';
    var n=lv*3+li,j=CBd.j[n%CBd.j.length],e=CBd.e[(n*2+1)%CBd.e.length];
    var ex1=['On the job: '+j[0],dot(j[1])+' From the lesson: "'+clip(dot(a),190)+'"'];
    var ex2=['To earn from it: '+e[0],dot(e[1])+' '+(b?'From the lesson: "'+clip(dot(b),170)+'"':'Everything here rests on '+title.toLowerCase()+'.')];
    var ex3=['Try it today','Choose one real situation from your own week and apply '+(c>2?'"'+title+'"':'this topic')+'. '+(z?'Start from the lesson: "'+clip(dot(z),150)+'" ':'')+'Write down what you did and what happened.'];
    return [ex1,ex2,ex3];
  }
  function exInner(list){return '<div class="tx-in"><b>3 practical examples</b>'+list.map(function(e,i){return '<div class="tx-ex"><span class="tx-n">'+(i+1)+'</span><div><b>'+esc(e[0])+'</b>'+esc(e[1])+'</div></div>'}).join('')+'</div>'}
  function putEx(out,list){
    var m='<div class="mute" style="font-size:13px">Topic ',k=out.indexOf(m);
    if(out.indexOf('topic-panel')>=0&&k>=0)return out.slice(0,k)+exInner(list)+out.slice(k);
    inject();var card='<div class="tx-card tx-ex-card"><h4>3 practical examples</h4>'+list.map(function(e,i){return '<div class="tx-ex"><span class="tx-n">'+(i+1)+'</span><div><b>'+esc(e[0])+'</b>'+esc(e[1])+'</div></div>'}).join('')+'</div>';
    var q=out.indexOf('<div class="career-panel');if(q<0)q=out.indexOf('<textarea');
    return q<0?out+card:out.slice(0,q)+card+out.slice(q);
  }

  if(typeof extra==='function'){
    var base=extra;
    extra=function(s){
      var out=base(s);
      try{
        if(!s||typeof cur==='undefined'||!cur)return out;
        inject();
        var kk=keyOf(s,cur.id),d=(window.TX||{})[kk],e=(window.TXE||{})[kk];
        if(d){
          var html=render(d),k=out.indexOf('<div class="career-panel');
          if(k<0)k=out.indexOf('<textarea');
          return k<0?out+html:out.slice(0,k)+html+out.slice(k);
        }
        if(s[0]==='@'||/^Example, /.test(s))return out;
        var list=e||autoEx(s,cur.id,cur.lv||0,cur.li||0);
        return list?putEx(out,list):out;
      }catch(err){return out}
    };
  }
})();
