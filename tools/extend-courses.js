#!/usr/bin/env node
/* Grow the "new" courses (23-26, 28-33) from 5 to 10 topics per level, add their videos and diagrams.
   Run from the project root:  node tools/extend-courses.js
   Safe to run twice: a level that already has 10 topics is left alone.
   Source text:  tools/more-topics-a.js and tools/more-topics-b.js (topics 6-10 of every level).
   What it does
     1. appends the new topics to public/new-courses.json (a "@" practical row, if any, stays last)
     2. writes public/img/topics/<course>-<level>-<topic>.svg for every new topic (and for course 26, which had none)
     3. adds the matching empty slots to public/topic-images.json
     4. adds the course videos to the VID table in public/index.html */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','public');
const NEW=Object.assign({},require('./more-topics-a.js'),require('./more-topics-b.js'));

// Verified-by-title YouTube videos [id, title] for the courses that had none. Same shape as the VID table.
const VIDEOS={
23:[["4jJRD8D5JWE","WHO: How to handwash with soap and water"],["2J5VOvYDxjY","Healthy Living Tips - Nutrition, Exercise, and Mental Health (18 Minutes)"],["MB0X1JK_e4I","How does nutrition support physical and mental wellbeing?"]],
24:[["9zjZbuOA6zM","Electricity Finally Explained: Voltage, Current & Ohm's Law (Intuitively)"],["Hycc3kzRQGc","Current, Voltage, Resistance & Intro to Circuits"]],
25:[["IIBOnbGgM6I","How A Plumbing System Works"],["o7A8pxQJl1k","How Your Plumbing Works"],["YWZOrZLnC9M","The Basics of Venting in Plumbing in 4 Minutes"]],
28:[["vo4pMVb0R6M","Intro to Psychology: Crash Course Psychology #1"],["dhLVannj_pc","Psychology 101: Your Crash Course Introduction"]],
29:[["lrk4oY7UxpQ","Introduction: Crash Course U.S. Government and Politics"],["0bf3CwYCxXw","Separation of Powers and Checks and Balances: Crash Course Government and Politics #3"],["48EZKXweGDo","Election Basics: Crash Course Government and Politics #36"]],
30:[["ua-CiDNNj30","Learn Data Science Tutorial - Full Course for Beginners (freeCodeCamp)"],["S4wbksLVIVI","Data Science for Absolute Beginners! Full Course: 6 Hours"]],
31:[["i73PKiv4loA","What is Agronomy? Agronomy 101"],["IGN5pNTRcfI","Talking Soil Episode 1: What is soil (and what isn't)?"],["1evbgeil4Ls","Fundamentals of Agriculture: A Complete Overview"]],
32:[["duiefPiOPWA","What Is Agribusiness?"],["gVCKAxvgWAg","Lesson 2: Finding Opportunities Along the Agricultural Value Chain"],["kuUFUcS6oEs","Sierra Leone: Farming as a business - Part I"]],
33:[["Rnlb3ktnot8","What is Civil Engineering?"],["qgPkprDI3AI","How Bridges Work: Beam, Arch and Cable-Stayed Explained"]]
};

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const clip=(s,n)=>{s=String(s);return s.length>n?s.slice(0,n-1).trimEnd()+'…':s};

