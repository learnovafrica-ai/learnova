/* learnOVA Library art: hand-built storybook illustrations drawn in code (SVG), no image files.
   A scene is a list of pieces drawn back to front: ['person', x, y, scale, {options}].
   Scenes for each story and book chapter live in library-scenes.js and are registered with LIBART.add(). */
(function(){
var W=600,H=340,N=0,ID='';
function rnd(seed){var s=(seed>>>0)||1;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function f(n){return Math.round(n*10)/10}
function c(x,y,r,fill,extra){return '<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+fill+'"'+(extra||'')+'/>'}
function el(x,y,rx,ry,fill,extra){return '<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(rx)+'" ry="'+f(ry)+'" fill="'+fill+'"'+(extra||'')+'/>'}
function rc(x,y,w,h,rx,fill,extra){return '<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" rx="'+f(rx||0)+'" fill="'+fill+'"'+(extra||'')+'/>'}
function ln(x1,y1,x2,y2,col,w,extra){return '<line x1="'+f(x1)+'" y1="'+f(y1)+'" x2="'+f(x2)+'" y2="'+f(y2)+'" stroke="'+col+'" stroke-width="'+(w||3)+'" stroke-linecap="round"'+(extra||'')+'/>'}
function pa(d,fill,extra){return '<path d="'+d+'" fill="'+fill+'"'+(extra||'')+'/>'}
function ps(d,col,w,extra){return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"'+(extra||'')+'/>'}
function tx(x,y,t,size,fill,extra){return '<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+(size||14)+'" fill="'+(fill||'#333')+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="700"'+(extra||'')+'>'+t+'</text>'}
function shade(h,k){h=h.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];var n=[0,2,4].map(function(i){return Math.max(0,Math.min(255,Math.round(parseInt(h.substr(i,2),16)*(1+k))))});return '#'+n.map(function(v){return (v<16?'0':'')+v.toString(16)}).join('')}

var SKIES={day:['#7ac7f4','#e2f5ff'],dawn:['#ffb38a','#fff0d2'],dusk:['#3f3a86','#f78d5e'],night:['#060a28','#2a3170'],storm:['#475467','#a3aebd'],space:['#02030c','#1b1856'],wall:['#f0dfc2','#f7ead4'],dim:['#2a2438','#4a3a52'],dry:['#9fd0ea','#fbe9c3']};

/* ---------- pieces ---------- */
var P={};
P.ground=function(o){return rc(-20,o.y,W+40,H,0,o.c)};
P.hill=function(o){
  var y=o.y,a=o.a||26,p=o.p||1,pts=[],i;for(i=0;i<=6;i++)pts.push([i*100,y+a*Math.sin(p*i*1.35+p)]);
  var d='M-20,'+H+' L-20,'+f(pts[0][1]);
  for(i=0;i<pts.length-1;i++)d+=' Q'+f(pts[i][0])+','+f(pts[i][1])+' '+f((pts[i][0]+pts[i+1][0])/2)+','+f((pts[i][1]+pts[i+1][1])/2);
  d+=' L'+(W+20)+','+f(pts[6][1])+' L'+(W+20)+','+H+'Z';return pa(d,o.c)};
P.floor=function(o){return rc(-20,o.y,W+40,H,0,o.c)+rc(-20,o.y,W+40,5,0,shade(o.c,-.18))};
P.sun=function(o){var r=o.r||30;return c(0,0,r*2.2,'#fff',' opacity=".18"')+c(0,0,r*1.5,'#fff',' opacity=".22"')+c(0,0,r,o.c||'#ffd23f')};
P.moon=function(o){var r=o.r||26;return c(0,0,r*2,'#fff',' opacity=".08"')+c(0,0,r,'#fdf6d8')+c(r*.3,-r*.2,r*.2,'#ece3bb')+c(-r*.35,r*.3,r*.14,'#ece3bb')};
P.stars=function(o){var g='',R=rnd(o.seed||7),n=o.n||40,i;for(i=0;i<n;i++){var x=R()*W,y=R()*(o.h||200),s=.8+R()*1.8;g+=c(x,y,s,'#fff',' opacity="'+f(.4+R()*.6)+'"')}return g};
P.cloud=function(o){var k=o.c||'#fff';return '<g opacity="'+(o.op||.95)+'">'+el(0,0,34,14,k)+c(-14,-10,14,k)+c(6,-16,18,k)+c(24,-6,12,k)+'</g>'};
P.rain=function(o){var g='',R=rnd(o.seed||3),i;for(i=0;i<(o.n||70);i++){var x=R()*W,y=R()*H;g+=ln(x,y,x-5,y+16,'#cfe8ff',1.6,' opacity=".7"')}return g};
P.tree=function(o){var k=o.c||'#3f8f4f';return rc(-5,-46,10,48,3,'#7a5230')+c(0,-62,30,k)+c(-20,-48,20,shade(k,-.08))+c(20,-48,20,shade(k,.06))+c(0,-78,18,shade(k,.1))};
P.acacia=function(o){var k=o.c||'#6b8e3a';return pa('M-4,2 L-2,-40 Q-12,-60 -26,-70 L-20,-72 Q-6,-62 0,-52 Q6,-62 20,-72 L26,-70 Q12,-58 4,-40 L6,2Z','#6b4423')+el(0,-78,52,13,k)+el(-18,-86,28,9,shade(k,.1))+el(22,-84,26,8,shade(k,-.06))};
P.palm=function(o){var g=pa('M-4,2 Q-8,-40 2,-82 L8,-82 Q0,-40 6,2Z','#8b5e34'),i;for(i=0;i<6;i++){var a=-160+i*28;g+=pa('M4,-82 Q'+f(4+Math.cos(a*Math.PI/180)*30)+','+f(-82+Math.sin(a*Math.PI/180)*30-14)+' '+f(4+Math.cos(a*Math.PI/180)*52)+','+f(-82+Math.sin(a*Math.PI/180)*34+12)+' Q'+f(4+Math.cos(a*Math.PI/180)*30)+','+f(-82+Math.sin(a*Math.PI/180)*30-2)+' 4,-82Z','#3c8c4a')}return g};
P.pine=function(o){var k=o.c||'#2f6f57';return rc(-4,-12,8,14,2,'#6b4423')+pa('M0,-84 L24,-28 L-24,-28Z',k)+pa('M0,-62 L30,-10 L-30,-10Z',shade(k,-.08))};
P.bush=function(o){var k=o.c||'#4a9a58';return c(-14,-8,14,k)+c(6,-12,17,shade(k,.08))+c(22,-6,12,shade(k,-.06))};
P.grass=function(o){var g='',i,k=o.c||'#5aa456';for(i=-3;i<=3;i++)g+=ps('M'+i*7+',0 Q'+(i*7+i*2)+',-10 '+(i*7+i*3)+',-'+(14+Math.abs(i)%2*6),k,2.2);return g};
P.hut=function(o){var w=o.c||'#c08457';return rc(-34,-46,68,48,6,w)+pa('M-46,-44 L0,-96 L46,-44 Q0,-36 -46,-44Z',o.roof||'#b8923f')+pa('M-30,-52 L0,-86 L30,-52',shade(o.roof||'#b8923f',-.15),' opacity=".4"')+pa('M-10,2 L-10,-26 Q0,-36 10,-26 L10,2Z','#5b3a22')};
P.house=function(o){var w=o.c||'#f2d6a2',rf=o.roof||'#b5533c';return rc(-44,-62,88,64,3,w)+pa('M-54,-60 L0,-102 L54,-60Z',rf)+rc(-12,-34,24,36,3,'#6b4423')+rc(-38,-48,20,18,2,'#bfe3f5')+rc(18,-48,20,18,2,'#bfe3f5')+ln(-28,-48,-28,-30,w,2)+ln(28,-48,28,-30,w,2)};
P.well=function(o){return rc(-28,-24,56,26,4,'#9aa0a6')+ln(-24,-14,24,-14,'#7d848b',2)+ln(-8,-24,-8,2,'#7d848b',2)+ln(10,-24,10,2,'#7d848b',2)+el(0,-24,28,8,'#4a4f55')+el(0,-24,22,5,o.water?'#4fa3d1':'#2b2f33')+rc(-30,-76,6,54,2,'#7a5230')+rc(24,-76,6,54,2,'#7a5230')+rc(-36,-82,72,9,3,'#8b5e34')+ln(0,-74,0,-44,'#d9c9a3',2)+rc(-6,-46,12,12,3,'#a56b3a')};
P.pot=function(o){return pa('M-12,0 Q-18,-14 -10,-24 L10,-24 Q18,-14 12,0Z','#b5651d')+el(0,-24,10,3,'#8a4a12')};
P.hen=function(o){return el(0,-12,13,10,'#c9692e')+c(11,-22,6,'#c9692e')+pa('M17,-22 L24,-20 L17,-18Z','#f2b134')+c(11,-27,2.5,'#d62828')+pa('M-12,-14 L-22,-24 L-14,-8Z','#a3501c')+ln(-3,-3,-3,3,'#e0a030',2)+ln(4,-3,4,3,'#e0a030',2)+c(13,-23,1.2,'#222')};
P.ant=function(o){return el(0,0,3,2,'#2b1b12')+c(-4,0,2,'#2b1b12')+c(4,0,2,'#2b1b12')};
P.frog=function(o){return el(0,-8,14,9,'#4f9d3a')+c(-7,-16,5,'#4f9d3a')+c(7,-16,5,'#4f9d3a')+c(-7,-16,2.4,'#fff')+c(7,-16,2.4,'#fff')+c(-7,-16,1.2,'#111')+c(7,-16,1.2,'#111')+pa('M-14,0 L-22,2 L-12,-4Z','#3d8a2d')+pa('M14,0 L22,2 L12,-4Z','#3d8a2d')+ps('M-5,-8 Q0,-5 5,-8','#2c6a20',1.5)};
P.sprout=function(o){var k=o.c||'#4caf50';return ps('M0,0 L0,-14',k,2.5)+pa('M0,-12 Q-12,-14 -13,-24 Q-3,-24 0,-12Z',k)+pa('M0,-10 Q12,-12 13,-22 Q3,-22 0,-10Z',shade(k,.12))};
P.crop=function(o){var g='',i;for(i=-3;i<=3;i++)g+='<g transform="translate('+i*14+',0)">'+P.sprout({c:o.c||'#58b75c'})+'</g>';return g};
P.goat=function(o){var k=o.c||'#f1ead9';return ln(-14,-16,-15,0,'#8a8171',4)+ln(-6,-16,-6,0,'#8a8171',4)+ln(10,-16,10,0,'#8a8171',4)+ln(18,-16,19,0,'#8a8171',4)+el(0,-22,26,13,k)+pa('M-26,-26 Q-34,-34 -30,-40 Q-24,-32 -24,-24Z',k)+el(28,-34,10,8,k,' transform="rotate(-20 28 -34)"')+pa('M24,-40 Q22,-52 30,-54 Q28,-46 29,-40Z','#8a8171')+pa('M30,-40 Q34,-52 42,-52 Q38,-46 35,-39Z','#8a8171')+pa('M34,-30 L37,-20 L31,-26Z',k)+c(33,-36,1.6,'#222')+el(36,-31,3,2,'#d9a79a')+ps('M-4,-30 Q4,-34 10,-30','#d9d0b8',2)};
P.dog=function(o){var k=o.c||'#7a5230';return ln(-14,-12,-14,0,k,5)+ln(-4,-12,-4,0,k,5)+ln(10,-12,10,0,k,5)+ln(18,-12,18,0,k,5)+el(2,-20,24,12,k)+el(28,-30,10,9,k)+pa('M34,-30 L44,-26 L34,-23Z',shade(k,-.1))+pa('M24,-38 L22,-26 L30,-34Z',shade(k,-.2))+c(32,-33,1.6,'#111')+c(43,-27,2,'#111')+ps('M-22,-24 Q-30,-34 -26,-38',k,5)};
P.bird=function(o){return ps('M-9,0 Q-4,-7 0,0 Q4,-7 9,0','#2b2b3a',2.4)};
P.bat=function(o){return pa('M0,0 Q-8,-8 -16,-2 Q-8,-3 -6,3Z M0,0 Q8,-8 16,-2 Q8,-3 6,3Z','#222')};
P.pigeon=function(o){return el(0,-8,9,6,'#9aa3b2')+c(8,-13,4,'#9aa3b2')+pa('M12,-13 L16,-12 L12,-11Z','#e0a030')+pa('M-8,-8 L-16,-10 L-9,-4Z','#7d8696')+c(9,-14,.9,'#111')};

/* people: feet at (0,0), about 96 high */
P.person=function(o){
  var sk=o.skin||'#8d5524',top=o.top||'#e76f51',bot=o.bot||'#264653',hair=o.hair||'#1b1209',pose=o.pose||'stand',g='',hs=o.hs||'short',dress=o.dress,sit=pose==='sit';
  var hy=sit?-60:-86,ty=sit?-46:-72,th=sit?36:36;
  g+=el(0,2,22,5,'#000',' opacity=".14"');
  if(sit){g+=ln(-2,-12,32,-8,bot,10)+ln(2,-6,32,-3,shade(bot,-.1),10)+c(34,-6,5,'#2b1b12')}
  else if(dress){g+=ln(-6,-34,-6,-3,sk,7)+ln(6,-34,6,-3,sk,7)+el(-6,0,7,3,'#2b1b12')+el(6,0,7,3,'#2b1b12')}
  else if(pose==='walk'){g+=ln(-4,-38,-14,-3,bot,10)+ln(4,-38,14,-3,shade(bot,-.12),10)+el(-15,0,8,3.5,'#2b1b12')+el(15,0,8,3.5,'#2b1b12')}
  else{g+=ln(-6,-38,-7,-4,bot,10)+ln(6,-38,7,-4,shade(bot,-.12),10)+el(-8,0,8,3.5,'#2b1b12')+el(8,0,8,3.5,'#2b1b12')}
  if(dress)g+=pa('M-13,-72 Q0,-77 13,-72 L21,-26 Q0,-20 -21,-26Z',top)+pa('M-9,-72 L-6,-26 L-12,-27Z',shade(top,.15),' opacity=".5"');
  else g+=rc(-13,ty,26,th,10,top);
  g+=rc(-3,ty-5,6,7,2,sk);
  var L,R;
  if(pose==='point'){L=[-17,-44];R=[38,-74]}else if(pose==='up'){L=[-24,-100];R=[24,-100]}else if(pose==='hold'){L=[12,-52];R=[18,-56]}else if(pose==='write'){L=[-12,-46];R=[22,-38]}else if(pose==='wave'){L=[-17,-44];R=[26,-98]}else if(pose==='carry'){L=[14,-44];R=[18,-46]}else if(sit){L=[-16,-22];R=[20,-26]}else{L=[-17,-44];R=[17,-44]}
  if(sit){g+=ln(-11,-40,L[0],L[1],top,8)+c(L[0],L[1],4.4,sk)+ln(11,-40,R[0],R[1],top,8)+c(R[0],R[1],4.4,sk)}
  else{g+=ln(-12,-68,L[0],L[1],top,8)+c(L[0],L[1],4.5,sk)+ln(12,-68,R[0],R[1],top,8)+c(R[0],R[1],4.5,sk)}
  if(o.shawl)g+=pa('M-15,-72 Q0,-78 15,-72 L18,-46 Q0,-40 -18,-46Z',o.shawl);
  g+=c(0,hy,13,sk);
  /* hair and hats */
  var hy2=hy;
  if(hs==='short')g+=pa('M-13.5,'+(hy2+1)+' A13.5,13.5 0 0 1 13.5,'+(hy2+1)+' Q0,'+(hy2-10)+' -13.5,'+(hy2+1)+'Z',hair);
  else if(hs==='puff')g+=c(-10,hy2-9,8,hair)+c(10,hy2-9,8,hair)+c(0,hy2-13,9,hair)+pa('M-13,'+(hy2-2)+' A13,13 0 0 1 13,'+(hy2-2)+' Q0,'+(hy2-9)+' -13,'+(hy2-2)+'Z',hair);
  else if(hs==='braid')g+=pa('M-13.5,'+(hy2+1)+' A13.5,13.5 0 0 1 13.5,'+(hy2+1)+' Q0,'+(hy2-9)+' -13.5,'+(hy2+1)+'Z',hair)+ln(-12,hy2,-14,hy2+22,hair,4)+ln(12,hy2,14,hy2+22,hair,4)+c(-14,hy2+24,3,o.bow||'#e63946')+c(14,hy2+24,3,o.bow||'#e63946');
  else if(hs==='hat')g+=el(0,hy2-8,24,5,'#d9b45a')+pa('M-12,'+(hy2-8)+' Q0,'+(hy2-26)+' 12,'+(hy2-8)+'Z','#e2c06c');
  else if(hs==='cap')g+=pa('M-13.5,'+(hy2-1)+' A13.5,13.5 0 0 1 13.5,'+(hy2-1)+'Z',o.cap||'#2a6f97')+rc(2,hy2-3,16,4,2,shade(o.cap||'#2a6f97',-.2));
  else if(hs==='scarf')g+=pa('M-14,'+(hy2+3)+' A14,14 0 0 1 14,'+(hy2+3)+' Q0,'+(hy2-6)+' -14,'+(hy2+3)+'Z',o.scarf||'#e9c46a')+pa('M10,'+(hy2-6)+' Q22,'+(hy2-4)+' 18,'+(hy2+10)+' Q14,'+(hy2+2)+' 8,'+(hy2-2)+'Z',o.scarf||'#e9c46a');
  else if(hs==='helmet')g+=pa('M-15,'+(hy2-1)+' A15,15 0 0 1 15,'+(hy2-1)+'Z',o.cap||'#ffc107')+rc(-18,hy2-3,36,4,2,shade(o.cap||'#ffc107',-.15))+rc(-2,hy2-16,4,8,1,shade(o.cap||'#ffc107',-.2));
  else if(hs==='grey')g+=pa('M-13.5,'+(hy2+1)+' A13.5,13.5 0 0 1 13.5,'+(hy2+1)+' Q0,'+(hy2-9)+' -13.5,'+(hy2+1)+'Z','#e8e8ea')+ps('M-5,'+(hy2+8)+' Q0,'+(hy2+16)+' 5,'+(hy2+8),'#e8e8ea',3);
  if(o.glasses)g+=c(-5,hy2,4.4,'none',' stroke="#222" stroke-width="1.4"')+c(5,hy2,4.4,'none',' stroke="#222" stroke-width="1.4"')+ln(-1,hy2,1,hy2,'#222',1.2);
  var sad=o.mood==='sad',big=o.mood==='glad';
  g+=c(-4.6,hy2+1,1.5,'#2b1b12')+c(4.6,hy2+1,1.5,'#2b1b12');
  g+=sad?ps('M-3.5,'+(hy2+8)+' Q0,'+(hy2+5)+' 3.5,'+(hy2+8),'#2b1b12',1.5):(big?pa('M-4.5,'+(hy2+5)+' Q0,'+(hy2+12)+' 4.5,'+(hy2+5)+'Z','#fff',' stroke="#2b1b12" stroke-width="1.2"'):ps('M-3.5,'+(hy2+5.5)+' Q0,'+(hy2+9)+' 3.5,'+(hy2+5.5),'#2b1b12',1.5));
  if(o.stick)g+=ln(24,-44,28,0,'#6b4423',4);
  return g};
P.crowd=function(o){var g='',n=o.n||4,i,cols=o.cols||['#e76f51','#2a9d8f','#e9c46a','#6a4c93','#457b9d'],sks=['#8d5524','#c68642','#5c3a21','#a0693a'],hs=['short','puff','cap','scarf'];
  for(i=0;i<n;i++)g+='<g transform="translate('+(i*(o.gap||40)-(n-1)*(o.gap||40)/2)+','+((i%2)*6)+') scale('+(o.s||.7)+')">'+P.person({top:cols[i%cols.length],skin:sks[i%4],hs:hs[(i+(o.sh||0))%4],dress:i%3===1,pose:o.pose||'stand',bot:'#37474f',scarf:cols[(i+2)%cols.length],cap:cols[(i+1)%cols.length]})+'</g>';return g};

P.robot=function(o){var k=o.c||'#f4a261';return rc(-22,-52,44,34,10,k)+rc(-18,-48,36,26,8,shade(k,.12))+c(0,-34,10,'#1d3557')+c(0,-34,6,'#7fe0ff')+c(2,-36,2,'#fff')+ln(0,-52,0,-64,'#555',3)+c(0,-67,4,'#e63946')+rc(-26,-18,52,12,6,'#3d405b')+c(-16,-12,6,'#2b2d42')+c(0,-12,6,'#2b2d42')+c(16,-12,6,'#2b2d42')+ln(-22,-40,-34,-30,'#6c757d',5)+c(-35,-29,4,'#adb5bd')+ln(22,-40,34,o.arm==='up'?-58:-30,'#6c757d',5)+c(35,o.arm==='up'?-59:-29,4,'#adb5bd')};
P.probe=function(o){return c(0,0,14,'#cfd6e4')+c(0,0,14,'none',' stroke="#8a93a8" stroke-width="2"')+c(0,0,6,'#2b2d42')+c(0,0,3,o.on===false?'#555':'#7fe0ff')+ln(-14,0,-34,-8,'#8a93a8',3)+pa('M-34,-16 L-46,-6 L-34,2Z','#e5e9f2')+ln(14,0,28,8,'#8a93a8',3)+c(30,9,3,'#e63946')+ln(0,-14,0,-24,'#8a93a8',2)+c(0,-26,2.5,'#ffd166')};
P.station=function(o){return rc(-70,-8,50,16,2,'#2b4a8a')+rc(20,-8,50,16,2,'#2b4a8a')+ln(-52,-8,-52,8,'#6f95d6',1)+ln(-36,-8,-36,8,'#6f95d6',1)+ln(38,-8,38,8,'#6f95d6',1)+ln(54,-8,54,8,'#6f95d6',1)+rc(-20,-14,40,28,8,'#dfe5ee')+rc(-20,-14,40,8,6,'#c3ccd9')+c(-8,2,4,'#7fe0ff')+c(6,2,4,'#7fe0ff')+ln(0,-14,0,-30,'#9aa5b8',2)+pa('M-10,-30 Q0,-40 10,-30Z','#e5e9f2')+c(0,-31,2,'#ff6b6b')};
P.planet=function(o){var r=o.r||60,a=o.c||'#e76f51',b=o.c2||'#8a2d1c',id=ID+'p'+(o.id||0);return '<defs><radialGradient id="'+id+'" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient></defs>'+c(0,0,r,'url(#'+id+')')+(o.ring?'<ellipse cx="0" cy="0" rx="'+r*1.7+'" ry="'+r*.32+'" fill="none" stroke="#f4e3b8" stroke-width="'+r*.09+'" opacity=".85" transform="rotate(-14)"/>':'')+(o.bands?pa('M'+(-r*.9)+','+(-r*.2)+' Q0,'+(-r*.05)+' '+(r*.9)+','+(-r*.2)+' L'+(r*.95)+','+(r*.05)+' Q0,'+(r*.2)+' '+(-r*.95)+','+(r*.05)+'Z',b,' opacity=".35"'):'')};
P.signal=function(o){var g='',i;for(i=1;i<=(o.n||3);i++)g+=ps('M'+(i*14)+',-'+(i*10)+' Q'+(i*20)+',0 '+(i*14)+','+(i*10),o.c||'#7fe0ff',3,' opacity="'+f(1-i*.2)+'"');return g};
P.cable=function(o){return ps('M0,0 Q'+(o.dx/2)+','+(o.sag||30)+' '+o.dx+','+(o.dy||0),'#ffd166',3,' stroke-dasharray="7 5"')};
P.lantern=function(o){var gl=ID+'lg',s=o.glow||1;return '<defs><radialGradient id="'+gl+'"><stop offset="0" stop-color="'+(o.c||'#7fd0ff')+'" stop-opacity=".85"/><stop offset="1" stop-color="'+(o.c||'#7fd0ff')+'" stop-opacity="0"/></radialGradient></defs>'+c(0,-16,60*s,'url(#'+gl+')')+rc(-9,-38,18,4,2,'#3a3a3a')+rc(-8,-34,16,26,4,o.c||'#7fd0ff',' opacity=".9"')+rc(-10,-8,20,5,2,'#3a3a3a')+pa('M-3,-8 Q0,-26 3,-8Z','#fff6c9')+ps('M-7,-38 Q0,-52 7,-38','#3a3a3a',2.5)};
P.fog=function(o){var g='',R=rnd(o.seed||5),i;for(i=0;i<(o.n||6);i++)g+=el(R()*W,o.y+R()*60,70+R()*60,16+R()*10,'#fff',' opacity="'+f(.18+R()*.14)+'"');return g};
P.cottage=function(o){return rc(-30,-40,60,42,3,'#8c6a4a')+pa('M-38,-38 L0,-72 L38,-38Z','#5b3a22')+rc(-8,-26,16,28,3,'#3a2a1a')+rc(14,-32,12,12,2,'#ffd98a')+rc(-26,-32,12,12,2,'#ffd98a')};
P.stall=function(o){var a=o.c||'#e63946',g=rc(-52,-60,6,62,2,'#7a5230')+rc(46,-60,6,62,2,'#7a5230'),i;for(i=0;i<6;i++)g+=pa('M'+(-56+i*18.7)+',-64 L'+(-37.3+i*18.7)+',-64 L'+(-40+i*18.7)+',-46 L'+(-56+i*18.7+0)+',-46Z',i%2?'#fff':a);g+=rc(-54,-30,108,8,2,'#a56b3a')+rc(-48,-22,96,24,2,'#8b5e34');return g};
P.peppers=function(o){var g='',i,cl=['#d62828','#f77f00','#e63946','#fcbf49'];for(i=0;i<9;i++)g+=el((i%5-2)*9+(i>4?4:0),-(i>4?9:0),6,4.5,cl[i%4]);return g};
P.crate=function(o){return rc(-18,-22,36,22,2,'#b07d4b')+ln(-18,-11,18,-11,'#8a5f33',2)+rc(-18,-22,36,4,1,'#8a5f33')};
P.box=function(o){return rc(-16,-24,32,24,2,o.c||'#c9a06b')+rc(-4,-24,8,24,0,shade(o.c||'#c9a06b',-.12))};
P.card=function(o){return rc(-34,-20,68,34,3,'#fffdf5',' stroke="#9a8a6a" stroke-width="2"')+tx(0,-1,o.t||'',o.fs||14,'#3b2f1a')};
P.bus=function(o){var g=rc(-60,-48,120,42,10,o.c||'#f2b705')+rc(-60,-20,120,6,0,'#c88f00'),i;for(i=0;i<4;i++)g+=rc(-50+i*26,-42,20,16,3,'#bfe3f5');g+=rc(46,-42,12,20,3,'#bfe3f5')+c(-36,-4,10,'#222')+c(-36,-4,4,'#888')+c(34,-4,10,'#222')+c(34,-4,4,'#888')+c(-58,-26,3.5,'#ff3b30')+c(-58,-36,3.5,'#ff3b30');return g};
P.bike=function(o){return c(-22,-14,14,'none',' stroke="#333" stroke-width="3"')+c(24,-14,14,'none',' stroke="#333" stroke-width="3"')+ps('M-22,-14 L-6,-34 L12,-34 L24,-14 M-6,-34 L2,-14 L-22,-14 M12,-34 L10,-42 L18,-42','#c1121f',3)+ln(-8,-38,-2,-38,'#333',4)+rc(14,-44,24,16,3,'#a56b3a')};
P.eggs=function(o){return pa('M-16,-14 L16,-14 L12,0 L-12,0Z','#a56b3a')+el(-7,-17,5,6.5,'#fff7e6')+el(3,-18,5,6.5,'#f4e3c1')+el(11,-16,5,6.5,'#fff7e6')};
P.lamp=function(o){return rc(-3,-80,6,82,2,'#4a4a52')+pa('M-12,-80 L12,-80 L8,-92 L-8,-92Z','#4a4a52')+el(0,-78,10,4,'#ffe28a',' opacity=".95"')};
P.pump=function(o){return rc(-58,-84,116,10,3,'#e63946')+rc(-52,-74,8,76,2,'#ddd')+rc(44,-74,8,76,2,'#ddd')+rc(-14,-46,28,46,4,'#264653')+rc(-10,-40,20,14,2,'#9be7ff')+ln(14,-34,28,-20,'#222',3)};
P.shelf=function(o){var g=rc(-60,-100,120,100,3,'#a97b50')+rc(-56,-96,112,92,2,'#8b5e34'),i,j,cl=['#e63946','#457b9d','#e9c46a','#2a9d8f','#9d4edd','#f4a261'];for(i=0;i<3;i++){g+=rc(-56,-68+i*30,112,4,0,'#6b4423');for(j=0;j<(o.books===false?0:7);j++){if(o.gap&&i===1&&j===o.gap)continue;g+=rc(-52+j*15,-96+i*30+(j%3)*3,11,26-(j%3)*3,1,cl[(i+j)%6])}}return g};
P.boxes=function(o){var g='',i,j;for(j=0;j<(o.rows||3);j++)for(i=0;i<(o.cols||5);i++)g+=rc(-60+i*24,-24-j*22,22,20,2,['#c9a06b','#b98a55','#d8b27d'][(i+j)%3],' stroke="#8a5f33" stroke-width="1"');return g};
P.window=function(o){return rc(-34,-46,68,56,4,'#7a5230')+rc(-30,-42,60,48,2,o.c||'#a9ddf5')+ln(0,-42,0,6,'#7a5230',3)+ln(-30,-18,30,-18,'#7a5230',3)};
P.board=function(o){return rc(-70,-52,140,64,4,'#7a5230')+rc(-65,-47,130,54,2,o.c||'#2f5d50')};
P.tallies=function(o){var g='',i;for(i=0;i<(o.n||5);i++)g+=ln(-50+i*6,-30,-50+i*6,-14,o.col||'#f5f5f5',2.4);for(i=0;i<(o.m||0);i++)g+=ln(-6+i*6,-30,-6+i*6,-14,o.col||'#f5f5f5',2.4);return g};
P.desk=function(o){return rc(-40,-30,80,6,2,'#a56b3a')+rc(-36,-24,5,24,1,'#7a5230')+rc(31,-24,5,24,1,'#7a5230')};
P.laptop=function(o){var g=rc(-24,-36,48,32,3,'#2b2d42')+rc(-21,-33,42,26,1,'#f1faee'),i,j;for(j=0;j<4;j++)for(i=0;i<5;i++)g+=rc(-20+i*8.2,-32+j*6.3,7.5,5.5,0,(i===0||j===0)?'#a8dadc':'#fff');g+=rc(-30,-4,60,5,2,'#8d99ae');return g};
P.book=function(o){return rc(-14,-6,28,6,1,o.c||'#e63946')+rc(-13,-6,26,2,0,'#fff')};
P.openbook=function(o){return pa('M0,0 L-30,-4 L-30,-26 L0,-22Z M0,0 L30,-4 L30,-26 L0,-22Z','#fffaf0',' stroke="#9a8a6a" stroke-width="1.5"')+ln(-24,-18,-6,-16,'#bbb',1.4)+ln(-24,-12,-6,-10,'#bbb',1.4)+ln(6,-16,24,-18,'#bbb',1.4)+ln(6,-10,24,-12,'#bbb',1.4)};
P.note=function(o){return rc(-9,-9,18,18,1,'#ffe66d',' transform="rotate('+(o.r||-6)+')"')+ln(-5,-3,5,-3,'#c9a800',1.2)+ln(-5,2,3,2,'#c9a800',1.2)};
P.flask=function(o){return rc(-8,-34,16,34,6,'#2a9d8f')+rc(-6,-40,12,8,3,'#1f7a70')};
P.cup=function(o){return pa('M-8,-14 L8,-14 L6,0 L-6,0Z','#e9ecef')+ps('M8,-11 Q15,-9 7,-4','#e9ecef',2)};
P.bag=function(o){return rc(-16,-34,32,34,8,o.c||'#457b9d')+rc(-12,-26,24,12,3,shade(o.c||'#457b9d',-.15))+ps('M-8,-34 Q0,-46 8,-34','#2b2d42',3)};
P.tap=function(o){return rc(-4,-44,8,44,2,'#8d99ae')+rc(-4,-48,22,6,3,'#8d99ae')+pa('M14,-42 L18,-42 L16,-34Z','#74c0fc')+rc(-14,-4,28,5,2,'#6c757d')};
P.broom=function(o){return ln(0,-54,0,-6,'#a56b3a',3)+pa('M-9,-8 L9,-8 L12,6 L-12,6Z','#d9b45a')};
P.magnifier=function(o){return c(0,-8,9,'#e3f6ff',' stroke="#555" stroke-width="3" opacity=".9"')+ln(7,-1,18,10,'#555',4)};
P.coin=function(o){var r=o.r||8;return c(0,0,r,'#f5c518')+c(0,0,r*.7,'none',' stroke="#c99a00" stroke-width="1.5"')};
P.coins=function(o){var g='',i;for(i=0;i<(o.n||4);i++)g+=el(0,-i*5,12,4.5,'#f5c518',' stroke="#c99a00" stroke-width="1.2"');return g};
P.piggy=function(o){return el(0,-24,30,22,'#f6a6b8')+c(30,-24,10,'#f6a6b8')+el(38,-23,5,4,'#ee8aa0')+pa('M-8,-44 L-2,-54 L4,-44Z','#f6a6b8')+rc(-8,-46,16,3,1,'#b0485f')+ln(-16,-4,-16,0,'#ee8aa0',6)+ln(14,-4,14,0,'#ee8aa0',6)+c(26,-30,2,'#333')+ps('M-30,-26 Q-38,-34 -32,-38','#ee8aa0',3)};
P.jar=function(o){var k=o.c||'#9ad1e8';return rc(-20,-52,40,52,8,k,' opacity=".55" stroke="#fff" stroke-width="2"')+rc(-14,-60,28,10,3,'#8b5e34')+rc(-16,-34,32,16,2,'#fff',' opacity=".85"')+tx(0,-22,o.t||'',9,'#333')};
P.calendar=function(o){var g=rc(-40,-60,80,64,5,'#fff',' stroke="#c4c4c4" stroke-width="2"')+rc(-40,-60,80,16,5,o.c||'#e63946'),i,j;for(j=0;j<4;j++)for(i=0;i<7;i++)g+=rc(-35+i*10,-38+j*10,7,6,1,(o.hi&&o.hi.indexOf(j*7+i)>=0)?'#2a9d8f':'#e4e7ea');return g+ln(-24,-64,-24,-54,'#555',3)+ln(24,-64,24,-54,'#555',3)};
P.bars=function(o){var g='',i,h=o.h||[10,18,28,40,56];for(i=0;i<h.length;i++)g+=rc(-50+i*22,-h[i],16,h[i],2,o.c||'#2a9d8f');return g+ln(-56,0,56,0,'#555',2)};
P.pie=function(o){var g=c(0,0,34,'#e9c46a'),a0=0,i,cs=['#2a9d8f','#e76f51','#264653'],v=o.v||[.5,.3,.2],R=34;g=c(0,0,R,'#fff');for(i=0;i<v.length;i++){var a1=a0+v[i]*Math.PI*2,x0=R*Math.sin(a0),y0=-R*Math.cos(a0),x1=R*Math.sin(a1),y1=-R*Math.cos(a1);g+=pa('M0,0 L'+f(x0)+','+f(y0)+' A'+R+','+R+' 0 '+(v[i]>.5?1:0)+' 1 '+f(x1)+','+f(y1)+'Z',cs[i]);a0=a1}return g};
P.steps=function(o){var g='',i,n=o.n||5;for(i=0;i<n;i++)g+=rc(i*34,-(i+1)*18,34,(i+1)*18,2,shade(o.c||'#b5835a',i*.05));return g};
P.flag=function(o){return ln(0,0,0,-44,'#6b4423',3)+pa('M0,-44 L24,-38 L0,-30Z',o.c||'#e63946')};
P.mountain=function(o){var k=o.c||'#7b8fa6';return pa('M-90,0 L-10,-110 L20,-70 L40,-96 L110,0Z',k)+pa('M-10,-110 L-28,-82 L-14,-86 L-6,-74 L4,-88 L12,-84Z','#fff',' opacity=".9"')};
P.stone=function(o){return el(0,-4,(o.w||22),9,'#9aa0a6')+el(0,-8,(o.w||22)-3,6,'#b4bac0')};
P.cards=function(o){var g='',i;for(i=0;i<4;i++)g+=rc(-24,-40,48,32,3,['#ffe66d','#a8dadc','#ffb4a2','#caffbf'][i],' stroke="#8a8a8a" stroke-width="1.5" transform="rotate('+(-18+i*12)+' 0 0)"');return g+tx(0,-20,'?',22,'#444')};
P.bulb=function(o){return '<g>'+c(0,-14,12,'#ffe66d')+rc(-6,-4,12,8,2,'#aaa')+ln(-14,-32,-18,-38,'#ffd23f',2.5)+ln(0,-34,0,-42,'#ffd23f',2.5)+ln(14,-32,18,-38,'#ffd23f',2.5)+'</g>'};
P.bed=function(o){return rc(-44,-22,88,22,3,'#6d597a')+rc(-44,-34,10,34,2,'#4a3a5c')+rc(-34,-30,76,14,4,'#e8dff5')+el(-20,-30,16,7,'#fff')+rc(-40,-4,6,8,1,'#4a3a5c')+rc(34,-4,6,8,1,'#4a3a5c')};
P.zzz=function(o){return tx(0,0,'Z',18,'#fff',' opacity=".9"')+tx(14,-16,'z',14,'#fff',' opacity=".75"')+tx(26,-28,'z',11,'#fff',' opacity=".6"')};
P.notebook=function(o){return rc(-36,-6,72,6,1,'#264653')+rc(-34,-52,68,48,2,'#fffdf5',' stroke="#b8b08f" stroke-width="1.5"')+ln(-26,-40,26,-40,'#9ec1d4',1.6)+ln(-26,-32,26,-32,'#9ec1d4',1.6)+ln(-26,-24,26,-24,'#9ec1d4',1.6)+ln(-26,-16,10,-16,'#9ec1d4',1.6)};
P.pencil=function(o){return rc(-3,-30,6,26,1,'#ffd23f',' transform="rotate(25)"')+pa('M-3,-4 L3,-4 L0,4Z','#e9c7a0',' transform="rotate(25)"')};
P.checks=function(o){var g='',i;for(i=0;i<(o.n||4);i++)g+=rc(-30,-i*16-12,10,10,2,'#fff',' stroke="#555" stroke-width="1.5"')+(i<(o.d||0)?ps('M'+(-28)+','+(-i*16-6)+' l3,3 l6,-7','#2a9d8f',2.4):'')+ln(-16,-i*16-7,26,-i*16-7,'#bbb',2);return g};
P.gear=function(o){var r=o.r||24,n=o.n||10,g='',i,k=o.c||'#9a8a72';for(i=0;i<n;i++){var a=i*360/n;g+=rc(-r*.14,-r*1.18,r*.28,r*.3,1,k,' transform="rotate('+a+')"')}return '<g>'+g+c(0,0,r,k)+c(0,0,r*.72,'none',' stroke="'+shade(k,-.2)+'" stroke-width="'+r*.1+'"')+c(0,0,r*.2,shade(k,-.35))+'</g>'};
P.clockface=function(o){var r=o.r||30,h=o.h==null?10:o.h,m=o.m==null?10:o.m,g=c(0,0,r,'#fffaf0',' stroke="#5b3a22" stroke-width="'+r*.1+'"'),i;for(i=0;i<12;i++){var a=i*30*Math.PI/180;g+=ln(Math.sin(a)*r*.78,-Math.cos(a)*r*.78,Math.sin(a)*r*.9,-Math.cos(a)*r*.9,'#5b3a22',2)}var ha=(h%12+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;return g+ln(0,0,Math.sin(ha)*r*.5,-Math.cos(ha)*r*.5,'#2b1b12',r*.1)+ln(0,0,Math.sin(ma)*r*.76,-Math.cos(ma)*r*.76,'#2b1b12',r*.07)+c(0,0,r*.07,'#c1121f')};
P.tower=function(o){var h=o.h||190;return rc(-34,-h,68,h,2,'#b99a76')+rc(-40,-h-8,80,12,2,'#8a6b4a')+pa('M-40,'+(-h-8)+' L0,'+(-h-54)+' L40,'+(-h-8)+'Z','#8c3b2b')+rc(-26,-h+90,52,10,0,'#a3855f')+rc(-10,-52,20,52,10,'#5b3a22')+rc(-8,-h+34,16,26,8,'#3a2a1a')};
P.toolbox=function(o){return rc(-22,-22,44,22,3,'#c1121f')+rc(-22,-22,44,6,3,'#9b0f19')+ps('M-10,-22 Q0,-34 10,-22','#555',3)};
P.bell=function(o){return pa('M-12,0 Q-12,-22 0,-26 Q12,-22 12,0Z','#e0a030')+c(0,3,3,'#8a5a12')};
P.pigeons=function(o){var g='',i;for(i=0;i<(o.n||3);i++)g+='<g transform="translate('+i*22+','+(i%2)*-6+') scale(.8)">'+P.pigeon({})+'</g>';return g};
P.chalk=function(o){return rc(-5,-3,10,4,1,'#fff')};
P.shoes=function(o){return pa('M-16,0 L-16,-10 Q-6,-14 2,-8 L2,0Z','#e63946')+pa('M4,0 L4,-10 Q14,-14 22,-8 L22,0Z','#e63946')+ln(-16,0,2,0,'#fff',2)+ln(4,0,22,0,'#fff',2)};
P.hat=function(o){return el(0,0,16,4,'#d9b45a')+pa('M-8,0 Q0,-14 8,0Z','#e2c06c')};
P.tree2=function(o){/* the planted tree that grows */var s=o.s||1;return rc(-6*s,-60*s,12*s,62*s,4,'#7a5230')+c(0,-72*s,34*s,'#3f8f4f')+c(-24*s,-58*s,22*s,'#357a43')+c(24*s,-58*s,22*s,'#4a9d58')};
P.barrel=function(o){return rc(-14,-30,28,30,6,'#8b5e34')+ln(-14,-20,14,-20,'#5b3a22',2.5)+ln(-14,-10,14,-10,'#5b3a22',2.5)};
P.bucket=function(o){return pa('M-9,-14 L9,-14 L7,0 L-7,0Z','#9aa0a6')+ps('M-9,-14 Q0,-26 9,-14','#666',2)};
P.shovel=function(o){return ln(0,-48,0,-8,'#8b5e34',4)+pa('M-8,-10 L8,-10 L5,6 L-5,6Z','#8d99ae')+rc(-6,-52,12,4,2,'#8b5e34')};
P.pick=function(o){return ln(0,-46,0,0,'#8b5e34',4)+ps('M-16,-44 Q0,-54 16,-44','#6c757d',4)};
P.sheet=function(o){return rc(-26,-34,52,40,2,'#fffdf5',' stroke="#b8b08f" stroke-width="1.5"')+ln(-20,-26,20,-26,'#2a9d8f',2)+ln(-20,-18,20,-18,'#bbb',1.6)+ln(-20,-10,20,-10,'#bbb',1.6)+ln(-4,-30,-4,2,'#bbb',1.4)+ln(10,-30,10,2,'#bbb',1.4)};
P.pin=function(o){return c(0,0,3.5,'#e63946')};
P.sign=function(o){return rc(-3,-70,6,70,2,'#7a5230')+rc(-30,-76,60,22,3,'#e9c46a',' stroke="#8a5f33" stroke-width="2"')+tx(0,-60,o.t||'',o.fs||13,'#3b2f1a')};
P.road=function(o){return pa('M'+(o.x0||-20)+',340 L'+(o.x1||620)+',340 L'+(o.x1||620)+','+(o.y||250)+' L'+(o.x0||-20)+','+(o.y||250)+'Z',o.c||'#5a5f6a')+ln(-20,(o.y||250)+((340-(o.y||250))/2),620,(o.y||250)+((340-(o.y||250))/2),'#e9e9ec',3,' stroke-dasharray="26 22"')};
P.path=function(o){return pa('M-30,340 Q'+(o.bend||200)+',290 '+(o.tx||360)+','+(o.ty||230)+' L'+((o.tx||360)+12)+','+(o.ty||230)+' Q'+((o.bend||200)+80)+',290 '+(o.bw||160)+',340Z',o.c||'#e8cfa0')};
P.moonglow=function(o){return c(0,0,o.r||120,'#fff6c9',' opacity=".08"')};
P.sparkle=function(o){return pa('M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2Z','#fff',' opacity=".9"')};
P.heart=function(o){return pa('M0,6 C-12,-4 -8,-12 0,-6 C8,-12 12,-4 0,6Z',o.c||'#e63946')};
P.tray=function(o){return rc(-26,-6,52,6,2,'#8d99ae')+rc(-14,-24,28,18,3,'#f4a261')+c(0,-27,6,'#e63946')};
P.speech=function(o){return pa('M-30,-30 Q-30,-46 -14,-46 L14,-46 Q30,-46 30,-30 Q30,-16 14,-16 L2,-16 L-8,-6 L-6,-16 L-14,-16 Q-30,-16 -30,-30Z','#fff',' stroke="#bbb" stroke-width="1.5"')+tx(0,-26,o.t||'?',o.fs||20,'#555')};
P.steam=function(o){return ps('M0,0 Q-5,-8 0,-14 Q5,-22 0,-28','#fff',2.5,' opacity=".7"')};
P.hanging=function(o){return ln(0,0,0,o.l||40,'#6b6b6b',1.5)};
P.sunrays=function(o){var g='',i;for(i=0;i<14;i++)g+=pa('M0,0 L-8,-340 L8,-340Z','#fff',' opacity=".07" transform="rotate('+(i*360/14)+')"');return g};

P.rect=function(o){return rc(0,0,o.w||40,o.h||40,o.rx||0,o.c||'#999',o.stroke?' stroke="'+o.stroke+'" stroke-width="2"':'')};
P.text=function(o){return tx(0,0,o.t||'',o.fs||14,o.c||'#333')};
P.stroke=function(o){return ps(o.d,o.c||'#333',o.w||3,o.dash?' stroke-dasharray="'+o.dash+'"':'')};
P.fill=function(o){return pa(o.d,o.c||'#999',o.op?' opacity="'+o.op+'"':'')};
P.fence=function(o){var g='',i;for(i=0;i<(o.n||8);i++)g+=rc(i*22,-34,8,36,1,o.c||'#8b6b4a');return g+rc(-4,-26,(o.n||8)*22,5,1,o.c||'#8b6b4a')+rc(-4,-12,(o.n||8)*22,5,1,o.c||'#8b6b4a')};
P.cracks=function(o){return ps('M0,0 L14,8 L10,22 M14,8 L34,10 M52,2 L64,14 L58,30 M64,14 L84,12','#9b7a45',1.6)};
P.win=function(o){return rc(-4,-4,(o.w||60)+8,(o.h||50)+8,3,'#7a5230')+rc(0,0,o.w||60,o.h||50,1,o.c||'#a9ddf5')};
/* ---------- compose a scene ---------- */
function place(it){
  var n=it[0],x=it[1]||0,y=it[2]||0,s=it[3]==null?1:it[3],o=it[4]||{},fn=P[n];if(!fn)return '';
  var fl=o.flip?-1:1,rot=o.rot?' rotate('+o.rot+')':'';
  return '<g transform="translate('+f(x)+','+f(y)+')'+rot+' scale('+f(s*fl)+','+f(s)+')"'+(o.op?' opacity="'+o.op+'"':'')+'>'+fn(o)+'</g>'}
function scene(spec){
  ID='la'+(N++)+'_';
  var sk=SKIES[spec.sky||'day'],gid=ID+'sky',body='',i;
  for(i=0;i<spec.items.length;i++)body+=place(spec.items[i]);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+(spec.alt||spec.cap||'Illustration').replace(/"/g,'&quot;')+'">'+
   '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sk[0]+'"/><stop offset="1" stop-color="'+sk[1]+'"/></linearGradient></defs>'+
   '<rect width="'+W+'" height="'+H+'" fill="url(#'+gid+')"/>'+body+'</svg>'}

var REG={};
window.LIBART={
  add:function(id,list){REG[id]=(REG[id]||[]).concat(list)},
  has:function(id){return !!(REG[id]&&REG[id].length)},
  /* all scenes for a story, or for one chapter of a book (key 'b1:2') */
  list:function(key){return REG[key]||[]},
  svg:function(spec){return scene(spec)},
  P:P,h:{c:c,el:el,rc:rc,ln:ln,pa:pa,ps:ps,tx:tx,shade:shade,rnd:rnd,f:f}
};
var st=document.createElement('style');
st.textContent='.lbfig{margin:4px 0 20px;padding:0}.lbfig svg{display:block;width:100%;height:auto;aspect-ratio:600/340;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.28)}.lbfig figcaption{font-size:13px;opacity:.75;font-style:italic;text-align:center;margin-top:8px;line-height:1.4}@keyframes laspin{to{transform:rotate(360deg)}}';
document.head.appendChild(st);
})();
