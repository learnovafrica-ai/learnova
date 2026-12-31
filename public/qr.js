/* Small QR code maker (byte mode, error correction M, versions 1 to 6: up to 106 characters).
   window.lnQR(text) returns a square array of true (dark) and false, or null if the text is too long. */
(function(){
  var DATA=[16,28,44,64,86,108],ECC=[10,16,26,18,24,16],BLOCKS=[1,1,1,2,2,4];
  var EXP=[],LOG=[];for(var i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}
  function mul(a,b){return a&&b?EXP[(LOG[a]+LOG[b])%255]:0}
  function ecc(data,n){
    var g=[1],i,j;
    for(i=0;i<n;i++){var h=g.concat(0);for(j=0;j<g.length;j++)h[j+1]^=mul(g[j],EXP[i]);g=h}
    var r=data.concat(new Array(n).fill(0));
    for(i=0;i<data.length;i++){var f=r[i];if(f)for(j=0;j<g.length;j++)r[i+j]^=mul(g[j],f)}
    return r.slice(data.length);
  }
  window.lnQR=function(text){
    var bytes=Array.from(new TextEncoder().encode(text)),v=0,i,j;
    while(v<6&&bytes.length>DATA[v]-2)v++;
    if(v===6)return null;
    var bits=[],put=function(val,n){for(var k=n-1;k>=0;k--)bits.push(val>>>k&1)};
    put(4,4);put(bytes.length,8);bytes.forEach(function(b){put(b,8)});put(0,Math.min(4,DATA[v]*8-bits.length));
    while(bits.length%8)bits.push(0);
    var cw=[];for(i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));
    for(i=0;cw.length<DATA[v];i++)cw.push(i%2?17:236);
    var nb=BLOCKS[v],len=DATA[v]/nb,D=[],E=[],all=[];
    for(i=0;i<nb;i++){D.push(cw.slice(i*len,(i+1)*len));E.push(ecc(D[i],ECC[v]))}
    for(j=0;j<len;j++)for(i=0;i<nb;i++)all.push(D[i][j]);
    for(j=0;j<ECC[v];j++)for(i=0;i<nb;i++)all.push(E[i][j]);
    var n=21+4*v,m=[],used=[];
    for(i=0;i<n;i++){m.push(new Array(n).fill(false));used.push(new Array(n).fill(false))}
    function set(r,c,d){if(r>=0&&c>=0&&r<n&&c<n){m[r][c]=!!d;used[r][c]=true}}
    function finder(r,c){for(var y=-1;y<=7;y++)for(var z=-1;z<=7;z++){var d=Math.max(Math.abs(y-3),Math.abs(z-3));set(r+y,c+z,d!==2&&d!==4)}}
    finder(0,0);finder(0,n-7);finder(n-7,0);
    for(i=8;i<n-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
    if(v>0)for(i=-2;i<=2;i++)for(j=-2;j<=2;j++)set(n-7+i,n-7+j,Math.max(Math.abs(i),Math.abs(j))!==1);
    /* format bits: level M, mask 0 */
    var F=0x5412,bit=function(k){return F>>>k&1};
    for(i=0;i<6;i++)set(i,8,bit(i));
    set(7,8,bit(6));set(8,8,bit(7));set(8,7,bit(8));
    for(i=9;i<15;i++)set(8,14-i,bit(i));
    for(i=0;i<8;i++)set(8,n-1-i,bit(i));
    for(i=8;i<15;i++)set(n-15+i,8,bit(i));
    set(n-8,8,1);
    var k=0;
    for(var right=n-1;right>=1;right-=2){
      if(right===6)right=5;
      for(var t=0;t<n;t++)for(j=0;j<2;j++){
        var c=right-j,r=((right+1)&2)===0?n-1-t:t;
        if(used[r][c])continue;
        var d=k<all.length*8?all[k>>>3]>>>(7-(k&7))&1:0;k++;
        m[r][c]=!!(d^((r+c)%2===0?1:0));
      }
    }
    return m;
  };
})();
