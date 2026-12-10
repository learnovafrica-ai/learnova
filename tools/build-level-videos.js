/* Builds public/level-videos.js: one video per level (Beginner..Mastery) for every paid course.
   Source = the verified videos already in public/index.html (VID) plus a few extra verified ones listed below.
   A level with no verified video gets null, and the app shows a level-specific YouTube search card instead.
   To add a video later, put [youtubeId, title] in the right slot of EXTRA (or edit level-videos.js) and re-run:
     node tools/build-level-videos.js                                                                       */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'public','index.html'),'utf8').split('\n');
const VID=JSON.parse(html.filter(l=>l.startsWith('var VID='))[0].match(/^var VID=(\{.*\});?\s*$/)[1]);
const T={};   // id -> title, from every verified source in the project
html.join('\n').replace(/\[\s*"([A-Za-z0-9_-]{11})"\s*,\s*"([^"]{8,160})"/g,(m,i,t)=>{T[i]=T[i]||t});
Object.values(VID).forEach(a=>a.forEach(v=>T[v[0]]=v[1]));
T['BiA08jfr4RU']='Build 19 Web Dev Projects using HTML, CSS & JavaScript (freeCodeCamp)';
const PRE={26:['R7uDIdEmRls']};            // goes before the course's own videos (simple intro first)
const APP={1:['BiA08jfr4RU'],5:['g9aDizJpd_s','1dq7mMort9o'],10:['mChIQtNe0bA'],11:['6HqeuC5XQlQ','lKhzOfcfAJY','gkcGcffqqWs'],
  12:['e8IaatnqO24','s054qiBUUZY'],13:['GkUALR0KwE4'],15:['gkcGcffqqWs','-qLLsgD1Kbc','1wyYJl5etEQ'],
  16:['xwWFKeSRIiE','P44UbWFXCJw'],23:['t0kACis_dJE']};