// ---- 1. courses ----
const cf=path.join(root,'new-courses.json');
const courses=JSON.parse(fs.readFileSync(cf,'utf8'));
let added=0;
courses.forEach(c=>{
  const extra=NEW[c.id];if(!extra)return;
  c.levels.forEach((rows,l)=>{
    if(rows.length>=10)return;
    if(!extra[l]||extra[l].length!==5)throw new Error('course '+c.id+' level '+l+' needs exactly 5 new topics');
    const at=rows.findIndex(r=>String(r[0]).startsWith('@'));   // keep a practical row last
    c.levels[l]=at<0?rows.concat(extra[l]):rows.slice(0,at).concat(extra[l],rows.slice(at));
    added+=5;
  });
  c.m='40 illustrated topics · 4 levels';
});
fs.writeFileSync(cf,'[\n'+courses.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');
console.log('topics added:',added);

// ---- 2. diagrams ----
const dir=path.join(root,'img','topics');
const iconOf={};
courses.forEach(c=>{
  const f=path.join(dir,c.id+'-0-0.svg');if(!fs.existsSync(f))return;
  const s=fs.readFileSync(f,'utf8'),a=s.indexOf('r="65"');if(a<0)return;
  const b=s.indexOf('/>',a)+2,e=s.indexOf('<g font-family="sans-serif">');
  const mid=s.slice(b,e);iconOf[c.id]=mid.includes('<text')?null:mid;   // null = letter badge
});
function svg(c,t){
  const col=c.bg,bg=(c.id===23||c.id===24||c.id===25||c.id===26)?'#e7f4ff':'#eef4fa';
  const icon=iconOf[c.id]!==undefined?iconOf[c.id]:iconOf[c.id===26?23:c.id];
  const badge=icon?icon:'<text x="86" y="176" text-anchor="middle" fill="white" font-family="sans-serif" font-size="52" font-weight="bold">'+esc(c.t.charAt(0).toUpperCase())+'</text>';
  const lines=[clip(t[2],34),clip(t[3],34),'Learn → reflect → review'];
  const rows=lines.map((x,i)=>{const y=90+i*58;return '<rect x="178" y="'+y+'" width="390" height="46" rx="12" fill="#ffffff"/><circle cx="202" cy="'+(y+23)+'" r="13" fill="'+col+'"/><text x="202" y="'+(y+28)+'" text-anchor="middle" fill="white" font-size="14">'+(i+1)+'</text><text x="226" y="'+(y+29)+'" fill="#15334b" font-size="15">'+esc(x)+'</text>'}).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300"><rect width="640" height="300" rx="22" fill="'+bg+'"/><rect width="640" height="60" rx="22" fill="'+col+'"/><text x="24" y="38" fill="white" font-family="sans-serif" font-size="19" font-weight="bold">'+esc(clip(String(t[0]).replace(/^@/,""),52))+'</text><circle cx="86" cy="158" r="65" fill="'+col+'"/>'+badge+'<g font-family="sans-serif">'+rows+'</g></svg>';
}
let made=0;
const mf=path.join(root,'topic-images.json'),M=JSON.parse(fs.readFileSync(mf,'utf8'));
courses.forEach(c=>{
  if(!NEW[c.id])return;
  c.levels.forEach((rows,l)=>rows.forEach((t,i)=>{
    const f=path.join(dir,c.id+'-'+l+'-'+i+'.svg');
    if(!fs.existsSync(f)||i>=5||c.id===26){fs.writeFileSync(f,svg(c,t));made++}
    const key=c.id+'-'+l+'-'+i;
    if(!M.topics[key])M.topics[key]={course:c.t,title:String(t[0]).replace(/^@/,''),query:String(t[0]).replace(/^@/,'')+' '+c.t,src:'',alt:'',credit:'',license:'',url:''};
  }));
});
fs.writeFileSync(mf,JSON.stringify(M,null,1));
console.log('diagrams written:',made);

// ---- 3. videos ----
const hf=path.join(root,'index.html');let h=fs.readFileSync(hf,'utf8');
const m=h.match(/^var VID=(\{.*\});$/m);if(!m)throw new Error('VID table not found');
const VID=JSON.parse(m[1]);let nv=0;
Object.keys(VIDEOS).forEach(k=>{if(!VID[k]){VID[k]=VIDEOS[k];nv+=VIDEOS[k].length}});
h=h.replace(m[0],()=>'var VID='+JSON.stringify(VID)+';');
fs.writeFileSync(hf,h);
console.log('videos added:',nv);
