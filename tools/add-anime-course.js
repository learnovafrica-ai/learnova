#!/usr/bin/env node
/* Adds course 35 (Anime Creation). Run from the project root:  node tools/add-anime-course.js
   Safe to run twice. Steps:
   1. adds or replaces the course in public/new-courses.json
   2. writes 40 topic diagrams public/img/topics/35-<level>-<topic>.svg and the cover public/img/c-anime.svg
   3. adds the 40 slots to public/topic-images.json
   4. registers the price in server.js (PRICES), the cover in public/index.html (CIM and CI), the "Creative" chip in public/enhancements.js
   5. bumps the service worker cache version */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),pub=path.join(root,'public');
const C=require('./anime-course.js');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const cut=(s,n)=>s.length>n?s.slice(0,n-1).trim()+'…':s;

// 1. course data
const cf=path.join(pub,'new-courses.json');
const list=JSON.parse(fs.readFileSync(cf,'utf8'));
const i=list.findIndex(c=>c.id===C.id);
if(i>-1)list[i]=C;else list.push(C);
fs.writeFileSync(cf,JSON.stringify(list));

// 2. diagrams (same look as the other courses) and cover
const bg=C.bg,tint='#fdeef4';
const icon='<g transform="translate(36 108)"><path d="M26 74l8-26 38-38 18 18-38 38z" fill="#fff"/><path d="M74 14l18 18" stroke="'+bg+'" stroke-width="5"/><path d="M26 74l-3 14 14-3z" fill="#fff"/></g>';
function svg(title,rows){
  let g='';rows.forEach((t,n)=>{const y=90+n*58;
    g+='<rect x="178" y="'+y+'" width="390" height="46" rx="12" fill="#ffffff"/><circle cx="202" cy="'+(y+23)+'" r="13" fill="'+bg+'"/><text x="202" y="'+(y+28)+'" text-anchor="middle" fill="white" font-size="14">'+(n+1)+'</text><text x="226" y="'+(y+29)+'" fill="#15334b" font-size="15">'+esc(t)+'</text>'});
  return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300"><rect width="640" height="300" rx="22" fill="'+tint+'"/><rect width="640" height="60" rx="22" fill="'+bg+'"/><text x="24" y="38" fill="white" font-family="sans-serif" font-size="19" font-weight="bold">'+esc(cut(title,44))+'</text><circle cx="86" cy="158" r="65" fill="'+bg+'"/>'+icon+'<g font-family="sans-serif">'+g+'</g></svg>'}
const dir=path.join(pub,'img','topics');
C.levels.forEach((L,l)=>L.forEach((r,t)=>fs.writeFileSync(path.join(dir,C.id+'-'+l+'-'+t+'.svg'),svg(r[0],[cut(r[2],38),cut(r[3],38),'Learn → try → share']))));
fs.writeFileSync(path.join(pub,'img','c-anime.svg'),svg('Anime Creation',['Draw and animate','Sound, edit and finish','Publish and earn']));

// 3. topic image slots
const tf=path.join(pub,'topic-images.json'),T=JSON.parse(fs.readFileSync(tf,'utf8'));
C.levels.forEach((L,l)=>L.forEach((r,t)=>{const k=C.id+'-'+l+'-'+t;if(!T.topics[k]||T.topics[k].title!==r[0])T.topics[k]={course:C.t,title:r[0],query:r[0]+' '+C.t,src:'',alt:'',credit:'',license:'',url:''}}));
fs.writeFileSync(tf,JSON.stringify(T,null,1));

// 4. registrations
function edit(file,fn){const p=path.join(root,file);const a=fs.readFileSync(p,'utf8'),b=fn(a);if(a!==b)fs.writeFileSync(p,b);return a!==b}
edit('server.js',s=>s.includes('"'+C.id+'":')?s:s.replace(/("34":23)\}/,'$1,"'+C.id+'":'+C.p+'}'));
edit('public/index.html',s=>{
  if(!/anime:'img\/(c-anime\.svg|photos\/anime-course\.jpg)/.test(s))s=s.replace("var CIM={","var CIM={anime:'img/c-anime.svg',");
  if(!/[{,]35:\['anime'\]/.test(s))s=s.replace("var CI={","var CI={"+C.id+":['anime'],");
  return s});
edit('public/enhancements.js',s=>s.includes("'Lifestyle','Creative'")?s:s.replace("'Engineering','Lifestyle']","'Engineering','Lifestyle','Creative']"));

// 5. service worker
edit('public/sw.js',s=>s.replace(/learnova-v(\d+)/,(m,n)=>'learnova-v'+(+n+1)));
console.log('Course '+C.id+' installed: '+C.levels.reduce((n,L)=>n+L.length,0)+' topics.');
