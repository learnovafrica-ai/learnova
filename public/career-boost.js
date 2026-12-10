/* learnOVA career boost: adds a "Field, jobs and earning" panel to every topic of every course.
   Data lives in career-data-1..4.js (window.CB). Loaded after the main script. */
(function(){
  var CB=window.CB||{};
  function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function pick(arr,start,n){var out=[];for(var k=0;k<n&&k<arr.length;k++)out.push(arr[(start+k)%arr.length]);return out}
  function panel(id,lv,li){
    var d=CB[id];if(!d)return '';
    var n=d.j.length,jobs=pick(d.j,(lv*3+li*2)%n,3),earn=pick(d.e,(lv*2+li*3)%d.e.length,3);
    var i0=(li)%d.o.length;
    var h='<div class="career-panel" style="background:var(--card);border-radius:16px;padding:14px 16px;margin:0 0 12px;border-left:4px solid #0a78cc">'
      +'<b>About this field</b><div style="margin:4px 0 10px">'+esc(d.o[i0])+(d.o.length>1?' <span class="mute">'+esc(d.o[(i0+1)%d.o.length])+'</span>':'')+'</div>'
      +'<b>Jobs you can aim for</b><ul style="margin:4px 0 10px;padding-left:18px">'+jobs.map(function(j){return '<li><b>'+esc(j[0])+'</b>: '+esc(j[1])+'</li>'}).join('')+'</ul>'
      +'<b>How you can make money</b><ul style="margin:4px 0 10px;padding-left:18px">'+earn.map(function(e){return '<li><b>'+esc(e[0])+'</b>: '+esc(e[1])+'</li>'}).join('')+'</ul>'
      +'<b>Where this level takes you</b><div style="margin-top:4px">'+esc(d.l[lv%d.l.length])+'</div>'
      +'<div class="mute" style="margin-top:10px;font-size:12px">Earnings are never guaranteed. They depend on your skill, effort, location and demand. Jobs in regulated fields need recognised training and licences.</div></div>';
    return h;
  }
  window.careerPanel=panel;
  if(typeof extra==='function'){
    var extraBase=extra;
    extra=function(s){
      var base=extraBase(s);
      if(!s||s[0]==='@'||typeof cur==='undefined'||!cur)return base;
      var pn=panel(cur.id,cur.lv||0,cur.li||0),k=base.indexOf('<textarea');
      return k<0?base+pn:base.slice(0,k)+pn+base.slice(k);
    };
  }
  if(typeof drawF==='function'){
    var drawFBase=drawF;
    drawF=function(){
      drawFBase();
      if(typeof fcur==='undefined'||!fcur||fcur.i===null)return;
      var box=document.getElementById('fplayer'),l=box&&box.querySelector('.lesson');
      if(l)l.insertAdjacentHTML('afterend',panel(fcur.id,0,fcur.i)+'');
    };
  }
})();
