/* Fun and real life: builds each set up to 1,000 questions (the hand-written ones in practice.js included).
   Numbers are calculated and facts come from the tables below, so every answer follows from the data. */
(function(){
var TOTAL=1000,done={};
function rng(s){return function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}}
function shuf(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function N(x){return String(Math.round(x*100)/100)}
function item(q,right,wrong,why){return {q:q,right:right,o:[right].concat(wrong),why:why}}
/* a number answer with three believable wrong ones */
function num(q,a,why,pre,post){
  var r=rng(hash(q)),step=a%1?0.5:Math.max(1,Math.round(Math.abs(a)/10)),w=[];
  shuf([1,-1,2,-2,3,4],r).forEach(function(k){var v=a+k*step;if(w.length<3&&v>0)w.push(v)});
  for(var k=5;w.length<3;k++)w.push(a+k*step);
  function f(v){return (pre||'')+N(v)+(post||'')}
  return item(q,f(a),w.map(f),why)}
/* a word answer: wrong options drawn from a pool, never one that is also right */
function choose(q,right,pool,why,not){
  var bad=[right].concat(not||[]),w=[];
  shuf(pool,rng(hash(q))).forEach(function(x){if(w.length<3&&bad.indexOf(x)<0&&w.indexOf(x)<0)w.push(x)});
  return w.length===3?item(q,right,w,why):null}
function grid(a,b,f){var out=[];a.forEach(function(x){b.forEach(function(y){var v=f(x,y);if(v)out.push(v)})});return out}
function seq(from,to,by){var a=[];for(var i=from;i<=to;i+=by||1)a.push(i);return a}
function cedi(q,a,why){return num(q,a,why,'GHS ')}
var ITEMS=['bags of rice','crates of eggs','phone chargers','pairs of sandals','school bags','tins of paint','yards of cloth','bottles of oil'];
var NAMES=['Ama','Kofi','Esi','Yaw','Adwoa','Kwame','Akua','Fiifi','Efua','Kojo'];
var DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function nm(i){return NAMES[i%NAMES.length]}

function teasers(){return [
 grid(seq(2,20),seq(3,9),function(a,d){return num('What comes next: '+[0,1,2,3].map(function(k){return a+k*d}).join(', ')+', ...?',a+4*d,'Add '+d+' each time.')}),
 grid(seq(1,15),seq(2,8),function(a,d){var t=[a],k;for(k=0;k<4;k++)t.push(t[k]+d+k*2);return num('What comes next: '+t.slice(0,4).join(', ')+', ...?',t[4],'The gap grows by 2 each time.')}),
 grid(seq(1,9),[2,3,4,5],function(a,m){return num('What comes next: '+[a,a*m,a*m*m,a*m*m*m].join(', ')+', ...?',a*m*m*m*m,'Multiply by '+m+' each time.')}),
 grid(seq(1,9),seq(2,10),function(a,b){var t=[a,a+b],k;for(k=2;k<6;k++)t.push(t[k-1]+t[k-2]);return num('What comes next: '+t.slice(0,5).join(', ')+', ...?',t[5],'Each number is the sum of the two before it.')}),
 grid(seq(3,40),[3,4,5,6,8,9],function(n,k){return num('I think of a number, multiply it by '+k+' and add '+(k+2)+'. I get '+(n*k+k+2)+'. What is my number?',n,'Subtract '+(k+2)+', then divide by '+k+'.')}),
 grid(seq(3,20),seq(2,15),function(g,h){return num('A yard has only goats and hens. There are '+(g+h)+' heads and '+(4*g+2*h)+' legs. How many goats are there?',g,'If all were hens there would be '+(2*(g+h))+' legs. Each goat adds 2 more.')}),
 grid(seq(4,40),[2,3,4,5],function(c,m){var d=(m-1)*c;return num(nm(c)+' is '+m+' times as old as a child of '+c+'. In how many years will '+nm(c)+' be twice as old as the child?',m===2?0:d-c,'The age gap stays '+d+'. Twice as old means the child is '+d+'.',null,' years')}).filter(function(x){return x.right!=='0 years'}),
 grid(seq(0,6),seq(10,100,3),function(s,n){var e=DAYS[(s+n)%7];return choose('Today is '+DAYS[s]+'. What day will it be in '+n+' days?',e,DAYS,n+' days is '+Math.floor(n/7)+' weeks and '+(n%7)+' days.')}),
 grid(seq(1,12),seq(13,60,2),function(h,n){var e=(h-1+n)%12+1;return choose('A clock shows '+h+' o\u2019clock. What will it show '+n+' hours later?',e+' o\u2019clock',seq(1,12).map(function(x){return x+' o\u2019clock'}),'Every 12 hours the hand returns to the same place.')}),
 seq(4,60).map(function(n){return num('Each of '+n+' people shakes hands once with every other person. How many handshakes are there?',n*(n-1)/2,n+' \u00d7 '+(n-1)+' \u00f7 2.')}),
 grid(seq(3,30),[2,3,4,5],function(p,l){return num('How many cuts are needed to divide a rope of '+(p*l)+' m into pieces of '+l+' m each?',p-1,'There are '+p+' pieces, and the last cut makes two of them.')}),
 grid(seq(5,60),[2,3,4,5],function(m,n){return num(n+' machines make '+n+' items in '+m+' minutes. How long do '+(n*20)+' machines take to make '+(n*20)+' items?',m,'Each machine makes one item in '+m+' minutes.',null,' minutes')}),
 seq(8,70).map(function(d){return num('A water plant doubles in size every day and covers a pond in '+d+' days. On which day is the pond half covered?',d-1,'It doubles on the last day, from half to full.','Day ')}),
 grid(seq(1,30),[50,100,200,300],function(b,d){return num('A bag and a pen cost GHS '+(d+2*b)+' together. The bag costs GHS '+d+' more than the pen. What does the pen cost?',b,'Take away the difference, then halve.','GHS ')}),
 grid(seq(10,60,2),[3,5,7,9],function(a,g){var l=[a,a+g,a+2*g,a+3*g,a+4*g];return num('Four of these numbers are '+l.slice(0,4).join(', ')+'. The average of all five numbers is '+(a+2*g)+'. What is the fifth?',l[4],'Five times the average gives the total.')}),
 grid(seq(12,60),seq(3,11,2),function(n,g){return num('A farmer has '+n+' sheep and all but '+g+' wander off. How many are left?',g,'"All but '+g+'" means '+g+' stayed.')}),
 grid(seq(3,30),seq(2,20),function(f,b){return num('In a queue, '+f+' people are in front of '+nm(f+b)+' and '+b+' are behind. How many people are in the queue?',f+b+1,'Count those in front, those behind and '+nm(f+b)+'.')})
]}

function money(){return [
 grid(seq(5,60,5),seq(7,90,7),function(a,d){return cedi('You save GHS '+a+' every day for '+d+' days. How much do you have?',a*d,a+' \u00d7 '+d+'.')}),
 grid(seq(200,3000,200),[20,25,40,50,100],function(g,w){return num('You want GHS '+g+' and save GHS '+w+' a week. How many weeks will it take?',g/w,g+' \u00f7 '+w+'.',null,' weeks')}),
 grid(seq(20,200,10),[5,10,15,20,25,30],function(c,p){return cedi('You buy an item for GHS '+c+' and sell it for GHS '+(c+p)+'. What is your profit?',p,'Selling price minus cost.')}),
 grid([20,40,50,80,100,200,400],[5,10,15,20,25,30,40,50,60,75],function(c,p){return num('You buy at GHS '+c+' and sell at GHS '+N(c*(1+p/100))+'. What is the profit as a percentage of cost?',p,'Profit \u00f7 cost \u00d7 100.',null,'%')}),
 grid(seq(40,600,20),[5,10,15,20,25,30,50],function(p,d){return cedi('A price of GHS '+p+' is reduced by '+d+'%. What do you pay?',p*(100-d)/100,'Take '+d+'% off GHS '+p+'.')}),
 grid(seq(20,500,20),[5,10,15,20,25],function(p,d){return cedi('Something costing GHS '+p+' goes up by '+d+'%. What is the new price?',p*(100+d)/100,'Add '+d+'% of GHS '+p+'.')}),
 grid([20,50,100,200],seq(3,98,5),function(n,c){return c<n?cedi('You pay with a GHS '+n+' note for goods costing GHS '+c+'. What is your change?',n-c,n+' \u2212 '+c+'.'):null}),
 grid(seq(3,24),seq(4,30,2),function(n,p){return cedi(n+' '+ITEMS[(n+p)%ITEMS.length]+' cost GHS '+n*p+'. What does one cost?',p,'Total \u00f7 number.')}),
 grid(seq(3,12),seq(6,45,3),function(n,p){return cedi('One of a trader\u2019s '+ITEMS[(n+p)%ITEMS.length]+' sells for GHS '+p+'. What is the revenue from '+n*5+' of them?',n*5*p,'Price \u00d7 quantity.')}),
 grid(seq(100,2000,100),[5,8,10,12,15,20],function(p,r){return cedi('What is the simple interest on GHS '+p+' at '+r+'% a year for 3 years?',p*r*3/100,'Principal \u00d7 rate \u00d7 years \u00f7 100.')}),
 grid(seq(800,3000,100),[[300,200],[450,150],[500,250],[250,100]],function(i,e){return cedi('Your income is GHS '+i+'. Rent is GHS '+e[0]+' and food is GHS '+e[1]+'. How much is left?',i-e[0]-e[1],'Subtract both costs from income.')}),
 grid(seq(400,4000,100),[5,10,15,20,25],function(i,p){return cedi('You save '+p+'% of an income of GHS '+i+'. How much do you save?',i*p/100,p+'% of '+i+'.')}),
 grid([3,4,5,6,8],seq(12,90,6),function(n,s){return cedi(n+' friends share a bill of GHS '+n*s+' equally. How much does each pay?',s,'Bill \u00f7 '+n+'.')}),
 grid(seq(300,2000,100),[6,10,12],function(c,m){var pay=Math.ceil(c*1.25/m);return cedi('A phone costs GHS '+c+' cash, or '+m+' payments of GHS '+pay+'. How much extra do you pay on instalments?',pay*m-c,'Total of the payments minus the cash price.')}),
 grid(seq(100,600,50),[2,4,5,8],function(f,p){return num('A stall has fixed costs of GHS '+f*p+' and makes GHS '+p+' on each sale. How many sales cover the costs?',f,'Fixed costs \u00f7 profit per sale.')}),
 grid(seq(500,6000,250),[2,3,5,8,10],function(s,r){return cedi('You earn '+r+'% commission on sales of GHS '+s+'. What do you earn?',s*r/100,r+'% of '+s+'.')}),
 grid(seq(3,20),seq(2,9),function(a,b){var big=10*a,unit=b,dear=b+1;return choose('Which is the better buy: '+a+' kg for GHS '+a*unit+', or '+big+' kg for GHS '+big*dear+'?',a+' kg for GHS '+a*unit,[big+' kg for GHS '+big*dear,'They cost the same per kg','It cannot be worked out'],'The first is GHS '+unit+' per kg and the second GHS '+dear+'.')})
]}

var EL='Hydrogen H,Helium He,Lithium Li,Beryllium Be,Boron B,Carbon C,Nitrogen N,Oxygen O,Fluorine F,Neon Ne,Sodium Na,Magnesium Mg,Aluminium Al,Silicon Si,Phosphorus P,Sulfur S,Chlorine Cl,Argon Ar,Potassium K,Calcium Ca,Titanium Ti,Chromium Cr,Manganese Mn,Iron Fe,Cobalt Co,Nickel Ni,Copper Cu,Zinc Zn,Arsenic As,Bromine Br,Silver Ag,Tin Sn,Iodine I,Barium Ba,Tungsten W,Platinum Pt,Gold Au,Mercury Hg,Lead Pb,Uranium U'.split(',').map(function(x){return x.split(' ')});
function science(){return [
 EL.map(function(e,i){return choose('What is the chemical symbol for '+e[0].toLowerCase()+'?',e[1],EL.map(function(x){return x[1]}),e[0]+' has the symbol '+e[1]+'.')}),
 EL.map(function(e){return choose('Which element has the symbol '+e[1]+'?',e[0],EL.map(function(x){return x[0]}),e[1]+' stands for '+e[0].toLowerCase()+'.')}),
 grid(seq(20,120,5),[2,3,4,5],function(s,t){return num('A bus travels at a steady '+s+' km/h for '+t+' hours. How far does it go?',s*t,'Distance = speed \u00d7 time.',null,' km')}),
 grid(seq(20,100,4),[2,3,4,6],function(s,t){return num('A car covers '+s*t+' km in '+t+' hours. What is its average speed?',s,'Speed = distance \u00f7 time.',null,' km/h')}),
 grid(seq(2,30),[2,3,5,8,10],function(v,d){return num('A block has a mass of '+v*d+' g and a volume of '+v+' cm\u00b3. What is its density?',d,'Density = mass \u00f7 volume.',null,' g/cm\u00b3')}),
 grid(seq(2,60,2),[3,4,5,6,8],function(r,i){return num('A current of '+i+' A flows through a '+r+' ohm heater. What is the voltage?',i*r,'Voltage = current \u00d7 resistance.',null,' V')}),
 grid([40,60,100,200,500,1000,1500,2000],[2,3,4,5,6,8,10],function(w,h){return num('A '+w+' W appliance runs for '+h+' hours. How much energy does it use?',w*h/1000,'Energy in kWh = kilowatts \u00d7 hours.',null,' kWh')}),
 grid(seq(5,100,5),[2,3,4,6],function(f,d){return num('You push a cart with a force of '+f+' N for '+d+' m. How much work do you do?',f*d,'Work = force \u00d7 distance.',null,' J')}),
 grid(seq(5,95,5),[0,1],function(c,t){return t?num('Water is at '+c+' \u00b0C. What is this in kelvin (to the nearest whole number)?',c+273,'Add 273.',null,' K'):num('A reading is '+c+' \u00b0C. What is it in \u00b0F?',c*9/5+32,'Multiply by 9/5, then add 32.',null,' \u00b0F')}),
 seq(2,80).map(function(k){return num('How many metres are in '+k+' km?',k*1000,'1 km = 1,000 m.',null,' m')}),
 seq(2,60).map(function(k){return num('How many seconds are in '+k+' minutes?',k*60,'1 minute = 60 seconds.',null,' s')}),
 grid(seq(60,100,2),[3,5,10,15],function(b,m){return num('A heart beats '+b+' times a minute. How many beats in '+m+' minutes?',b*m,b+' \u00d7 '+m+'.')}),
 grid(seq(2,40),[2,3,4,5],function(m,a){return num('What force gives a '+m+' kg load an acceleration of '+a+' m/s\u00b2?',m*a,'Force = mass \u00d7 acceleration.',null,' N')}),
 grid(seq(2,30),[2,4,5,8],function(a,f){return num('A force of '+a*f+' N presses on an area of '+a+' m\u00b2. What is the pressure?',f,'Pressure = force \u00f7 area.',null,' Pa')}),
 grid(seq(2,25),[2,3,5,10],function(w,f){return num('A wave has a frequency of '+f+' Hz and a wavelength of '+w+' m. What is its speed?',f*w,'Speed = frequency \u00d7 wavelength.',null,' m/s')})
]}

/* name|capital|currency|region|internet code|calling code|area (thousand km2)|independence year|neighbours by code
   A blank field means no question is asked about it. */
var AF=('Algeria|Algiers|Algerian dinar|North|dz|213|2382|1962|tn ly ne ml mr ma;Angola|Luanda|Kwanza|Central|ao|244|1247|1975|cd cg zm na;Benin|Porto-Novo|West African CFA franc|West|bj|229|115|1960|tg bf ne ng;Botswana|Gaborone|Pula|Southern|bw|267|582|1966|na za zw zm;Burkina Faso|Ouagadougou|West African CFA franc|West|bf|226|274|1960|ml ne bj tg gh ci;Burundi|Gitega|Burundian franc|East|bi|257|28|1962|rw tz cd;Cabo Verde|Praia|Cape Verdean escudo|West|cv|238|4|1975|;Cameroon|Yaound\u00e9|Central African CFA franc|Central|cm|237|475|1960|ng td cf cg ga gq;Central African Republic|Bangui|Central African CFA franc|Central|cf|236|623|1960|td sd ss cd cg cm;Chad|N\u2019Djamena|Central African CFA franc|Central|td|235|1284|1960|ly sd cf cm ng ne;Comoros|Moroni|Comorian franc|East|km|269|2|1975|;Republic of the Congo|Brazzaville|Central African CFA franc|Central|cg|242|342|1960|ga cm cf cd ao;DR Congo|Kinshasa|Congolese franc|Central|cd|243|2345|1960|cg cf ss ug rw bi tz zm ao;C\u00f4te d\u2019Ivoire|Yamoussoukro|West African CFA franc|West|ci|225|322|1960|lr gn ml bf gh;Djibouti|Djibouti|Djiboutian franc|East|dj|253|23|1977|er et so;Egypt|Cairo|Egyptian pound|North|eg|20|1002|1922|ly sd;Equatorial Guinea||Central African CFA franc|Central|gq|240|28|1968|cm ga;Eritrea|Asmara|Nakfa|East|er|291|118|1993|sd et dj;Eswatini||Lilangeni|Southern|sz|268|17|1968|za mz;Ethiopia|Addis Ababa|Birr|East|et|251|1104||er dj so ke ss sd;Gabon|Libreville|Central African CFA franc|Central|ga|241|268|1960|gq cm cg;The Gambia|Banjul|Dalasi|West|gm|220|11|1965|sn;Ghana|Accra|Cedi|West|gh|233|239|1957|ci bf tg;Guinea|Conakry|Guinean franc|West|gn|224|246|1958|gw sn ml ci lr sl;Guinea-Bissau|Bissau|West African CFA franc|West|gw|245|36||sn gn;Kenya|Nairobi|Kenyan shilling|East|ke|254|580|1963|et so tz ug ss;Lesotho|Maseru|Loti|Southern|ls|266|30|1966|za;Liberia|Monrovia|Liberian dollar|West|lr|231|111||sl gn ci;Libya|Tripoli|Libyan dinar|North|ly|218|1760|1951|tn dz ne td sd eg;Madagascar|Antananarivo|Ariary|East|mg|261|587|1960|;Malawi|Lilongwe|Malawian kwacha|East|mw|265|118|1964|tz mz zm;Mali|Bamako|West African CFA franc|West|ml|223|1240|1960|dz ne bf ci gn sn mr;Mauritania|Nouakchott|Ouguiya|West|mr|222|1031|1960|dz ml sn;Mauritius|Port Louis|Mauritian rupee|East|mu|230|2|1968|;Morocco|Rabat|Moroccan dirham|North|ma|212|447|1956|dz;Mozambique|Maputo|Metical|East|mz|258|802|1975|tz mw zm zw za sz;Namibia|Windhoek|Namibian dollar|Southern|na|264|825|1990|ao zm bw za;Niger|Niamey|West African CFA franc|West|ne|227|1267|1960|dz ly td ng bj bf ml;Nigeria|Abuja|Naira|West|ng|234|924|1960|bj ne td cm;Rwanda|Kigali|Rwandan franc|East|rw|250|26|1962|ug tz bi cd;S\u00e3o Tom\u00e9 and Pr\u00edncipe|S\u00e3o Tom\u00e9|Dobra|Central|st|239|1|1975|;Senegal|Dakar|West African CFA franc|West|sn|221|197|1960|mr ml gn gw gm;Seychelles|Victoria|Seychellois rupee|East|sc|248|0.5|1976|;Sierra Leone|Freetown|Leone|West|sl|232|72|1961|gn lr;Somalia|Mogadishu|Somali shilling|East|so|252|638|1960|dj et ke;South Africa||Rand|Southern|za|27|1221||na bw zw mz sz ls;South Sudan|Juba|South Sudanese pound|East|ss|211|620|2011|sd et ke ug cd cf;Sudan|Khartoum|Sudanese pound|North|sd|249|1886|1956|eg ly td cf ss et er;Tanzania|Dodoma|Tanzanian shilling|East|tz|255|945|1961|ke ug rw bi cd zm mw mz;Togo|Lom\u00e9|West African CFA franc|West|tg|228|57|1960|gh bf bj;Tunisia|Tunis|Tunisian dinar|North|tn|216|164|1956|dz ly;Uganda|Kampala|Ugandan shilling|East|ug|256|242|1962|ss ke tz rw cd;Zambia|Lusaka|Zambian kwacha|East|zm|260|753|1964|cd tz mw mz zw bw na ao;Zimbabwe|Harare||East|zw|263|391|1980|zm mz za bw')
 .split(';').map(function(r){var p=r.split('|');return {n:p[0],cap:p[1],cur:p[2],reg:p[3],cc:p[4],tel:p[5],area:+p[6],yr:+p[7]||0,nb:p[8]?p[8].split(' '):[]}});
var REGIONS='Ahafo|Goaso,Ashanti|Kumasi,Bono|Sunyani,Bono East|Techiman,Central|Cape Coast,Eastern|Koforidua,Greater Accra|Accra,North East|Nalerigu,Northern|Tamale,Oti|Dambai,Savannah|Damongo,Upper East|Bolgatanga,Upper West|Wa,Volta|Ho,Western|Sekondi-Takoradi,Western North|Sefwi Wiawso'.split(',').map(function(x){return x.split('|')});
var AKAN=[['Kwasi','Akosua'],['Kwadwo','Adwoa'],['Kwabena','Abena'],['Kwaku','Akua'],['Yaw','Yaa'],['Kofi','Afua'],['Kwame','Ama']];
function africa(){
 var by={};AF.forEach(function(c){by[c.cc]=c});
 function all(k){return AF.map(function(c){return c[k]}).filter(Boolean)}
 function has(k){return AF.filter(function(c){return c[k]})}
 /* pairs left out because the border is disputed or easy to argue about */
 var skip={Morocco:['Mauritania'],Mauritania:['Morocco'],Namibia:['Zimbabwe'],Zimbabwe:['Namibia']};
 var names=all('n');
 function nbn(c){return c.nb.map(function(k){return by[k].n})}
 function list(a){a=a.slice().sort();return a.slice(0,-1).join(', ')+' or '+a[a.length-1]}
 function fours(k){var out=[],r=rng(k.length*11),from=has(k);for(var i=0;i<600;i++)out.push(shuf(from,r).slice(0,4));return out}
 var day=[];AKAN.forEach(function(d,i){['boy','girl'].forEach(function(s,g){
   day.push(choose('In Akan naming, what is a '+s+' born on '+DAYS[i]+' usually called?',d[g],AKAN.map(function(x){return x[g]}),d[g]+' is the '+DAYS[i]+' name.'));
   day.push(choose('In Akan naming, on which day was a '+s+' called '+d[g]+' usually born?',DAYS[i],DAYS,d[g]+' is the '+DAYS[i]+' name.'))})});
 var reg=[];REGIONS.forEach(function(r){
   reg.push(choose('What is the capital of the '+r[0]+' Region of Ghana?',r[1],REGIONS.map(function(x){return x[1]}),r[1]+' is the '+r[0]+' regional capital.'));
   reg.push(choose(r[1]+' is the capital of which region of Ghana?',r[0],REGIONS.map(function(x){return x[0]}),'It is the capital of the '+r[0]+' Region.'))});
 return [reg,day,
 has('cap').map(function(c){return choose('What is the capital of '+c.n+'?',c.cap,all('cap'),c.cap+' is the capital of '+c.n+'.')}),
 has('cap').filter(function(c){return c.cap!==c.n}).map(function(c){return choose(c.cap+' is the capital of which country?',c.n,names,c.cap+' is the capital of '+c.n+'.')}),
 has('cur').map(function(c){return choose('Which currency is used in '+c.n+'?',c.cur,all('cur'),c.n+' uses the '+c.cur+'.')}),
 AF.map(function(c){var part={North:'Northern Africa',West:'Western Africa',East:'Eastern Africa',Southern:'Southern Africa',Central:'Middle (Central) Africa'};return choose('In the United Nations grouping, which part of Africa is '+c.n+' in?',part[c.reg],Object.keys(part).map(function(k){return part[k]}),c.n+' is listed in '+part[c.reg]+'.')}),
 AF.map(function(c){return choose('Which country uses the internet domain .'+c.cc+'?',c.n,names,'.'+c.cc+' belongs to '+c.n+'.')}),
 AF.map(function(c){return choose('What is the internet country domain of '+c.n+'?','.'+c.cc,all('cc').map(function(x){return '.'+x}),c.n+' uses .'+c.cc+'.')}),
 AF.map(function(c){return choose('Which country has the international calling code +'+c.tel+'?',c.n,names,'+'+c.tel+' is the code for '+c.n+'.')}),
 AF.map(function(c){return choose('What is the international calling code of '+c.n+'?','+'+c.tel,all('tel').map(function(x){return '+'+x}),c.n+' uses +'+c.tel+'.')}),
 [].concat.apply([],AF.map(function(c){return nbn(c).map(function(b){
  var wrong=shuf(names.filter(function(n){return n!==c.n&&nbn(c).indexOf(n)<0&&(skip[c.n]||[]).indexOf(n)<0}),rng(hash(c.n+b))).slice(0,3);
  return item('Which of these shares a land border with '+c.n+': '+list([b].concat(wrong))+'?',b,wrong,b+' borders '+c.n+'.')})})),
 AF.filter(function(c){return c.nb.length>=3}).map(function(c){var others=shuf(names.filter(function(n){return n!==c.n&&nbn(c).indexOf(n)<0&&(skip[c.n]||[]).indexOf(n)<0}),rng(hash(c.n)));return item('Which of these countries does NOT border '+c.n+'?',others[0],shuf(nbn(c),rng(hash(c.n)+1)).slice(0,3),others[0]+' has no land border with '+c.n+'.')}),
 has('yr').map(function(c){return num('In what year did '+c.n+' gain independence?',c.yr,c.n+': '+c.yr+'.')}).map(function(x,i){var y=+x.right,w=[y-3,y-1,y+2,y+5,y+8].filter(function(v){return v!==y});return item(x.q,x.right,shuf(w,rng(y+i)).slice(0,3).map(String),x.why)}),
 fours('yr').map(function(g){var t=g.slice().sort(function(a,b){return a.yr-b.yr});return t[1].yr-t[0].yr<2?null:item('Which of these gained independence first: '+list(g.map(function(c){return c.n}))+'?',t[0].n,t.slice(1).map(function(c){return c.n}),t.map(function(c){return c.n+' '+c.yr}).join(', ')+'.')}),
 fours('area').map(function(g){var t=g.slice().sort(function(a,b){return b.area-a.area});return t[0].area<1.5*t[1].area?null:item('Which of these is the largest in area: '+list(g.map(function(c){return c.n}))+'?',t[0].n,t.slice(1).map(function(c){return c.n}),t[0].n+' is the largest of the four.')})
 ]}
var SETS={'Brain teasers':teasers,'Money sense':money,'Everyday science':science,'Ghana and Africa':africa};
/* takes one question from each pattern in turn, so no pattern crowds out the others */
window.LNFun=function(sub,have){
  if(!SETS[sub])return [];
  if(done[sub])return done[sub];
  var seen={},out=[],want=TOTAL-(have||[]).length;(have||[]).forEach(function(x){seen[x.q]=1});
  var lists=SETS[sub]().map(function(l,i){return shuf(l.filter(Boolean),rng(100+i))});
  for(var k=0,more=true;more&&out.length<want;k++){more=false;
    lists.forEach(function(l){if(k<l.length){more=true;var x=l[k];if(out.length<want&&!seen[x.q]){seen[x.q]=1;x.tag=sub;out.push(x)}}})}
  return done[sub]=out};
})();
