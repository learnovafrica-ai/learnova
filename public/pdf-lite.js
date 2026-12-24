/* learnOVA PDF writer: text, bullets, boxes and page numbers, no library needed, works offline.
   Usage: var d=LNPDF.doc({title:'...'});d.band(...);d.h2(...);d.p(...);d.bullet(...);d.save('file.pdf'); */
(function(){
var W=595.28,H=841.89,M=48,BOTTOM=60;
/* Helvetica widths (per 1000 units) for characters 32..126 */
var WN=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
var WB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
/* Windows-1252 bytes for the common non-Latin-1 punctuation */
var CP={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
var SUB={8594:'->',8592:'<-',8805:'>=',8804:'<=',8776:'~',10003:'-',10004:'-',8203:'',65039:'',160:' ',8201:' ',8202:' ',8239:' ',8722:'-',8260:'/'};
function clean(s){
  s=String(s==null?'':s).replace(/<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/[\r\n\t]+/g,' ').replace(/\s{2,}/g,' ');
  var out='';
  for(var i=0;i<s.length;i++){
    var c=s.charCodeAt(i);
    if(c>=0xD800&&c<=0xDBFF){i++;continue}                       /* emoji and other astral symbols: skip */
    if(c<32)continue;
    if(SUB[c]!==undefined){out+=SUB[c];continue}
    if(c<127||(c>=160&&c<=255)||CP[c]){out+=String.fromCharCode(c);continue}
    var n=String.fromCharCode(c).normalize('NFD').charAt(0);       /* accented letters outside Latin-1: use the plain letter */
    if(n&&n.charCodeAt(0)<127&&/[A-Za-z]/.test(n))out+=n;
  }
  return out;
}
function byte(ch){var c=ch.charCodeAt(0);return CP[c]!==undefined?CP[c]:(c<256?c:63)}
function hex(s){var h='';for(var i=0;i<s.length;i++){var b=byte(s.charAt(i));h+=(b<16?'0':'')+b.toString(16)}return '<'+h+'>'}
function cw(ch,bold){var c=ch.charCodeAt(0);if(c>=32&&c<=126)return (bold?WB:WN)[c-32];
  if(c>=192){var n=ch.normalize('NFD').charAt(0),k=n.charCodeAt(0);if(k>=32&&k<=126)return (bold?WB:WN)[k-32]}
  return bold?611:556}
function tw(s,size,bold){var t=0;for(var i=0;i<s.length;i++)t+=cw(s.charAt(i),bold);return t*size/1000}
function wrap(s,size,bold,maxW){
  var words=s.split(' '),lines=[],cur='';
  words.forEach(function(w){
    if(!w)return;
    while(tw(w,size,bold)>maxW){                                   /* a single very long word: break it */
      var k=w.length;while(k>1&&tw(w.slice(0,k),size,bold)>maxW)k--;
      if(cur){lines.push(cur);cur=''}
      lines.push(w.slice(0,k));w=w.slice(k);
    }
    var t=cur?cur+' '+w:w;
    if(tw(t,size,bold)<=maxW*0.985)cur=t;else{if(cur)lines.push(cur);cur=w}
  });
  if(cur)lines.push(cur);
  return lines;
}
function rgb(h){h=h.replace('#','');return [0,2,4].map(function(i){return (parseInt(h.substr(i,2),16)/255).toFixed(3)}).join(' ')}
function f2(n){return (Math.round(n*100)/100).toString()}

function doc(opt){
  opt=opt||{};
  var pages=[],pg=null,y=0;
  function newPage(){pg=[];pages.push(pg);y=H-M;}
  function need(h){if(!pg||y-h<BOTTOM)newPage()}
  function text(x,yy,s,size,bold,color){pg.push('BT /'+(bold?'F2':'F1')+' '+f2(size)+' Tf '+rgb(color||'#182a4b')+' rg '+f2(x)+' '+f2(yy)+' Td '+hex(s)+' Tj ET')}
  function rect(x,yy,w,h,color){pg.push(rgb(color)+' rg '+f2(x)+' '+f2(yy)+' '+f2(w)+' '+f2(h)+' re f')}
  var d={
    pageCount:function(){return pages.length},
    /* coloured title band at the top of the first page */
    band:function(brand,title,sub,color){
      need(0);var h=104;rect(0,H-h,W,h,color||'#ab4e11');
      text(M,H-34,clean(brand),12,true,'#eaeaea');
      var lines=wrap(clean(title),22,true,W-2*M);
      lines.slice(0,2).forEach(function(l,i){text(M,H-62-i*26,l,22,true,'#ffffff')});
      var off=lines.length>1?26:0;
      text(M,H-84-off+(off?-4:0),clean(sub),10.5,false,'#f2f2f2');
      y=H-h-(off?26:20)-8;
    },
    h2:function(s){need(40);y-=10;text(M,y-13,clean(s),14,true,'#d35c17');y-=18;pg.push(rgb('#e5e5e5')+' rg '+M+' '+f2(y-2)+' '+f2(W-2*M)+' 1.2 re f');y-=12},
    h3:function(s){var ls=wrap(clean(s),12,true,W-2*M);need(ls.length*16+10+46);y-=4;ls.forEach(function(l){text(M,y-12,l,12,true,'#142440');y-=16});y-=2},
    p:function(s,o){o=o||{};var size=o.size||10.5,ind=o.indent||0,lead=size*1.45,ls=wrap(clean(s),size,!!o.bold,W-2*M-ind);
      ls.forEach(function(l){need(lead);text(M+ind,y-size,l,size,!!o.bold,o.color);y-=lead});y-=(o.gap==null?4:o.gap)},
    bullet:function(s,o){o=o||{};var size=o.size||10.5,lead=size*1.45,ind=14,ls=wrap(clean(s),size,false,W-2*M-ind-4);
      ls.forEach(function(l,i){need(lead);if(i===0)rect(M+3,y-size*0.72,3.2,3.2,'#ab4e11');text(M+ind,y-size,l,size,false,o.color);y-=lead});y-=3},
    /* shaded box with a coloured left edge; lines are wrapped first so the box fits the text */
    note:function(label,s,o){o=o||{};var size=10.5,lead=size*1.45,pad=9,inner=W-2*M-2*pad-4,ls=wrap(clean(s),size,false,inner),
      hh=ls.length*lead+pad*2+(label?15:0),color=o.color||'#ab4e11',bg=o.bg||'#f6f6f6';
      if(hh>H-M-BOTTOM-20){ls=ls.slice(0,Math.floor((H-M-BOTTOM-60)/lead));hh=ls.length*lead+pad*2+(label?15:0)}
      need(hh+6);rect(M,y-hh,W-2*M,hh,bg);rect(M,y-hh,3.5,hh,color);
      var ty=y-pad;if(label){text(M+pad+4,ty-10,clean(label),9.5,true,color);ty-=15}
      ls.forEach(function(l){text(M+pad+4,ty-size,l,size,false);ty-=lead});y-=hh+8},
    gap:function(n){y-=n},
    build:function(){
      if(!pages.length)newPage();
      var total=pages.length,out=[],offs=[],n=0;
      function obj(s){offs[++n]=out.join('').length;out.push(n+' 0 obj\n'+s+'\nendobj\n');return n}
      out.push('%PDF-1.4\n');
      var pageIds=[];
      /* objects 1..5 fixed: catalog, pages, 2 fonts, info; page objects start at 6 */
      var pagesKids=[];for(var i=0;i<total;i++)pagesKids.push((6+i*2+1)+' 0 R');
      obj('<< /Type /Catalog /Pages 2 0 R >>');
      obj('<< /Type /Pages /Kids ['+pagesKids.join(' ')+'] /Count '+total+' >>');
      obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      obj('<< /Title '+hex(clean(opt.title||'learnOVA summary'))+' /Producer (learnOVA) /Creator (learnOVA) >>');
      for(var p=0;p<total;p++){
        var foot=[];
        var left=clean(opt.footer||'learnOVA'),right='Page '+(p+1)+' of '+total;
        foot.push(rgb('#e0e0e0')+' rg '+M+' 44 '+f2(W-2*M)+' 0.8 re f');
        foot.push('BT /F1 8.5 Tf '+rgb('#627692')+' rg '+M+' 31 Td '+hex(left)+' Tj ET');
        foot.push('BT /F1 8.5 Tf '+rgb('#627692')+' rg '+f2(W-M-tw(right,8.5,false))+' 31 Td '+hex(right)+' Tj ET');
        var content=pages[p].concat(foot).join('\n');
        var cid=obj('<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
        obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+f2(W)+' '+f2(H)+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+cid+' 0 R >>');
      }
      var body=out.join(''),xrefAt=body.length,x='xref\n0 '+(n+1)+'\n0000000000 65535 f \n';
      for(var k=1;k<=n;k++)x+=('0000000000'+offs[k]).slice(-10)+' 00000 n \n';
      return body+x+'trailer\n<< /Size '+(n+1)+' /Root 1 0 R /Info 5 0 R >>\nstartxref\n'+xrefAt+'\n%%EOF';
    },
    blob:function(){var s=d.build(),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return new Blob([a],{type:'application/pdf'})},
    save:function(name){var b=d.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}
  };
  return d;
}
window.LNPDF={doc:doc,clean:clean,hex:hex};
})();
