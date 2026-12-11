/* learnOVA bot: a real 3D humanoid used while the bot turns around.
   Every body part is a stack of rounded slices along the depth axis, so it has volume from every angle
   (round head, chest, arms, legs and feet), plus a visor face in front and a panel on the back. */
(function(){
var r=document.getElementById('robot');if(!r)return;
function hex(h){h=h.replace('#','');return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function mix(a,b,t){a=hex(a);b=hex(b);return'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*t)}).join(',')+')'}
// part: centre (cx,cy), radii (rx,ry,rz), centre colour, edge colour, corner radius in px at full size (null = ellipse), slices
function part(o){
  var n=(o.n||11)*2+1,h='<div class="p3 '+(o.cls||'')+'" style="left:'+o.cx+'px;top:'+o.cy+'px;'+(o.tf?'transform:'+o.tf+';':'')+(o.org?'transform-origin:'+o.org+';':'')+'">';
  for(var i=0;i<n;i++){
    var t=n===1?0:(i/(n-1))*2-1,a=Math.abs(t),s=Math.pow(Math.max(0,1-Math.pow(a,o.sq||2.4)),1/(o.sq||2.4)),w=Math.max(2,o.rx*2*s),ht=Math.max(2,o.ry*2*s),z=t*o.rz,
    base=mix(o.c1,o.c2,Math.pow(a,1.4)+(t<0?.12:0));
    var rad=o.r==null?'50%':Math.min(o.r*s,w/2,ht/2)+'px';
    h+='<i style="width:'+w.toFixed(1)+'px;height:'+ht.toFixed(1)+'px;margin:'+(-ht/2).toFixed(1)+'px 0 0 '+(-w/2).toFixed(1)+'px;border-radius:'+rad+';transform:translateZ('+z.toFixed(1)+'px);background:linear-gradient(150deg,'+mix(o.c1,'#ffffff',.45*(1-a))+','+base+' 55%,'+mix(o.c2,'#2a3038',.25)+')"></i>'}
  return h+(o.extra||'')+'</div>'}
var S='#f4f6f8',E='#8a97a4',M='#e8ebef',D='#7c8996';
var face='<b class="p3f" style="left:-39px;top:-23.5px;width:78px;height:47px;transform:translateZ(35px)"><u class="ey" style="left:10px;top:8px"></u><u class="ey" style="left:45px;top:8px"></u><u class="mo"></u></b>';
var backH='<b class="p3b" style="left:-30px;top:-20px;width:60px;height:40px;transform:rotateY(180deg) translateZ(35px)"><s></s><s></s><s></s></b>';
var core='<b class="p3c" style="left:-20px;top:-20px;width:40px;height:40px;transform:translateZ(31px)"></b>';
var backB='<b class="p3b" style="left:-18px;top:-26px;width:36px;height:42px;transform:rotateY(180deg) translateZ(31px)"><s></s><s></s><s></s></b>';
function arm(side){var L=side==='l',sx=L?51:129,hx=L?34:151,cx=L?42.5:138.5,ang=L?18:-23;
  return part({cls:'sh',cx:sx,cy:129,rx:14,ry:14,rz:14,c1:'#9aa6b2',c2:D,n:9})+
  part({cls:'ar '+side,cx:cx,cy:L?146:149.5,rx:10.5,ry:23,rz:10.5,c1:M,c2:'#9ba7b3',n:9,r:10.5,tf:'rotate('+ang+'deg)'})+
  part({cls:'hd',cx:hx,cy:178,rx:14,ry:14,rz:14,c1:S,c2:E,n:9})}
var html='<div class="r3pos"><div class="r3spin">'+
 part({cx:90,cy:23,rx:3,ry:7,rz:3,c1:'#b4bec8',c2:'#8a97a4',n:3,r:3})+
 part({cx:90,cy:13,rx:8,ry:8,rz:8,c1:'#ffe3b0',c2:'#ff9d2e',n:7})+
 part({cx:41.5,cy:70,rx:7.5,ry:14.5,rz:9,c1:M,c2:'#9ba7b3',n:5,r:7})+
 part({cx:138.5,cy:70,rx:7.5,ry:14.5,rz:9,c1:M,c2:'#9ba7b3',n:5,r:7})+
 part({cx:90,cy:110,rx:19,ry:10,rz:13,c1:'#aab4be',c2:'#7c8996',n:5,r:9})+
 part({cls:'leg',cx:73.5,cy:216,rx:11.5,ry:29,rz:11.5,c1:M,c2:'#9ba7b3',n:7,r:11.5})+
 part({cls:'leg',cx:107.5,cy:216,rx:11.5,ry:29,rz:11.5,c1:M,c2:'#9ba7b3',n:7,r:11.5})+
 part({cx:71,cy:244,rx:23,ry:11,rz:17,c1:S,c2:E,n:9})+
 part({cx:110,cy:244,rx:23,ry:11,rz:17,c1:S,c2:E,n:9})+
 arm('l')+arm('r')+
 part({cx:90,cy:156,rx:40,ry:48,rz:30,c1:S,c2:E,n:15,sq:2.2,extra:core+backB})+
 part({cx:90,cy:65.5,rx:48,ry:38.5,rz:34,c1:S,c2:E,n:17,sq:3,r:30,extra:face+backH})+
 '</div></div>';
function mount(){var st=r.querySelector('.robot-stage');if(!st||st.querySelector('.r3d'))return;var d=document.createElement('div');d.className='r3d';d.setAttribute('aria-hidden','true');d.innerHTML=html;st.appendChild(d)}
function fit(){var st=r.querySelector('.robot-stage'),sv=r.querySelector('.robot-humanoid'),pos=r.querySelector('.r3pos');if(!st||!sv||!pos)return;
  var a=st.getBoundingClientRect(),b=sv.getBoundingClientRect(),sc=a.width/(st.offsetWidth||a.width)||1,k=Math.min(b.width/180,b.height/270);
  var ox=(b.width-180*k)/2,oy=(b.height-270*k)/2;
  pos.style.left=((b.left-a.left+ox)/sc).toFixed(2)+'px';pos.style.top=((b.top-a.top+oy)/sc).toFixed(2)+'px';pos.style.transform='scale('+(k/sc).toFixed(4)+')'}
mount();
// size the 3D model exactly like the flat drawing every time a turn starts, so it never changes size
new MutationObserver(function(){if(r.classList.contains('turn'))fit()}).observe(r,{attributes:true,attributeFilter:['class']});
// keep it mounted if the bot markup is ever redrawn
new MutationObserver(mount).observe(r,{childList:true});
})();
