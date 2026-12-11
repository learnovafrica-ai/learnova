/* learnOVA speech-lang: makes the bot pronounce foreign words properly while reading.
   Before this, every spoken line used ONE English voice, so French, Spanish and Chinese words were read with English
   sounds. Now a line is split into runs by language ("Bonjour" / "means hello") and each run is spoken by a voice for
   that language (fr, es, zh), falling back gracefully when the device has no such voice.
   Chinese: pinyin is turned into characters (Nǐ hǎo -> 你好) because Chinese voices read characters, not pinyin.
   To teach it new words, add them to the lists below (FLEX = foreign words, AMB = words that are both English and
   foreign, PIN = pinyin to characters). */
(function(){
var SYNTH=window.speechSynthesis;

/* ---------- word lists ---------- */
/* a word written like "as>" only takes the foreign language from the word BEFORE it (tu as, not such as Est-ce) */
function L(s){var o={};s.split(/\s+/).forEach(function(w){if(!w)return;if(w.slice(-1)==="'"){return}if(w.slice(-1)===">")o[w.slice(0,-1)]=2;else o[w]=1});return o}

/* foreign words that are NOT also normal English words */
var FLEX={
 fr:L("cordialement se ais ait ions iez ons comment es salut aient aimer aimons aller allons allé anglais appelez apprendre appétit au aujourd'hui aussi avez avis avoir avons avril baguette beaucoup bien blanc blanche bleu bon bonjour bonne cependant ces cette chaque chez cinq combien composé coûte d'abord dans dehors demie derrière deux devant difficile dimanche dix donc enchanté enfin ensuite est et excusez faut fatigué français frère février gare grand gâteau habiter habites heures huit ils imparfait janvier je jeudi jouais jour la le les leur lever lui lundi lève ma madame mais maison mal manger mangé mardi mercredi merci meilleur mes midi minuit moi moins mon monsieur musique mère médecin ne neuf noir nous nuit ont où parce pardon parlais parle parlent parler parles parlez parlons passé pense petit petite petits plaît pourquoi pourtant pratique père quand quart quatre que revoir rouge samedi sa se sept ses sommes son sont sous suis sur sûr sœur ta te tes ton trois tu un une utile va vais vendredi vert veux viennes voici vois voiture voudrais vous voyager étudiant étudier êtes être tête sais t'appelles livre bébé"),
 es:L("ir profesor son acuerdo adiós agua algo alta alto altos amigo amigos arroz ayer años bailar barato biblioteca bien bonito buenas bueno buenos cansado caro casa cero cinco comemos comen comer comiendo comieron comimos comiste comió como comprar coméis comí comía comíamos comían comías con contento creo cuando cuatro cuenta cuesta cuánto cómo de diez difícil disculpe dos días dólares ella ellos entonces era eres es escuchar escuela españa español estamos estar estoy estudiamos estudiando estudiante estudiar estudié está estáis están estás favor fruta fue fueron fui fuimos fuiste fácil gracias grande gusta gustan gusto habla hablaba hablaban hablabas hablamos hablan hablar hablaron hablas hablaste hablo hablábamos habláis hablé habló hace hacer haces hago hasta hola inglés interesante ir jugar jugo la las libro libros llamas llamo los luego lunes madre malo mañana menos mesa mucho más nada naranja niña niño niños noche noches normalmente nosotros nueve nuevo ocho opinión pequeño perdón pero pescado pienso pollo por porque practico practiqué que qué quisiera seis ser siete sois somos soy simpáticos tardes te tenemos tener tengo tenéis tienda tiene tienen tienes trabajamos trabajar tres tú un una uno unos usted va vais vamos van vas veinte viajar viejo vive viven vives vivimos vivir vivo vivía vivís voy yo")
};
/* words that are both English and foreign: they take the language of the words next to them */
var AMB={
 fr:L("a> as> on il me pas ce six plus an table mars parents"),
 es:L("a> e o u y no me come comes he mi el en pan sin ha")
};
/* names and place words: neutral, they follow the words next to them */
var NAMES=L("ama accra marc ghana diego kumasi tema");
/* word endings spoken with the language's voice (written like -ando) */
var SUFFIX={fr:L("ais ait aient ions iez ons"),es:L("ando iendo")};

var ACCENT={fr:/[àâçéèêëîïôùûüÿœæ]/i,es:/[áéíóúüñ¿¡]/i};
var CODE={fr:'fr-FR',es:'es-ES',zh:'zh-CN'};
var VPREF={fr:[/^fr[-_]FR/i,/^(fr|fra)([-_]|$)/i],es:[/^es[-_](ES|MX|US)/i,/^(es|spa)([-_]|$)/i],zh:[/^(zh|cmn)[-_](CN|Hans)/i,/^(zh|cmn|zho|chi)([-_]|$)/i]};
/* some devices label voices only by name, e.g. "French (France)" with an odd language code */
var VNAME={fr:/fran[cç]|french/i,es:/espa[nñ]ol|spanish|castellano/i,zh:/chinese|mandarin|中文|普通话|國語|国语/i};
var NAME={fr:'French',es:'Spanish',zh:'Chinese'};

/* pinyin -> characters, so a Chinese voice can read it */
var PIN={"bàba":"爸爸","bù":"不","bú":"不","bā":"八","bǎ":"把","bǐ":"比","chá":"茶","chī":"吃","chūntiān":"春天","chūzūchē":"出租车","duìbuqǐ":"对不起","duōshao":"多少","dà":"大","dìdi":"弟弟","dìtiě":"地铁","dōngtiān":"冬天","dǒng":"懂","fàn":"饭","guì":"贵","guān":"关","guānxi":"关系","gè":"个","gèng":"更","gāo":"高","gēge":"哥哥","gōngjiāochē":"公交车","gōngsī":"公司","hóngsè":"红色","hē":"喝","hēisè":"黑色","hěn":"很","hǎo":"好","jiàn":"见","jiào":"叫","jiā":"家","jiějie":"姐姐","jiǔ":"九","juéde":"觉得","jīntiān":"今天","kuài":"块","kàn":"看","kèqi":"客气","kāfēi":"咖啡","kěyǐ":"可以","liù":"六","lánsè":"蓝色","lǎoshī":"老师","lǜsè":"绿色","mà":"骂","má":"麻","mèimei":"妹妹","méi":"没","mén":"门","míngtiān":"明天","mā":"妈","māma":"妈妈","mǎ":"马","mǐfàn":"米饭","nǎlǐ":"哪里","nǎr":"哪儿","nǐ":"你","qián":"钱","qiūtiān":"秋天","qù":"去","qī":"七","qǐng":"请","rè":"热","rén":"人","shuǐ":"水","shàng":"上","shéi":"谁","shénme":"什么","shì":"是","shí":"十","shíhou":"时候","shū":"书","suǒyǐ":"所以","sì":"四","sān":"三","tiān":"天","tiānqì":"天气","tài":"太","tā":"他","tīng":"听","wáng":"王","wèishénme":"为什么","wǒ":"我","wǔ":"五","xià":"下","xiàtiān":"夏天","xièxie":"谢谢","xiǎng":"想","xiǎo":"小","xué":"学","xuésheng":"学生","xuéxiào":"学校","xuéxí":"学习","xīngqī":"星期","xǐhuan":"喜欢","yào":"要","yí":"一","yòu":"右","yī":"一","yīnwèi":"因为","yǒu":"有","yǒuyìsi":"有意思","yǔ":"雨","yǔyán":"语言","zhè":"这","zhí":"直","zhōngwén":"中文","zuò":"做","zuótiān":"昨天","zuǒ":"左","zài":"在","zàijiàn":"再见","zěnme":"怎么","zǒu":"走","è":"饿","èr":"二","le":"了","ma":"吗","ne":"呢","de":"的"};
var NEUTRAL={le:1,ma:1,ne:1,de:1};
var TONED=/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
var HAN=/[㐀-鿿]/;

/* ---------- splitting a line into language runs ---------- */
function core(w){return w.replace(/^[^A-Za-zÀ-ɏ㐀-鿿¿¡'’-]+/,'').replace(/[^A-Za-zÀ-ɏ㐀-鿿'’-]+$/,'').replace(/’/g,"'")}
function endsClause(w){return /[.!?;:]["')\]]*$/.test(w)}

function tokenize(text){
  var raw=String(text).split(/\s+/),out=[];
  raw.forEach(function(w){
    if(!w)return;
    if(!/[A-Za-zÀ-ɏ0-9㐀-鿿]/.test(w)&&out.length){out[out.length-1].t+=w;return}
    out.push({t:w,c:core(w).toLowerCase(),k:'E'})});
  return out}

function classifyRomance(tk,lang){
  var F=FLEX[lang],A=AMB[lang],ac=ACCENT[lang];
  tk.forEach(function(x,i){
    var c=x.c;if(!c){x.k='E';return}
    if(/[¿¡]/.test(x.t)){x.k='F';return}
    if(c.charAt(0)==='-'){var s=c.replace(/^-+/,'');x.k=SUFFIX[lang][s]?'F':'E';return}
    if(/^\d+$/.test(c)){x.k='E';return}
    var parts=c.split('-').filter(Boolean),k='E';
    parts.forEach(function(p){
      var pk;
      if(F[p]||ac.test(p))pk='F';
      else if(lang==='fr'&&/^(l|d|j|m|n|s|t|c|qu)'[a-zà-ÿ]+$/.test(p))pk='F';
      else if(A[p]){pk='A';if(A[p]===2)x.po=1}
      else if(NAMES[p]||(p.length===1))pk='A';
      else pk='E';
      if(pk==='F')k='F';else if(pk==='A'&&k==='E')k='A'});
    x.k=k;
    /* single letters that carry a foreign accent (é, ç, ñ) are read by the foreign voice; plain letters stay neutral */
  });
  /* words right after "sounds like" are spelled to show an English-style sound (sounds like ola): keep them English */
  tk.forEach(function(x,i){if(i>1&&tk[i-1].c==='like'&&/^sounds?$/.test(tk[i-2].c))x.k='E'});
  /* neutral words take the language of a neighbour in the same clause */
  var ch=true,guard=0;
  while(ch&&guard++<6){ch=false;
    for(var i=0;i<tk.length;i++){if(tk[i].k!=='A')continue;
      var p=i>0&&!endsClause(tk[i-1].t)&&tk[i-1].k==='F',n=!tk[i].po&&i<tk.length-1&&!endsClause(tk[i].t)&&tk[i+1].k==='F';
      if(p||n){tk[i].k='F';ch=true}}}
  tk.forEach(function(x){if(x.k==='A')x.k='E'})}

function classifyChinese(tk){
  tk.forEach(function(x){
    var c=x.c;
    if(HAN.test(x.t))x.k='H';
    else if(c&&(PIN[c]&&TONED.test(c)||TONED.test(c)))x.k='P';
    else x.k='E'});
  /* toneless particles (ma, le, ne, de) count as Chinese only beside other Chinese words */
  tk.forEach(function(x,i){
    if(x.k!=='E'||!NEUTRAL[x.c])return;
    var p=i>0&&!endsClause(tk[i-1].t)&&/[HP]/.test(tk[i-1].k),n=i<tk.length-1&&/[HP]/.test(tk[i+1].k);
    if(p||n)x.k='P'});
  /* pinyin followed straight by its characters, e.g. "Nǐ hǎo (你好)": say the characters once */
  for(var i=tk.length-1;i>=0;i--){
    if(tk[i].k!=='P')continue;
    var j=i+1;if(j<tk.length&&tk[j].k==='H'){tk[i].k='D'}
    else if(j<tk.length&&tk[j].k==='D'){tk[i].k='D'}}
  tk.forEach(function(x){
    if(x.k==='D'){x.t='';x.k='X'}
    else if(x.k==='P'){
      var m=x.t.match(/^([^A-Za-zÀ-ɏ]*)([A-Za-zÀ-ɏ'’-]+)(.*)$/),w=m?m[2].toLowerCase():'';
      x.t=PIN[w]?(m[1]+PIN[w]+m[3]):x.t;x.k='Z'}
    else if(x.k==='H')x.k='Z'})}

/* returns [{lang:'en'|'fr'|'es'|'zh', text}] in reading order */
function segments(text,hint){
  var tk=tokenize(text);if(!tk.length)return [];
  if(hint==='fr'||hint==='es')classifyRomance(tk,hint);
  else if(hint==='zh')classifyChinese(tk);
  else{ /* no course language known: still send any Chinese characters to a Chinese voice */
    if(HAN.test(text))classifyChinese(tk);}
  var segs=[];
  tk.forEach(function(x){
    if(x.k==='X'&&!x.t)return;
    var lang=(x.k==='F')?hint:(x.k==='Z')?'zh':'en';
    if(lang==='zh'&&hint!=='zh'&&!HAN.test(x.t))lang='en';
    var last=segs[segs.length-1],sp=' ';
    if(lang==='zh'&&last&&last.lang==='zh'&&HAN.test(x.t.charAt(0))&&HAN.test(last.text.slice(-1)))sp='';
    if(last&&last.lang===lang)last.text+=sp+x.t;else segs.push({lang:lang,text:x.t})});
  return segs.map(function(s){return {lang:s.lang,text:s.text.trim()}}).filter(function(s){return s.text})}

/* ---------- choosing a voice ---------- */
var FEMN=/female|woman|hortense|julie|denise|eloise|amelie|amélie|audrey|marie|paulina|helena|laura|sabina|dalia|elvira|elena|monica|mónica|marisol|paloma|lucia|lucía|esperanza|carmen|xiaoxiao|xiaoyi|huihui|yaoyao|tingting|ting-ting|meijia|mei-jia|sinji|zira|susan|samantha/i;
var MALN=/\bmale\b|paul|claude|henri|antoine|pablo|raul|raúl|jorge|diego|juan|enrique|yunyang|yunxi|yunjian|kangkang|zhiwei|liang|jacques|thomas|bertrand|guy\b/i;
function wantMale(){
  var g=(window.ST&&window.ST.vgender)||'auto';
  if(g==='male')return true;if(g==='female')return false;return !!window.VMALE}
function voiceFor(lang){
  var all=[];try{all=SYNTH.getVoices()||[]}catch(e){}
  var cands=[];VPREF[lang].forEach(function(re){if(cands.length)return;cands=all.filter(function(v){return re.test(v.lang||'')})});
  if(!cands.length)cands=all.filter(function(v){return VNAME[lang].test(v.name||'')});
  if(!cands.length)return null;
  var male=wantMale(),
      g=cands.filter(function(v){var n=v.name+' '+v.voiceURI;return male?(MALN.test(n)&&!FEMN.test(n)):FEMN.test(n)});
  var pick=g.length?g:cands;
  var first=null;VPREF[lang].forEach(function(re){if(first)return;first=pick.filter(function(v){return re.test(v.lang||'')})[0]});
  return first||pick[0]||null}

var warned={};
function missingNote(lang){
  if(warned[lang])return;warned[lang]=1;
  try{if(window.toast)toast('No '+NAME[lang]+' voice found on this device, so some words may sound English. Add one in your phone or computer text-to-speech settings.')}catch(e){}}

/* sets voice, language, speed and pitch on an utterance for one run */
function style(u,seg){
  try{if(window.applyVoice)applyVoice(u);else{u.lang='en-US';u.rate=.92;u.pitch=.9;u.volume=1}}catch(e){u.lang='en-US'}
  if(seg.lang==='en')return u;
  var v=null;try{v=voiceFor(seg.lang)}catch(e){}
  if(v){u.voice=v;u.lang=v.lang;u.pitch=(wantMale()&&!(MALN.test(v.name+' '+v.voiceURI)&&!FEMN.test(v.name+' '+v.voiceURI)))?.62:(wantMale()?.8:1)}
  else{try{u.voice=null}catch(e){}u.lang=CODE[seg.lang];missingNote(seg.lang)}
  /* foreign words a little slower so a learner can hear them clearly */
  u.rate=Math.max(.6,(u.rate||.9)*.88);
  return u}

/* No voice for this language on the device (or it failed): play the words from an online voice instead, so they are still said correctly */
var TL={fr:'fr',es:'es',zh:'zh-CN'},cur=null;
function online(seg,onend,onerr){
  var parts=[],t=seg.text;
  while(t.length>180){var k=t.lastIndexOf(' ',180);if(k<60)k=180;parts.push(t.slice(0,k));t=t.slice(k)}
  if(t.trim())parts.push(t);
  var i=0,dead=false;
  function next(){
    if(dead)return;
    if(i>=parts.length){onend();return}
    var a=new Audio('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl='+TL[seg.lang]+'&q='+encodeURIComponent(parts[i++].trim()));
    cur=a;a.onended=next;a.onerror=function(){if(!dead){dead=true;onerr()}};
    var p;try{p=a.play()}catch(e){dead=true;onerr();return}
    if(p&&p.catch)p.catch(function(){if(!dead){dead=true;onerr()}})}
  next();
  return function(){dead=true;try{if(cur){cur.pause();cur.src=''}}catch(e){}}}
function stopOnline(){try{if(cur){cur.onended=null;cur.onerror=null;cur.pause();cur.src=''}}catch(e){}cur=null}
function canOnline(){return typeof Audio!=='undefined'&&navigator.onLine!==false}
window.LNSpeech={segments:segments,style:style,voiceFor:voiceFor,online:online,stopOnline:stopOnline,canOnline:canOnline,
  hintFor:function(){try{var id=window.cur&&window.cur.id;return ({21:'fr',22:'zh',27:'es'})[id]||''}catch(e){return ''}}};
})();
