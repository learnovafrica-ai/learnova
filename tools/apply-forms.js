#!/usr/bin/env node
/* Rebuilds courses 24, 25, 30 and 32 into the four forms (one per level):
   Level 1 Onboarding, Level 2 Foundations and Setup, Level 3 Core Execution, Level 4 Proof, Troubleshooting and Next Steps.
   Run from the project root:  node tools/apply-forms.js
   Safe to run twice: the first run saves the original course and its diagrams in tools/forms-backup/ and every run rebuilds from that backup.
   Topic tokens: oLT = old level L, topic T (1 based).  n:key = a new lesson from tools/forms-lessons.js.
   Also: moves topic diagrams and image slots with their topics, writes the FM table (old position to new position) into
   public/index.html so saved progress and notes follow the topics, and bumps the service worker cache. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),pub=path.join(root,'public'),bk=path.join(__dirname,'forms-backup');
const NEW=require('./forms-lessons.js');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const cut=(s,n)=>s.length>n?s.slice(0,n-1).trim()+'…':s;
const CFG={
24:{L:[
 ['n:welcome','n:win','o1.1','n:setup','o1.2','o1.3','o1.4','o1.5','o1.9','o1.10'],
 ['o1.7','o1.8','o2.1','o2.2','o2.3','o2.4','o3.3','o2.5','n:template','o2.10'],
 ['o3.1','o3.2','o3.4','o3.5','o3.7','o3.9','o2.7','o2.8','o3.8','o3.10'],
 ['n:mistakes','n:fix','o4.1','o4.2','o4.4','n:portfolio','o4.3','o4.9','o4.6','o4.10']],
 I:[['Get ready, learn the safety rules and finish a quick win by tracing a real circuit.','Learn how the course works, trace the circuit in a torch, set up a safe kit and learn the first safety and circuit ideas.'],
    ['Learn only the core ideas you need: units, Ohm\'s law, power, series and parallel, protection and symbols.','Learn the core rules, read symbols and set up your circuit plan template.'],
    ['Work through isolation, fault finding, earthing, protection, testing awareness and cable choice.','Follow the safe working process step by step as a real piece of awareness practice.'],
    ['Review your plan, fix common problems, finish a portfolio plan and see where this can lead.','Review mistakes, troubleshoot safely, finalise your circuit plan and look at standards, documentation and careers.']]},
25:{L:[
 ['n:welcome','n:win','o1.1','o1.2','n:setup','o1.3','o1.4','o1.5','o1.7','o1.10'],
 ['o1.9','o2.1','o2.2','o2.3','o2.7','o2.8','o2.9','o2.5','n:template','o2.10'],
 ['o3.1','o3.2','o3.3','o3.4','o3.5','o2.6','o3.9','o3.7','o2.4','o3.10'],
 ['n:mistakes','n:fix','o4.1','o4.2','o4.4','n:portfolio','o4.6','o4.7','o4.8','o4.10']],
 I:[['Get ready, learn the safety rules and finish a quick win by finding your stop tap.','Learn how the course works, find and test your stop tap, set up a safe kit and learn the first water, tool and leak ideas.'],
    ['Learn only the core ideas: fixtures, pressure, traps, vents, plans and pipe sizes. Set up your plan template.','Learn the core rules and set up your plumbing plan template.'],
    ['Work step by step through backflow, joining, hot water hazards, troubleshooting, pumps and water quality.','Follow the safe working process as a real piece of awareness practice.'],
    ['Review your plan, fix common problems, finish a portfolio plan and see where this can lead.','Review mistakes, troubleshoot safely, finalise your plumbing plan and look at standards, inspection, customers and careers.']]},
30:{L:[
 ['n:welcome','n:win','o1.1','o1.2','n:setup','o1.3','o1.4','o1.5','o1.6','o1.10'],
 ['o1.9','o2.1','o1.7','o2.2','o2.7','o2.3','o2.4','o2.5','n:template','o2.10'],
 ['o3.1','o3.2','o3.3','o3.4','o3.5','o3.6','o3.7','o3.8','o3.9','o3.10'],
 ['n:mistakes','n:fix','o4.1','o4.2','o4.6','o4.7','o4.3','o4.4','o4.5','o4.10']],
 I:[['Get ready, set up free tools and finish a quick win with a tiny spreadsheet.','Learn how the course works, answer a question with a spreadsheet, set up your workspace and learn the first data ideas.'],
    ['Learn only the core skills: data quality, cleaning, Python, pandas, spread, probability and sampling. Set up your notebook template.','Learn the core skills and set up your project notebook template.'],
    ['Work step by step through a real analysis: charts, correlation, tests, SQL, models and dashboards.','Follow the full analysis workflow from question to a story people can understand.'],
    ['Check your work, fix common problems, finish a portfolio project and plan what comes next.','Review mistakes, fix problems, evaluate models, communicate results and build your portfolio project.']]},
32:{L:[
 ['n:welcome','n:win','o1.1','o1.2','n:setup','o1.3','o1.4','o1.5','o1.6','o1.10'],
 ['o1.7','o1.8','o1.9','o2.3','o2.6','o2.1','o2.9','o2.2','n:template','o2.10'],
 ['o3.1','o3.6','o3.5','o3.4','o2.7','o2.8','o3.2','o3.3','o3.9','o3.10'],
 ['n:mistakes','n:fix','o4.1','n:portfolio','o4.2','o4.6','o4.7','o4.4','o4.5','o4.10']],
 I:[['Get ready, set up your records and finish a quick win by working out one profit.','Learn how the course works, work out a rough profit, set up your records book and learn the first business ideas.'],
    ['Learn only the core ideas: enterprises, yield, planning, budgeting, break-even, value chains and pricing. Set up your season budget template.','Learn the core skills and set up your season budget template.'],
    ['Work step by step through margins, cash flow, marketing, supply chain, storage, grading, credit and risk.','Run the main business tasks as one real farm plan.'],
    ['Review your plan, fix common problems, finish a portfolio plan and see where this can lead.','Review mistakes, fix problems, finalise your one page plan and look at contracts, finance, careers and entrepreneurship.']]}
};
const FORM=['Form 1: Onboarding','Form 2: Foundations and Setup','Form 3: Core Execution','Form 4: Proof, Troubleshooting and Next Steps'];
const cf=path.join(pub,'new-courses.json');
const list=JSON.parse(fs.readFileSync(cf,'utf8'));
const tf=path.join(pub,'topic-images.json'),T=JSON.parse(fs.readFileSync(tf,'utf8'));
const dir=path.join(pub,'img','topics');
fs.mkdirSync(path.join(bk,'svg'),{recursive:true});
const FM={};
Object.keys(CFG).forEach(id=>{
  const cfg=CFG[id],ci=list.findIndex(c=>c.id===+id),bfile=path.join(bk,id+'.json');
  // 1. backup (first run only)
  if(!fs.existsSync(bfile)){
    fs.writeFileSync(bfile,JSON.stringify({course:list[ci],images:Object.fromEntries(Object.keys(T.topics).filter(k=>k.startsWith(id+'-')).map(k=>[k,T.topics[k]]))}));
    fs.mkdirSync(path.join(bk,'svg',id),{recursive:true});
    for(let l=0;l<4;l++)for(let t=0;t<10;t++){const f=path.join(dir,id+'-'+l+'-'+t+'.svg');if(fs.existsSync(f))fs.copyFileSync(f,path.join(bk,'svg',id,l+'-'+t+'.svg'))}
  }
  const B=JSON.parse(fs.readFileSync(bfile,'utf8')),old=B.course,oldImg=B.images;
  const svgOld=(l,t)=>fs.readFileSync(path.join(bk,'svg',id,l+'-'+t+'.svg'),'utf8');
  // style taken from the course's own first diagram
  const s0=svgOld(0,0),tint=(s0.match(/rx="22" fill="(#[0-9a-fA-F]+)"/)||[])[1]||'#eef5fb',bg=old.bg;
  const icon=s0.slice(s0.indexOf('r="65"'),s0.indexOf('<g font-family')).replace(/^[^>]*>/,'');
  function svg(title,rows){let g='';rows.forEach((t,n)=>{const y=90+n*58;
    g+='<rect x="178" y="'+y+'" width="390" height="46" rx="12" fill="#ffffff"/><circle cx="202" cy="'+(y+23)+'" r="13" fill="'+bg+'"/><text x="202" y="'+(y+28)+'" text-anchor="middle" fill="white" font-size="14">'+(n+1)+'</text><text x="226" y="'+(y+29)+'" fill="#15334b" font-size="15">'+esc(t)+'</text>'});
    return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300" viewBox="0 0 640 300"><rect width="640" height="300" rx="22" fill="'+tint+'"/><rect width="640" height="60" rx="22" fill="'+bg+'"/><text x="24" y="38" fill="white" font-family="sans-serif" font-size="19" font-weight="bold">'+esc(cut(title,44))+'</text><circle cx="86" cy="158" r="65" fill="'+bg+'"/>'+icon+'<g font-family="sans-serif">'+g+'</g></svg>'}
  // 2. build levels
  const levels=[],fm={},usedOld={};
  cfg.L.forEach((toks,l)=>{const rows=[];
    toks.forEach((tk,t)=>{
      let row,ol=null,ot=null;
      if(tk[0]==='o'){const p=tk.slice(1).split('.').map(Number);ol=p[0]-1;ot=p[1]-1;row=old.levels[ol][ot].slice();usedOld[ol+':'+ot]=1;fm[ol+':'+ot]=l+':'+t}
      else{row=NEW[id][tk.slice(2)];if(!row)throw new Error(id+' missing '+tk);row=row.slice()}
      if(t===0)row[1]='<br><b>About this level</b><br><i>'+FORM[l]+'.</i> '+cfg.I[l][0]+'<br><b>What you will do:</b> '+cfg.I[l][1]+row[1];
      if(row[1].indexOf('|')>-1)throw new Error(id+' pipe '+tk);
      // diagram and image slot
      const nf=path.join(dir,id+'-'+l+'-'+t+'.svg');
      rows.push({row,ol,ot,nf});
    });
    if(rows.length!==10)throw new Error(id+' level '+l+' has '+rows.length);
    levels.push(rows)});
  // write svgs and image slots after building everything
  const newImg={};
  levels.forEach((rows,l)=>rows.forEach((r,t)=>{
    const k=id+'-'+l+'-'+t;
    if(r.ol!==null){fs.writeFileSync(r.nf,svgOld(r.ol,r.ot));const o=oldImg[id+'-'+r.ol+'-'+r.ot];newImg[k]=o||{course:old.t,title:r.row[0],query:r.row[0]+' '+old.t,src:'',alt:'',credit:'',license:'',url:''}}
    else{fs.writeFileSync(r.nf,svg(r.row[0],[cut(r.row[2],38),cut(r.row[3],38),'Learn → try → share']));newImg[k]={course:old.t,title:r.row[0],query:r.row[0]+' '+old.t,src:'',alt:'',credit:'',license:'',url:''}}}));
  Object.keys(T.topics).filter(k=>k.startsWith(id+'-')).forEach(k=>delete T.topics[k]);
  Object.assign(T.topics,newImg);
  const c=JSON.parse(JSON.stringify(old));c.levels=levels.map(rows=>rows.map(r=>r.row));
  list[ci]=c;FM[id]=fm;
  console.log(id,old.t,'kept',Object.keys(usedOld).length,'old topics; new',40-Object.keys(usedOld).length);
});
fs.writeFileSync(cf,JSON.stringify(list));
fs.writeFileSync(tf,JSON.stringify(T,null,1));
// 3. FM table in index.html and reflowLocal
const hp=path.join(pub,'index.html');let h=fs.readFileSync(hp,'utf8');
const FMS='/*FM*/var FM='+JSON.stringify(FM)+';/*END FM*/';
if(h.includes('/*FM*/'))h=h.replace(/\/\*FM\*\/[\s\S]*?\/\*END FM\*\//,()=>FMS);else h=h.replace('function mergeLocal(){',()=>FMS+'\nfunction mergeLocal(){');
const RF=`/*RF*/function reflowLocal(){
  if(typeof FM==='undefined')return;
  var ch=false;ST.fm=ST.fm||{};
  Object.keys(FM).forEach(function(id){
    if(ST.fm[id])return;ST.fm[id]=1;ch=true;var m=FM[id],nd={};
    for(var l=0;l<4;l++){var k=id+':'+l;(DN[k]||[]).forEach(function(i){var t=m[l+':'+i];if(t){var p=t.split(':'),nk=id+':'+p[0];(nd[nk]=nd[nk]||[]).push(+p[1])}});delete DN[k]}
    Object.keys(nd).forEach(function(k){DN[k]=nd[k]});
    [PRA,NT].forEach(function(M){var mv={};Object.keys(M).forEach(function(k){var p=k.split(':');if(p[0]!==id||p.length<3)return;var t=m[p[1]+':'+p[2]];if(t){var q=t.split(':');mv[id+':'+q[0]+':'+q[1]]=M[k]}delete M[k]});Object.keys(mv).forEach(function(k){M[k]=mv[k]})})});
  if(ch){try{localStorage.setItem('ln_settings',JSON.stringify(ST))}catch(e){}saveP()}
}/*END RF*/`;
if(h.includes('/*RF*/'))h=h.replace(/\/\*RF\*\/[\s\S]*?\/\*END RF\*\//,()=>RF);else h=h.replace('function mergeLocal(){',()=>RF+'\nfunction mergeLocal(){');
const call="try{localStorage.setItem('ln_settings',JSON.stringify(ST))}catch(e){}}try{var rs=await DB.doc('reviews/'+UID)";
if(!h.includes('}reflowLocal();try{var rs=await'))h=h.replace(call,()=>"try{localStorage.setItem('ln_settings',JSON.stringify(ST))}catch(e){}}reflowLocal();try{var rs=await DB.doc('reviews/'+UID)");
fs.writeFileSync(hp,h);
// 4. service worker cache
const sp=path.join(pub,'sw.js');fs.writeFileSync(sp,fs.readFileSync(sp,'utf8').replace(/learnova-v(\d+)/,(m,n)=>'learnova-v'+(+n+1)));
console.log('done');
