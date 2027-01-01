/* Advanced practice: trap and multi-step questions. Normal practice is unchanged. */
(function(){
var out,seen,h;
function rnd(){h=(h*1664525+1013904223)%4294967296;return h/4294967296}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function add(tag,q,right,wrong,why){if(seen[q])return;var o=[String(right)];wrong.forEach(function(w){w=String(w);if(o.length<4&&o.indexOf(w)<0)o.push(w)});if(o.length<4)return;seen[q]=1;out.push({q:q,right:o[0],o:o,why:why,tag:tag})}
function N(x){return Math.round(x*100)/100}
/* numbers: wrong choices are the usual mistakes first, then near values */
function num(tag,q,a,traps,why,unit){function f(v){return N(v)+(unit||'')}var w=traps.concat([a+1,a+2,a*2,a+5,a+10]).filter(function(v){return N(v)!==N(a)});add(tag,q,f(a),w.map(f),why)}
function maths(){for(var i=1;i<=23;i++)for(var j=1;j<=23;j++){
  var p=2+3*j,full=100*(i+2),sale=full*(100-p)/100;
  num('Reverse percentages','After a '+p+'% discount an item costs GHS '+N(sale)+'. What was the original price in GHS?',full,[sale*(100+p)/100,sale+p],'Divide by (100% − discount).');
  var up=3*i,down=3*j,net=up-down-up*down/100;
  num('Successive change','A price rises by '+up+'% and then falls by '+down+'%. What is the overall percentage change? (A fall is negative.)',net,[up-down,down-up,-net],'Multiply the two factors; do not just add the percentages.','%');
  var a=20+5*i,b=a+5*j;
  num('Average speed','A car covers a distance at '+a+' km/h and returns the same distance at '+b+' km/h. What is the average speed? (2 d.p.)',2*a*b/(a+b),[(a+b)/2,b-a],'Total distance ÷ total time.',' km/h');
  var k=i+1,c=k*j+i+20,d=i+3;
  var x=Math.floor((c-d)/k)+1;
  num('Inequalities','What is the smallest integer x for which '+c+' − '+k+'x < '+d+'?',x,[x-1,-x,x+1],'The inequality sign flips when you divide by a negative number.');
  var m=30+i,n=j+1,t=i+2;
  num('Brackets','Solve: '+m+' − (x − '+n+') = '+t,m+n-t,[m-n-t,t-m+n,m-t],'The minus sign changes both terms inside the bracket.');
  var r=i+2,g=j+1,T=r+g,pr=r*(r-1),den=T*(T-1);
  add('Probability','A bag has '+r+' red and '+g+' green balls. Two are drawn without replacement. Find P(both red).',pr+'/'+den,[r*r+'/'+T*T,r*(r-1)+'/'+T*T,r*r+'/'+den,2*r+'/'+T,r+'/'+T],'The second draw has one ball fewer.');
}}
function science(){for(var i=1;i<=23;i++)for(var j=1;j<=23;j++){
  var R=i*(j+1),S=i*(j+1)*j,Rp=R*S/(R+S);
  num('Parallel resistors','Resistors of '+R+' Ω and '+S+' Ω are in parallel. What is the combined resistance? (2 d.p.)',Rp,[R+S,(R+S)/2],'Product ÷ sum.',' Ω');
  var n=1+(i%5),hl=j+1,start=320*i;
  num('Half-life',start+' g of a substance has a half-life of '+hl+' days. How much is left after '+n*hl+' days?',start/Math.pow(2,n),[start/(2*n),start-start/Math.pow(2,n),start/n],'Halve the amount once for each half-life.',' g');
  var mass=2*i,v=j+2;
  num('Kinetic energy','A '+mass+' kg object moves at '+v+' m/s. Its speed is then doubled. What is the new kinetic energy?',2*mass*v*v,[mass*v*v,mass*v,mass*v*v/2],'KE = ½mv², so doubling speed gives four times the energy.',' J');
  var F=20*i,area=100*j;
  num('Pressure units','A force of '+F+' N acts on '+area+' cm². What is the pressure in pascals? (2 d.p.)',F*10000/area,[F/area,F*100/area,F*area],'Change cm² to m² first: divide by 10,000.',' Pa');
  var input=200*i,eff=12+3*j,useful=input*eff/100;
  num('Efficiency','A machine takes in '+input+' J and wastes '+(input-useful)+' J. What is its efficiency?',eff,[100-eff,eff/2],'Useful output = input − waste.','%');
  var img=5*i,mag=100*j;
  num('Magnification','A drawing of a cell is '+img+' mm long at a magnification of ×'+mag+'. What is the real length in micrometres?',img*1000/mag,[img/mag,img*mag,img*100/mag],'Real size = image ÷ magnification; 1 mm = 1000 µm.',' µm');
}}
function english(){
  var box='box,bunch,list,set,bag,basket,pile,collection,packet,crate,bundle,row'.split(','),things='mangoes,oranges,books,keys,pens,letters,photographs,bottles,files,shoes,coins,cups'.split(',');
  var who='teacher,headmaster,captain,manager,nurse,chief,driver,farmer,prefect,librarian,coach,secretary'.split(','),they='students,parents,players,workers,patients,elders,passengers,traders,pupils,visitors,members,clerks'.split(',');
  function v(q,right,why){add('Agreement',q,right,[right==='is'?'are':'is','have','be'],why)}
  box.forEach(function(b){things.forEach(function(t){v('The '+b+' of '+t+' ___ on the table.','is','The subject is "'+b+'", not "'+t+'".')})});
  who.forEach(function(w){they.forEach(function(t){
    v('The '+w+', as well as the '+t+', ___ ready.','is','"As well as" does not make the subject plural.');
    v('Neither the '+w+' nor the '+t+' ___ ready.','are','With "neither ... nor", the verb agrees with the nearer subject.');
    v('Neither the '+t+' nor the '+w+' ___ ready.','is','The nearer subject is singular.')})});
  they.forEach(function(t){
    v('Each of the '+t+' ___ expected to attend.','is','"Each" is singular.');
    v('A number of '+t+' ___ waiting outside.','are','"A number of" means several.');
    v('The number of '+t+' ___ rising.','is','"The number" is one figure.')});
}
var EV='1471,the Portuguese reached the coast near Elmina;1482,building began on Elmina Castle;1844,the Bond of 1844 was signed;1874,the Gold Coast became a British colony;1897,the Aborigines’ Rights Protection Society was formed;1900,the Yaa Asantewaa War broke out;1920,the National Congress of British West Africa was formed;1925,the Guggisberg Constitution came in;1927,Achimota College opened;1945,the United Nations was founded;1946,the Burns Constitution came in;1947,the UGCC was founded;1948,ex-servicemen were shot at the Christiansborg crossroads;1949,the CPP was formed;1950,Positive Action was declared;1951,the CPP won its first general election;1952,Nkrumah became Prime Minister;1954,the National Liberation Movement was formed;1956,British Togoland voted to join the Gold Coast;1957,Ghana gained independence;1958,the All-African Peoples’ Conference met in Accra;1960,Ghana became a republic;1963,the OAU was formed;1964,Ghana voted to become a one-party state;1966,Nkrumah was overthrown;1969,the Second Republic began;1972,Acheampong seized power;1975,ECOWAS was formed;1978,Akuffo replaced Acheampong;1979,the Third Republic began;1981,Rawlings’ 31 December coup took place;1983,the Economic Recovery Programme began;1992,voters approved the Fourth Republic Constitution;2000,Kufuor was first elected President;2002,the African Union was launched;2007,oil was discovered offshore in Ghana;2008,Mills was elected President';
function social(){var ev=EV.split(';').map(function(r){return[+r.slice(0,4),r.slice(5)]});
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
  for(var n=0;n<5000&&out.length<600;n++){var g=mix(ev).slice(0,4),last=n%2;g.sort(function(a,b){return last?b[0]-a[0]:a[0]-b[0]});
    var key=last+g.map(function(e){return e[0]}).sort().join();if(seen[key])continue;seen[key]=1;
    add('Chronology','Which of these happened '+(last?'LAST':'FIRST')+': '+mix(g).map(function(e){return e[1]}).join('; ')+'?',cap(g[0][1]),g.slice(1).map(function(e){return cap(e[1])}),g.map(function(e){return cap(e[1])+' ('+e[0]+')'}).join('. ')+'.')}
}
var F={'Core Mathematics':maths,'English Language':english,'Integrated Science':science,'Social Studies':social},done={};
window.LNAdv=function(sub){if(!F[sub])return[];if(!done[sub]){out=[];seen={};h=7;F[sub]();done[sub]=out}return done[sub]};
window.LNAdv.keys=Object.keys(F);
})();
