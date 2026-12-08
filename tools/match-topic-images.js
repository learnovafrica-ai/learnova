#!/usr/bin/env node
/* Match image files in public/img/topic-photos/ to topic slots in public/topic-images.json.
   node tools/match-topic-images.js           match + write manifest
   node tools/match-topic-images.js --dry     show what would change
   node tools/match-topic-images.js --check   report empty slots and missing files
   File names (any of .jpg .jpeg .png .webp .svg .avif):
     1-0-3.jpg            exact slot (course 1, level 0, lesson 3)
     1-flexbox.jpg        course 1, topic whose title/query contains "flexbox"
     active-recall.jpg    any course; used only if exactly one topic matches best
   Optional credits file img/topic-photos/credits.csv:  file,credit,license,url
   Existing filled slots are never overwritten unless --force. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','public'),mf=path.join(root,'topic-images.json'),dir=path.join(root,'img','topic-photos');
const a=process.argv.slice(2),dry=a.includes('--dry'),check=a.includes('--check'),force=a.includes('--force');
const M=JSON.parse(fs.readFileSync(mf,'utf8')),T=M.topics,keys=Object.keys(T);
if(check){let e=0,m=0;keys.forEach(k=>{if(!T[k].src)e++;else if(!fs.existsSync(path.join(root,T[k].src))){m++;console.log('missing file:',k,T[k].src)}});
  console.log(keys.length+' slots, '+(keys.length-e)+' filled, '+e+' empty, '+m+' pointing at missing files');process.exit(m?1:0)}
const words=s=>s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>2);
const credits={};if(fs.existsSync(path.join(dir,'credits.csv')))fs.readFileSync(path.join(dir,'credits.csv'),'utf8').split(/\r?\n/).slice(1).forEach(l=>{const p=l.split(',');if(p[0])credits[p[0].trim()]={credit:(p[1]||'').trim(),license:(p[2]||'').trim(),url:(p[3]||'').trim()}});
const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/\.(jpe?g|png|webp|svg|avif)$/i.test(f)):[];
let done=0;const skipped=[];
files.forEach(f=>{
  const stem=f.replace(/\.[^.]+$/,''),ex=stem.match(/^(\d+)-(\d+)-(\d+)$/);let key=null;
  if(ex&&T[stem])key=stem;
  else{
    const cm=stem.match(/^(\d+)-(.+)$/),cid=cm&&!/^\d+$/.test(cm[2])?cm[1]:null,w=words((cid?cm[2]:stem).replace(/[-_]+/g,' '));
    if(w.length){let best=[],bs=0;keys.forEach(k=>{if(cid&&!k.startsWith(cid+'-'))return;const hay=words(T[k].title+' '+T[k].query);const s=w.filter(x=>hay.includes(x)).length;if(s<Math.min(w.length,2))return;
      const ts=w.filter(x=>words(T[k].title).includes(x)).length*10+s;if(ts>bs){bs=ts;best=[k]}else if(ts===bs)best.push(k)});
      if(best.length===1)key=best[0];else if(best.length>1)best=best.filter(k=>!T[k].src||force),key=best.length===1?best[0]:null}}
  if(!key){skipped.push(f);return}
  if(T[key].src&&!force&&T[key].src!=='img/topic-photos/'+f){skipped.push(f+' (slot '+key+' already filled)');return}
  const c=credits[f]||{};Object.assign(T[key],{src:'img/topic-photos/'+f,alt:T[key].alt||T[key].title,credit:c.credit||T[key].credit,license:c.license||T[key].license,url:c.url||T[key].url});
  console.log(f,'->',key,'('+T[key].title+')');done++});
if(!dry&&done)fs.writeFileSync(mf,JSON.stringify(M,null,1));
console.log(done+' matched'+(dry?' (dry run)':'')+', '+skipped.length+' not matched');skipped.forEach(s=>console.log('  skipped:',s));
const noCredit=keys.filter(k=>T[k].src&&/topic-photos/.test(T[k].src)&&!T[k].credit);if(noCredit.length)console.log('Note: '+noCredit.length+' photo slot(s) have no credit. Add them to credits.csv if the licence requires attribution.');
