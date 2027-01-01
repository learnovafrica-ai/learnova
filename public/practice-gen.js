/* Calculated practice questions: 4 patterns x 400 number pairs = 1,600 per subject. Every answer is computed. */
(function(){
function N(x){return String(Math.round(x*100)/100)}
/* [topic, question(i,j), answer(i,j), working(i,j)] with i and j running from 1 to 20 */
var S={
'shs|Core Mathematics':[
 ['Simple equations',function(i,j){return 'Solve for x: '+(j+1)+'x + 7 = '+((j+1)*i+7)},function(i){return i},'Subtract 7, then divide by the number in front of x.'],
 ['Percentages',function(i,j){return 'Find '+5*i+'% of '+20*j+'.'},function(i,j){return i*j},'Divide the percentage by 100, then multiply.'],
 ['Area',function(i,j){return 'A rectangle is '+(i+20)+' cm long and '+j+' cm wide. Find its area in cm².'},function(i,j){return (i+20)*j},'Area = length × width.'],
 ['Simple interest',function(i,j){return 'Find the simple interest on GHS '+100*i+' at '+j+'% a year for 2 years, in GHS.'},function(i,j){return 2*i*j},'Interest = principal × rate × time ÷ 100.']],
'shs|Elective Mathematics':[
 ['Gradient',function(i,j){return 'Find the gradient of the line through (1, '+i+') and (3, '+(i+2*j)+').'},function(i,j){return j},'Change in y divided by change in x.'],
 ['Sequences',function(i,j){return 'An AP starts at '+i+' with common difference '+j+'. Find the 10th term.'},function(i,j){return i+9*j},'a + (n − 1)d.'],
 ['Quadratics',function(i,j){return 'Find the larger root of x² − '+(2*i+j)+'x + '+i*(i+j)+' = 0.'},function(i,j){return i+j},'Factorise into two brackets.'],
 ['Vectors',function(i,j){return 'Find the dot product of ('+i+', '+j+') and (3, 2).'},function(i,j){return 3*i+2*j},'Multiply matching parts and add.']],
'shs|Physics':[
 ['Force',function(i,j){return 'What force gives a '+i+' kg mass an acceleration of '+j+' m/s²? (N)'},function(i,j){return i*j},'F = ma.'],
 ['Speed',function(i,j){return 'A car covers '+i*(j+4)+' m in '+i+' s. Find its speed in m/s.'},function(i,j){return j+4},'Speed = distance ÷ time.'],
 ['Electricity',function(i,j){return 'A current of '+i+' A flows through '+(j+1)+' Ω. Find the voltage in V.'},function(i,j){return i*(j+1)},'V = IR.'],
 ['Energy',function(i,j){return 'Find the kinetic energy of a '+2*i+' kg object moving at '+j+' m/s. (J)'},function(i,j){return i*j*j},'KE = ½mv².']],
'shs|Chemistry':[
 ['Moles',function(i,j){return 'How many moles are in '+i*(j+10)+' g of a substance with molar mass '+(j+10)+' g/mol?'},function(i){return i},'Moles = mass ÷ molar mass.'],
 ['Mass',function(i,j){return 'Find the mass in g of '+i+' mol of a substance with molar mass '+(j+30)+' g/mol.'},function(i,j){return i*(j+30)},'Mass = moles × molar mass.'],
 ['Concentration',function(i,j){return j*i+' mol of solute is dissolved to make '+j+' dm³. Find the concentration in mol/dm³.'},function(i){return i},'Concentration = moles ÷ volume.'],
 ['Atomic structure',function(i,j){return 'An atom has mass number '+(2*i+j+1)+' and '+(i+1)+' protons. How many neutrons?'},function(i,j){return i+j},'Neutrons = mass number − protons.']],
'shs|Financial Accounting':[
 ['Gross profit',function(i,j){return 'Sales are GHS '+(100*i+3000)+' and cost of sales is GHS '+50*j+'. Find gross profit.'},function(i,j){return 100*i+3000-50*j},'Sales − cost of sales.'],
 ['Capital',function(i,j){return 'Opening capital GHS '+1000*i+', profit GHS '+100*j+', drawings GHS 50. Find closing capital.'},function(i,j){return 1000*i+100*j-50},'Opening capital + profit − drawings.'],
 ['Accounting equation',function(i,j){return 'Assets are GHS '+(500*i+3000)+' and liabilities GHS '+100*j+'. Find capital.'},function(i,j){return 500*i+3000-100*j},'Capital = assets − liabilities.'],
 ['Depreciation',function(i,j){return 'A machine costs GHS '+100*i*(j+1)+', lasts '+(j+1)+' years and has no scrap value. Find yearly straight-line depreciation.'},function(i){return 100*i},'Cost ÷ useful life.']],
'shs|Economics':[
 ['Revenue',function(i,j){return 'Price is GHS '+(i+4)+' and '+10*j+' units are sold. Find total revenue.'},function(i,j){return (i+4)*10*j},'Price × quantity.'],
 ['Costs',function(i,j){return 'Total cost of '+10*j+' units is GHS '+10*j*(i+2)+'. Find average cost.'},function(i){return i+2},'Total cost ÷ output.'],
 ['Elasticity',function(i,j){return 'Price rises '+i+'% and quantity demanded falls '+i*j+'%. Find the size of price elasticity.'},function(i,j){return j},'% change in quantity ÷ % change in price.'],
 ['National income',function(i,j){return 'C = '+100*i+', I = '+10*j+', G = 50, with no trade. Find national income.'},function(i,j){return 100*i+10*j+50},'Y = C + I + G.']],
'uni|Statistics and Probability':[
 ['Mean',function(i,j){return 'Find the mean of '+i+', '+(i+3*j)+' and '+(i+6*j)+'.'},function(i,j){return i+3*j},'Add, then divide by 3.'],
 ['Range',function(i,j){return 'Find the range of '+(i+j+30)+', '+i+' and '+(i+15)+'.'},function(i,j){return j+30},'Largest − smallest.'],
 ['Probability',function(i,j){return 'A bag has '+i+' red and '+j+' blue balls. Find the probability of red, to 2 decimal places.'},function(i,j){return i/(i+j)},'Favourable ÷ total.'],
 ['Expected value',function(i,j){return 'You win GHS '+10*i+' with probability 0.'+(j<10?'0':'')+j*1+', else nothing. Find the expected value.'},function(i,j){return 10*i*(j<10?j/100:j/100)},'Value × probability.']],
'uni|Calculus':[
 ['Derivatives',function(i,j){return 'f(x) = '+i+'x². Find f′('+j+').'},function(i,j){return 2*i*j},'f′(x) = 2ax.'],
 ['Second derivative',function(i,j){return 'f(x) = '+i+'x³. Find f″('+j+').'},function(i,j){return 6*i*j},'f″(x) = 6ax.'],
 ['Integrals',function(i,j){return 'Evaluate ∫ from 0 to '+j+' of '+2*i+'x dx.'},function(i,j){return i*j*j},'The integral is ax².'],
 ['Limits',function(i,j){return 'Find the limit of (x² − '+j*j+')/(x − '+j+') + '+i+' as x → '+j+'.'},function(i,j){return 2*j+i},'Factorise and cancel first.']],
'uni|Linear Algebra':[
 ['Determinants',function(i,j){return 'Find the determinant of [['+i+', '+j+'], [3, 5]].'},function(i,j){return 5*i-3*j},'ad − bc.'],
 ['Dot product',function(i,j){return 'u = ('+i+', 2, 1), v = (4, '+j+', 3). Find u · v.'},function(i,j){return 4*i+2*j+3},'Multiply matching parts and add.'],
 ['Eigenvalues',function(i,j){return 'Find the sum of the eigenvalues of [['+i+', 1], [2, '+j+']].'},function(i,j){return i+j},'It equals the trace.'],
 ['Matrix product',function(i,j){return 'A = [['+i+', 2], [0, 1]], B = [[3, 0], ['+j+', 1]]. Find the top-left entry of AB.'},function(i,j){return 3*i+2*j},'Row of A × column of B.']],
'uni|Microeconomics':[
 ['Equilibrium',function(i,j){return 'Qd = '+(2*(i+20)-j)+' − P and Qs = P − '+j+'. Find the equilibrium price.'},function(i){return i+20},'Set Qd = Qs.'],
 ['Marginal cost',function(i,j){return 'Total cost rises from '+100*i+' to '+(100*i+5*j)+' when output rises by 5. Find marginal cost.'},function(i,j){return j},'Change in cost ÷ change in output.'],
 ['Profit',function(i,j){return 'A firm sells '+10*j+' units at '+(i+10)+' each. Total cost is 50. Find profit.'},function(i,j){return 10*j*(i+10)-50},'Revenue − cost.'],
 ['Consumer surplus',function(i,j){return 'Demand is a straight line from price '+(i+50)+' at zero quantity. At price 50 buyers take '+2*j+' units. Find consumer surplus.'},function(i,j){return i*j},'½ × base × height.']],
'uni|Introduction to Programming':[
 ['Python arithmetic',function(i,j){return 'What does print('+i+' + '+j+' * 3) show?'},function(i,j){return i+j*3},'Multiplication comes first.'],
 ['Remainders',function(i,j){return 'What does print('+(100+i)+' % '+(j+1)+') show?'},function(i,j){return (100+i)%(j+1)},'% gives the remainder.'],
 ['Loops',function(i,j){return 't = 0\u003b for k in range('+i+'): t += '+j+'. What is t?'},function(i,j){return i*j},'The loop runs once for each number in range.'],
 ['Strings',function(i,j){return 'What is len("ab" * '+i+') + '+j+' in Python?'},function(i,j){return 2*i+j},'"ab" has 2 characters.']]
};
var done={};
function build(key){
  var out=[];
  (S[key]||[]).forEach(function(p){
    for(var i=1;i<=20;i++)for(var j=1;j<=20;j++){
      var a=p[2](i,j),step=a%1?0.07:Math.max(1,Math.round(Math.abs(a)/10)),o=[N(a)],k=1;
      [a+step,a-step,a+2*step,a-2*step,a+3*step].forEach(function(w){if(o.length<4&&(a<0||w>=0)&&o.indexOf(N(w))<0)o.push(N(w))});
      while(o.length<4){var w=N(a+3*step+(k++)*step);if(o.indexOf(w)<0)o.push(w)}
      out.push({q:p[1](i,j),right:o[0],o:o,why:p[3],tag:p[0]})}});
  return out}
window.LNGen=function(level,sub){var k=level+'|'+sub;return done[k]||(done[k]=build(k))};
window.LNGen.keys=Object.keys(S);
})();

