/* learnOVA E-books PDFs: turns every story and book into a small, well-set PDF with a designed cover.
   No images anywhere: the cover is drawn with vector shapes and type only. Uses LNPDF (pdf-lite.js) for text clean-up.
   LIBPDF.blob(item) -> Blob, LIBPDF.pal(cat) -> [bright, dark] */
(function(){
var W=419.53,H=595.28,MX=42,TOP=58,BOT=58,
PAL={'Folktale':['#f59e0b','#7c2d12'],'Mystery':['#f5b684','#1d355d'],'Sci-fi':['#da5d16','#0f1c31'],'Comedy':['#f472b6','#9a3412'],'Inspiring':['#34d399','#064e3b'],'Fantasy':['#c084fc','#3b0764'],'Moral tale':['#f87171','#7c2d12'],'Adventure':['#ed8844','#7c2d12'],'Money':['#4ade80','#14532d'],'Learning':['#e96e22','#ce5a17'],'Fiction':['#94a3b8','#1a2f52']};
/* Times widths (per 1000) for characters 32..126 */
var TR=[250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541],
TB=[250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520],
HB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
var FONT={r:['F1',TR],b:['F2',TB],h:['F3',HB]};
function cw(ch,f){var c=ch.charCodeAt(0),t=FONT[f][1];
  if(c>=32&&c<=126)return t[c-32];
  if(c===8216||c===8217)return 333;if(c===8220||c===8221)return f==='b'?500:444;if(c===8211)return 500;if(c===8212||c===8230)return 1000;if(c===8226)return 350;
  if(c>=192){var k=ch.normalize('NFD').charCodeAt(0);if(k>=32&&k<=126)return t[k-32]}
  return 500}
function tw(s,size,f,sp){var t=0;for(var i=0;i<s.length;i++)t+=cw(s.charAt(i),f);return t*size/1000+(sp||0)*s.length}
function wrap(s,size,f,maxW){var words=s.split(' '),L=[],cur='';
  words.forEach(function(w){if(!w)return;
    while(tw(w,size,f)>maxW){var k=w.length;while(k>1&&tw(w.slice(0,k),size,f)>maxW)k--;if(cur){L.push(cur);cur=''}L.push(w.slice(0,k));w=w.slice(k)}
    var t=cur?cur+' '+w:w;if(tw(t,size,f)<=maxW)cur=t;else{if(cur)L.push(cur);cur=w}});
  if(cur)L.push(cur);return L}
function rgb(h){h=h.replace('#','');return [0,2,4].map(function(i){return (parseInt(h.substr(i,2),16)/255).toFixed(3)}).join(' ')}
function mix(a,b,t){a=a.replace('#','');b=b.replace('#','');var o='#';for(var i=0;i<3;i++){var x=parseInt(a.substr(i*2,2),16),y=parseInt(b.substr(i*2,2),16),v=Math.round(x+(y-x)*t);o+=('0'+v.toString(16)).slice(-2)}return o}
function n2(n){return (Math.round(n*100)/100).toString()}
function hash(t){var h=7;for(var k=0;k<t.length;k++)h=(h*31+t.charCodeAt(k))>>>0;return h}
function cl(s){return LNPDF.clean(s)}
function chT(t){return String(t||'').replace(/^Chapter\s+\d+\s*[:.\-\u2013\u2014]\s*/i,'')}

function build(item){
  var pal=PAL[item.cat]||['#e96e22','#ce5a17'],c0=pal[0],c1=pal[1],isB=item.kind==='book',title=cl(item.t),h=hash(item.id+item.t),
      pages=[],pg=null,y=0,hasFoot=[],NOTE='';
  function add(foot){pg=[];pages.push(pg);hasFoot.push(foot!==false);y=H-TOP}
  function fill(c){pg.push(rgb(c)+' rg')}
  function rect(x,yy,w,hh,c){fill(c);pg.push(n2(x)+' '+n2(yy)+' '+n2(w)+' '+n2(hh)+' re f')}
  function alpha(g){pg.push('/G'+g+' gs')}
  function circle(cx,cy,r,c,a){var k=.5523*r;pg.push('q');if(a)alpha(a);fill(c);
    pg.push(n2(cx+r)+' '+n2(cy)+' m '+n2(cx+r)+' '+n2(cy+k)+' '+n2(cx+k)+' '+n2(cy+r)+' '+n2(cx)+' '+n2(cy+r)+' c '+n2(cx-k)+' '+n2(cy+r)+' '+n2(cx-r)+' '+n2(cy+k)+' '+n2(cx-r)+' '+n2(cy)+' c '+n2(cx-r)+' '+n2(cy-k)+' '+n2(cx-k)+' '+n2(cy-r)+' '+n2(cx)+' '+n2(cy-r)+' c '+n2(cx+k)+' '+n2(cy-r)+' '+n2(cx+r)+' '+n2(cy-k)+' '+n2(cx+r)+' '+n2(cy)+' c f Q')}
  function poly(pts,c,a){pg.push('q');if(a)alpha(a);fill(c);pts.forEach(function(p,i){pg.push(n2(p[0])+' '+n2(p[1])+(i?' l':' m'))});pg.push('h f Q')}
  function rrect(x,yy,w,hh,c){var r=hh/2;rect(x+r,yy,w-hh,hh,c);circle(x+r,yy+r,r,c);circle(x+w-r,yy+r,r,c)}
  function text(x,yy,s,size,f,c,sp){pg.push('BT /'+FONT[f][0]+' '+n2(size)+' Tf '+rgb(c||'#182a4b')+' rg '+(sp?n2(sp)+' Tc ':'')+n2(x)+' '+n2(yy)+' Td '+LNPDF.hex(s)+' Tj '+(sp?'0 Tc ':'')+'ET')}
  function textC(cx,yy,s,size,f,c,sp){text(cx-tw(s,size,f,sp)/2+(sp?sp/2:0),yy,s,size,f,c,sp)}
  function need(hh){if(y-hh<BOT)add()}
  function para(s,o){o=o||{};var size=o.size||12,lead=size*1.52,f=o.f||'r',L=wrap(cl(s),size,f,W-2*MX-(o.ind||0));
    L.forEach(function(l,i){need(lead);text(MX+(o.ind||0),y-size,l,size,f,o.c||'#182b4c');y-=lead});y-=(o.gap==null?size*.7:o.gap)}

  /* ---------- cover: vector shapes and type only ---------- */
  add(false);
  rect(0,0,W,H,c1);
  var v=h%3;
  if(v===0){for(var k=6;k>=1;k--)circle(W-30,H-70,k*58,k%2?c0:c1,k%2?(k>3?1:2):3);circle(W-30,H-70,46,c0,4)}
  else if(v===1){for(var s=0;s<7;s++){var x0=-120+s*92;poly([[x0,H],[x0+46,H],[x0+46+330,H-330],[x0+330,H-330]],c0,s%2?1:2)}poly([[0,H-40],[W,H-250],[W,H],[0,H]],c0,3)}
  else{for(var gy=0;gy<9;gy++)for(var gx=0;gx<7;gx++){var d=Math.sqrt(Math.pow(gx-6,2)+Math.pow(gy-0,2));circle(36+gx*58,H-48-gy*54,Math.max(2,15-d*1.7),c0,d<3?4:2)}}
  poly([[0,0],[W,0],[W,420],[0,470]],mix(c1,'#000000',.45),0);
  rect(0,0,12,H,c0);
  var tag=(isB?'BOOK':'STORY');rrect(MX,H-92,tw(tag,10,'h',2.2)+30,24,'#ffffff');text(MX+15,H-84,tag,10,'h',c1,2.2);
  var fs=40,L;for(;fs>20;fs-=2){L=wrap(title,fs,'b',W-2*MX-10);if(L.length*fs*1.1<208&&L.every(function(l){return tw(l,fs,'b')<=W-2*MX-10}))break}
  L=wrap(title,fs,'b',W-2*MX-10);var ty=282+(L.length-1)*fs*1.1;
  rect(MX,ty+fs*1.05,54,5,c0);
  L.forEach(function(l,i){text(MX,ty-i*fs*1.1,l,fs,'b','#ffffff')});
  var by=ty-(L.length-1)*fs*1.1-34;
  var sub=cl(item.blurb||'');wrap(sub,12.5,'r',W-2*MX-20).slice(0,3).forEach(function(l,i){text(MX,by-i*17,l,12.5,'r',mix('#ffffff',c1,.12))});
  text(MX,64,cl((item.cat||'').toUpperCase()),9.5,'h','#ffffff',2.4);
  text(MX,46,cl(isB&&item.author&&!/learnova/i.test(item.author)?'by '+item.author:'learnOVA E-books'),10,'h',mix('#ffffff',c1,.35),.6);
  if(isB&&item.author&&!/learnova/i.test(item.author))text(W-MX-tw('learnOVA',10,'h',.6),46,'learnOVA',10,'h',c0,.6);

  /* ---------- reading pages ---------- */
  function opener(num,head,sub){
    add();y=H-TOP-8;
    if(num){text(MX,y-44,num,46,'b',c0);y-=62}
    var f=wrap(cl(head),24,'b',W-2*MX);f.forEach(function(l){text(MX,y-22,l,24,'b','#142440');y-=29});
    y-=4;rect(MX,y-4,46,3.5,c0);y-=24;
    if(sub){para(sub,{size:11,f:'h',c:'#627692',gap:14})}}
  if(!isB){
    add();y=H-TOP-8;
    var hh=wrap(title,26,'b',W-2*MX);hh.forEach(function(l){text(MX,y-24,l,26,'b','#142440');y-=31});
    y-=2;rect(MX,y-4,46,3.5,c0);y-=22;
    para((item.cat||'Story')+'  ·  '+(item.mins||5)+' min read',{size:10,f:'h',c:'#627692',gap:18});
    (item.body||[]).forEach(function(t){para(t)});
  }else{
    var tocPage=null;add();tocPage=pg;var tocFoot=pages.length-1;
    var starts=[];
    (item.chapters||[]).forEach(function(ch,i){opener(('0'+(i+1)).slice(-2),chT(ch.t),i===0?'':'');starts.push(pages.length);(ch.body||[]).forEach(function(t){para(t)})});
    /* contents page, written last so it knows where each chapter starts */
    var keep=pg,keepY=y;pg=tocPage;y=H-TOP-8;
    text(MX,y-26,'Contents',26,'b','#142440');y-=40;rect(MX,y,46,3.5,c0);y-=30;
    (item.chapters||[]).forEach(function(ch,i){
      var num=('0'+(i+1)).slice(-2),t=cl(chT(ch.t)),pn=String(starts[i]),room=W-2*MX-58-tw(pn,12,'h'),lines=wrap(t,13.5,'r',room);
      text(MX,y-13,num,13,'h',c0);lines.forEach(function(l,k){text(MX+34,y-13-k*17,l,13.5,'r','#182b4c')});
      text(W-MX-tw(pn,12,'h'),y-13,pn,12,'h','#627692');y-=lines.length*17+16;
      rect(MX+34,y+6,W-2*MX-34,.6,'#e6e6e6')});
    pg=keep;y=keepY;
  }
  /* closing flourish */
  need(90);y-=26;rect(W/2-24,y,48,2,c0);textC(W/2,y-24,'THE END',10,'h','#627692',3);textC(W/2,y-42,'learnOVA E-books',10,'h','#97a5b9',.6);

  /* ---------- assemble ---------- */
  var total=pages.length,out=[],offs=[],n=0,len=0;
  function obj(s){offs[++n]=len;var t=n+' 0 obj\n'+s+'\nendobj\n';out.push(t);len+=t.length}
  function raw(s){out.push(s);len+=s.length}
  if(item.img)pages[0]=['q '+n2(W)+' 0 0 '+n2(H)+' 0 0 cm /Cv Do Q']; // designed cover picture
  raw('%PDF-1.4\n');
  var kids=[];for(var i=0;i<total;i++)kids.push((11+i*2)+' 0 R');
  obj('<< /Type /Catalog /Pages 2 0 R >>');
  obj('<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+total+' >>');
  obj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>');
  obj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>');
  obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  obj('<< /Type /ExtGState /ca 0.07 >>');
  obj('<< /Type /ExtGState /ca 0.13 >>');
  obj('<< /Type /ExtGState /ca 0.22 >>');
  obj('<< /Title '+LNPDF.hex(title)+' /Author '+LNPDF.hex(cl(item.author||'learnOVA'))+' /Producer (learnOVA) /Creator (learnOVA) >>');
  /* object numbers: 1 catalog 2 pages 3-5 fonts 6-8 alphas 9 info, then page pairs from 10 */
  for(var p=0;p<total;p++){
    var c=pages[p].slice();
    if(hasFoot[p]){var num=String(p+1);
      c.push('BT /F3 8 Tf '+rgb('#8395ad')+' rg 1.4 Tc '+n2(W/2-tw(num,8,'h',1.4)/2)+' 32 Td '+LNPDF.hex(num)+' Tj 0 Tc ET');
      c.push('BT /F1 8.5 Tf '+rgb('#8395ad')+' rg '+n2(MX)+' 32 Td '+LNPDF.hex(title.length>46?title.slice(0,44)+'...':title)+' Tj ET');
      c.push(rgb('#ececec')+' rg '+n2(MX)+' 46 '+n2(W-2*MX)+' .7 re f')}
    var body=c.join('\n');
    obj('<< /Length '+body.length+' >>\nstream\n'+body+'\nendstream');
    obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+n2(W)+' '+n2(H)+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /ExtGState << /G1 6 0 R /G2 7 0 R /G3 8 0 R /G4 8 0 R >>'+(p===0&&item.img?' /XObject << /Cv '+(10+total*2)+' 0 R >>':'')+' >> /Contents '+(10+p*2)+' 0 R >>');
  }
  if(item.img){var bin='';for(var b=0;b<item.img.length;b+=8192)bin+=String.fromCharCode.apply(null,item.img.subarray(b,b+8192));
    obj('<< /Type /XObject /Subtype /Image /Width 600 /Height 850 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bin.length+' >>\nstream\n'+bin+'\nendstream')}
  var xr=len,x='xref\n0 '+(n+1)+'\n0000000000 65535 f \n';
  for(var k2=1;k2<=n;k2++)x+=('0000000000'+offs[k2]).slice(-10)+' 00000 n \n';
  raw(x+'trailer\n<< /Size '+(n+1)+' /Root 1 0 R /Info 9 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  var s=out.join(''),a=new Uint8Array(s.length);for(var q=0;q<s.length;q++)a[q]=s.charCodeAt(q)&255;
  return {blob:new Blob([a],{type:'application/pdf'}),pages:total}
}
window.LIBPDF={build:build,pal:function(c){return PAL[c]||['#e96e22','#ce5a17']}};
})();
