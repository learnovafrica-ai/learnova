/* learnOVA Library scenes: which illustration goes where.
   LIBART.add('s1', [{after:0, cap:'...', spec:{sky, items}}]) draws a picture after paragraph 0 of story s1.
   For a book chapter the key is 'b1:2' (book id, chapter number from 0). */
(function(){
var A=window.LIBART&&window.LIBART.add;if(!A)return;
function H(a,b,y){return [['hill',0,0,1,{y:y-26,a:22,p:2,c:a}],['hill',0,0,1,{y:y,a:16,p:5,c:b}]]}
function T(){return [].concat.apply([],arguments)}
var D1='#8d5524',D2='#5c3a21',D3='#c68642',D4='#a0693a',D5='#3b2219';

/* ===== s1  The Girl Who Counted Rain ===== */
A('s1',[
{after:0,cap:'Amara counted everything: the steps to the well, the hens, the first stars.',spec:{sky:'dusk',items:T([['stars',0,0,1,{n:34,h:130,seed:4}],['moon',500,60,.8]],H('#7b5a8c','#5a416b',250),[
 ['hut',110,292,1.25],['acacia',300,288,1.25],['well',455,296,1.1,{water:1}],['hen',60,322,1],['hen',92,326,.9,{flip:1}],
 ['person',215,318,1.15,{dress:1,hs:'puff',top:'#f4a261',skin:D1,pose:'point',mood:'glad'}],
 ['person',360,320,1.1,{hs:'grey',top:'#9d4edd',skin:'#6b3f1d',stick:1,shawl:'#c77dff'}],['sparkle',262,150,1.4],['sparkle',300,110,1],['sparkle',340,170,1.2]])}},
{after:2,cap:'She wrote down every sign: ants uphill, frogs in the dry riverbed, the wind turning east.',spec:{sky:'dry',items:[
 ['sun',500,60,1,{r:26}],['hill',0,0,1,{y:215,a:14,p:3,c:'#d9b26a'}],['ground',0,0,1,{y:262,c:'#c9a255'}],['cracks',340,300,1.4],['cracks',470,316,1.2],
 ['stroke',0,0,1,{d:'M20,300 Q120,250 230,222',c:'#8a6a2e',w:2,dash:'4 5'}],
 ['ant',60,286,1.6],['ant',90,274,1.6],['ant',124,262,1.6],['ant',158,250,1.6],['ant',192,238,1.6],['frog',400,322,1.3],['frog',470,328,1.1,{flip:1}],
 ['pot',130,328,1.1],['person',250,330,1.25,{dress:1,hs:'puff',top:'#f4a261',skin:D1,pose:'write',mood:'glad'}],
 ['stroke',0,0,1,{d:'M275,322 L296,334',c:'#6b4423',w:3}],['text',330,150,1,{t:'wind →',fs:15,c:'#7a6a4a'}],['stroke',0,0,1,{d:'M300,162 Q340,150 380,160 M300,176 Q350,164 400,176',c:'#fff',w:3}]]}},
{after:6,cap:'Two days later the rain arrived like applause.',spec:{sky:'storm',items:T([['cloud',100,60,1.6,{c:'#5b6575'}],['cloud',280,40,2,{c:'#4d5666'}],['cloud',470,70,1.7,{c:'#5b6575'}],['cloud',200,110,1.3,{c:'#6b7585'}]],H('#6aa84f','#4f8f3c',250),[['ground',0,0,1,{y:285,c:'#5b8a3a'}],
 ['crop',120,322,1.1],['crop',230,330,1.1],['crop',470,326,1.1],['acacia',545,282,.9,{c:'#4e7d2e'}],['hut',60,288,.9],
 ['person',330,330,1.2,{hs:'hat',top:'#2a9d8f',skin:'#6b3f1d',pose:'up',mood:'glad'}],
 ['person',390,330,1.2,{dress:1,hs:'puff',top:'#f4a261',skin:D1,pose:'up',mood:'glad'}],['person',180,326,.9,{hs:'cap',top:'#e76f51',skin:D3,pose:'up',mood:'glad'}],['rain',0,0,1,{n:110}]])}},
{after:8,cap:'Every season, children added what they noticed to the board by the well.',spec:{sky:'day',items:T([['sun',80,64,1],['cloud',360,60,1.2]],H('#8bc34a','#6aa84f',252),[['ground',0,0,1,{y:290,c:'#7cb450'}],
 ['tree',90,296,1.3],['well',470,296,1.1,{water:1}],['board',250,244,1.55,{c:'#6b4a2f'}],['tallies',250,248,1.5,{n:6,m:5,col:'#f1e3b5'}],['stroke',0,0,1,{d:'M290,215 l16,0 M290,225 l22,0',c:'#fff',w:2}],
 ['person',360,328,1.25,{dress:1,hs:'scarf',scarf:'#e9c46a',top:'#2a9d8f',skin:D1,pose:'hold',mood:'glad'}],['chalk',398,284,1.6],
 ['person',180,330,.85,{hs:'braid',dress:1,top:'#e63946',skin:D2,pose:'write'}],['person',140,334,.8,{hs:'cap',top:'#457b9d',skin:D3,pose:'write'}],['person',215,334,.7,{hs:'short',top:'#f4a261',skin:D4}]])}}
]);

/* ===== s2  The Missing Library Book ===== */
var ROOM=function(extra){return T([['floor',0,262,1,{c:'#c49a6c'}],['win',60,70,1.2,{w:70,h:80}],['stroke',0,0,1,{d:'M95,70 L95,170 M60,120 L130,120',c:'#7a5230',w:3}],['board',470,190,1.5,{c:'#2f5d50'}],['tallies',470,200,1,{n:3,m:0}]],extra)};
A('s2',[
{after:0,cap:'Monday morning: the book had vanished, and nobody was speaking to anybody.',spec:{sky:'wall',items:ROOM([['shelf',270,262,1.7,{gap:3}],
 ['person',90,318,1.2,{hs:'short',top:'#f1faee',bot:'#264653',skin:D3,pose:'point',mood:'sad'}],['person',160,324,1.15,{hs:'cap',cap:'#e63946',top:'#ffb703',bot:'#264653',skin:D2,pose:'point',mood:'sad'}],
 ['person',420,320,1.2,{hs:'short',glasses:1,top:'#9d4edd',bot:'#37474f',skin:D4,pose:'up'}],['person',500,322,1.25,{hs:'puff',dress:1,top:'#457b9d',skin:D1,glasses:1,pose:'stand'}],
 ['text',300,40,1,{t:'Where is "Rivers of the World"?',fs:17,c:'#5b3a22'}]])}},
{after:3,cap:'A damp ring, a green flask and a small yellow note: Zainab wrote every clue down.',spec:{sky:'wall',items:ROOM([['shelf',170,262,1.8,{gap:3}],['note',152,160,1.6],
 ['desk',400,300,1.6],['flask',380,262,1.3],['cup',430,266,1.4],['speech',480,150,1,{t:'?'}],
 ['person',290,326,1.3,{hs:'braid',dress:1,top:'#457b9d',skin:D2,glasses:1,pose:'hold'}],['magnifier',330,276,1.4]])}},
{after:6,cap:'Kelechi had it all along, tucked between his exercise books.',spec:{sky:'day',items:T([['sun',520,60,.9],['cloud',200,60,1.1]],[['ground',0,0,1,{y:268,c:'#bfae8a'}],['house',130,268,2,{c:'#f4e3b8',roof:'#9c4a3a'}],['tap',360,300,1.4],
 ['person',250,330,1.3,{hs:'braid',dress:1,top:'#457b9d',skin:D2,pose:'point',mood:'glad'}],['person',440,330,1.3,{hs:'short',top:'#ffb703',bot:'#37474f',skin:D3,mood:'glad',pose:'hold'}],['bag',500,330,1.1,{c:'#e76f51'}],['book',500,296,1.4,{c:'#2a9d8f'}],['sparkle',500,282,1.6]])}},
{after:8,cap:'A simple sign-out sheet above the shelf, and no book went missing again.',spec:{sky:'wall',items:ROOM([['shelf',270,262,1.7],['sheet',270,120,1.6],['pin',255,92,1.2],['pin',290,92,1.2],
 ['person',130,322,1.25,{hs:'braid',dress:1,top:'#457b9d',skin:D2,pose:'point',mood:'glad'}],['person',420,322,1.3,{hs:'short',glasses:1,top:'#2a9d8f',bot:'#37474f',skin:D4,mood:'glad',pose:'wave'}],['flask',470,326,1.2]])}}
]);

/* ===== s3  Signal from Station Nine ===== */
A('s3',[
{after:0,cap:'Station Nine orbited a quiet planet, and its only crew member was a repair robot called Pip.',spec:{sky:'space',items:[['stars',0,0,1,{n:90,h:340}],['planet',120,300,1,{r:150,c:'#e76f51',c2:'#5a1d12',bands:1}],['planet',500,70,1,{r:30,c:'#8be0ff',c2:'#1d4e89',id:2}],['station',340,150,1.5],['robot',410,250,1.3,{arm:'up'}],['sparkle',250,90,1.4],['sparkle',540,200,1]]}},
{after:2,cap:'Three short beeps, one long. The signal repeated, patient as a heartbeat.',spec:{sky:'dim',items:[['rect',-10,236,1,{w:620,h:110,c:'#2d2a3d'}],['rect',60,60,1,{w:300,h:170,rx:10,c:'#1c1b2a',stroke:'#59557a'}],['stroke',0,0,1,{d:'M80,150 L130,150 L140,100 L150,190 L162,150 L210,150 L222,150 L222,110 L236,110 L236,150 L260,150 L270,150 L270,110 L284,110 L284,150 L296,150 L340,150',c:'#7fe0ff',w:3}],
 ['rect',90,76,1,{w:12,h:6,c:'#7fe0ff'}],['rect',110,76,1,{w:12,h:6,c:'#7fe0ff'}],['rect',130,76,1,{w:12,h:6,c:'#7fe0ff'}],['rect',150,76,1,{w:30,h:6,c:'#7fe0ff'}],
 ['robot',470,300,1.6],['signal',500,200,.8,{n:3}],['stars',0,0,1,{n:24,h:50}],['sparkle',420,80,1.2],['sparkle',560,120,1]]}},
{after:5,cap:'Eleven days to build a tow cable and bring the little probe home.',spec:{sky:'space',items:[['stars',0,0,1,{n:90,h:340,seed:11}],['planet',90,40,1,{r:70,c:'#c8a2f0',c2:'#4a2a7a',ring:1,id:3}],['station',450,230,1.4],['robot',330,280,1.1,{arm:'up'}],['probe',90,230,1.5,{on:false}],['cable',108,236,1,{dx:200,dy:30,sag:-40}],['sparkle',200,150,1.2]]}},
{after:8,cap:'In the evenings Pip taught the probe the routines of the station.',spec:{sky:'dim',items:[['rect',-10,250,1,{w:620,h:100,c:'#2d2a3d'}],['win',330,40,1.6,{w:210,h:150,c:'#04061a'}],['stars',0,0,1,{n:30,h:40,seed:2}],['planet',480,200,1,{r:60,c:'#e76f51',c2:'#5a1d12',bands:1,id:4}],['stars',380,90,1,{n:10,h:50,seed:9}],
 ['robot',160,300,1.7,{arm:'up'}],['probe',270,255,1.4],['sparkle',300,230,1.4],['heart',286,206,1.6,{c:'#ff6b81'}],['speech',100,90,1,{t:'ha!',fs:18}]]}}
]);

/* ===== s4  The Goat That Went to Market ===== */
var MARKET=function(extra){return T([['hill',0,0,1,{y:200,a:14,p:4,c:'#9ccf6a'}],['ground',0,0,1,{y:262,c:'#d2ad72'}],['stall',500,262,1.5,{c:'#2a9d8f'}],['peppers',500,258,1.4],['sign',60,252,.8,{t:'MARKET',fs:12}]],extra)};
A('s4',[
{after:0,cap:'Mayor the goat walked like he owned the road.',spec:{sky:'day',items:T([['sun',90,64,1],['cloud',330,60,1.3],['cloud',500,100,1]],H('#8bc34a','#6aa84f',236),[['ground',0,0,1,{y:270,c:'#c9a66b'}],['path',0,0,1,{c:'#b58a4e',bend:260,tx:430,ty:268,bw:230}],['acacia',90,268,1.1],['bush',500,284,1.2],
 ['goat',330,318,1.7],['stroke',0,0,1,{d:'M372,292 Q300,312 224,276',c:'#a56b3a',w:3}],['person',200,330,1.3,{hs:'cap',cap:'#2a6f97',top:'#ffb703',bot:'#37474f',skin:D1,pose:'walk',mood:'glad'}]])}},
{after:3,cap:'"Goat: 30, please, I beg." People drifted past as if he were selling bad news.',spec:{sky:'day',items:MARKET([['stroke',0,0,1,{d:'M200,246 L200,292',c:'#7a5230',w:4}],['goat',200,318,1.4],['card',200,230,1.1,{t:'Goat: 30',fs:13}],['person',120,326,1.3,{hs:'cap',cap:'#2a6f97',top:'#ffb703',bot:'#37474f',skin:D1,mood:'sad'}],
 ['person',330,300,.95,{hs:'scarf',scarf:'#e63946',dress:1,top:'#9d4edd',skin:D2,pose:'walk'}],['person',390,304,.9,{hs:'short',top:'#2a9d8f',skin:D3,pose:'walk'}],['bag',300,326,.8],['sparkle',560,160,.01]])}},
{after:4,cap:'"You are not selling a goat. You are apologising for one."',spec:{sky:'day',items:MARKET([['person',350,326,1.35,{dress:1,hs:'scarf',scarf:'#f77f00',top:'#e9c46a',skin:D5,pose:'point',mood:'glad'}],['person',200,326,1.3,{hs:'cap',cap:'#2a6f97',top:'#ffb703',bot:'#37474f',skin:D1,mood:'sad'}],['goat',110,322,1.2],['speech',380,190,1,{t:'!',fs:24}]])}},
{after:7,cap:'Mayor, offended at being sold, spat at the farmer\'s hat. The farmer laughed so hard he gave two extra coins.',spec:{sky:'day',items:MARKET([['person',330,326,1.35,{hs:'hat',top:'#6a994e',bot:'#37474f',skin:D4,mood:'glad',pose:'up'}],['goat',210,322,1.5],['person',110,326,1.3,{hs:'cap',cap:'#2a6f97',top:'#ffb703',bot:'#37474f',skin:D1,mood:'glad',pose:'hold'}],['coins',140,290,1.1,{n:3}],['coin',180,262,1.2],['sparkle',200,246,1.6],['card',240,208,1,{t:'Goat: 50',fs:13}]])}},
{after:9,cap:'School shoes for his sister, and a little left for peppers.',spec:{sky:'dusk',items:T([['moon',490,70,.7]],H('#7b5a8c','#5a416b',250),[['ground',0,0,1,{y:285,c:'#8a6a4a'}],['hut',100,292,1.3],['person',250,322,1.3,{hs:'cap',cap:'#2a6f97',top:'#ffb703',bot:'#37474f',skin:D1,mood:'glad',pose:'hold'}],['person',370,324,.95,{dress:1,hs:'braid',top:'#e63946',skin:D1,pose:'up',mood:'glad'}],['shoes',320,318,1.5],['heart',380,198,1.4,{c:'#ff6b81'}],['peppers',470,322,1.2]])}}
]);

/* ===== s5  The Night Shift Student ===== */
A('s5',[
{after:0,cap:'Daniel stocked shelves from ten at night until six in the morning.',spec:{sky:'wall',items:[['rect',-10,0,1,{w:620,h:340,c:'#2c3550'}],['floor',0,262,1,{c:'#46506e'}],['shelf',110,262,1.5],['shelf',260,262,1.5],['shelf',410,262,1.5],['boxes',500,330,1,{rows:2,cols:3}],['clockface',300,50,1.1,{r:28,h:10,m:0}],['rect',270,18,1,{w:60,h:64,c:'none'}],
 ['person',520,334,1.25,{hs:'cap',cap:'#1d3557',top:'#e63946',bot:'#264653',skin:D2,pose:'carry',mood:'glad'}],['box',536,285,1.1]]}},
{after:2,cap:'At eight he was in the back of the library with a borrowed laptop and a free online course.',spec:{sky:'wall',items:[['floor',0,262,1,{c:'#c49a6c'}],['win',60,56,1.3,{w:90,h:90,c:'#ffd9a0'}],['shelf',470,262,1.5],['desk',250,290,2.4],['laptop',250,258,2.2],['sheet',400,276,1,{}],
 ['person',130,322,1.35,{hs:'cap',cap:'#1d3557',top:'#f4f1de',bot:'#264653',skin:D2,pose:'point',mood:'glad'}],['sparkle',290,140,1.4]]}},
{after:4,cap:'He wrote the error on a sticky note, slept, and fixed it the next morning in four minutes.',spec:{sky:'night',items:[['stars',0,0,1,{n:30,h:100}],['rect',-10,150,1,{w:620,h:200,c:'#3b3556'}],['floor',0,268,1,{c:'#4a3f66'}],['win',70,50,1.4,{w:96,h:90,c:'#0b1030'}],['moon',118,92,.5],['bed',270,290,2.2],['zzz',320,170,1.3],['note',500,170,2.2],['text',500,178,1,{t:'#REF!',fs:9,c:'#8a1c1c'}],['laptop',520,290,1.6]]}},
{after:7,cap:'On Saturdays he ran a free spreadsheet hour at the library for anyone who asked.',spec:{sky:'wall',items:[['floor',0,262,1,{c:'#c49a6c'}],['win',500,50,1.1,{w:70,h:70}],['board',200,170,2,{c:'#2f5d50'}],['sheet',200,170,1.8],
 ['person',380,326,1.3,{hs:'cap',cap:'#1d3557',top:'#f4f1de',bot:'#264653',skin:D2,pose:'point',mood:'glad'}],['person',90,330,1,{dress:1,hs:'scarf',scarf:'#e9c46a',top:'#9d4edd',skin:D1}],['person',470,332,1,{hs:'puff',dress:1,top:'#f4a261',skin:D3}],['desk',90,310,1.2],['laptop',90,288,1]]}}
]);

/* ===== s6  The Lantern Under the Hill ===== */
A('s6',[
{after:0,cap:'Every night a small blue light flickered on the hill behind Tomas\'s house.',spec:{sky:'night',items:T([['stars',0,0,1,{n:50,h:150,seed:21}],['moon',90,60,.6]],H('#1f2a52','#162040',226),[['hill',0,0,1,{y:262,a:12,p:3,c:'#10183a'}],['pine',480,230,.9,{c:'#12331f'}],['pine',520,236,.7,{c:'#12331f'}],['lantern',420,200,.7],['fog',0,0,1,{y:230,n:5}],
 ['cottage',110,310,1.5],['person',230,326,1.25,{hs:'short',top:'#f4a261',bot:'#264653',skin:D3,pose:'point'}],['bat',320,90,1.2],['bat',360,70,1]])}},
{after:2,cap:'"You are late," she said. "I have been lighting this for forty years."',spec:{sky:'night',items:T([['stars',0,0,1,{n:60,h:200,seed:5}],['moon',510,60,.6]],H('#1f2a52','#162040',270),[['ground',0,0,1,{y:288,c:'#162040'}],['tree',90,292,1.5,{c:'#14331f'}],['lantern',300,296,1.6],
 ['person',420,322,1.2,{hs:'cap',cap:'#2a6f97',top:'#f4a261',bot:'#264653',skin:D3,pose:'hold',mood:'glad'}],['person',210,324,.95,{hs:'grey',dress:1,top:'#6a4c93',skin:'#8a5a30',pose:'sit',shawl:'#9d4edd'}]])}},
{after:6,cap:'The first foggy night alone was the hardest: trim the wick, polish the glass, keep the flame low and steady.',spec:{sky:'night',items:T([['stars',0,0,1,{n:20,h:100,seed:3}]],H('#2a3560','#1d2548',250),[['pine',90,262,1.3,{c:'#0e2a1a'}],['pine',150,270,1,{c:'#0e2a1a'}],['pine',500,262,1.4,{c:'#0e2a1a'}],['pine',555,270,1,{c:'#0e2a1a'}],['ground',0,0,1,{y:296,c:'#1d2548'}],
 ['fog',0,0,1,{y:200,n:7,seed:9}],['person',300,330,1.5,{hs:'cap',cap:'#2a6f97',top:'#f4a261',bot:'#264653',skin:D3,pose:'hold'}],['lantern',338,296,1.4],['bat',420,100,1.2],['bird',200,130,1]])}},
{after:7,cap:'"We saw the light." Nobody ever knew who lit it.',spec:{sky:'dusk',items:T([['stars',0,0,1,{n:30,h:100}]],H('#4a3f7a','#33295e',240),[['lantern',470,180,.9],['hill',0,0,1,{y:250,a:10,p:6,c:'#27204a'}],['house',90,276,.8,{c:'#e9c46a',roof:'#8c3b2b'}],['house',200,284,.7,{c:'#f1d6a2',roof:'#6b4423'}],['ground',0,0,1,{y:296,c:'#27204a'}],
 ['person',320,330,1.2,{hs:'hat',top:'#2a9d8f',bot:'#37474f',skin:D4,pose:'walk',mood:'glad'}],['bag',350,332,.9],['person',400,332,1.1,{dress:1,hs:'scarf',scarf:'#e63946',top:'#6a4c93',skin:D2,pose:'walk',mood:'glad'}],['fog',0,0,1,{y:260,n:4,seed:2}]])}}
]);

/* ===== s7  Two Farmers and the Well ===== */
var FARM=function(){return [['ground',0,0,1,{y:278,c:'#b99456'}],['cracks',60,310,1.3],['cracks',400,326,1.2]]};
A('s7',[
{after:1,cap:'Each hid a barrel in the bushes. Soon the well was nearly empty, and both fields were dying.',spec:{sky:'night',items:T([['stars',0,0,1,{n:50,h:160,seed:8}],['moon',480,70,.8]],H('#2a2f5a','#1d2147',250),FARM(),[['well',300,300,1.4],['bush',90,300,1.4,{c:'#2f5a2f'}],['barrel',96,298,1.1],['bush',520,300,1.2,{c:'#2f5a2f'}],['barrel',520,296,1.1],
 ['person',200,330,1.3,{hs:'hat',top:'#e9c46a',bot:'#37474f',skin:D2,pose:'carry'}],['bucket',226,306,1.2],['crop',450,336,.8,{c:'#9aa05a'}]])}},
{after:2,cap:'"I think we are both thieves," said Musa.',spec:{sky:'dawn',items:T([['sun',320,200,1.2,{r:34}]],H('#d9a066','#bf8a52',250),FARM(),[['well',300,300,1.5,{water:1}],['person',170,332,1.4,{hs:'hat',top:'#e9c46a',bot:'#37474f',skin:D2,mood:'sad',pose:'hold'}],['bucket',200,300,1.2],['person',430,332,1.4,{hs:'cap',cap:'#6a4c93',top:'#2a9d8f',bot:'#37474f',skin:D4,mood:'sad',pose:'hold'}],['bucket',400,300,1.2],['speech',460,190,1,{t:'?'}]])}},
{after:4,cap:'They shared a flask of water and a joke about being thieves with shovels.',spec:{sky:'day',items:T([['sun',90,60,1],['cloud',420,70,1.2]],H('#d9c18a','#c8a96a',250),FARM(),[['rect',230,262,1,{w:140,h:40,rx:6,c:'#5a3f26'}],['rect',240,270,1,{w:120,h:30,rx:4,c:'#3a281a'}],['well',300,264,1.1],
 ['person',170,334,1.45,{hs:'hat',top:'#e9c46a',bot:'#37474f',skin:D2,pose:'write',mood:'glad'}],['shovel',208,326,1.4],['person',430,334,1.45,{hs:'cap',cap:'#6a4c93',top:'#2a9d8f',bot:'#37474f',skin:D4,pose:'write',mood:'glad'}],['pick',398,326,1.2],['flask',320,334,1.2],['sparkle',250,214,1.4],['sparkle',360,222,1]])}},
{after:7,cap:'Years later, children played in the shade beside the well.',spec:{sky:'dusk',items:T([['sun',470,200,1.2,{r:32}]],H('#6aa84f','#4f8f3c',250),[['ground',0,0,1,{y:290,c:'#5b8a3a'}],['tree2',300,300,1.8],['well',410,300,1.1,{water:1}],
 ['person',120,332,1.2,{hs:'grey',top:'#e9c46a',bot:'#37474f',skin:D2,mood:'glad',pose:'point',stick:1}],['person',190,332,1.2,{hs:'grey',top:'#2a9d8f',bot:'#37474f',skin:D4,mood:'glad',pose:'wave'}],['person',250,336,.7,{hs:'braid',dress:1,top:'#e63946',skin:D1,pose:'up'}],['person',360,338,.7,{hs:'cap',top:'#457b9d',skin:D3,pose:'up'}],['bird',320,70,1.1],['bird',380,50,1]])}}
]);

/* ===== s8  The Last Bus to Riverside ===== */
var NIGHTROAD=function(extra){return T([['stars',0,0,1,{n:50,h:150,seed:13}],['moon',500,60,.7]],H('#1c2447','#141b38',230),[['ground',0,0,1,{y:262,c:'#202a4a'}],['road',0,0,1,{y:262,c:'#3a3f52'}]],extra)};
A('s8',[
{after:0,cap:'Nia missed the last bus by about the length of a sigh. Four percent battery. Eleven kilometres to go.',spec:{sky:'night',items:NIGHTROAD([['lamp',90,290,1.1],['bus',510,296,.65,{}],['person',230,332,1.4,{dress:0,hs:'braid',top:'#e76f51',bot:'#264653',skin:D1,pose:'hold',mood:'sad',bow:'#ffd166'}],['text',300,80,1,{t:'4%',fs:30,c:'#ff6b6b'}]])}},
{after:3,cap:'She walked with Chidi along the main road while he pushed the bicycle.',spec:{sky:'night',items:NIGHTROAD([['lamp',80,296,1.2],['lamp',330,296,1.2],['lamp',570,296,1.2],['bike',360,318,1.5],['eggs',430,296,1.1],
 ['person',250,334,1.4,{hs:'braid',top:'#e76f51',bot:'#264653',skin:D1,pose:'walk',mood:'glad',bow:'#ffd166'}],['person',470,334,1.35,{hs:'cap',cap:'#2a9d8f',top:'#f4f1de',bot:'#37474f',skin:D2,pose:'walk',mood:'glad'}],['sparkle',170,200,.01]])}},
{after:4,cap:'The dog barked from a dark yard. "Walk steady and he loses interest."',spec:{sky:'night',items:T([['stars',0,0,1,{n:40,h:140,seed:3}],['moon',90,60,.6]],H('#1c2447','#141b38',230),[['ground',0,0,1,{y:262,c:'#202a4a'}],['house',130,262,1.7,{c:'#38406a',roof:'#241f3d'}],['fence',230,276,1.4,{n:6}],['dog',300,298,1.5],['speech',360,200,.9,{t:'WOOF!',fs:11}],['road',0,0,1,{y:292,c:'#3a3f52',x0:-20,x1:620}],
 ['person',430,336,1.3,{hs:'braid',top:'#e76f51',bot:'#264653',skin:D1,pose:'walk',bow:'#ffd166'}],['person',510,336,1.3,{hs:'cap',cap:'#2a9d8f',top:'#f4f1de',bot:'#37474f',skin:D2,pose:'walk',mood:'glad'}]])}},
{after:5,cap:'At the petrol station a friendly attendant let Nia charge her phone and call home.',spec:{sky:'night',items:T([['stars',0,0,1,{n:30,h:100,seed:6}]],H('#1c2447','#141b38',240),[['ground',0,0,1,{y:274,c:'#3a3f52'}],['pump',260,274,2.2],['rect',0,244,1,{w:600,h:6,c:'#ffe28a'}],
 ['person',130,334,1.35,{hs:'braid',top:'#e76f51',bot:'#264653',skin:D1,pose:'hold',mood:'glad',bow:'#ffd166'}],['person',450,334,1.4,{hs:'cap',cap:'#e63946',top:'#2a9d8f',bot:'#37474f',skin:D4,mood:'glad',pose:'wave'}],['person',380,336,1.3,{hs:'short',top:'#6a4c93',bot:'#37474f',skin:D2,mood:'glad'}]])}}
]);

/* ===== b1  Your First Budget ===== */
A('b1:0',[{after:0,cap:'A budget is not a cage. It is a plan that lets your money do what you want.',spec:{sky:'dawn',items:T([['sun',300,200,1.6,{r:34}],['sunrays',300,200,1.1]],H('#f2b880','#d9a066',230),[['ground',0,0,1,{y:290,c:'#9ccf6a'}],['path',0,0,1,{c:'#f2e0b5',bend:240,tx:310,ty:236,bw:230}],['tree',90,290,1.2],['tree',520,292,1.3],
 ['person',170,336,1.4,{hs:'short',top:'#2a9d8f',bot:'#264653',skin:D2,pose:'up',mood:'glad'}],['bird',360,80,1.2],['bird',410,60,1],['coin',470,170,1.4],['coin',100,150,1.1],['sparkle',470,150,1.5]])}}]);
A('b1:1',[{after:0,cap:'Three jars for every payday: needs, wants, and goals.',spec:{sky:'wall',items:[['floor',0,262,1,{c:'#c49a6c'}],['win',70,50,1.3,{w:80,h:80}],['rect',60,250,1,{w:480,h:14,rx:5,c:'#a56b3a'}],['jar',170,252,1.7,{t:'NEEDS',c:'#8ecae6'}],['jar',300,252,1.7,{t:'WANTS',c:'#ffb4a2'}],['jar',430,252,1.7,{t:'GOALS',c:'#b7e4c7'}],['coins',170,252,1.2,{n:6}],['coins',300,252,1.2,{n:2}],['coins',430,252,1.2,{n:4}],['house',170,170,.4],['heart',300,160,1.3],['sparkle',430,160,1.7],['person',540,330,1.25,{hs:'braid',dress:1,top:'#e9c46a',skin:D2,pose:'point',mood:'glad'}]]}}]);
A('b1:2',[{after:0,cap:'Pay yourself first: move your savings out before you can spend them.',spec:{sky:'day',items:T([['sun',520,60,.9],['cloud',160,60,1.2]],H('#bfe0a0','#9bcf7a',250),[['ground',0,0,1,{y:285,c:'#a9d687'}],['piggy',300,300,2],['coin',300,150,1.7],['stroke',0,0,1,{d:'M300,178 L300,226',c:'#c99a00',w:2,dash:'3 4'}],['calendar',110,200,1.4,{hi:[0]}],['sprout',470,300,1.6],['sprout',500,300,1.3],
 ['person',420,336,1.3,{hs:'short',top:'#457b9d',skin:D3,pose:'point',mood:'glad'}]])}}]);
A('b1:3',[{after:0,cap:'Saving has a ceiling. Skills people pay for lift it.',spec:{sky:'day',items:T([['sun',80,60,1]],H('#bfe0a0','#9bcf7a',255),[['ground',0,0,1,{y:290,c:'#a9d687'}],['steps',90,300,1.3,{n:5}],['coins',150,282,.9,{n:2}],['coins',216,264,.9,{n:3}],['coins',284,246,.9,{n:4}],['coins',352,228,.9,{n:5}],
 ['person',420,208,1.2,{hs:'short',top:'#2a9d8f',skin:D2,pose:'up',mood:'glad'}],['laptop',500,300,1.3],['toolbox',560,300,1],['sparkle',420,90,1.6],['cloud',300,70,1.2]])}}]);
A('b1:4',[{after:0,cap:'On the first day of the month, write your income at the top of the page.',spec:{sky:'wall',items:[['floor',0,270,1,{c:'#c49a6c'}],['rect',0,246,1,{w:600,h:20,c:'#a56b3a'}],['notebook',200,250,3],['pencil',350,248,1.6],['calendar',470,230,1.5,{hi:[0]}],['pie',90,150,1.6],['coins',390,246,1.1,{n:4}],['text',200,120,1,{t:'INCOME',fs:20,c:'#264653'}],['stroke',0,0,1,{d:'M130,130 L270,130',c:'#264653',w:2}],['clockface',520,60,.9,{h:9,m:0}]]}}]);

/* ===== b2  How to Learn Anything ===== */
A('b2:0',[{after:0,cap:'Make the first step so small that you cannot say no.',spec:{sky:'dawn',items:T([['sun',470,110,1.3,{r:30}]],[['mountain',420,260,2.2,{c:'#8a99b3'}],['flag',420,150,1.1]],H('#9ccf6a','#78b856',262),[['ground',0,0,1,{y:296,c:'#8bc34a'}],['stone',90,322,1.3],['stone',170,314,1.1],['stone',240,306,.9],['stone',300,300,.7],['person',60,320,1.3,{hs:'cap',cap:'#e63946',top:'#457b9d',skin:D3,pose:'walk',mood:'glad'}],['speech',160,200,1,{t:'5 words',fs:13}]])}}]);
A('b2:1',[{after:0,cap:'Test yourself. Rereading feels productive, but recalling builds memory.',spec:{sky:'wall',items:[['floor',0,270,1,{c:'#c49a6c'}],['win',60,50,1.2,{w:80,h:80}],['rect',0,252,1,{w:600,h:18,c:'#a56b3a'}],['cards',300,244,2.4],['bulb',470,170,2.2],['person',150,334,1.4,{hs:'puff',dress:1,top:'#6a4c93',skin:D2,pose:'hold',mood:'glad'}],['speech',160,110,1,{t:'?'}],['sparkle',470,90,1.6],['pencil',420,246,1.6]]}}]);
A('b2:2',[{after:0,cap:'Space it out. Review just as you are about to forget, and the memory lasts longer.',spec:{sky:'wall',items:[['floor',0,280,1,{c:'#c49a6c'}],['rect',60,30,1,{w:300,h:200,rx:8,c:'#fffdf5',stroke:'#b8b08f'}],['stroke',0,0,1,{d:'M80,60 Q130,80 150,180',c:'#e76f51',w:3}],['stroke',0,0,1,{d:'M150,100 Q190,110 210,180',c:'#e76f51',w:3}],['stroke',0,0,1,{d:'M210,70 Q260,80 290,170',c:'#2a9d8f',w:3}],['stroke',0,0,1,{d:'M80,200 L340,200 M80,60 L80,200',c:'#555',w:2}],
 ['coin',150,100,.6],['coin',210,70,.6],['text',210,222,1,{t:'day 1       day 3       day 8',fs:11,c:'#555'}],['calendar',470,130,1.7,{hi:[0,2,7,14]}],['person',420,336,1.2,{hs:'short',top:'#2a9d8f',skin:D3,pose:'point',mood:'glad'}]]}}]);
A('b2:3',[{after:0,cap:'Sleep stores what you learned. Practise it, then teach it.',spec:{sky:'dim',items:[['rect',-10,0,1,{w:620,h:340,c:'#2b2f55'}],['rect',0,0,1,{w:200,h:340,c:'#171a3a'}],['stars',0,0,1,{n:16,h:100,seed:4}],['moon',100,70,.6],['bed',100,300,1.7],['zzz',140,170,1.2],
 ['rect',200,0,1,{w:400,h:340,c:'#f0dfc2'}],['floor',200,272,1,{c:'#c49a6c'}],['board',470,180,1.5,{c:'#2f5d50'}],['stroke',0,0,1,{d:'M420,170 L450,150 L480,172 L520,140',c:'#fff',w:3}],['person',270,334,1.35,{hs:'braid',dress:1,top:'#457b9d',skin:D2,pose:'write',mood:'glad'}],['person',390,336,1.3,{hs:'cap',cap:'#e63946',top:'#ffb703',skin:D3,pose:'point',mood:'glad'}],['pencil',300,320,1.4]]}}]);
A('b2:4',[{after:0,cap:'Pick one skill and one small goal, and put it in your calendar like a meeting.',spec:{sky:'wall',items:[['floor',0,270,1,{c:'#c49a6c'}],['rect',60,30,1,{w:330,h:210,rx:8,c:'#fff',stroke:'#c4c4c4'}],['rect',60,30,1,{w:330,h:34,rx:8,c:'#e63946'}],['text',225,53,1,{t:'THIS WEEK',fs:17,c:'#fff'}],
 ['checks',100,170,1.7,{n:4,d:3}],['text',270,100,1,{t:'one skill',fs:15,c:'#555'}],['text',270,146,1,{t:'one small goal',fs:15,c:'#555'}],['person',480,334,1.4,{hs:'puff',dress:1,top:'#2a9d8f',skin:D2,pose:'hold',mood:'glad'}],['pencil',440,300,1.6],['clockface',500,60,.9,{h:7,m:0}]]}}]);

/* ===== b3  The Clockmaker's Apprentice ===== */
A('b3:0',[{after:0,cap:'The clock on the town square had not told the right time for thirty years.',spec:{sky:'dusk',items:T([['stars',0,0,1,{n:20,h:80}],['moon',510,60,.6]],H('#4a3f7a','#33295e',250),[['ground',0,0,1,{y:292,c:'#6a5a7a'}],['house',90,292,1.2,{c:'#e9c46a',roof:'#8c3b2b'}],['house',510,296,1.1,{c:'#f1d6a2',roof:'#6b4423'}],['tower',300,300,1.15],['clockface',300,118,1,{r:27,h:7,m:20}],['lamp',200,296,1.1],
 ['person',380,334,1.2,{hs:'cap',cap:'#e9c46a',top:'#f4f1de',bot:'#37474f',skin:D2,pose:'point'}],['person',440,336,1.1,{hs:'hat',top:'#e76f51',skin:D4,pose:'stand'}],['person',210,336,1.2,{hs:'cap',cap:'#2a6f97',top:'#6a994e',bot:'#37474f',skin:D3,pose:'point',mood:'sad'}],['bell',160,300,.9],['pigeons',320,64,1.2]])}}]);
A('b3:1',[{after:0,cap:'A giant wheel of iron teeth rose above Ilya like a frozen wave.',spec:{sky:'dim',items:[['rect',-10,0,1,{w:620,h:340,c:'#3a3347'}],['rect',0,30,1,{w:70,h:300,c:'#2c2638'}],['rect',530,30,1,{w:70,h:300,c:'#2c2638'}],['gear',300,150,1,{r:120,n:16,c:'#8a7a62'}],['gear',470,110,1,{r:50,n:10,c:'#9a8a72'}],['gear',120,230,1,{r:46,n:9,c:'#7a6a52'}],['lantern',470,330,1.1,{c:'#ffd98a'}],
 ['floor',0,308,1,{c:'#4a4256'}],['person',380,336,1.15,{hs:'cap',cap:'#e9c46a',top:'#f4f1de',bot:'#37474f',skin:D2,pose:'hold'}],['toolbox',320,330,1],['pigeon',60,290,1.1],['pigeon',540,100,1,{flip:1}]]}}]);
A('b3:2',[{after:0,cap:'Each fix revealed a new fault underneath, like peeling an onion.',spec:{sky:'dim',items:[['rect',-10,0,1,{w:620,h:340,c:'#4a3a2c'}],['floor',0,290,1,{c:'#6b4a2f'}],['rect',40,236,1,{w:520,h:20,rx:4,c:'#8b5e34'}],['gear',120,230,1,{r:22,c:'#b08a4a'}],['gear',190,238,1,{r:14,n:8,c:'#9a8a72'}],['gear',420,232,1,{r:26,c:'#9a8a72'}],['toolbox',500,234,1.1],['lantern',300,236,1.1,{c:'#ffd98a'}],
 ['note',90,90,2,{r:-8}],['note',150,70,2,{r:6}],['note',220,100,2,{r:-4}],['stroke',0,0,1,{d:'M72,72 L110,110 M110,72 L72,110',c:'#c1121f',w:3}],['stroke',0,0,1,{d:'M132,52 L170,90 M170,52 L132,90',c:'#c1121f',w:3}],['person',330,336,1.35,{hs:'cap',cap:'#e9c46a',top:'#e8e0d0',bot:'#37474f',skin:D2,pose:'write',mood:'sad'}],['stroke',0,0,1,{d:'M312,258 q4,-4 8,0 M338,246 q4,-4 8,0',c:'#222',w:3}]]}}]);
A('b3:3',[{after:0,cap:'At noon, for the first time in thirty years, the clock was right.',spec:{sky:'day',items:T([['sun',300,40,1.1]],[['sunrays',300,40,1]],H('#a8d672','#8bc34a',255),[['ground',0,0,1,{y:292,c:'#d9c9a5'}],['house',90,292,1.2,{c:'#f4e3b8',roof:'#b5533c'}],['house',520,296,1.1,{c:'#e9c46a',roof:'#8c3b2b'}],['tower',300,300,1.15],['clockface',300,118,1,{r:27,h:12,m:0}],
 ['bird',200,100,1.3],['bird',240,70,1.1],['bird',380,80,1.2],['bird',420,110,1],['person',380,336,1.2,{hs:'cap',cap:'#e9c46a',top:'#f4f1de',bot:'#37474f',skin:D2,pose:'up',mood:'glad'}],['person',440,338,1.1,{hs:'hat',top:'#e76f51',skin:D4,pose:'up',mood:'glad'}],['person',220,338,1.2,{hs:'grey',top:'#2a6f97',skin:D3,pose:'up',mood:'glad',stick:1}],['person',160,338,1.1,{hs:'scarf',dress:1,scarf:'#e63946',top:'#9d4edd',skin:D1,pose:'up',mood:'glad'}],['gear',520,336,.8,{r:18,c:'#b08a4a'}]])}}]);
})();