/* English, Integrated Science and Social Studies: built from the fact tables below. */
(function(){
function P(s){return s.split(';').map(function(r){return r.split(',')})}
function seeded(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return function(){h=(h*1664525+1013904223)%4294967296;return h/4294967296}}
function add(out,topic,q,right,pool,why){var r=seeded(q),o=[right],p=pool.slice();while(o.length<4&&p.length){var w=p.splice(Math.floor(r()*p.length),1)[0];if(o.indexOf(w)<0)o.push(w)}if(o.length===4)out.push({q:q,right:right,o:o,why:why||'',tag:topic})}
function col(t,i){return t.map(function(x){return x[i]})}
/* both directions of a two-column table */
function pair(out,topic,t,f,g){t.forEach(function(x){var why=x[0]+': '+x[1]+'.';if(f)add(out,topic,f.replace('*',x[0]),x[1],col(t,1),why);if(g)add(out,topic,g.replace('*',x[1]),x[0],col(t,0),why)})}
var VERBS=P('go,went,gone;eat,ate,eaten;see,saw,seen;take,took,taken;give,gave,given;write,wrote,written;drive,drove,driven;ride,rode,ridden;speak,spoke,spoken;break,broke,broken;choose,chose,chosen;freeze,froze,frozen;steal,stole,stolen;wake,woke,woken;begin,began,begun;drink,drank,drunk;ring,rang,rung;sing,sang,sung;swim,swam,swum;sink,sank,sunk;know,knew,known;grow,grew,grown;throw,threw,thrown;blow,blew,blown;fly,flew,flown;draw,drew,drawn;wear,wore,worn;tear,tore,torn;swear,swore,sworn;bear,bore,borne;fall,fell,fallen;shake,shook,shaken;forget,forgot,forgotten;hide,hid,hidden;bite,bit,bitten;rise,rose,risen;arise,arose,arisen;do,did,done;lie (rest),lay,lain;lay (put down),laid,laid;pay,paid,paid;say,said,said;buy,bought,bought;bring,brought,brought;think,thought,thought;fight,fought,fought;seek,sought,sought;catch,caught,caught;teach,taught,taught;sell,sold,sold;tell,told,told;hold,held,held;stand,stood,stood;understand,understood,understood;sit,sat,sat;win,won,won;dig,dug,dug;hang (a picture),hung,hung;swing,swung,swung;sting,stung,stung;feel,felt,felt;keep,kept,kept;sleep,slept,slept;sweep,swept,swept;leave,left,left;meet,met,met;lead,led,led;feed,fed,fed;flee,fled,fled;find,found,found;bind,bound,bound;grind,ground,ground;lose,lost,lost;send,sent,sent;spend,spent,spent;build,built,built;lend,lent,lent');
var PLUR=P('child,children;man,men;woman,women;foot,feet;tooth,teeth;goose,geese;mouse,mice;ox,oxen;person,people;knife,knives;leaf,leaves;life,lives;wife,wives;thief,thieves;shelf,shelves;half,halves;loaf,loaves;wolf,wolves;roof,roofs;chief,chiefs;potato,potatoes;tomato,tomatoes;hero,heroes;echo,echoes;photo,photos;piano,pianos;city,cities;baby,babies;lady,ladies;story,stories;key,keys;boy,boys;day,days;box,boxes;church,churches;bush,bushes;bus,buses;crisis,crises;analysis,analyses;thesis,theses;basis,bases;criterion,criteria;phenomenon,phenomena;bacterium,bacteria;datum,data;fungus,fungi;nucleus,nuclei;stimulus,stimuli;brother-in-law,brothers-in-law;passer-by,passers-by;sheep,sheep;deer,deer;aircraft,aircraft;species,species');
var OPP=P('ancient,modern;accept,reject;arrive,depart;ascend,descend;brave,cowardly;bright,dim;broad,narrow;cheap,expensive;create,destroy;deep,shallow;early,late;empty,full;entrance,exit;expand,contract;export,import;false,true;generous,stingy;guilty,innocent;hard,soft;heavy,light;humble,proud;increase,decrease;include,exclude;junior,senior;lend,borrow;major,minor;maximum,minimum;natural,artificial;optimist,pessimist;permanent,temporary;public,private;rare,common;rigid,flexible;rough,smooth;success,failure;victory,defeat;wisdom,folly;praise,blame;scarce,plentiful;admit,deny;analyse,synthesise;vertical,horizontal;voluntary,compulsory;presence,absence;profit,loss');
var SYN=P('abundant,plentiful;assist,help;begin,commence;brief,short;cautious,careful;conceal,hide;difficult,arduous;enormous,huge;famous,renowned;furious,enraged;glad,delighted;honest,truthful;hostile,unfriendly;idle,lazy;imitate,copy;obtain,acquire;odd,strange;peculiar,distinctive;purchase,buy;rapid,swift;reluctant,unwilling;require,need;reveal,disclose;sad,sorrowful;stubborn,obstinate;sufficient,adequate;terminate,end;vacant,unoccupied;wealthy,affluent;weary,tired;frank,candid;vivid,graphic;feeble,weak;prohibit,forbid;accurate,precise;humorous,witty;lucid,clear;diligent,hardworking;scanty,meagre;perilous,dangerous;ancestor,forefather;annual,yearly;assemble,gather;astonish,amaze;bashful,shy;calm,tranquil;colossal,gigantic;commend,praise;courteous,polite;deceive,mislead;decline,refuse;eager,keen;eradicate,eliminate;fragile,delicate;futile,useless;gloomy,dismal;hazard,risk;inquire,ask;jubilant,joyful;lethargic,sluggish;mend,repair;notorious,infamous;opulent,luxurious;placid,serene;prudent,wise;rebuke,scold;remedy,cure;tedious,boring;timid,fearful;vanish,disappear');
var ELEM=P('Hydrogen,H,1;Helium,He,2;Lithium,Li,3;Beryllium,Be,4;Boron,B,5;Carbon,C,6;Nitrogen,N,7;Oxygen,O,8;Fluorine,F,9;Neon,Ne,10;Sodium,Na,11;Magnesium,Mg,12;Aluminium,Al,13;Silicon,Si,14;Phosphorus,P,15;Sulphur,S,16;Chlorine,Cl,17;Argon,Ar,18;Potassium,K,19;Calcium,Ca,20;Chromium,Cr,24;Manganese,Mn,25;Iron,Fe,26;Cobalt,Co,27;Nickel,Ni,28;Copper,Cu,29;Zinc,Zn,30;Bromine,Br,35;Silver,Ag,47;Tin,Sn,50;Iodine,I,53;Barium,Ba,56;Platinum,Pt,78;Gold,Au,79;Mercury,Hg,80;Lead,Pb,82;Uranium,U,92');
var UNITS=P('force,newton;energy,joule;power,watt;pressure,pascal;electric current,ampere;potential difference,volt;resistance,ohm;electric charge,coulomb;frequency,hertz;temperature,kelvin;mass,kilogram;length,metre;time,second;amount of substance,mole;luminous intensity,candela;capacitance,farad');
var TOOLS=P('thermometer,temperature;barometer,atmospheric pressure;ammeter,electric current;voltmeter,potential difference;hydrometer,relative density of liquids;hygrometer,humidity;anemometer,wind speed;rain gauge,rainfall;spring balance,weight;stopwatch,time intervals;seismograph,earthquake waves;sphygmomanometer,blood pressure;lactometer,purity of milk;manometer,gas pressure;measuring cylinder,volume of a liquid');
var BODY=P('heart,pumps blood round the body;lungs,exchange oxygen and carbon dioxide;kidneys,filter urea from the blood;liver,produces bile;stomach,begins the digestion of protein;small intestine,absorbs most digested food;large intestine,absorbs water from undigested food;pancreas,secretes insulin;gall bladder,stores bile;skin,protects the body and helps control temperature;brain,coordinates the activities of the body;red blood cells,carry oxygen;white blood cells,defend against disease;platelets,help the blood to clot;ovary,produces eggs;testis,produces sperm;uterus,holds the developing baby;trachea,carries air to the bronchi;oesophagus,carries food to the stomach;roots,absorb water and mineral salts;xylem,transports water up a plant;phloem,transports manufactured food in plants;stomata,allow gases to pass in and out of leaves;chloroplast,is where photosynthesis takes place;mitochondrion,is where aerobic respiration releases energy;nucleus,controls the activities of the cell;ribosome,makes proteins');
var VIT=P('vitamin A,night blindness;vitamin B1,beriberi;vitamin B3,pellagra;vitamin C,scurvy;vitamin D,rickets;vitamin K,poor blood clotting;iron,anaemia;iodine,goitre;protein,kwashiorkor');
var COMP=P('water,H2O;carbon dioxide,CO2;carbon monoxide,CO;sodium chloride,NaCl;hydrochloric acid,HCl;sulphuric acid,H2SO4;nitric acid,HNO3;sodium hydroxide,NaOH;potassium hydroxide,KOH;calcium hydroxide,Ca(OH)2;calcium carbonate,CaCO3;calcium oxide,CaO;ammonia,NH3;methane,CH4;ethanol,C2H5OH;glucose,C6H12O6;ozone,O3;sulphur dioxide,SO2;nitrogen dioxide,NO2;magnesium oxide,MgO;copper(II) sulphate,CuSO4;sodium hydrogencarbonate,NaHCO3;ethanoic acid,CH3COOH;hydrogen peroxide,H2O2;silver nitrate,AgNO3');
var CAP=P('Ghana,Accra;Nigeria,Abuja;Togo,Lomé;Benin,Porto-Novo;Burkina Faso,Ouagadougou;Mali,Bamako;Niger,Niamey;Senegal,Dakar;The Gambia,Banjul;Guinea,Conakry;Guinea-Bissau,Bissau;Sierra Leone,Freetown;Liberia,Monrovia;Cape Verde,Praia;Mauritania,Nouakchott;Cameroon,Yaoundé;Chad,N’Djamena;Central African Republic,Bangui;Gabon,Libreville;Angola,Luanda;Zambia,Lusaka;Zimbabwe,Harare;Botswana,Gaborone;Namibia,Windhoek;Mozambique,Maputo;Malawi,Lilongwe;Kenya,Nairobi;Uganda,Kampala;Rwanda,Kigali;Ethiopia,Addis Ababa;Somalia,Mogadishu;Sudan,Khartoum;South Sudan,Juba;Egypt,Cairo;Libya,Tripoli;Tunisia,Tunis;Algeria,Algiers;Morocco,Rabat;Madagascar,Antananarivo;Mauritius,Port Louis;Eritrea,Asmara;Lesotho,Maseru;United Kingdom,London;France,Paris;Germany,Berlin;Italy,Rome;Spain,Madrid;Portugal,Lisbon;Russia,Moscow;China,Beijing;Japan,Tokyo;India,New Delhi;Pakistan,Islamabad;Saudi Arabia,Riyadh;Iran,Tehran;Iraq,Baghdad;Canada,Ottawa;United States,Washington D.C.;Mexico,Mexico City;Cuba,Havana;Jamaica,Kingston;Brazil,Brasília;Argentina,Buenos Aires;Peru,Lima;Colombia,Bogotá;Australia,Canberra;New Zealand,Wellington;Greece,Athens;Norway,Oslo;Sweden,Stockholm;Poland,Warsaw;Austria,Vienna;Denmark,Copenhagen;Finland,Helsinki;Iceland,Reykjavik;Ireland,Dublin;Belgium,Brussels;Hungary,Budapest;Romania,Bucharest;Bulgaria,Sofia;Serbia,Belgrade;Croatia,Zagreb;Ukraine,Kyiv;Jordan,Amman;Lebanon,Beirut;Syria,Damascus;Afghanistan,Kabul;Nepal,Kathmandu;Bangladesh,Dhaka;Thailand,Bangkok;Vietnam,Hanoi;Cambodia,Phnom Penh;Malaysia,Kuala Lumpur;Indonesia,Jakarta;Philippines,Manila;South Korea,Seoul;North Korea,Pyongyang;Mongolia,Ulaanbaatar;Chile,Santiago;Ecuador,Quito;Venezuela,Caracas;Uruguay,Montevideo;Paraguay,Asunción;Guyana,Georgetown;Suriname,Paramaribo;Haiti,Port-au-Prince;Panama,Panama City;Guatemala,Guatemala City;Honduras,Tegucigalpa;Fiji,Suva;Qatar,Doha;Kuwait,Kuwait City;Oman,Muscat;Yemen,Sanaa;Democratic Republic of the Congo,Kinshasa;Djibouti,Djibouti City;Equatorial Guinea,Malabo');
var REG=P('Ashanti,Kumasi;Greater Accra,Accra;Central,Cape Coast;Western,Sekondi-Takoradi;Western North,Sefwi Wiawso;Eastern,Koforidua;Volta,Ho;Oti,Dambai;Northern,Tamale;Savannah,Damongo;North East,Nalerigu;Upper East,Bolgatanga;Upper West,Wa;Bono,Sunyani;Bono East,Techiman;Ahafo,Goaso');
var CUR=P('Ghana,Cedi;Nigeria,Naira;Kenya,Kenyan shilling;South Africa,Rand;The Gambia,Dalasi;Sierra Leone,Leone;Ethiopia,Birr;Zambia,Kwacha;Botswana,Pula;Angola,Kwanza;Algeria,Algerian dinar;Morocco,Dirham;Egypt,Egyptian pound;Japan,Yen;China,Yuan;India,Indian rupee;United Kingdom,Pound sterling;United States,US dollar;Russia,Rouble;Brazil,Real;Switzerland,Swiss franc;South Korea,Won;Thailand,Baht;Israel,Shekel;Poland,Zloty;Uganda,Ugandan shilling;Tanzania,Tanzanian shilling;Mauritania,Ouguiya;Mozambique,Metical;Malawi,Malawian kwacha;Lesotho,Loti;Eritrea,Nakfa;Cape Verde,Escudo;Vietnam,Dong;Bangladesh,Taka;Malaysia,Ringgit;Mongolia,Tugrik;Peru,Sol;Venezuela,Bolívar;Guatemala,Quetzal;Hungary,Forint;Ukraine,Hryvnia;Turkey,Lira');
var CONT=[['Africa','Ghana,Kenya,Egypt,Senegal,Angola,Zambia,Morocco,Chad,Rwanda,Namibia,Libya,Gabon'],['Asia','China,Japan,India,Thailand,Vietnam,Iran,Nepal,Pakistan,Malaysia,Mongolia,Jordan,Indonesia'],['Europe','France,Germany,Spain,Italy,Norway,Poland,Greece,Austria,Portugal,Belgium,Sweden,Hungary'],['South America','Brazil,Argentina,Peru,Chile,Colombia,Ecuador,Bolivia,Uruguay,Paraguay,Venezuela,Guyana,Suriname'],['North America','Canada,Mexico,Cuba,Jamaica,Panama,Haiti,Guatemala,Honduras'],['Oceania','Australia,New Zealand,Fiji,Samoa,Tonga,Vanuatu']];
function english(){var o=[];
  VERBS.forEach(function(v){var all=[v[0].split(' ')[0]+'ed',v[1],v[2],v[0].split(' ')[0]+'s',v[0].split(' ')[0]+'ing',v[1]+'ed'];
    add(o,'Tenses','What is the past tense of "'+v[0]+'"?',v[1],all);
    add(o,'Tenses','Complete with the past participle of "'+v[0]+'": "They have ___."',v[2],all.filter(function(x){return x!==v[1]||v[1]===v[2]}))});
  PLUR.forEach(function(p){var w=p[0];add(o,'Plurals','What is the plural of "'+w+'"?',p[1],[w+'s',w+'es',w+'’s',p[1]+'es',p[1]+'s',w])});
  pair(o,'Antonyms',OPP,'Choose the word opposite in meaning to "*".','Choose the word opposite in meaning to "*".');
  pair(o,'Synonyms',SYN,'Choose the word nearest in meaning to "*".','Choose the word nearest in meaning to "*".');
  return o}
function science(){var o=[];
  ELEM.forEach(function(e){add(o,'Elements','What is the chemical symbol for '+e[0]+'?',e[1],col(ELEM,1));add(o,'Elements','Which element has the symbol '+e[1]+'?',e[0],col(ELEM,0));add(o,'Elements','What is the atomic number of '+e[0]+'?',e[2],col(ELEM,2))});
  pair(o,'SI units',UNITS,'What is the SI unit of *?','The * is the SI unit of which quantity?');
  pair(o,'Instruments',TOOLS,'What is a * used to measure?','Which instrument measures *?');
  pair(o,'Biology',BODY,'Which statement describes the function of the *?','Which part *?');
  pair(o,'Nutrition',VIT,'A lack of * mainly causes which condition?','A shortage of which nutrient mainly causes *?');
  pair(o,'Compounds',COMP,'What is the formula of *?','Which compound has the formula *?');
  function calc(topic,q,a,unit,why){add(o,topic,q,a+' '+unit,[2*a,a+5,a+10,a*10,a+2].map(function(n){return n+' '+unit}),why)}
  for(var i=2;i<=8;i++)for(var j=3;j<=9;j+=2){
    calc('Motion','A car travels '+i*j*10+' m in '+j+' s. What is its speed?',i*10,'m/s','Speed = distance ÷ time.');
    calc('Electricity','A current of '+i+' A flows through a '+j+' Ω resistor. What is the voltage?',i*j,'V','V = IR.');
    calc('Forces','What force gives a '+i+' kg mass an acceleration of '+j+' m/s²?',i*j,'N','F = ma.');
    calc('Density','A solid of mass '+i*j+' g has a volume of '+j+' cm³. What is its density?',i,'g/cm³','Density = mass ÷ volume.')}
  return o}
function social(){var o=[];
  pair(o,'Capitals',CAP,'What is the capital city of *?','* is the capital city of which country?');
  pair(o,'Ghana’s regions',REG,'What is the capital of the * Region of Ghana?','* is the capital of which region of Ghana?');
  pair(o,'Currencies',CUR,'What is the currency of *?','Which country’s currency is the *?');
  var names=CONT.map(function(c){return c[0]});
  CONT.forEach(function(c){c[1].split(',').forEach(function(n){add(o,'Continents','On which continent is '+n+'?',c[0],names)})});
  return o}
var F={'shs|English Language':english,'shs|Integrated Science':science,'shs|Social Studies':social},done={},old=window.LNGen;
window.LNGen=function(level,sub){var k=level+'|'+sub;return F[k]?done[k]||(done[k]=F[k]()):old(level,sub)};
window.LNGen.keys=old.keys.concat(Object.keys(F));
})();