// Extra verified videos for empty slots. Each ID was read from a page that shows the ID next to the title
// (freeCodeCamp article embeds, the Python wiki list, or a video index page). course -> {level number: [id, title]}
const ADDED={
  4:{3:["AOrDYotc4OM","How to Raise Your Freelance Rates (w/out Losing Clients)"],4:["iik8bjaybzE","Work Less Make More Money: How to Scale Your Freelancing Business"]},
  7:{3:["JO6VHAlB3pc","Kelly Criterion 101: Stop Guessing Your Bet Size"],4:["DsUYWsis46k","Bankroll Management, Kelly Criterion, and Evaluating Amateur Bettor’s Picks"]},
  14:{3:["Pduz3jG2_ZU","Canva - Beyond the Basics Workshop"],4:["ogkl_MXgG3w","How to use Canva brand templates, translate, and bulk create"]},
  19:{4:["evVoE5i-R4g","Bug Root Cause Analysis (Alex Bolboaca)"]},
  20:{4:["Dk9WXeABuZg","How to SCALE Affiliate Marketing"]},
  21:{3:["qh8iDP2ku9I","Subjonctif : comprendre enfin quand l’utiliser dans les phrases françaises (C1)"],4:["84fjwVH4Evw","40 Minutes of French Listening Comprehension for Advanced Learners"]},
  22:{3:["34Z8PUx0yis","Learn Chinese with HSK 5: Lesson 1 Practice & Grammar - Advanced Mandarin"],4:["F6kdbzmw3zo","HSK6 Advanced Chinese Vocabulary Words - HSK 6 Vocabulary, Sentences & Grammar Points"]},
  25:{4:["x2a8b8BHdqI","Installing And Designing Drain, Waste, And Vent Lines: A Step-by-step Guide"]},
  27:{3:["lDPflF9iyIY","Master the Spanish Subjunctive in 20 Minutes"],4:["vQ1HQ6MhX2c","1 Hour Spanish Listening (C1)"]},
  31:{4:["0eqkUqYmq5M","Advancing Precision Agriculture For Sustainability (USDA ARS)"]},
  32:{4:["_7hIMLvdgvo","Building Your Farm Business Plan Series Class 2: Creating Your Financial Workbook"]},
  2:{3:['HGOBQPFzWKo','Intermediate Python Programming Course (freeCodeCamp)'],4:['Ej_02ICOIgs','Object Oriented Programming with Python - Full Course for Beginners (freeCodeCamp)']},
  8:{3:['_ZvnD73m40o','Prompt Engineering Tutorial - Master ChatGPT and LLM Responses (freeCodeCamp)'],4:['pYiA2dTxWoY','ChatGPT Prompt Engineering Free Course (ChatGPT 101)']},
  13:{4:['E2mMqE2kvUY','Advanced Excel Full Course | Excel Course Beginner to Advanced (Intellipaat)']},
  17:{3:['orexiRMFJqs','Blockchain Full Course | Blockchain Tutorial For Beginners (Intellipaat)'],4:['coQ5dg8wM2o','Build Your First Blockchain App Using Ethereum Smart Contracts and Solidity']},
  1:{4:['zjdWjNU0nZ0','How to Build an Online Portfolio (Mediabistro)']},
  3:{4:['rtngIE-Srl4','How Artisan Flavors Ice Cream, a New Business, Uses Social Media']},
  6:{3:['H-knry-YOUA','Generative AI Full Course (2025) | Generative AI Course For Beginners (Intellipaat)'],4:['lG7Uxts9SXs','LangChain Crash Course for Beginners (freeCodeCamp)']},
  33:{3:['goWsVAE-JF0','1.5 Years of Heavy Construction in 1.5 Hours (Practical Engineering)'],4:['koaGLPhftzs','Through the Eyes of an Engineer (Practical Engineering)']},
  9:{4:["CHsJod32fXI","Network Marketing Team Duplication Strategies"],3:['dfFeoRsVAio','David Fox - On Selling (Brave Spirits founder on selling as an entrepreneur)']},
  18:{3:['Alqt7pIbp_o','Designing a purposeful personal brand from zero to infinity (TEDx Talks)'],4:['3aPaRWUqO-w','The psychology of communicating effectively in a digital world (TEDx Talks)']},
  24:{3:['vN9aR2wKv0U','AC and DC power'],4:['9iKD7vuq-rY','Does voltage or current kill you?']},
  28:{3:['wuhJ-GkRRQc','Psychological Disorders: Crash Course Psychology #28'],4:['9xTz3QjcloI','Controversy of Intelligence: Crash Course Psychology #23']},
  29:{4:['bOvBA7oIIgc','Interest Groups: Crash Course Government and Politics #42']},
  30:{3:['CMEWVn1uZpQ','Learn Python for Data Science - Full Course for Beginners (freeCodeCamp)'],4:['i_LwzRVP7bg','Machine Learning for Everybody - Full Course (freeCodeCamp)']}
};
const out={},gaps=[];let ok=0;
for(let c=1;c<=33;c++){
  const seen=new Set(),pool=[];
  (PRE[c]||[]).map(i=>[i,T[i]]).concat(VID[c]||[],(APP[c]||[]).map(i=>[i,T[i]])).forEach(v=>{if(v[0]&&v[1]&&!seen.has(v[0])){seen.add(v[0]);pool.push([v[0],v[1]])}});
  out[c]=[0,1,2,3].map(l=>pool[l]||((ADDED[c]||{})[l+1])||null);
  out[c].forEach((v,l)=>{if(v)ok++;else gaps.push(c+':'+(l+1))});
}
fs.writeFileSync(path.join(root,'public','level-videos.js'),
 '/* learnOVA: one video per level for every paid course. LVV[courseId] = [Beginner, Intermediate, Advanced, Mastery],\n   each [youtubeId, title] or null (null = the app shows a level-specific YouTube search card). Built by tools/build-level-videos.js */\nwindow.LVV='+JSON.stringify(out).replace(/\],"/g,'],\n"')+';\n');
console.log('verified slots:',ok,'of 132; slots with search card:',gaps.length);console.log(gaps.join(' '));
