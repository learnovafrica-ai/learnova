/* learnOVA career boost.
   - Every topic EXCEPT the last one in a level (or the last one in a free course) gets an "About this topic" card
     built from that topic's own text, so it differs on every topic.
   - The LAST topic of each level (and of each free course) gets the full career panel:
     About this field, jobs you can aim for, how you can make money, where this level takes you.
   Career data lives in career-data-1..4.js (window.CB). Loaded after the main script. */
(function(){
  var CB=window.CB||{};
  function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function pick(arr,start,n){var out=[];for(var k=0;k<n&&k<arr.length;k++)out.push(arr[(start+k)%arr.length]);return out}
  function sentences(t){return String(t||'').replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean)}
  function clip(t,n){t=String(t||'');return t.length>n?t.slice(0,n-1).replace(/[\s,;:]+\S*$/,'')+'...':t}
  var BOX='background:var(--card);border-radius:16px;padding:14px 16px;margin:0 0 12px;border-left:4px solid #0a78cc';

  /* Full career panel: only for the last topic of a level / free course. */
  function panel(id,lv,li){
    var d=CB[id];if(!d)return '';
    var n=d.j.length,jobs=pick(d.j,(lv*3+li*2)%n,3),earn=pick(d.e,(lv*2+li*3)%d.e.length,3);
    var i0=lv%d.o.length;
    return '<div class="career-panel" style="'+BOX+'">'
      +'<b>About this field</b><div style="margin:4px 0 10px">'+esc(d.o[i0])+(d.o.length>1?' <span class="mute">'+esc(d.o[(i0+1)%d.o.length])+'</span>':'')+'</div>'
      +'<b>Jobs you can aim for</b><ul style="margin:4px 0 10px;padding-left:18px">'+jobs.map(function(j){return '<li><b>'+esc(j[0])+'</b>: '+esc(j[1])+'</li>'}).join('')+'</ul>'
      +'<b>How you can make money</b><ul style="margin:4px 0 10px;padding-left:18px">'+earn.map(function(e){return '<li><b>'+esc(e[0])+'</b>: '+esc(e[1])+'</li>'}).join('')+'</ul>'
      +'<b>Where this level takes you</b><div style="margin-top:4px">'+esc(d.l[lv%d.l.length])+'</div>'
      +'<div class="mute" style="margin-top:10px;font-size:12px">Earnings are never guaranteed. They depend on your skill, effort, location and demand. Jobs in regulated fields need recognised training and licences.</div></div>';
  }

  /* Topic card: built from the topic's own text, so it is different on every topic. */
  function brief(title,text,pos,total,nextTitle,where){
    var body=String(text||'').replace(/^@/,'').trim(),colon=body.indexOf(': ');
    if(colon>2&&colon<=70){title=title||body.slice(0,colon);body=body.slice(colon+2)}
    body=body.replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/^\s*(The basics|Your task)\s*/,'').replace(/\s+/g,' ').trim();
    var sn=sentences(body),first=sn[0]||'',more=sn.length>1?sn[1]:'';
    var h='<div class="career-panel topic-panel" style="'+BOX+'"><b>About this topic'+(title?': '+esc(clip(title,60)):'')+'</b>'
      +(first?'<div style="margin:4px 0 8px">'+esc(clip(first,220))+(more?' <span class="mute">'+esc(clip(more,160))+'</span>':'')+'</div>':'');
    h+='<div class="mute" style="font-size:13px">Topic '+pos+' of '+total+(where?' in '+esc(where):'')+(nextTitle?'. Next: '+esc(clip(nextTitle,50)):'')+'. Careers and earning options for this field appear on the last topic.</div></div>';
    return h;
  }
  function titleOf(s){var b=String(s||'').replace(/^@/,''),c=b.indexOf(': ');return c>2&&c<=70?b.slice(0,c):(typeof tt==='function'?tt(s):clip(b.split(/[.:]/)[0],46))}

  function colonTitle(s){var b=String(s||'').replace(/^@/,''),c=b.indexOf(': ');return c>2&&c<=70?b.slice(0,c):''}

  window.careerPanel=panel;
  window.topicBrief=brief;

  /* Paid courses: topics are strings in D[id][level]; items containing "|" are test questions. */
  if(typeof extra==='function'){
    var extraBase=extra;
    extra=function(s){
      var base=extraBase(s);
      if(!s||typeof cur==='undefined'||!cur||typeof D==='undefined'||!D[cur.id])return base;
      var lv=cur.lv||0,li=cur.li||0,L=(D[cur.id][lv]||[]).filter(function(x){return x.indexOf('|')<0});
      var last=li>=L.length-1,card;
      if(last)card=panel(cur.id,lv,li);
      else if(s[0]==='@')return base;
      else card=brief(colonTitle(s),s,li+1,L.length,titleOf(L[li+1]||''),(typeof LV!=='undefined'?LV[lv]+' level':''));
      var k=base.indexOf('<textarea');
      return k<0?base+card:base.slice(0,k)+card+base.slice(k);
    };
  }

  /* Free courses: only the last topic shows the career panel. */
  if(typeof drawF==='function'){
    var drawFBase=drawF;
    drawF=function(){
      drawFBase();
      if(typeof fcur==='undefined'||!fcur||fcur.i===null)return;
      var box=document.getElementById('fplayer'),l=box&&box.querySelector('.lesson');if(!l)return;
      var c=(typeof FREE!=='undefined'?FREE:[]).filter(function(x){return x.id===fcur.id})[0];if(!c)return;
      var t=c.topics[fcur.i],last=fcur.i>=c.topics.length-1;
      var card=last?panel(fcur.id,0,fcur.i):brief(t.t,t.x,fcur.i+1,c.topics.length,c.topics[fcur.i+1]&&c.topics[fcur.i+1].t,'this course');
      l.insertAdjacentHTML('afterend',card);
    };
  }
})();
