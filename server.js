// learnOVA backend: zero dependencies, needs Node 18+.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,ADMIN=(process.env.ADMIN_EMAIL||'').toLowerCase();
const DATA=process.env.DATA_FILE||path.join(__dirname,'data','db.json');
const PUB=path.join(__dirname,'public');
const MERCHANT=process.env.MERCHANT_INFO||'Ask the merchant for payment details.';
// Optional: comma separated emails that are always merchants (survives a wiped database). They get a default display name until they set their own on /merchant.html.
const MER_EMAILS=(process.env.MERCHANT_EMAILS||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
// Public Instagram channel. Tracking parameters are stripped and only a real Instagram profile path is published.
const IG_URL=(function(v){
  const raw=String(v||'https://www.instagram.com/learnova_africa/').trim().split(/[?#]/)[0];
  const m=raw.match(/^https:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.]+)\/?$/);
  return m?'https://www.instagram.com/'+m[1]+'/':'';
})(process.env.INSTAGRAM_URL);
const PRICES={"1":24,"2":18,"3":17,"4":20,"5":18,"6":35,"7":12,"8":35,"11":24,"12":18,"13":18,"14":15,"15":17,"18":15,"19":15,"20":15,"16":17,"21":27,"22":29,"23":23,"24":23,"25":23,"26":43,"27":27,"28":27,"29":27,"30":45,"31":30,"32":43,"33":45,"34":23,"35":23,"36":35,"37":23,"38":27,"39":27,"40":35,"41":35,"42":27};
fs.mkdirSync(path.dirname(DATA),{recursive:true});
let db={users:{},sessions:{},docs:{}};
try{db=JSON.parse(fs.readFileSync(DATA,'utf8'))}catch(e){}
// Email alerts through Resend. Set RESEND_API_KEY and ADMIN_EMAIL (or NOTIFY_EMAIL). Without a key this does nothing.
const RKEY=process.env.RESEND_API_KEY||'',NOTIFY=process.env.NOTIFY_EMAIL||process.env.ADMIN_EMAIL||'',FROM=process.env.MAIL_FROM||'learnOVA <onboarding@resend.dev>',RURL=process.env.RESEND_API_URL||'https://api.resend.com/emails',APPURL=(process.env.APP_URL||process.env.RENDER_EXTERNAL_URL||'').replace(/\/$/,'');
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
console.log('Email alerts: '+(RKEY&&NOTIFY?'ON, sending to '+NOTIFY+' from '+FROM:'OFF ('+(!RKEY?'RESEND_API_KEY is missing':'ADMIN_EMAIL or NOTIFY_EMAIL is missing')+')'));
function notify(subject,rows){
  if(!RKEY||!NOTIFY){console.log('Email skipped ('+subject+'): '+(!RKEY?'RESEND_API_KEY is missing':'ADMIN_EMAIL or NOTIFY_EMAIL is missing'));return}
  const html='<div style="font-family:system-ui,sans-serif;max-width:480px"><h2 style="margin:0 0 12px">'+esc(subject)+'</h2>'+rows.map(r=>'<p style="margin:4px 0"><b>'+esc(r[0])+':</b> '+esc(r[1])+'</p>').join('')+(APPURL?'<p style="margin-top:18px"><a href="'+esc(APPURL)+'/admin.html" style="background:#ab4e11;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px;display:inline-block">Open admin page</a></p>':'<p style="color:#586b85;margin-top:16px">Open /admin.html to review it.</p>')+'</div>';
  const text=subject+'\n'+rows.map(r=>r[0]+': '+r[1]).join('\n')+(APPURL?'\nReview: '+APPURL+'/admin.html':'');
  fetch(RURL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+RKEY},body:JSON.stringify({from:FROM,to:[NOTIFY],subject,html,text})})
    .then(x=>{if(!x.ok)x.text().then(t=>console.log('Resend REJECTED the email',x.status,t.slice(0,300)));else console.log('Email sent: '+subject)}).catch(e=>console.log('Resend failed',e.message));
}

// ---- Emails to learners (welcome + course finished), sent through Resend to the learner's own address.
// Needs RESEND_API_KEY. To email learners (not just yourself) verify a domain in Resend and set MAIL_FROM to an address on it.
// Network Marketing (9), Health and Safety (10) and Crypto for Beginners (17) are no longer sold. Past buyers keep access.
const RETIRED=[9,10,17];
const COURSE_T={};
try{
  const ix=fs.readFileSync(path.join(__dirname,'public','index.html'),'utf8'),blk=(ix.match(/var courses=\[([\s\S]*?)\n\];/)||[])[1]||'';
  blk.replace(/\{id:(\d+),t:"([^"]+)"/g,(m,i,t)=>{COURSE_T[+i]=t});
  JSON.parse(fs.readFileSync(path.join(__dirname,'public','new-courses.json'),'utf8')).forEach(c=>{if(c&&c.id&&c.t)COURSE_T[+c.id]=c.t});
}catch(e){console.log('Course titles not loaded:',e.message)}
// Sign-up codes: the account is created only after the person types the code sent to that email.
const pending=new Map();
async function signupCode(r,email,code,create){
  const now=Date.now(),p=pending.get(email)||{sent:[]};
  if(code){
    if(!p.code||p.exp<now)return send(r,400,{error:'That code has expired. Tap Send a new code.'});
    if(p.code!==code){if(++p.tries>=5)delete p.code;return send(r,400,{error:p.code?'That code is not correct.':'Too many wrong tries. Tap Send a new code.'})}
    if(Object.values(db.users).some(x=>x.email===email))return send(r,409,{error:'Account already exists'});
    pending.delete(email);return create();
  }
  p.sent=p.sent.filter(t=>now-t<864e5);
  if(p.code&&p.exp>now&&now-p.sent[p.sent.length-1]<6e4)return send(r,200,{needCode:1});
  if(p.sent.length>=5||limited('signup-mail',30))return send(r,429,{error:'Too many codes requested. Try again later.'});
  const c=String(crypto.randomInt(100000,1000000));p.sent.push(now);pending.set(email,p);
  const x=await fetch(RURL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+RKEY},body:JSON.stringify({from:FROM,to:[email],subject:'Your learnOVA code: '+c,html:'<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#172948"><p>Your learnOVA sign-up code is</p><p style="font-size:32px;font-weight:800;letter-spacing:6px">'+c+'</p><p>It works for 10 minutes. If you did not ask for it, ignore this email.</p></div>'+mailFooter().html,text:'Your learnOVA sign-up code is '+c+'. It works for 10 minutes. If you did not ask for it, ignore this email.'+mailFooter().text})});
  if(!x.ok){console.log('Resend REJECTED a sign-up code',x.status,(await x.text()).slice(0,300));return send(r,502,{error:'We could not send the code to that email. Please try again shortly.'})}
  Object.assign(p,{code:c,exp:now+10*6e4,tries:0});
  return send(r,200,{needCode:1});
}
// Follow footer under every email to learners. Each address can be changed on the server if a handle differs.
function mailFooter(){
  const e=process.env,wa=e.WHATSAPP_URL||'';
  const soc=[['TikTok',e.TIKTOK_URL||'https://www.tiktok.com/@learnovafrica'],['Instagram',e.INSTAGRAM_URL||'https://www.instagram.com/learnovafrica'],['Facebook',e.FACEBOOK_URL||'https://www.facebook.com/learnovafrica'],['WhatsApp',wa]];
  const pages=APPURL?[['About Us',APPURL+'/about.html'],['Privacy Policy',APPURL+'/privacy.html']]:[];
  const pill='display:inline-block;margin:5px 3px;padding:9px 14px;border:2px solid #e97022;border-radius:999px;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none';
  return {html:'<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:auto;background:#152643;color:#ffffff;text-align:center;padding:24px 16px;border-radius:16px"><div style="font-size:19px;font-weight:800;margin-bottom:4px">Follow learnOVA Africa</div><div style="font-size:13px;margin-bottom:12px">Follow us @learnovafrica on TikTok, Instagram, Facebook and WhatsApp</div>'+
      soc.map(s=>s[1]?'<a href="'+esc(s[1])+'" style="'+pill+'">'+s[0]+'</a>':'<span style="'+pill+'">'+s[0]+'</span>').join('')+
      (pages.length?'<div style="border-top:1px solid #2d4470;margin-top:16px;padding-top:8px">'+pages.map(p=>'<a href="'+esc(p[1])+'" style="display:block;padding:7px;color:#cbd5e1;font-size:14px;text-decoration:none">'+esc(p[0])+'</a>').join('')+'</div>':'')+'</div>',
    text:'\n\n--\nFollow us @learnovafrica on TikTok, Instagram, Facebook and WhatsApp\n'+soc.concat(pages).filter(s=>s[1]).map(s=>s[0]+': '+s[1]).join('\n')};
}
function mailUser(to,subject,heading,paras,btn){
  if(!RKEY||!/^\S+@\S+\.\S+$/.test(to||'')){if(!RKEY)console.log('Email to learner skipped ('+subject+'): RESEND_API_KEY is missing');return}
  const link=APPURL||'';
  const html='<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#172948"><div style="font-size:22px;font-weight:800;color:#ab4e11;margin-bottom:14px">learnOVA</div><h2 style="margin:0 0 12px;font-size:22px">'+esc(heading)+'</h2>'+paras.map(p=>'<p style="margin:10px 0;line-height:1.6;font-size:15px">'+esc(p)+'</p>').join('')+(link?'<p style="margin:22px 0"><a href="'+esc(link)+'" style="background:#ab4e11;color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:999px;display:inline-block">'+esc(btn||'Open learnOVA')+'</a></p>':'')+'<p style="color:#586b85;font-size:12px;margin-top:26px">You are getting this because you have a learnOVA account.</p></div>'+mailFooter().html;
  const text=heading+'\n\n'+paras.join('\n\n')+(link?'\n\n'+(btn||'Open learnOVA')+': '+link:'')+mailFooter().text;
  fetch(RURL,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+RKEY},body:JSON.stringify({from:FROM,to:[to],subject,html,text})})
    .then(x=>{if(!x.ok)x.text().then(t=>console.log('Resend REJECTED the email to a learner',x.status,t.slice(0,300)));else console.log('Email sent to learner: '+subject)}).catch(e=>console.log('Resend failed',e.message));
}
function welcomeMail(email){mailUser(email,'Welcome to learnOVA','Welcome to learnOVA!',['Your account is ready with this email address. Browse courses, learn at your own pace, pass each level and build a portfolio that shows what you can do.','Tip: start with one course and study a little every day. Small steps add up.','Keep your password private. learnOVA will never ask you for your password or mobile money PIN.'],'Start learning')}
function courseDoneMail(uid,cid){
  const u=db.users[uid];if(!u)return;const t=COURSE_T[+cid]||'your course',pr=db.docs['data/users/'+uid+'/profile']||{},nm=pr.name&&pr.name!=='Learner'?pr.name:'';
  mailUser(u.email,'One step left: '+t,'Congratulations'+(nm?', '+nm:'')+'! You passed all 4 levels of '+t,['One step is left before your certificate: a short practical task, sent as a PDF. This is to make sure you really got the skills.','Open the course in the app to see your task. Your certificate unlocks when the admin approves it.'],'See my final task');
}
const emailOf=u=>(db.users[u]&&db.users[u].email)||'unknown';
// ---- Final practical task: after all 4 levels, Standard and Premium learners upload one PDF. The certificate unlocks when the admin approves it.
let FINALS={};try{FINALS=JSON.parse(fs.readFileSync(path.join(__dirname,'final-tasks.json'),'utf8'))}catch(e){console.log('Final tasks not loaded: '+e.message)}
const finalsOf=u=>db.docs['finals/'+u]||{};
const exemptOf=u=>((db.finalExempt||{})[u]||[]);
// Runs once, when this feature first starts: courses already finished keep the certificate they had earned.
function grandfather(){
  if(db.finalExempt)return;db.finalExempt={};
  for(const u in db.users){const d=done(u);if(d.length)db.finalExempt[u]=d}
  save();
}
// ---- Storage. Render free instances lose local files whenever they sleep or redeploy, so when
// SUPABASE_URL and SUPABASE_KEY are set, the whole database is also kept in Supabase (free) and reloaded at startup.
const SB_URL=(process.env.SUPABASE_URL||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,''),SB_KEY=process.env.SUPABASE_KEY||'',SB=!!(SB_URL&&SB_KEY);
// New-style keys (sb_secret_...) are not JWTs: send them in apikey only. Legacy service_role keys are JWTs and also go in Authorization.
const sbH=()=>Object.assign({apikey:SB_KEY,'Content-Type':'application/json'},/^sb_/.test(SB_KEY)?{}:{Authorization:'Bearer '+SB_KEY});
async function sbLoad(){const r=await fetch(SB_URL+'/rest/v1/learnova_kv?id=eq.main&select=data',{headers:sbH()});if(!r.ok)throw new Error('Supabase load '+r.status+' '+(await r.text()).slice(0,200));const j=await r.json();return j.length?j[0].data:null}
async function sbPut(){const r=await fetch(SB_URL+'/rest/v1/learnova_kv?on_conflict=id',{method:'POST',headers:Object.assign(sbH(),{Prefer:'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({id:'main',data:db})});if(!r.ok)throw new Error('Supabase save '+r.status+' '+(await r.text()).slice(0,200))}
let rt=null,rBusy=false,rDirty=false,storeReady=!SB;
function remoteSave(delay){if(!SB||!storeReady)return;rDirty=true;if(rBusy||rt)return;rt=setTimeout(async()=>{rt=null;if(!rDirty)return;rDirty=false;rBusy=true;let ok=true;try{await sbPut()}catch(e){ok=false;rDirty=true;console.error(e.message)}rBusy=false;if(rDirty)remoteSave(ok?1000:5000)},delay||1000)}
async function initStore(){
  if(!SB){console.log('Storage: local file only (set SUPABASE_URL and SUPABASE_KEY to keep data across Render restarts)');return}
  let last;for(let i=0;i<6;i++){try{const d=await sbLoad();
      if(d&&d.users){db=d;console.log('Storage: loaded '+Object.keys(db.users||{}).length+' users from Supabase')}
      else{console.log('Storage: Supabase is empty, saving current data');await sbPut()}
      storeReady=true;return}catch(e){last=e;console.error('Storage retry '+(i+1)+': '+e.message);await new Promise(r=>setTimeout(r,1500*(i+1)))}}
  console.error('Storage: cannot reach Supabase, stopping so data is not overwritten.');throw last}
// ---- File store for voice notes, class PDFs and profile photos. They never go inside the database (it is saved whole on every change).
// Files live in UPLOAD_DIR (default: "uploads" next to the database file) and, when Supabase is on, are mirrored to a private Supabase Storage bucket
// (SUPABASE_BUCKET, default learnova-files, created automatically) so they survive Render restarts.
const UPLOADS=process.env.UPLOAD_DIR||path.join(path.dirname(DATA),'uploads'),BUCKET=process.env.SUPABASE_BUCKET||'learnova-files',FID=/^[a-f0-9]{24}$/;
fs.mkdirSync(UPLOADS,{recursive:true});
const sbS=(extra)=>{const h=sbH();delete h['Content-Type'];return Object.assign(h,extra||{})};
async function sbStorePut(id,buf,mime){const r=await fetch(SB_URL+'/storage/v1/object/'+BUCKET+'/'+id,{method:'POST',headers:sbS({'Content-Type':mime,'x-upsert':'true'}),body:buf});if(!r.ok)throw new Error('Supabase storage save '+r.status+' '+(await r.text()).slice(0,160))}
async function sbStoreGet(id){const r=await fetch(SB_URL+'/storage/v1/object/authenticated/'+BUCKET+'/'+id,{headers:sbS()});return r.ok?Buffer.from(await r.arrayBuffer()):null}
function fileSave(id,buf,mime){fs.writeFileSync(path.join(UPLOADS,id),buf);if(SB)sbStorePut(id,buf,mime).catch(e=>console.error(e.message))}
async function fileLoad(id){
  if(!FID.test(id))return null;
  try{return fs.readFileSync(path.join(UPLOADS,id))}catch(e){}
  if(SB){try{const b=await sbStoreGet(id);if(b){fs.writeFile(path.join(UPLOADS,id),b,()=>{});return b}}catch(e){}}
  return null;
}
function fileDrop(id){
  if(!FID.test(id||''))return;delete db.docs['files/'+id];
  fs.unlink(path.join(UPLOADS,id),()=>{});
  if(SB)fetch(SB_URL+'/storage/v1/object/'+BUCKET+'/'+id,{method:'DELETE',headers:sbS()}).catch(()=>{});
}
// what kind of file is this really? (never trust the browser's label)
function sniff(b){
  if(!b||b.length<12)return '';const a=n=>b.slice(0,n).toString('latin1');
  if(a(5)==='%PDF-')return 'application/pdf';
  if(b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return 'image/jpeg';
  if(b[0]===0x89&&b.slice(1,4).toString('latin1')==='PNG')return 'image/png';
  if(a(4)==='RIFF'&&b.slice(8,12).toString('latin1')==='WEBP')return 'image/webp';
  if(b.readUInt32BE(0)===0x1A45DFA3)return 'audio/webm';
  if(a(4)==='OggS')return 'audio/ogg';
  if(b.slice(4,8).toString('latin1')==='ftyp')return 'audio/mp4';
  return '';
}
// decode a base64 upload, check size and real type; returns {buf,mime} or an error string
function takeFile(b64,max,types){
  const s=String(b64||'').replace(/^data:[^,]*,/,'');
  if(!s||s.length>max*1.4+16||!/^[A-Za-z0-9+/=\s]+$/.test(s))return 'That file could not be read.';
  const buf=Buffer.from(s,'base64');if(!buf.length||buf.length>max)return 'That file is too big.';
  const mime=sniff(buf);return types.includes(mime)?{buf,mime}:'That file type is not allowed.';
}
function newFile(by,kind,mime,buf,extra){
  let id;do{id=crypto.randomBytes(12).toString('hex')}while(db.docs['files/'+id]);
  fileSave(id,buf,mime);db.docs['files/'+id]=Object.assign({by,kind,mime,size:buf.length,at:Date.now()},extra||{});return id;
}
if(SB)fetch(SB_URL+'/storage/v1/bucket',{method:'POST',headers:sbH(),body:JSON.stringify({id:BUCKET,name:BUCKET,public:false})}).catch(()=>{});
let t=null;function save(){clearTimeout(t);t=setTimeout(()=>fs.writeFile(DATA,JSON.stringify(db),()=>{}),200);remoteSave()}
let closing=false;async function flush(){if(closing)return;closing=true;if(storeReady)try{fs.writeFileSync(DATA,JSON.stringify(db))}catch(e){}if(SB&&storeReady){try{await sbPut()}catch(e){console.error(e.message)}}process.exit(0)}
process.on('SIGTERM',flush);process.on('SIGINT',flush);

// ---- Course fusion: 22 courses became 15. Saved progress, notes, practicals, reviews and chat rooms move to the fused course.
// [retired id] -> [fused course, offset]: the retired course's topics now follow the first course's 5 items in each level.
const MERGE={8:[6,5],20:[3,5],17:[5,5],19:[2,5],18:[14,5],9:[15,5],10:[12,5]};
const mkey=k=>{const p=String(k).split(':'),m=MERGE[+p[0]];if(!m)return k;p[0]=m[0];if(p.length>2)p[2]=String(+p[2]+m[1]);return p.join(':')};
function migrateMerge(){
  db.meta=db.meta||{};if(db.meta.merged)return;
  const uniq=(v,i,a)=>a.indexOf(v)===i;
  for(const k of Object.keys(db.docs)){
    if(/^data\/users\/[^/]+\/profile$/.test(k)){const pr=db.docs[k];
      if(Array.isArray(pr.owned))pr.owned=pr.owned.map(i=>MERGE[i]?MERGE[i][0]:i).filter(uniq);
      if(pr.prog)for(const o of Object.keys(MERGE)){if(pr.prog[o]!==undefined){const t=MERGE[o][0];pr.prog[t]=Math.max(pr.prog[t]||0,pr.prog[o]||0);delete pr.prog[o]}}
      if(pr.dn)for(const kk of Object.keys(pr.dn)){const p=kk.split(':'),m=MERGE[+p[0]];if(!m)continue;const nk=m[0]+':'+p[1];pr.dn[nk]=(pr.dn[nk]||[]).concat(pr.dn[kk].map(x=>x+m[1])).filter(uniq);delete pr.dn[kk]}
      for(const f of ['pra','nt'])if(pr[f])for(const kk of Object.keys(pr[f])){const nk=mkey(kk);if(nk!==kk){pr[f][nk]=pr[f][kk];delete pr[f][kk]}}
      if(Array.isArray(pr.int))pr.int=pr.int.map(i=>MERGE[i]?MERGE[i][0]:i).filter(uniq);
    }else if(/^reviews\//.test(k)){const rv=db.docs[k];for(const kk of Object.keys(rv)){const nk=mkey(kk);if(nk!==kk){rv[nk]=rv[kk];delete rv[kk]}}}
    else if(/^rooms\/\d+$/.test(k)){const o=+k.slice(6);if(MERGE[o]){const t='rooms/'+MERGE[o][0];db.docs[t]=db.docs[t]||{msgs:[]};db.docs[t].msgs=db.docs[t].msgs.concat(db.docs[k].msgs).sort((a,b)=>a.at-b.at).slice(-300);delete db.docs[k]}}
  }
  db.meta.merged=true;save();
}
migrateMerge();
// ---- Course separation: the 7 fused courses are stand-alone again (10 topics per level each).
// Learners who owned a fused course now own both halves; passed levels carry over to both; in-progress topic ticks reset because the topic lists changed.
const SPLITBACK={19:2,20:3,8:6,18:14};
function migrateUnmerge(){
  db.meta=db.meta||{};if(db.meta.unmerged)return;
  for(const k of Object.keys(db.docs)){
    if(!/^data\/users\/[^/]+\/profile$/.test(k))continue;const pr=db.docs[k];
    for(const r of Object.keys(SPLITBACK)){const b=SPLITBACK[r];
      if(Array.isArray(pr.owned)&&pr.owned.includes(b)&&!pr.owned.includes(+r))pr.owned.push(+r);
      if(pr.prog&&pr.prog[b]!==undefined&&pr.prog[r]===undefined)pr.prog[r]=pr.prog[b];
      if(pr.dn){for(const id of [b,+r])for(const kk of Object.keys(pr.dn))if(kk.split(':')[0]===String(id))delete pr.dn[kk]}
    }
  }
  db.meta.unmerged=true;save();
}
migrateUnmerge();
const skey=t=>crypto.createHash('sha256').update(String(t)).digest('hex');
function dropSession(k){delete db.sessions[k];delete db.sessionAt[k]}
function sessionUser(k){
  const id=db.sessions[k];if(!id)return;
  const now=Date.now(),days=db.users[id]&&db.users[id].email===ADMIN?14:90;
  if(now-(db.sessionAt[k]||0)>days*864e5){dropSession(k);save();return}
  if(now-db.sessionAt[k]>36e5){db.sessionAt[k]=now;save()}
  return id;
}
// Runs at every start: older sign-ins (stored as the raw token) are converted, so nobody is signed out.
function secureSessions(){
  db.sessions=db.sessions||{};db.sessionAt=db.sessionAt||{};
  for(const k of Object.keys(db.sessions))if(k.length!==64){const h=skey(k);db.sessions[h]=db.sessions[k];db.sessionAt[h]=Date.now();delete db.sessions[k]}
  const many=Object.values(refKeys()).filter(a=>a.length>1).length;
  if(many)console.log('SECURITY CHECK: '+many+' learner(s) used more than one friend code. Review referral earnings before paying cash outs.');
  save();
}
const ipOf=q=>String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',').pop().trim();
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const send=(r,c,o)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(JSON.stringify(o))};
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.json':'application/json','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};


// Fallback app icons: if the PNG files were not uploaded, draw simple ones so Chrome can still install the app.
const zlib=require('zlib'),ICO={};
const CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
const chunk=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
function iconPng(n){if(ICO[n])return ICO[n];const raw=Buffer.alloc(n*(n*4+1));const cx=n/2,cy=n/2,R=n*.30,r=n*.17,d=n*.06;
  for(let y=0;y<n;y++){const o=y*(n*4+1);raw[o]=0;for(let x=0;x<n;x++){const e=Math.hypot(x-cx,y-cy);let c=[10,120,204];if(e<=R&&e>=r)c=[255,255,255];else if(e<=d)c=[255,255,255];const i=o+1+x*4;raw[i]=c[0];raw[i+1]=c[1];raw[i+2]=c[2];raw[i+3]=255}}
  const ih=Buffer.alloc(13);ih.writeUInt32BE(n,0);ih.writeUInt32BE(n,4);ih[8]=8;ih[9]=6;
  return ICO[n]=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
function iconFallback(f){const m=f.match(/^\/img\/icon(?:-(180|512)|-maskable-(192|512))?\.png$/);if(!m)return null;return iconPng(+(m[1]||m[2]||192))}
const slug=u=>String(u).slice(0,8);
const nameOf=u=>(db.docs['data/users/'+u+'/profile']||{}).name||'Learner';
const stdOf=u=>((db.docs['data/users/'+u+'/profile']||{}).std||[]).map(Number);
// Standard tier: $4.50-$15 in 50 cent steps, scaled from the Premium price ($12-$45). No Builder mode.
const stdPrice=n=>Math.max(4.5,Math.min(15,Math.round((4.5+(PRICES[n]-12)*10.5/33)*2)/2));
const buildDone=u=>done(u).filter(c=>!stdOf(u).includes(c));
// Feed: pictures and documents only. The type is checked from the bytes, so a renamed video is refused.
function feedType(name,b){
  const x=(String(name).toLowerCase().match(/\.([a-z0-9]+)$/)||[])[1],h=b.slice(0,12).toString('latin1');
  if((x==='jpg'||x==='jpeg')&&h.startsWith('\xff\xd8\xff'))return 'image/jpeg';
  if(x==='png'&&h.startsWith('\x89PNG'))return 'image/png';
  if(x==='gif'&&h.startsWith('GIF8'))return 'image/gif';
  if(x==='webp'&&h.startsWith('RIFF')&&h.slice(8)==='WEBP')return 'image/webp';
  if(x==='pdf'&&h.startsWith('%PDF-'))return 'application/pdf';
  if(['docx','xlsx','pptx'].includes(x)&&h.startsWith('PK\x03\x04'))return 'application/octet-stream';
  if(['txt','csv'].includes(x)&&!b.includes(0))return 'text/plain';
  return '';
}
const done=u=>Object.entries((db.docs['data/users/'+u+'/profile']||{}).prog||{}).filter(e=>+e[1]>=4).map(e=>+e[0]);
const tx=(x,n)=>String(x||'').trim().slice(0,n);
// A course is Verified when it is finished AND the admin approved a practical at every one of its 4 levels.
function verified(u){
  const pr=db.docs['data/users/'+u+'/profile']||{},rv=db.docs['reviews/'+u]||{},keys=Object.keys(pr.pra||{});
  return done(u).filter(c=>[0,1,2,3].every(l=>keys.some(k=>k.startsWith(c+':'+l+':')&&rv[k]&&rv[k].status==='approved')));
}
// ---- Builder mode helpers: a build is stored per user and course in db.docs['builds/<uid>'][course]
const buildsOf=u=>db.docs['builds/'+u]||{};
const builtList=u=>{const b=buildsOf(u);const a=Object.keys(b).filter(c=>b[c]&&b[c].pass&&PROJECTS[c]).map(c=>({c:+c,title:PROJECTS[c].title,course:COURSE_T[c]||'',link:b[c].link||''}));const d=challsOf(u);Object.keys(d).forEach(w=>{const ch=d[w]&&d[w].pass&&CHALL.find(x=>x.id===d[w].cid);if(ch)a.push({c:0,title:ch.title,course:'Monthly Challenge',link:d[w].link||''})});return a};
const buildPub=(c,p)=>({c:+c,course:COURSE_T[c]||'Course',title:p.title,kind:p.kind,blurb:p.blurb,deliverable:p.deliverable,time:p.time,steps:p.steps,fields:p.fields,checks:p.checks.map(x=>x.t),starter:p.starter||''});
// Rejects filler: long text made of the same few words repeated over and over.
function repeated(t){const w=String(t||'').toLowerCase().match(/[\p{L}\p{N}']+/gu)||[];return w.length>=15&&new Set(w).size/w.length<0.4}
function workText(p,b){
  let t='';
  if(p.kind!=='doc')t+='## Code\n'+String(b.code||'').slice(0,12000)+'\n\n';
  p.fields.forEach(f=>{t+='## '+f.label+'\n'+tx((b.f||{})[f.k],4000)+'\n\n'});
  if(b.link)t+='## Link\n'+b.link+'\n';
  return t;
}
// Local (offline) checks: code projects use regexes on the code, written projects look for key words.
function localChecks(p,b,work){
  const low=work.toLowerCase();
  return p.checks.map(c=>{
    let met=false;
    try{
      if(c.re)met=new RegExp(c.re,'i').test(String(b.code||'').slice(0,20000));
      else met=(c.kw||[]).some(k=>low.includes(String(k).toLowerCase()));
    }catch(e){met=false}
    return {met,note:met?'Looks covered.':'I could not find this. Add it clearly.'};
  });
}
async function reviewBuild(p,b){
  const work=workText(p,b),loc=localChecks(p,b,work);let ai=null,summary='';
  if(brain.enabled){
    ai=await brain.review({title:p.title,kind:p.kind,brief:p.blurb,checks:p.checks.map(x=>x.t),work});   // throws on a failed call
  }
  const checks=p.checks.map((c,i)=>{
    let met,note;
    if(ai){const a=ai.checks[i]||{};met=p.kind==='doc'?a.met:(a.met&&loc[i].met);note=a.note||(met?'Looks covered.':'Not shown clearly yet.');if(p.kind!=='doc'&&a.met&&!loc[i].met)note=note||'The code does not show this yet.'}
    else{met=loc[i].met;note=loc[i].note}
    return {t:c.t,met:!!met,note};
  });
  const n=checks.filter(c=>c.met).length,score=Math.round(n/checks.length*100);
  summary=ai?ai.summary:(n===checks.length?'Strong work. Every point on the checklist is covered.':'Add the missing points below, then submit again. A teacher-style review is not switched on right now, so this check looks for key points in your text.');
  return {pass:score>=(ai?70:80),score,checks,summary,ai:!!ai,at:Date.now()};
}
function addBuildToPortfolio(id,c,b){
  const p=PROJECTS[c],d=db.docs['portfolio/'+id]=db.docs['portfolio/'+id]||{headline:'',bio:'',skills:'',contact:'',showContact:false,open:false,published:false,items:[],at:Date.now()};
  d.items=Array.isArray(d.items)?d.items:[];
  const title=('Built: '+p.title).slice(0,80);
  if(d.items.some(i=>i.title===title)||d.items.length>=8)return false;
  d.items.push({title,desc:tx((COURSE_T[c]||'Course')+' capstone project. '+((b.f||{})[p.fields[0].k]||p.blurb),600),link:b.link||''});
  return true;
}
function pub(u){const d=db.docs['portfolio/'+u];if(!d||!d.published)return null;
  return {slug:slug(u),name:nameOf(u),av:avOf(u),headline:d.headline,edu:(db.docs['data/users/'+u+'/profile']||{}).edu||'',bio:d.bio,skills:d.skills,items:d.items,open:d.open,completed:done(u),verified:verified(u),built:builtList(u),contact:d.showContact?d.contact:''}}

const MINP=+process.env.MIN_PAYOUT||5;
// Referral earnings are counted on the server: $1 for each friend who signed up under a code the user really owns AND has bought at least one course.
const REF_BONUS=1;
function refKeys(){const m={};for(const k of Object.keys(db.docs)){const x=/^refs\/[^/]+\/uses\/([^/]+)$/.exec(k);if(x)(m[x[1]]=m[x[1]]||[]).push(k)}return m}
function firstRef(){const m=refKeys(),o={},at=k=>(db.docs[k]||{}).at||0;for(const u in m)o[u]=m[u].sort((a,b)=>at(a)-at(b)||(a<b?-1:1))[0];return o}
function refsOf(u){
  const code=(db.docs['data/users/'+u+'/profile']||{}).code,c=code&&db.docs['codes/'+code];
  if(!c||c.owner!==u)return [];
  const pre='refs/'+code+'/uses/',buyers=new Set(Object.keys(db.docs).filter(k=>k.startsWith('buys/')).map(k=>db.docs[k].uid));
  const first=firstRef();
  return Object.keys(db.docs).filter(k=>k.startsWith(pre)&&first[k.slice(pre.length)]===k).map(k=>({uid:k.slice(pre.length),at:(db.docs[k]||{}).at||0,bought:buyers.has(k.slice(pre.length))}));
}
function earned(u){return refsOf(u).filter(x=>x.bought).length*REF_BONUS}
const payoutsOf=u=>Object.keys(db.docs).filter(k=>k.startsWith('payouts/')&&db.docs[k].uid===u).map(k=>Object.assign({code:k.slice(8)},db.docs[k])).sort((a,b)=>b.at-a.at);
const MIND=+process.env.MIN_DEPOSIT||2;
const depsOf=u=>Object.keys(db.docs).filter(k=>k.startsWith('deposits/')&&db.docs[k].uid===u).map(k=>Object.assign({code:k.slice(9)},db.docs[k])).sort((a,b)=>b.at-a.at);
const deposited=u=>depsOf(u).filter(d=>d.status==='approved').reduce((a,d)=>a+d.amount,0);
const spent=u=>Object.keys(db.docs).filter(k=>k.startsWith('buys/')&&db.docs[k].uid===u).reduce((a,k)=>a+db.docs[k].total,0);
const withdrawn=u=>payoutsOf(u).filter(p=>p.status!=='rejected').reduce((a,p)=>a+p.amount,0);
// Wallet = approved deposits + referral earnings + sales - course purchases - orders - cash outs. The whole wallet can be cashed out; a small fee is kept on each cash out.
const TYPES=['freelance','remote','internship','business','project'];
const CATS=['Design','Video','Writing','Web','Marketing','Other'];
const FEE=Math.min(50,Math.max(0,+process.env.FEE_PCT||10))/100;
const gigsAll=()=>Object.keys(db.docs).filter(k=>k.startsWith('gigs/')).map(k=>Object.assign({id:k.slice(5)},db.docs[k]));
const mordersAll=()=>Object.keys(db.docs).filter(k=>k.startsWith('morders/')).map(k=>Object.assign({id:k.slice(8)},db.docs[k]));
const orderPaid=u=>mordersAll().filter(o=>o.buyer===u&&o.status!=='refunded').reduce((a,o)=>a+o.price,0);
const sold=u=>Math.round(mordersAll().filter(o=>o.seller===u&&o.status==='completed').reduce((a,o)=>a+o.price*(1-FEE),0)*100)/100;
const moved=u=>Object.keys(db.docs).filter(k=>k.startsWith('transfers/')).reduce((a,k)=>{const t=db.docs[k];return a+(t.to===u?t.amount:0)-(t.from===u?t.amount:0)},0);
const wallet=u=>Math.round((deposited(u)+earned(u)+sold(u)+moved(u)-spent(u)-orderPaid(u)-withdrawn(u))*100)/100;
const avail=u=>Math.max(0,wallet(u));
const _cf=parseFloat(process.env.CASHOUT_FEE_PCT);const CASH_FEE=(isNaN(_cf)?1:Math.min(20,Math.max(0,_cf)))/100;
const r2=n=>Math.round(n*100)/100;
const payNet=o=>o.net!==undefined?o.net:o.amount,payFee=o=>o.fee||0;

// ---- Business numbers for the admin page (last 30 days against the 30 days before). The admin account is left out.
function bizStats(){
  const now=Date.now(),D=864e5,ids=Object.keys(db.users).filter(u=>db.users[u].email!==ADMIN),real=new Set(ids);
  const docs=p=>Object.keys(db.docs).filter(k=>k.startsWith(p)).map(k=>db.docs[k]);
  const sum=(a,f)=>r2(a.reduce((t,x)=>t+(+f(x)||0),0)),cur=t=>t>now-30*D,prev=t=>t>now-60*D&&t<=now-30*D;
  const pct=(a,b)=>b>0?Math.round((a-b)/b*1000)/10:null,div=(a,b)=>b?r2(a/b):0;
  /* "Reset to zero" only moves the starting point of the money totals. Records and learner wallets are never changed. */
  const Z=db.docs.bizreset||{at:0,ref:0},after=x=>(+x.at||0)>Z.at;
  const buys=docs('buys/').filter(b=>real.has(b.uid)&&after(b)),deps=docs('deposits/').filter(d=>d.status==='approved'&&real.has(d.uid)&&after(d)),pays=docs('payouts/').filter(p=>real.has(p.uid)&&(p.status==='pending'||after(p)));
  const fresh=ids.filter(u=>cur(db.users[u].created||0)).length,fresh0=ids.filter(u=>prev(db.users[u].created||0)).length;
  const perBuyer={},perCourse={};buys.forEach(b=>{perBuyer[b.uid]=(perBuyer[b.uid]||0)+1;(b.ids||[]).forEach(i=>perCourse[i]=(perCourse[i]||0)+1)});
  const buyers=Object.keys(perBuyer).length,bals=ids.map(u=>avail(u)),sales=sum(buys,b=>b.total);
  const cashFees=sum(pays.filter(p=>p.status==='paid'),p=>p.fee),mktFees=sum(mordersAll().filter(o=>o.status==='completed'&&after(o)),o=>o.price*FEE);
  const refAll=r2(ids.reduce((t,u)=>t+earned(u),0)),refCost=r2(Math.max(0,refAll-Z.ref));
  const s30=sum(buys.filter(b=>cur(b.at)),b=>b.total),s60=sum(buys.filter(b=>prev(b.at)),b=>b.total);
  const d30=sum(deps.filter(d=>cur(d.at)),d=>d.amount),d60=sum(deps.filter(d=>prev(d.at)),d=>d.amount);
  return {since:Z.at,refAll,learners:ids.length,new30:fresh,newPrev:fresh0,userGrowth:pct(ids.length,ids.length-fresh),signupChange:pct(fresh,fresh0),
    active3:ids.filter(u=>(db.users[u].seen||0)>now-3*D).length,active30:ids.filter(u=>(db.users[u].seen||0)>now-30*D).length,banned:ids.filter(u=>db.users[u].banned).length,
    sales,sales30:s30,salesGrowth:pct(s30,s60),deposits:sum(deps,d=>d.amount),deposits30:d30,depositGrowth:pct(d30,d60),
    cashFees,mktFees,refCost,net:r2(sales+cashFees+mktFees-refCost),
    cashedOut:sum(pays.filter(p=>p.status==='paid'),p=>p.net!==undefined?p.net:p.amount),pendingOut:sum(pays.filter(p=>p.status==='pending'),p=>p.amount),
    walletTotal:sum(bals,x=>x),walletAvg:div(sum(bals,x=>x),ids.length),withMoney:bals.filter(x=>x>0).length,
    buyers,conversion:ids.length?Math.round(buyers/ids.length*1000)/10:0,perBuyer:div(sales,buyers),perLearner:div(sales,ids.length),avgOrder:div(sales,buys.length),
    repeat:buyers?Math.round(Object.values(perBuyer).filter(n=>n>1).length/buyers*1000)/10:0,
    top:Object.entries(perCourse).sort((a,b)=>b[1]-a[1]).slice(0,5)};
}
const isMer=u=>!!(db.users[u]&&db.users[u].merchant&&!db.users[u].banned);
const merName=u=>(db.docs['merchants/'+u]||{}).name||'';
// Cedi rates a merchant sets per US$1. sell = cedis a learner pays to buy $1 (deposit). buy = cedis the merchant pays for $1 (cash out).
const merRate=(u,k)=>+((db.docs['merchants/'+u]||{})[k])||0;
const ghs=(usd,rate)=>rate>0?Math.round(usd*rate*100)/100:0;
const merPub=m=>({id:m,name:merName(m),info:(db.docs['merchants/'+m]||{}).info||'',buy:merRate(m,'buy'),sell:merRate(m,'sell'),network:(db.docs['merchants/'+m]||{}).network||'',number:(db.docs['merchants/'+m]||{}).number||'',account:(db.docs['merchants/'+m]||{}).account||''});
// ---- Teacher lessons: a $1 payment made straight to a merchant. It lives in its own 'lessons/' records and is NOT read by wallet(): no deposit credit, no spend, so the wallet balance never changes. Admin and the merchant still see every lesson payment.
const TEACH_PRICE=Math.max(0.5,+process.env.TEACH_PRICE||1);
const lessonsOf=u=>Object.keys(db.docs).filter(k=>k.startsWith('lessons/')&&db.docs[k].uid===u).map(k=>Object.assign({code:k.slice(8)},db.docs[k])).sort((a,b)=>b.at-a.at);
const lessonPub=l=>({code:l.code,topic:l.topic,amount:l.amount,status:l.status,note:l.note||'',merchant:merName(l.merchant),rate:l.rate||0,ghs:l.ghs||0,info:(db.docs['merchants/'+l.merchant]||{}).info||'',at:l.at,taught:!!l.lesson});
const teachJobs=new Map();
// ---- community helpers
const isPro=u=>!!(db.users[u]&&db.users[u].pro);
const omc=(c,learner)=>{const m=(db.docs['omsg/'+c]||{msgs:[]}).msgs,l=m[m.length-1];return {n:m.length,fromLearner:!!l&&l.from===learner}};
const muted=u=>!!(db.users[u]&&db.users[u].muted);
const CALLS=new Map();
const nm=u=>{const n=nameOf(u);return n==='Learner'?'Student':n};
const avOf=u=>{const v=(db.docs['avatar/'+u]||{}).v||'';return (/^p:[a-f0-9]{24}$/.test(v)?v:'')+((db.users[u]||{}).vbadge?'|v':'')};
const picUrl=u=>{const m=/^p:([a-f0-9]{24})/.exec(avOf(u));return m?'/f/'+m[1]:''};
const ownedOf=u=>((db.docs['data/users/'+u+'/profile']||{}).owned||[]).map(Number).filter(n=>![9,10,17].includes(n));
// ---- Study reminders (Web Push): a nudge about every 6 hours, sent even when the app is closed. Skipped at night (22:00 to 07:00 on the learner's own clock) and while the learner is already in the app.
const push=require('./push').createPush(()=>db,()=>save(),'mailto:'+(process.env.ADMIN_EMAIL||'admin@learnova.app'));
const SEEN=new Map(),PUSH_GAP=+process.env.PUSH_GAP_MS||6*3600e3,SEEN_MS=process.env.PUSH_SEEN_MS!==undefined?+process.env.PUSH_SEEN_MS:3*3600e3;
function studyMsg(uid,n){
  const pf=db.docs['data/users/'+uid+'/profile']||{},prog=pf.prog||{},owned=ownedOf(uid);
  const name=String(pf.name||'').trim().split(/\s+/)[0],hi=name?name+', ':'';
  const ready=lessonsOf(uid).find(l=>l.status==='confirmed'&&!l.lesson);
  if(ready)return {title:'Your lesson is ready',body:hi+'tap to start your paid lesson on "'+ready.topic+'".',tag:'learnova-study',url:'/'};
  const cur=owned.find(c=>(+prog[c]||0)<4&&COURSE_T[c]);
  if(cur){const t=COURSE_T[cur],lv=Math.min(4,(+prog[cur]||0)+1);
    return n%2?{title:'Have you learnt something today?',body:hi+'even 10 minutes counts. '+t+' is waiting for you.',tag:'learnova-study',url:'/'}
      :{title:'Continue your lesson',body:hi+'pick up '+t+' at Level '+lv+' of 4 where you stopped.',tag:'learnova-study',url:'/'}}
  return {title:'Have you learnt something today?',body:hi+'start a free lesson, or ask OVA to teach you anything.',tag:'learnova-study',url:'/'};
}
async function pushTick(){
  const now=Date.now();let dirty=false;
  for(const k of Object.keys(db.docs)){
    if(!k.startsWith('push/')||k==='push/vapid')continue;
    const uid=k.slice(5),st=db.docs[k];
    if(!st||!st.subs||!st.subs.length||st.study===false||now-(st.last||0)<PUSH_GAP)continue;
    const hr=new Date(now-(st.tz||0)*60000).getUTCHours();
    if(hr>=22||hr<7)continue;
    if(now-(SEEN.get(uid)||0)<SEEN_MS)continue;
    const m=studyMsg(uid,st.n||0);st.last=now;st.n=(st.n||0)+1;dirty=true;
    for(const sub of st.subs.slice()){const c=await push.send(sub,JSON.stringify(m));if(c===404||c===410)st.subs=st.subs.filter(x=>x!==sub)}
  }
  if(dirty)save();
}
setInterval(()=>{pushTick().catch(e=>console.error('push:',e.message))},+process.env.PUSH_TICK_MS||600000).unref();
// ---- Group calls: ring the other members. Phones get a push (even when the app is closed) and the app shows an incoming-call banner.
function roomInfo(room){   // who belongs to a call room, or null (the everyone room never rings)
  const t=String(room);
  if(t.startsWith('k:')){const cl=db.docs['classes/'+t.slice(2)];return cl&&!cl.closed?{name:cl.name||'Class',members:[cl.teacher].concat(cl.members||[])}:null}
  const g=Number(t);if(!g)return null;
  const x=db.docs['grp/'+g];if(x)return {name:x.name,members:x.members};
  if(COURSE_T[g])return {name:COURSE_T[g]+' group',members:Object.keys(db.users).filter(u=>ownedOf(u).includes(g))};
  return null;
}
const RINGS=new Map();
function ringRoom(room,starter){
  const info=roomInfo(room);if(!info)return;
  const now=Date.now(),key=String(room);if(now-(RINGS.get(key)||0)<45000)return;RINGS.set(key,now);
  const msg=JSON.stringify({title:nm(starter)+' started a voice call',body:'In '+info.name+'. Tap to join.',tag:'learnova-call',url:'/?incall=1',kind:'call',room});
  info.members.filter(u=>u!==starter).slice(0,100).forEach(u=>{
    const st=db.docs['push/'+u];if(!st||!st.subs||!st.subs.length||st.calls===false)return;
    st.subs.slice().forEach(sb=>push.send(sb,msg,{ttl:60,urgency:'high'}).then(c=>{if(c===404||c===410){st.subs=st.subs.filter(x=>x!==sb);save()}}).catch(()=>{}));
  });
}
const levelsOf=u=>Object.values((db.docs['data/users/'+u+'/profile']||{}).prog||{}).reduce((a,v)=>a+Math.min(4,+v||0),0);
const KINDS=['update','question','achievement','idea'];
// ---- Weekly challenge: two practical tasks, answered with PDFs that only the admin can open ----
const WEEKLY=[
 [[1,'Design and build a one-page website for a local business with a header, three services and a contact section. Submit screenshots on phone and computer, your code, and a short note on your choices.'],[3,'Plan a 7-day social media campaign for that business. Include the audience, goal, seven ready-to-post captions, one post design and how you would measure results.']],
 [[13,'Build a monthly budget and sales sheet with at least 20 rows, totals, averages, one IF formula and one chart. Submit screenshots showing the sheet and the formulas.'],[11,'Write a one-page plan for a small business: the problem, the customer, costs, price, and the first month of tasks with who does each.']],
 [[14,'Create a poster, a logo and a social post for a school event. Submit all three and explain your colours and fonts.'],[18,'Write and storyboard a 60-second video teaching one useful skill: hook, script, shot list and caption.']],
 [[2,'Write a program that records expenses, shows the total and finds the biggest one. Submit the code and screenshots of it running with five entries.'],[12,'Do a safety check of your own phone or computer: passwords, two-step sign-in, updates and backups. Report what you found and fixed, hiding all private details.']]];
const chWeek=()=>Math.floor((Date.now()/864e5+3)/7);
const weekTasks=w=>(db.docs['weeklyset/'+w]||WEEKLY[w%WEEKLY.length].map(t=>({id:t[0],q:t[1]}))).map(t=>({id:t.id,q:t.q,course:COURSE_T[t.id]||'Course '+t.id}));
const weeklyAll=()=>Object.keys(db.docs).filter(k=>k.startsWith('weekly/')).map(k=>db.docs[k]);
const rl={};function limited(u,max=15){const n=Date.now(),a=(rl[u]=(rl[u]||[]).filter(t=>n-t<60000));if(a.length>=max)return true;a.push(n);return false}
const pkey=(a,b)=>[a,b].sort().join('_');
const AUTO=(+process.env.AUTO_RELEASE_DAYS||3)*864e5;
let lastSweep=0;
// Payment is released only when the buyer confirms (or the admin decides a dispute).
// ---- learnOVA bot brain (bot-brain.js): deep answers inside and outside the app. Needs ANTHROPIC_API_KEY; otherwise the offline bot answers.
const brain=require('./bot-brain').createBrain({titles:COURSE_T,prices:Object.fromEntries(Object.entries(PRICES).filter(([c])=>!RETIRED.includes(+c))),
  facts:{TEACH_PRICE:(+process.env.TEACH_PRICE>=0.5?+process.env.TEACH_PRICE:1),MIN_DEPOSIT:MIND,MIN_PAYOUT:MINP,CASH_FEE:Math.round(CASH_FEE*10000)/100,FEE_PCT:Math.round(FEE*10000)/100,AUTO_DAYS:Math.round(AUTO/864e5*100)/100}});
// ---- Builder mode: a capstone project for every course (builder-projects.json). Students build, then OVA reviews the work against the checklist.
let PROJECTS={};try{PROJECTS=JSON.parse(fs.readFileSync(path.join(__dirname,'builder-projects.json'),'utf8'))}catch(e){console.log('Builder projects not loaded: '+e.message)}

// ---- Projects library categories and the Monthly Challenge (challenges.json, one mission per week, rotating)
const LIBCATS={app:[2,19,30,6,8,12,35],business:[3,4,9,11,13,16,5,7,17,31,32,29],website:[1,14,18,20,15],electronics:[24,25,33],life:[10,23,26,36,34,28,21,22,27]};
const catOf=c=>{for(const k in LIBCATS)if(LIBCATS[k].includes(+c))return k;return 'life'};
let CHALL=[];try{CHALL=JSON.parse(fs.readFileSync(path.join(__dirname,'challenges.json'),'utf8'))}catch(e){console.log('Challenges not loaded: '+e.message)}
const WEEK0=Date.UTC(2024,0,1),WEEKMS=7*864e5;
const weekNo=()=>{const d=new Date();return d.getUTCFullYear()*12+d.getUTCMonth()}; // the challenge now changes monthly
const weekEnds=()=>{const d=new Date();return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)};
const challOf=n=>CHALL.length?CHALL[((n%CHALL.length)+CHALL.length)%CHALL.length]:null;
const challsOf=u=>db.docs['challenges/'+u]||{};
const challDone=u=>{const d=challsOf(u);return Object.keys(d).filter(k=>d[k]&&d[k].pass).length};
const challPub=(w,ch)=>({id:ch.id,w,title:ch.title,level:ch.level,em:ch.em,mission:ch.mission,days:ch.days,fields:ch.fields.map(f=>({k:f.k,label:f.label,ph:f.ph,min:f.min})),checks:ch.checks.map(x=>x.t),img:ch.img||''});
function addChallengeToPortfolio(id,ch,b){
  const d=db.docs['portfolio/'+id]=db.docs['portfolio/'+id]||{headline:'',bio:'',skills:'',contact:'',showContact:false,open:false,published:false,items:[],at:Date.now()};
  d.items=Array.isArray(d.items)?d.items:[];
  const title=('Challenge: '+ch.title).slice(0,80);
  if(d.items.some(i=>i.title===title)||d.items.length>=8)return false;
  d.items.push({title,desc:tx('Monthly Challenge. '+((b.f||{}).what||ch.mission),600),link:b.link||''});return true;
}
const BOT_PER_MIN=+process.env.BOT_PER_MIN||10,BOT_PER_DAY=+process.env.BOT_PER_DAY||150,botDay=new Map();
function botCount(id){const d=new Date().toISOString().slice(0,10),k=id+':'+d;if(!botDay.has(k)){for(const x of botDay.keys())if(!x.endsWith(d))botDay.delete(x)}const n=(botDay.get(k)||0)+1;botDay.set(k,n);return n}
// Homepage PDFs: a list (newest first). The old single 'homepdf' entry is moved into the list the first time it is read.
function pdfList(){
  const old=db.docs['homepdf'];
  if(old){delete db.docs['homepdf'];if(old.f){const l=db.docs['homepdfs']||[];l.push({id:crypto.randomBytes(5).toString('hex'),f:old.f,title:old.title,name:old.name,size:old.size,at:old.at||Date.now()});db.docs['homepdfs']=l;save()}}
  const l=(db.docs['homepdfs']||[]).filter(x=>x&&db.docs['files/'+x.f]);
  return l.slice().sort((a,b)=>b.at-a.at);
}
function dropPdf(pid){const l=db.docs['homepdfs']||[];l.filter(x=>x.id===pid).forEach(x=>fileDrop(x.f));db.docs['homepdfs']=l.filter(x=>x.id!==pid)}
// add one PDF post; returns the entry or an error string
function addPdf(uid,j){
  const f=takeFile(j.data,4000000,['application/pdf']);if(typeof f==='string')return f.replace('file','PDF')+' Only PDF files up to 4 MB are allowed.';
  const name=(String(j.name||'document.pdf').replace(/\.pdf$/i,'').replace(/[^\w.\- ]+/g,'_').trim().slice(0,60)||'document')+'.pdf';
  const title=tx(j.title,300)||name.replace(/\.pdf$/,'');
  const e={id:crypto.randomBytes(5).toString('hex'),f:newFile(uid,'homepdf',f.mime,f.buf),uid,title,name,size:f.buf.length,at:Date.now(),likes:[]};
  const l=db.docs['homepdfs']=db.docs['homepdfs']||[];l.push(e);
  l.sort((a,b)=>b.at-a.at);l.slice(100).forEach(x=>fileDrop(x.f));db.docs['homepdfs']=l.slice(0,100);
  save();return e;
}
// Free courses and e-books can be rated by any signed-in learner. Their ids and titles are read from the app files.
const EXTRA_T={};
try{
  const rd=f=>fs.readFileSync(path.join(__dirname,'public',f),'utf8');
  JSON.parse((rd('index.html').match(/var FREE=(\[.*\]),FP=/)||[])[1]||'[]').forEach(c=>{EXTRA_T[c.id]=c.t});
  for(const m of rd('library-data.js').matchAll(/\{id:'([a-z0-9-]+)',kind:'(?:story|book)'[^\n]*?\bt:'((?:[^'\\]|\\.)*)'/g))EXTRA_T[m[1]]=m[2].replace(/\\(.)/g,'$1');
}catch(e){console.log('Free course and e-book titles not loaded:',e.message)}
const extraTitle=k=>EXTRA_T[k]||(/^adm-/.test(k)&&((db.docs.homepdfs||[]).find(x=>'adm-'+x.id===k)||{}).title)||'';
const cediRate=()=>(db.settings&&db.settings.cedi)||11.97; // Bank of Ghana mid rate, 14 Dec 2026
// Everything the admin should know about, read straight from the data so nothing is missed. act = waiting for the admin.
function adminItems(){
  const out=[],now=Date.now(),WEEK=7*864e5,add=(k,tab,t,d,at,act)=>out.push({k,tab,t,d:String(d||''),at:at||0,act:!!act});
  for(const id in db.users){const x=db.users[id];if(x.email!==ADMIN&&now-(x.created||0)<WEEK)add('join:'+id,'learners','New learner joined',x.email,x.created)}
  for(const key in db.docs){
    const x=db.docs[key],i=key.indexOf('/'),kind=key.slice(0,i),code=key.slice(i+1);if(!x)continue;
    if(kind==='payouts'&&x.status==='pending')add(key,'payouts','Withdrawal request: $'+x.amount,emailOf(x.uid),x.at,1);
    else if(kind==='deposits'&&x.status==='submitted')add(key,'deposits','Deposit to approve: $'+x.amount,emailOf(x.uid),x.paidAt||x.at,1);
    else if(kind==='lessons'&&x.status==='submitted')add(key,'lessons','Lesson payment to confirm: $'+x.amount,emailOf(x.uid),x.paidAt||x.at,1);
    else if(kind==='mapps'&&x.app&&x.status==='pending'&&!isMer(code))add(key+':'+(x.submittedAt||0),'merchants','Merchant application to approve',emailOf(code),x.submittedAt,1);
    else if(kind==='jobs'&&x.status==='pending')add(key,'jobs','Job post to approve: '+x.title,emailOf(x.owner),x.at,1);
    else if(kind==='gigs'&&x.status==='pending')add(key,'market','Service to approve: '+x.title,emailOf(x.uid),x.at,1);
    else if(kind==='morders'&&x.status==='disputed')add(key+':d','market','Order dispute',emailOf(x.buyer),x.at,1);
    else if(kind==='training'&&x.status==='new')add(key,'training','Company training request: '+x.company,x.topic+', '+x.people+' people',x.at,1);
    else if(kind==='reports')add(key,'reports','New report',emailOf(x.by),x.at,1);
    else if(kind==='requests'&&now-(x.at||x.created||now)<WEEK)add(key,'bookings','Booking request',emailOf(x.uid),x.at||x.created);
    else if(kind==='finals'){for(const c in x)if(x[c].status==='pending')add('final:'+code+':'+c+':'+x[c].at,'finals','Final task to review',emailOf(code),x[c].at,1)}
    else if(kind==='weekly'&&x.at&&now-x.at<WEEK)add(key,'weekly','Weekly challenge entry',emailOf(x.uid),x.at);
    else if(kind==='data'){const m=/^data\/users\/([^/]+)\/profile$/.exec(key);if(!m||!db.users[m[1]])continue;const rv=db.docs['reviews/'+m[1]]||{};
      for(const t in (x.pra||{}))if(!rv[t])add('pra:'+m[1]+':'+t,'practicals','Practical to review',emailOf(m[1]),0,1)}
  }
  return out.sort((a,b)=>(b.act-a.act)||(b.at-a.at));
}
// Phone alerts for the admin: send anything not sent before.
setInterval(()=>{
  const a=db.adminPush;if(!a||!a.subs||!a.subs.length)return;
  const items=adminItems(),had=new Set(a.sent||[]),fresh=items.filter(x=>!had.has(x.k));
  a.sent=items.map(x=>x.k);if(!fresh.length)return;save();
  const m=JSON.stringify({title:fresh.length===1?fresh[0].t:fresh.length+' new admin alerts',body:fresh.length===1?fresh[0].d:fresh.slice(0,3).map(x=>x.t).join(', '),url:'/admin.html',tag:'learnova-admin'});
  a.subs.slice().forEach(sb=>push.send(sb,m).then(c=>{if(c===404||c===410){a.subs=a.subs.filter(x=>x!==sb);save()}}).catch(()=>{}));
},+process.env.ADMIN_ALERT_MS||15000).unref();
// Merchant alerts: a phone notification (once turned on in /merchant.html) and an email for each new request waiting for that merchant.
function merItems(uid){
  const out=[];
  for(const key in db.docs){
    const x=db.docs[key];if(!x||x.merchant!==uid)continue;
    const add=t=>out.push({k:key,t:t+': $'+x.amount,d:key.slice(key.indexOf('/')+1)+' from '+nm(x.uid)});
    if(key.startsWith('payouts/')&&x.status==='pending')add('Withdrawal to pay');
    else if(key.startsWith('deposits/')&&x.status==='submitted')add('Deposit to check');
    else if(key.startsWith('lessons/')&&x.status==='submitted')add('Lesson payment to confirm');
  }
  return out;
}
setInterval(()=>{
  let dirty=false;
  for(const uid in db.users){
    if(!isMer(uid)||db.users[uid].banned)continue;
    const items=merItems(uid),st=db.docs['mpush/'+uid]||{subs:[],sent:[]},had=new Set(st.sent),fresh=items.filter(x=>!had.has(x.k)),keys=items.map(x=>x.k);
    if(keys.join()===st.sent.join())continue;
    st.sent=keys;db.docs['mpush/'+uid]=st;dirty=true;
    if(!fresh.length)continue;
    const title=fresh.length===1?fresh[0].t:fresh.length+' new merchant requests',m=JSON.stringify({title,body:fresh.length===1?fresh[0].d:fresh.slice(0,3).map(x=>x.t).join(', '),url:'/merchant.html',tag:'learnova-merchant'});
    st.subs.slice().forEach(sb=>push.send(sb,m).then(c=>{if(c===404||c===410){st.subs=st.subs.filter(x=>x!==sb);save()}}).catch(()=>{}));
    mailUser(db.users[uid].email,title,'Waiting for you',fresh.map(x=>x.t+' ('+x.d+')').concat('Open your merchant page'+(APPURL?': '+APPURL+'/merchant.html':'.')));
  }
  if(dirty)save();
},+process.env.ADMIN_ALERT_MS||15000).unref();
// ---- Learner emails: watch for status changes, so it does not matter whether the learner, a merchant or the admin made them.
const fiat=(usd,ghsv)=>'$'+Number(usd).toFixed(2)+' (GH\u20b5'+Number(ghsv||usd*cediRate()).toFixed(2)+')';
function mailSnapshot(){
  const m={};
  for(const key in db.docs){
    const x=db.docs[key];if(!x)continue;const i=key.indexOf('/'),k=key.slice(0,i),c=key.slice(i+1);
    if(['deposits','payouts','lessons','jobs','gigs','morders'].includes(k))m[key]=x.status;
    else if(k==='mapps'&&x.app)m[key]=x.status;
    else if(k==='finals')for(const t in x)m['finals/'+c+'/'+t]=x[t]&&x[t].status;
    else if(k==='reviews')for(const t in x)m['reviews/'+c+'/'+t]=x[t]&&x[t].status;
    else if(k==='data'){const u=/^data\/users\/([^/]+)\/profile$/.exec(key);if(u&&Array.isArray(x.owned))m['own/'+u[1]]=x.owned.join(',')}
  }
  return m;
}
function mailFor(key,now,was){
  const p=key.split('/'),kind=p[0],code=p[1],x=db.docs[key]||{},out=[];
  const to=(uid,subject,heading,paras,btn)=>{const u=db.users[uid];if(u&&u.email)out.push([u.email,subject,heading,paras,btn||'Open learnOVA'])};
  const note=x.note?['Reason: '+x.note]:[];
  if(kind==='deposits'){const a=fiat(x.amount,x.ghs),ref='Reference: '+code;
    if(now==='awaiting')to(x.uid,'Deposit started: '+a,'Finish your deposit',['You started a deposit of '+a+'. Pay the merchant shown in the app, then enter your payment reference.',ref,'Never share your PIN or password with anyone.'],'Finish deposit');
    if(now==='submitted')to(x.uid,'We received your payment reference','Your deposit is being checked',['Your deposit of '+a+' is waiting for confirmation. We will email you when it is done.',ref]);
    if(now==='approved')to(x.uid,'Deposit successful: '+a,'Money added to your wallet',[a+' is now in your learnOVA wallet.',ref],'Browse courses');
    if(now==='rejected')to(x.uid,'Your deposit was not approved','Deposit not approved',['We could not confirm your deposit of '+a+'.',...note,ref,'If you already paid, contact the merchant or our support with your payment proof.'])}
  if(kind==='payouts'){const a=fiat(x.amount),net=fiat(x.net===undefined?x.amount:x.net,x.ghs),ref='Reference: '+code;
    if(now==='pending')to(x.uid,'Withdrawal request received: '+a,'We received your withdrawal request',['Amount: '+a+'. You will receive '+net+' after the fee.',ref,'If you did not ask for this, change your password now and contact support.']);
    if(now==='paid')to(x.uid,'Withdrawal paid: '+net,'Your money has been sent',[net+' has been sent to the account you gave.',ref,'Check your mobile money or bank balance.']);
    if(now==='rejected')to(x.uid,'Your withdrawal was not approved','Withdrawal not approved',['Your request for '+a+' was not approved.',...note,ref,'Check your wallet and your payment details, then try again.'])}
  if(kind==='lessons'){const a=fiat(x.amount,x.ghs),t='Topic: '+x.topic;
    if(now==='submitted')to(x.uid,'Lesson payment received','We are checking your lesson payment',['Payment of '+a+' is waiting for confirmation.',t]);
    if(now==='confirmed')to(x.uid,'Your lesson is ready to start','Payment confirmed',['Open the app to start your lesson.',t],'Start lesson');
    if(now==='rejected')to(x.uid,'Your lesson payment was not accepted','Lesson payment not accepted',[t,...note])}
  if(kind==='own'){const had=new Set(String(was||'').split(',')),got=String(now||'').split(',').filter(n=>n&&!had.has(n)).map(n=>COURSE_T[+n]||'a new course');
    if(got.length)to(code,'Course added: '+got.slice(0,3).join(', '),'Your new course is ready',['Added to your account: '+got.join(', ')+'.','Start with the first lesson. A little every day adds up.'],'Start learning')}
  if(kind==='mapps'){
    if(now==='pending')to(code,'Merchant application received','We received your application',['Our team will review it and email you the result.']);
    if(now==='approved')to(code,'You are now a learnOVA merchant','Application approved',['Open the app to see your merchant page.']);
    if(now==='rejected')to(code,'Your merchant application','Application not approved',['Your application was not approved this time.',...note,'You can try again later from the app.'])}
  if(kind==='finals'){const y=finalsOf(code)[p[2]]||{},t=COURSE_T[+p[2]]||'your course';
    if(now==='pending')to(code,'We received your final task','Your final task is waiting for review',['We received your PDF for '+t+'. We check it to make sure you really got the skills.','We will email you when it is reviewed.']);
    if(now==='approved')to(code,'Approved: your certificate is ready','Your final task was approved',['Well done. You showed the skills from '+t+'. You can now view and download your certificate.'],'Get my certificate');
    if(now==='revise')to(code,'Your final task needs some changes','Please improve your final task',['Course: '+t+'.','Feedback: '+(y.note||''),'Improve your work and upload the PDF again.'],'Improve my work')}
  if(kind==='reviews'){
    if(now==='approved')to(code,'Your practical was approved','Practical approved',['Well done. Your work passed review.'],'See my progress');
    if(now==='revise'){const r=(db.docs['reviews/'+code]||{})[p.slice(2).join('/')]||{};to(code,'Your practical needs a small change','Please revise your practical',[r.note?'Feedback: '+r.note:'Open the app to read the feedback, improve your work and send it again.'],'Improve my work')}}
  if(kind==='jobs'||kind==='gigs'){const what=kind==='jobs'?'job post':'service',who=x.owner||x.uid;
    if(now==='approved')to(who,'Your '+what+' is live','Approved: '+x.title,['Your '+what+' can now be seen on learnOVA.']);
    if(now==='rejected')to(who,'Your '+what+' was not approved','Not approved: '+x.title,[...note,'You can edit it and send a new one.'])}
  if(kind==='morders'){const t='Order: '+x.title+', '+fiat(x.price),ref='Reference: '+code;
    if(now==='paid'){to(x.seller,'You have a new order','New order received',[t,ref,x.note?'Buyer note: '+x.note:'Open the app to see the details and deliver on time.']);to(x.buyer,'Order placed','Your order was placed',[t,ref,'We will email you when the seller marks it as paid.'])}
    if(now==='delivered')to(x.buyer,'Please confirm your order','The seller marked your order as paid',[t,ref,'Confirm in the app once you have your work, or open a dispute.'],'Confirm my order');
    if(now==='completed')to(x.seller,'Order completed','You have been paid',[t,ref,'Your earnings are in your wallet.']);
    if(now==='refunded'){to(x.buyer,'Order refunded','Your order was refunded',[t,ref]);to(x.seller,'Order refunded','An order was refunded',[t,ref])}
    if(now==='disputed'){to(x.buyer,'Dispute received','We are reviewing your dispute',[t,ref]);to(x.seller,'An order is in dispute','Order under review',[t,ref,'Our team will look at it and decide.'])}}
  return out;
}
const outbox=[];
setInterval(()=>{
  if(!RKEY)return;
  const now=mailSnapshot();
  if(!db.mailState){db.mailState=now;save();return} // first run: do not email about old records
  let changed=false;
  for(const key in now)if(db.mailState[key]!==now[key]){changed=true;try{outbox.push(...mailFor(key,now[key],db.mailState[key]))}catch(e){console.error('mail:',e.message)}db.mailState[key]=now[key]}
  if(changed)save();
},+process.env.MAIL_WATCH_MS||5000).unref();
setInterval(()=>{const m=outbox.shift();if(m)mailUser(...m)},+process.env.MAIL_GAP_MS||700).unref(); // Resend allows only a couple a second
// ---- Sign in with Google (Gmail). Off until GOOGLE_CLIENT_ID is set. The browser sends Google's signed ID token
// and it is checked here against Google's public keys, so nobody can sign in by just typing an email address.
const GID=(process.env.GOOGLE_CLIENT_ID||'').trim(),GCERTS=process.env.GOOGLE_CERTS_URL||'https://www.googleapis.com/oauth2/v3/certs';
let gKeys=[],gAt=0;
async function googleClaims(tok){
  const p=String(tok||'').split('.');if(p.length!==3)return null;
  const read=x=>{try{return JSON.parse(Buffer.from(x,'base64url').toString())||{}}catch(e){return {}}};
  const h=read(p[0]),c=read(p[1]);if(h.alg!=='RS256')return null;
  let k=gKeys.find(x=>x.kid===h.kid);
  if((!k&&Date.now()-gAt>6e4)||Date.now()-gAt>36e5){
    const res=await fetch(GCERTS,{signal:AbortSignal.timeout(8000)});if(!res.ok)throw new Error('Google keys '+res.status);
    gKeys=(await res.json()).keys||[];gAt=Date.now();k=gKeys.find(x=>x.kid===h.kid);
  }
  if(!k||!crypto.verify('RSA-SHA256',Buffer.from(p[0]+'.'+p[1]),crypto.createPublicKey({key:k,format:'jwk'}),Buffer.from(p[2],'base64url')))return null;
  const now=Date.now()/1000;
  if(c.aud!==GID||!['accounts.google.com','https://accounts.google.com'].includes(c.iss)||!(c.exp>now)||!c.sub)return null;
  return c;
}
// Optional friend code: leave it empty to skip. A wrong code stops sign up so the person can fix it.
const friendCode=x=>{const rc=String(x||'').trim().toUpperCase().slice(0,30);return {rc,bad:!!rc&&!db.docs['codes/'+rc]}};
function newAccount(email,pw,name,rc){
  const id=crypto.randomUUID(),salt=crypto.randomBytes(16).toString('hex');
  db.users[id]={email,salt,hash:hash(pw,salt),created:Date.now()};
  if(rc){db.docs['refs/'+rc+'/uses/'+id]={at:Date.now()};db.docs['data/users/'+id+'/profile']={used:rc}}
  db.docs['data/users/'+id+'/profile']=Object.assign({},db.docs['data/users/'+id+'/profile'],{name});
  welcomeMail(email);return id;
}
function startSession(r,id,extra){
  const email=db.users[id].email;
  if(db.users[id].banned)return send(r,403,{error:'This account has been banned. Contact the admin.'});
  if(MER_EMAILS.includes(email)){db.users[id].merchant=true;if(!(db.docs['merchants/'+id]||{}).name)db.docs['merchants/'+id]=Object.assign({info:MERCHANT,buy:0,sell:0},db.docs['merchants/'+id],{name:'learnOVA Merchant'})}
  db.users[id].seen=Date.now();const token=crypto.randomBytes(24).toString('hex'),sk=skey(token);db.sessions[sk]=id;db.sessionAt[sk]=Date.now();
  Object.keys(db.sessions).filter(k=>db.sessions[k]===id).sort((a,b)=>(db.sessionAt[b]||0)-(db.sessionAt[a]||0)).slice(10).forEach(dropSession);save();
  return send(r,200,Object.assign({token,id},extra));
}
async function googleSignIn(r,j){
  if(!GID)return send(r,503,{error:'Google sign-in is not set up yet. Use your email and password.'});
  const c=await googleClaims(j.credential);
  if(!c)return send(r,401,{error:'Google sign-in failed. Please try again.'});
  const email=String(c.email||'').trim().toLowerCase();
  // Google only vouches for the mailbox itself on Gmail and Google Workspace addresses.
  if(!(c.email_verified===true&&(email.endsWith('@gmail.com')||c.hd)))return send(r,403,{error:'Please use a Gmail account, or sign up with your email and password.'});
  let id=Object.keys(db.users).find(k=>db.users[k].email===email),isNew=false;
  if(!id){
    const {rc,bad}=friendCode(j.ref);
    if(bad)return send(r,400,{error:'That friend code was not found. Check it or leave it empty.'});
    const name=String(c.name||'').replace(/\s+/g,' ').trim().slice(0,60)||email.split('@')[0];
    id=newAccount(email,crypto.randomBytes(32).toString('hex'),name,rc);isNew=true;
  }else if(!db.users[id].google){
    // First Google sign-in on a password account. Sign up never proved who owns that email, so someone else
    // could have set the password: replace it and sign out old sessions. "Forgot password" sets a new one.
    const us=db.users[id];us.salt=crypto.randomBytes(16).toString('hex');us.hash=hash(crypto.randomBytes(32).toString('hex'),us.salt);delete us.reset;
    for(const t in db.sessions)if(db.sessions[t]===id)delete db.sessions[t];
  }
  db.users[id].google=c.sub;
  return startSession(r,id,isNew?{new:true}:{});
}
/* Company training and workshops: a company sends a request from /training.html (sign in required). */
const TRAIN_TOPICS=['AI Tools Essentials','Excel for Work','Cyber Security','Digital Marketing','Business Administration','Financial Literacy','Graphic Design with Canva','Content Creation','Data Science','Health & Wellbeing','Something else'];
const TRAIN_FORMATS=['At our workplace','Online','A mix of both','Not sure yet'],TRAIN_LENGTHS=['Half-day workshop','One-day workshop','Several sessions over weeks','Not sure yet'],TRAIN_STATUS=['new','contacted','booked','closed'];
function trainingRequest(q,r,j){
  if(q.method!=='POST')return send(r,405,{error:'Send the form to make a request'});
  if(j.website)return send(r,200,{ok:1}); // hidden field that only bots fill in
  const line=(x,n)=>tx(x,n).replace(/\s+/g,' ');
  const company=line(j.company,80),name=line(j.name,60),email=line(j.email,120).toLowerCase(),phone=line(j.phone,30),city=line(j.city,80),notes=tx(j.notes,1000),date=String(j.date||''),people=Math.floor(Number(j.people));
  if(company.length<2)return send(r,400,{error:'Add your company or organisation name'});
  if(name.length<2)return send(r,400,{error:'Add the name of the person we should contact'});
  if(!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(email))return send(r,400,{error:'Enter a valid email address'});
  if(!TRAIN_TOPICS.includes(j.topic))return send(r,400,{error:'Choose a training topic'});
  if(j.topic==='Something else'&&notes.length<5)return send(r,400,{error:'Tell us what your team needs to learn'});
  if(!(people>=1&&people<=5000))return send(r,400,{error:'Enter how many people will attend (1 to 5000)'});
  if(date&&!(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=new Date().toISOString().slice(0,10)))return send(r,400,{error:'Choose a date that has not passed'});
  if(j.consent!==true)return send(r,400,{error:'Tick the box so we may contact you'});
  const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',').pop().trim();
  if(limited('train:'+ip,5)||limited('train:all',40))return send(r,429,{error:'Too many requests. Wait a minute and try again.'});
  if(Object.keys(db.docs).filter(k=>k.startsWith('training/')&&db.docs[k].status==='new').length>=300)return send(r,429,{error:'We cannot take more requests right now. Email learnovafrica@gmail.com instead.'});
  const code='TRN-'+crypto.randomBytes(3).toString('hex').toUpperCase();
  const d={company,name,email,phone,city,topic:j.topic,format:TRAIN_FORMATS.includes(j.format)?j.format:'Not sure yet',length:TRAIN_LENGTHS.includes(j.length)?j.length:'Not sure yet',people,date,notes,status:'new',at:Date.now()};
  db.docs['training/'+code]=d;save();
  notify('Company training request: '+company,[['Code',code],['Company',company],['Contact',name],['Email',email],['Phone',phone||'-'],['Topic',d.topic],['People',String(people)],['Format',d.format+', '+d.length],['Preferred date',date||'-'],['City',city||'-'],['Notes',notes||'-']]);
  return send(r,200,{ok:1,code});
}
function api(q,r,j){
  const u=q.url.split('?')[0];
  if(u==='/api/google')return googleSignIn(r,j).catch(e=>{console.error('google:',e.message);if(!r.headersSent)send(r,502,{error:'Could not reach Google. Please try again.'})});
  if(u==='/api/signup'||u==='/api/login'){
    const email=String(j.email||'').trim().toLowerCase(),pw=String(j.password||'');
    if(!/^\S+@\S+\.\S+$/.test(email)||email.length>200||pw.length<6||pw.length>500)return send(r,400,{error:'Valid email and a password of 6+ characters required'});
    let id=Object.keys(db.users).find(k=>db.users[k].email===email);
    if(u==='/api/signup'){
      if(id)return send(r,409,{error:'Account already exists'});
      const name=String(j.name||'').replace(/\s+/g,' ').trim().slice(0,60);
      if((name.match(/\p{L}/gu)||[]).length<2)return send(r,400,{error:'Please type your name to create your account.'});
      const {rc,bad}=friendCode(j.ref);
      if(bad)return send(r,400,{error:'That friend code was not found. Check it or leave it empty.'});
      if(RKEY){signupCode(r,email,String(j.code||'').trim(),()=>startSession(r,newAccount(email,pw,name,rc))).catch(e=>{console.error('signup code:',e.message);if(!r.headersSent)send(r,502,{error:'We could not send the code. Please try again shortly.'})});return}
      id=newAccount(email,pw,name,rc);
    }else{
      const keys=[['login:'+email,8],['loginip:'+ipOf(q),40]],now=Date.now();
      if(keys.some(([k,max])=>(rl[k]||[]).filter(t=>now-t<9e5).length>=max))return send(r,429,{error:'Too many wrong tries. Wait 15 minutes, or use Forgot password.'});
      if(!id||db.users[id].hash!==hash(pw,db.users[id].salt)){for(const [k] of keys)rl[k]=[...(rl[k]||[]).filter(t=>now-t<9e5),now];return send(r,401,{error:'Wrong email or password'})}
      delete rl['login:'+email];
    }
    return startSession(r,id);
  }
  if(u==='/api/forgot'){ // the code goes only to the learner's own sign-up address
    const email=String(j.email||'').trim().toLowerCase();
    if(!/^\S+@\S+\.\S+$/.test(email))return send(r,400,{error:'Enter the email you signed up with.'});
    if(!RKEY)return send(r,503,{error:'Email is not set up yet. Ask the admin for a reset code.'});
    const us=db.users[Object.keys(db.users).find(k=>db.users[k].email===email)],now=Date.now();
    if(us){
      const recent=(us.resetSent||[]).filter(t=>now-t<864e5);
      if(recent.length<5&&!recent.some(t=>now-t<6e4)){
        const code=String(crypto.randomInt(100000,1000000));
        us.reset={code,exp:now+30*6e4};us.resetSent=[...recent,now];save();
        mailUser(email,'Your learnOVA password reset code','Reset your password',['Your reset code is '+code+'.','It works for 30 minutes. Enter it on the sign in screen with your new password.','If you did not ask for this, ignore this email. Your password has not changed.']);
      }
    }
    return send(r,200,{ok:1}); // same answer whether or not the account exists
  }
  if(u==='/api/reset'){
    const email=String(j.email||'').trim().toLowerCase(),uid=Object.keys(db.users).find(k=>db.users[k].email===email),us=db.users[uid];
    if(!us||!us.reset||us.reset.code!==String(j.code||'').trim()||us.reset.exp<Date.now()||String(j.password||'').length<6){
      if(us&&us.reset&&us.reset.code!==String(j.code||'').trim()){us.reset.tries=(us.reset.tries||0)+1;if(us.reset.tries>=5)delete us.reset;save()} // stop guessing
      return send(r,400,{error:'Invalid or expired reset code, or password too short'});
    }
    us.salt=crypto.randomBytes(16).toString('hex');us.hash=hash(String(j.password),us.salt);delete us.reset;
    for(const t in db.sessions)if(db.sessions[t]===uid)delete db.sessions[t];
    mailUser(us.email,'Your learnOVA password was changed','Password changed',['Your password was just changed and all devices were signed out.','If you did not do this, use Forgot password now to take back your account, then contact support.'],'Sign in');
    save();return send(r,200,{ok:1});
  }
  if(u==='/api/rate')return send(r,200,{rate:cediRate()});
  if(u==='/api/certificate/check'){ // public: what the QR code on a certificate asks
    const sl=String(j.slug||''),c=+j.course,uid=sl.length>=6&&Object.keys(db.users).find(k=>k.startsWith(sl));
    if(!uid||db.users[uid].banned||!COURSE_T[c])return send(r,200,{valid:false});
    const f=finalsOf(uid)[c],valid=(f&&f.status==='approved')||exemptOf(uid).includes(c);
    return send(r,200,valid?{valid:true,name:nameOf(uid),course:COURSE_T[c]}:{valid:false});
  }
  if(u==='/api/portfolio/public'){
    const sl=String(j.slug||'');const uid=sl.length>=6&&Object.keys(db.users).find(k=>k.startsWith(sl)),p=uid&&!db.users[uid].banned&&pub(uid);
    return p?send(r,200,p):send(r,404,{error:'Portfolio not found'});
  }
  if(u==='/api/course/ratings'){ // public: averages, plus comments with first name and profile photo
    const out={};for(const k in db.docs){if(!k.startsWith('crate/'))continue;const v=Object.values(db.docs[k]);if(v.length)out[k.slice(6)]={avg:Math.round(v.reduce((a,n)=>a+n,0)/v.length*10)/10,n:v.length}}
    const say=Object.keys(db.docs).filter(k=>k.startsWith('csay/')).map(k=>db.docs[k]).filter(x=>db.users[x.uid]&&!db.users[x.uid].banned).sort((a,b)=>b.at-a.at).slice(0,6)
      .map(x=>({text:x.text,pic:picUrl(x.uid),name:String(nm(x.uid)).split(' ')[0],course:COURSE_T[x.course]||extraTitle(String(x.course)),stars:(db.docs['crate/'+x.course]||{})[x.uid]||0}));
    return send(r,200,{ratings:out,comments:say});
  }
  if(u==='/api/jobs/public'){ // visitors: approved posts only, with no contacts, ids or personal names
    const day=new Date().toISOString().slice(0,10),clean=t=>String(t||'').replace(/\S+@\S+\.\S+|\+?\d[\d ()-]{7,}\d/g,'[sign up to contact]');
    return send(r,200,{jobs:Object.keys(db.docs).filter(k=>k.startsWith('jobs/')).map(k=>db.docs[k]).filter(x=>x.status==='approved'&&!(x.deadline&&x.deadline<day)).sort((a,b)=>b.at-a.at).slice(0,100)
      .map(x=>({type:x.type||'freelance',title:clean(x.title),desc:clean(x.desc),budget:clean(x.budget),org:clean(x.org),deadline:x.deadline||'',link:x.type==='programme'&&/^https:\/\//.test(x.link||'')?x.link:''}))});
  }
  if(u==='/api/config')return send(r,200,{info:MERCHANT,instagram:IG_URL,botAI:brain.enabled,google:GID});
  const sk=skey((q.headers.authorization||'').replace('Bearer ','')),id=sessionUser(sk);
  if(!id)return send(r,401,{error:'Sign in required'});
  const me0=db.users[id];
  if(!me0||me0.banned)return send(r,401,{error:'Sign in required'});
  if(!me0.seen||Date.now()-me0.seen>36e5){me0.seen=Date.now();save()}
  SEEN.set(id,Date.now());
  if(u==='/api/logout'){dropSession(sk);save();return send(r,200,{ok:1})}
  if(u==='/api/training/request')return trainingRequest(q,r,j);
  // ---- Homepage PDFs: the admin uploads PDFs only; every signed-in learner sees them on Home (second card) and reads them right there.
  // ---- Full lessons: Premium only. Files live outside public/, so Standard learners and visitors cannot fetch them.
  if(u==='/api/lessons'){
    const c=Number(j.c),l=Number(j.l);
    if(!Number.isInteger(c)||!Number.isInteger(l)||c<1||l<0||l>3)return send(r,400,{error:'Unknown lesson'});
    const boss=!!ADMIN&&db.users[id].email===ADMIN;
    if(!boss&&(!ownedOf(id).includes(c)||stdOf(id).includes(c)))return send(r,403,{error:'Full lessons are part of the Premium course.'});
    return fs.readFile(path.join(__dirname,'premium-lessons',c+'-'+l+'.json'),'utf8',(e,t)=>{let d;try{d=JSON.parse(t)}catch(x){}return d?send(r,200,d):send(r,404,{error:'No full lessons for this level yet'})});
  }
  if(u.startsWith('/api/feed/')||u==='/api/tiers'){
    if(u==='/api/tiers')return send(r,200,{std:stdOf(id)});
    const F=db.docs.feed=db.docs.feed||[],boss=!!ADMIN&&db.users[id].email===ADMIN;
    const W=db.docs.follows=db.docs.follows||{},mine=W[id]||[],followers=x=>Object.values(W).filter(l=>l.includes(x)).length;
    const vn=nm;
    const view=p=>({id:p.id,uid:p.uid,name:vn(p.uid),av:avOf(p.uid),text:p.text,at:p.at,files:p.files,me:p.uid===id,mine:boss||p.uid===id,following:mine.includes(p.uid),likes:(p.likes||[]).length,liked:(p.likes||[]).includes(id),comments:(p.comments||[]).map(c=>({id:c.id||(c.id=crypto.randomBytes(6).toString('hex')),parent:c.parent||'',name:vn(c.uid),text:c.text}))});
    /* stories: only the person who posted sees the like count; replies are private messages, never shown on the story */
    const storyView=p=>{const v=view(p);v.story=true;v.comments=[];if(!v.me)v.likes=null;return v};
    if(u==='/api/feed/list'){const L=F.slice().reverse();return send(r,200,{posts:L.filter(p=>!p.story).slice(0,30).map(view),stories:L.filter(p=>p.story&&Date.now()-p.at<864e5).slice(0,20).map(storyView),followers:followers(id),following:mine.length})}
    if(u==='/api/feed/me'){const card=x=>({uid:x,name:vn(x),av:avOf(x),following:mine.includes(x)}),live=x=>db.users[x]&&!db.users[x].banned;
      return send(r,200,{verified:!!db.users[id].vbadge,followers:Object.keys(W).filter(x=>W[x].includes(id)&&live(x)).map(card),following:mine.filter(live).map(card),posts:F.filter(p=>p.uid===id&&!p.story).length})}
    if(u==='/api/feed/search'){const q=tx(j.q,40).toLowerCase();return send(r,200,{people:Object.keys(db.users).filter(x=>x!==id&&!db.users[x].banned&&nm(x).toLowerCase().includes(q)).slice(0,20).map(x=>{const n=db.docs['net/'+x]||{};return {uid:x,name:vn(x),av:avOf(x),goal:n.visible?n.goal||'':'',followers:followers(x),following:mine.includes(x)}})})}
    if(u==='/api/feed/follow'){const x=String(j.uid||'');if(x===id||!Object.hasOwn(db.users,x))return send(r,400,{error:'You cannot follow that account.'});W[id]=mine.includes(x)?mine.filter(y=>y!==x):[...mine,x];save();return send(r,200,{ok:1})}
    if(u==='/api/feed/like'||u==='/api/feed/comment'){
      const p=F.find(p=>p.id===j.id);if(!p)return send(r,404,{error:'Post not found'});
      if(u==='/api/feed/like'){const l=p.likes||[];p.likes=l.includes(id)?l.filter(y=>y!==id):[...l,id]}
      else if(p.story){const text=tx(j.text,300);
        if(p.uid===id||!db.users[p.uid]||!text||muted(id)||limited('fc:'+id,10))return send(r,400,{error:'Message not sent.'});
        const th='dm/'+pkey(id,p.uid),d=db.docs[th]=db.docs[th]||{a:id,b:p.uid,msgs:[]};
        d.msgs.push({from:id,text:'Replied to your story: '+text,at:Date.now(),type:''});d.msgs=d.msgs.slice(-200)}
      else{const text=tx(j.text,300);if(!text||muted(id)||limited('fc:'+id,10))return send(r,400,{error:'Comment not posted.'});const L=p.comments=p.comments||[],to=L.find(c=>c.id&&c.id===j.parent);
        L.push({id:crypto.randomBytes(6).toString('hex'),parent:to?(to.parent||to.id):'',uid:id,text});p.comments=p.comments.slice(-100)}
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/feed/post'){
      if(muted(id))return send(r,403,{error:'You cannot post right now.'});
      if(limited('feed:'+id,4))return send(r,429,{error:'Wait a minute before posting again.'});
      const text=tx(j.text,1000),got=[];let total=0;
      const files=Array.isArray(j.files)?j.files:[];
      if(files.length>5)return send(r,400,{error:'A post can have up to 5 pictures.'});
      for(const f of files){
        const buf=Buffer.from(String(f&&f.data||''),'base64'),name=tx(f&&f.name,120),mime=feedType(name,buf);
        if(!mime)return send(r,400,{error:name+' is not allowed. Use pictures, PDF, Word, Excel, PowerPoint or text files. No videos.'});
        total+=buf.length;got.push({name,mime,buf});
      }
      if(total>5e6)return send(r,400,{error:'Files must be 5 MB or less in total.'});
      if(!text&&!got.length)return send(r,400,{error:'Write something or add a file.'});
      const story=!!j.story;if(story&&!(got.length===1&&got[0].mime.startsWith('image/')))return send(r,400,{error:'A story is one picture.'});
      F.push({story,id:crypto.randomBytes(8).toString('hex'),uid:id,text,at:Date.now(),files:got.map(g=>({id:newFile(id,'feed',g.mime,g.buf),name:g.name,mime:g.mime}))});
      while(F.length>500)F.shift().files.forEach(f=>fileDrop(f.id));
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/feed/del'){
      const i=F.findIndex(p=>p.id===j.id&&(boss||p.uid===id));if(i<0)return send(r,404,{error:'Post not found'});
      F.splice(i,1)[0].files.forEach(f=>fileDrop(f.id));save();return send(r,200,{ok:1});
    }
    if(u==='/api/feed/file'){
      const f=F.flatMap(p=>p.files).find(x=>x.id===j.id);if(!f)return send(r,404,{error:'File removed'});
      return fileLoad(f.id).then(b=>{if(!b)return send(r,404,{error:'File removed'});r.writeHead(200,{'Content-Type':f.mime,'Content-Length':b.length,'X-Content-Type-Options':'nosniff','Content-Disposition':'attachment'});r.end(b)});
    }
    return send(r,404,{error:'Not found'});
  }
  if(u==='/api/homepdf'){return send(r,200,{pdfs:pdfList().filter(x=>!x.uid).map(x=>({id:x.id,title:x.title,name:x.name,size:x.size,at:x.at,by:x.uid?nm(x.uid):'learnOVA',av:x.uid?avOf(x.uid):'',mine:x.uid===id,likes:(x.likes||[]).length,liked:(x.likes||[]).includes(id),comments:(x.comments||[]).slice(-60).map(c=>({id:c.id,by:nm(c.uid),av:avOf(c.uid),mine:c.uid===id,text:c.text,at:c.at})),ncomments:(x.comments||[]).length}))})}
  if(u==='/api/homepdf/post')return send(r,403,{error:'Only the admin can post PDFs, in the Library'});
  if(u==='/api/homepdf/del'){const x=(db.docs['homepdfs']||[]).find(p=>p.id===String(j.id||''));if(!x||x.uid!==id)return send(r,404,{error:'Post not found'});dropPdf(x.id);save();return send(r,200,{ok:1})}
  if(u==='/api/homepdf/file'){
    const lib=pdfList().filter(p=>!p.uid),x=lib.find(p=>p.id===String(j.id||''))||(!j.id?lib[0]:null);
    if(!x)return send(r,404,{error:'That PDF is no longer available'});
    fileLoad(x.f).then(b=>{
      if(!b)return send(r,404,{error:'That PDF is no longer available'});
      const nameSafe=String(x.name||'document.pdf').replace(/[^\w.\- ]+/g,'_').slice(0,80);
      r.writeHead(200,{'Content-Type':'application/pdf','Content-Length':b.length,'Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Content-Disposition':'inline; filename="'+nameSafe+'"'});r.end(b);
    });
    return;
  }
  if(u==='/api/essay/mark'){
    const q=String(j.q||'').trim().slice(0,300),essay=String(j.essay||'').trim().slice(0,4000),w=essay.match(/\S+/g)||[];
    if(!q||w.length<80)return send(r,400,{error:'Write at least 80 words first.'});
    if(limited('essay:'+id,3))return send(r,429,{error:'Wait a minute before marking again.'});
    const day=new Date().toISOString().slice(0,10),uk='essays/'+id,used=db.docs[uk]&&db.docs[uk].day===day?db.docs[uk].n:0;
    if(used>=10)return send(r,429,{error:'You have had 10 essays marked today. Come back tomorrow.'});
    db.docs[uk]={day,n:used+1};save();
    const checks=['Answers the question asked and stays on topic','Gives clear reasons for the points made','Uses at least one real example','Has a beginning, middle and conclusion in a logical order','Clear sentences with good spelling, grammar and punctuation'];
    const basic=()=>{const list=[{met:w.length>=150,note:w.length>=150?'A good length.':'Develop your ideas to at least 150 words.'},{met:/\bbecause\b|\btherefore\b|\bsince\b/i.test(essay),note:'Explain your reasons with words like "because".'},{met:/for example|for instance|such as/i.test(essay),note:'Include an example, starting "For example".'},{met:essay.split(/\n\s*\n/).length>=3,note:'Use separate paragraphs for the introduction, points and conclusion.'}];
      return {ai:false,checks:list,score:list.filter(x=>x.met).length*25,summary:'This only checks length and structure. It does not judge your ideas or grammar.'}};
    if(!brain.enabled)return send(r,200,basic());
    brain.review({title:'Essay test',kind:'doc',brief:q,checks,work:essay}).then(x=>send(r,200,x?{ai:true,checks:x.checks,summary:x.summary,score:x.checks.filter(c=>c.met).length*20}:basic())).catch(()=>send(r,200,basic()));
    return;
  }
  if(u==='/api/bot/chat'){
    if(!brain.enabled&&!brain.local)return send(r,503,{error:'off'});
    const q=String(j.q||'').trim().slice(0,1500);
    if(!q)return send(r,400,{error:'Say something first'});
    if(limited('bot:'+id,BOT_PER_MIN))return send(r,429,{error:'Give me a second to catch up, then ask again.'});
    if(botCount(id)>BOT_PER_DAY)return send(r,429,{error:'We have chatted a lot today! Come back tomorrow for more.'});
    const pf=db.docs['data/users/'+id+'/profile']||{};
    brain.ask({uid:id,q,hist:j.hist,focus:j.focus,learner:{name:String(pf.name||'').trim().split(/\s+/)[0],owned:ownedOf(id),prog:pf.prog||{}}})
      .then(x=>x?send(r,200,{reply:x.reply,followups:x.followups,nav:x.nav,tier:x.tier,web:x.web}):send(r,200,{reply:''}))
      .catch(e=>{console.error('bot:',e.message);send(r,e.status===429||e.status===400?e.status:502,{error:e.status===429||e.status===400?e.message:'busy'})});
    return;
  }
  if(u==='/api/me')return send(r,200,{id,admin:!!ADMIN&&db.users[id].email===ADMIN,av:avOf(id)});
  if(u.startsWith('/api/avatar/')){
    const old=(db.docs['avatar/'+id]||{}).v||'',dropOld=()=>{if(/^p:/.test(old))fileDrop(old.slice(2))};
    if(u==='/api/avatar/me')return send(r,200,{av:avOf(id)});
    if(u==='/api/avatar/clear'){dropOld();delete db.docs['avatar/'+id];save();return send(r,200,{av:avOf(id)})}
    if(u==='/api/avatar/upload'){
      if(limited('av:'+id,6))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
      const f=takeFile(j.data,250000,['image/jpeg','image/png','image/webp']);if(typeof f==='string')return send(r,400,{error:f.replace('file','picture')});
      const fid=newFile(id,'avatar',f.mime,f.buf);dropOld();db.docs['avatar/'+id]={v:'p:'+fid};save();return send(r,200,{av:avOf(id)});
    }
    return send(r,404,{error:'Not found'});
  }
  if(u.startsWith('/api/final/')){
    const c=Number(j.course),mine=finalsOf(id);
    const view=x=>x?{status:x.status,note:x.note||'',name:x.name,at:x.at}:null;
    if(u==='/api/final/status')return send(r,200,{list:Object.fromEntries(Object.entries(mine).map(([k,x])=>[k,view(x)])),exempt:exemptOf(id)});
    const task=Number.isInteger(c)&&Object.hasOwn(FINALS,c)&&FINALS[c];
    if(!task||!ownedOf(id).includes(c))return send(r,403,{error:'This task is for learners who own the course.'});
    const finished=done(id).includes(c);
    if(u==='/api/final/task')return send(r,200,{task,finished,sub:view(mine[c]),exempt:exemptOf(id).includes(c)});
    if(u==='/api/final/submit'){
      if(!finished)return send(r,400,{error:'Finish all 4 levels before you submit your final task.'});
      if(mine[c]&&mine[c].status==='approved')return send(r,400,{error:'Your task is already approved.'});
      if(j.own!==true)return send(r,400,{error:'Tick the box to confirm this is your own work.'});
      if(limited('final:'+id,4))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
      const f=takeFile(j.data,4000000,['application/pdf']);if(typeof f==='string')return send(r,400,{error:f.replace('file','PDF')+' Only PDF files up to 4 MB are allowed.'});
      const name=(String(j.name||'task.pdf').replace(/\.pdf$/i,'').replace(/[^\w.\- ]+/g,'_').trim().slice(0,60)||'task')+'.pdf';
      const all=db.docs['finals/'+id]=db.docs['finals/'+id]||{};
      if(all[c])fileDrop(all[c].f);
      all[c]={f:newFile(id,'final',f.mime,f.buf),name,size:f.buf.length,at:Date.now(),status:'pending',note:''};save();
      notify('Final task to review',[['Learner',emailOf(id)],['Course',COURSE_T[c]||c]]);
      return send(r,200,{sub:view(all[c])});
    }
    return send(r,404,{error:'Not found'});
  }
  if(u==='/api/challenge/get'){
    const w=weekNo(),ch=challOf(w);if(!ch)return send(r,404,{error:'No challenge right now.'});
    const b=challsOf(id)['w'+w]||{};
    return send(r,200,{ai:brain.enabled,ch:challPub(w,ch),ends:weekEnds(),done:challDone(id),build:{f:b.f||{},link:b.link||'',days:b.days||[],rev:b.rev||null,pass:!!b.pass,left:Math.max(0,5-(b.day===new Date().toISOString().slice(0,10)?b.dn||0:0))}});
  }
  if(u==='/api/challenge/save'){
    const w=weekNo(),ch=challOf(w);if(!ch)return send(r,404,{error:'No challenge right now.'});
    if(limited('csave:'+id,40))return send(r,429,{error:'Slow down a little.'});
    const ds=db.docs['challenges/'+id]=db.docs['challenges/'+id]||{},b=ds['w'+w]=ds['w'+w]||{cid:ch.id};
    const f={};ch.fields.forEach(x=>{f[x.k]=tx(j.f&&j.f[x.k],3000)});b.f=f;
    b.link=/^https?:\/\//.test(j.link||'')?tx(j.link,200):'';
    b.days=[0,1,2].map(i=>!!(Array.isArray(j.days)&&j.days[i]));
    save();return send(r,200,{ok:1});
  }
  if(u==='/api/challenge/submit'){
    const w=weekNo(),ch=challOf(w);if(!ch)return send(r,404,{error:'No challenge right now.'});
    const b=(db.docs['challenges/'+id]||{})['w'+w];
    if(!b)return send(r,400,{error:'Save your work first.'});
    const today=new Date().toISOString().slice(0,10);if(b.day!==today){b.day=today;b.dn=0}
    if(b.dn>=5)return send(r,429,{error:'You used all 5 reviews for today. Improve it and come back tomorrow.'});
    const gaps=[];ch.fields.forEach(x=>{const v=(b.f||{})[x.k];if(tx(v,4000).length<Math.floor(x.min*0.8)||repeated(v))gaps.push(x.label)});
    if(gaps.length)return send(r,400,{error:'Not ready yet. Write these in your own words (not repeated text): '+gaps.join(', ')+'.',gaps});
    if(limited('chal:'+id,3))return send(r,429,{error:'Too many reviews. Wait a minute and try again.'});
    b.dn++;
    const p={title:ch.title,kind:'doc',blurb:ch.mission,fields:ch.fields,checks:ch.checks};
    reviewBuild(p,b).then(rev=>{
      const first=rev.pass&&!b.pass;b.rev=rev;if(rev.pass){b.pass=true;b.passedAt=b.passedAt||Date.now()}
      const added=first?addChallengeToPortfolio(id,ch,b):false;
      save();send(r,200,{ok:1,rev,first,added,done:challDone(id),left:Math.max(0,5-b.dn)});
    }).catch(e=>{b.dn--;send(r,e.status===503?503:502,{error:'The reviewer is busy right now. Nothing was used up. Try again in a minute.'})});
    return;
  }
  if(u==='/api/build/list'){
    const dn=buildDone(id),bs=buildsOf(id),st=stdOf(id);
    return send(r,200,{ai:brain.enabled,list:Object.keys(PROJECTS).filter(c=>!RETIRED.includes(+c)||ownedOf(id).includes(+c)).map(c=>{const p=PROJECTS[c],x=bs[c]||{};return {c:+c,course:COURSE_T[c]||'Course',cat:catOf(c),title:p.title,kind:p.kind,blurb:p.blurb,time:p.time,open:dn.includes(+c),std:st.includes(+c),pass:!!x.pass,started:!!(x.code||Object.keys(x.f||{}).length),score:x.rev?x.rev.score:null}})});
  }
  if(u==='/api/build/get'){
    const c=String(+j.course),p=PROJECTS[c];
    if(!p)return send(r,404,{error:'Not found'});
    if(!buildDone(id).includes(+c))return send(r,403,{error:'Finish the Premium course to unlock its build.'});
    const b=buildsOf(id)[c]||{};
    return send(r,200,{project:buildPub(c,p),ai:brain.enabled,build:{f:b.f||{},code:b.code||'',link:b.link||'',steps:b.steps||[],rev:b.rev||null,pass:!!b.pass,n:b.n||0,left:Math.max(0,6-(b.day===new Date().toISOString().slice(0,10)?b.dn||0:0))}});
  }
  if(u==='/api/build/save'){
    const c=String(+j.course),p=PROJECTS[c];
    if(!p)return send(r,404,{error:'Not found'});
    if(!buildDone(id).includes(+c))return send(r,403,{error:'Finish the Premium course to unlock its build.'});
    if(limited('bsave:'+id,40))return send(r,429,{error:'Slow down a little.'});
    const f={};p.fields.forEach(x=>{f[x.k]=tx(j.f&&j.f[x.k],3000)});
    const bs=db.docs['builds/'+id]=db.docs['builds/'+id]||{},b=bs[c]=bs[c]||{};
    b.f=f;if(p.kind!=='doc')b.code=String(j.code||'').replace(/\u0000/g,'').slice(0,20000);
    b.link=/^https?:\/\//.test(j.link||'')?tx(j.link,200):'';
    b.steps=p.steps.map((_,i)=>!!(Array.isArray(j.steps)&&j.steps[i]));
    b.saved=Date.now();save();return send(r,200,{ok:1});
  }
  if(u==='/api/build/submit'){
    const c=String(+j.course),p=PROJECTS[c];
    if(!p)return send(r,404,{error:'Not found'});
    if(!buildDone(id).includes(+c))return send(r,403,{error:'Finish the Premium course to unlock its build.'});
    const b=(db.docs['builds/'+id]||{})[c];
    if(!b)return send(r,400,{error:'Save your work first.'});
    const today=new Date().toISOString().slice(0,10);if(b.day!==today){b.day=today;b.dn=0}
    if(b.dn>=6)return send(r,429,{error:'You used all 6 reviews for this build today. Improve it and come back tomorrow.'});
    const gaps=[];
    p.fields.forEach(x=>{const v=(b.f||{})[x.k];if(tx(v,4000).length<Math.floor(x.min*0.8)||repeated(v))gaps.push(x.label)});
    if(p.kind!=='doc'&&String(b.code||'').trim().length<60)gaps.push('Your code');
    if(gaps.length)return send(r,400,{error:'Not ready yet. Write these in your own words (not repeated text): '+gaps.join(', ')+'.',gaps});
    if(limited('build:'+id,3))return send(r,429,{error:'Too many reviews. Wait a minute and try again.'});
    b.dn++;b.n=(b.n||0)+1;
    reviewBuild(p,b).then(rev=>{
      const first=rev.pass&&!b.pass;
      b.rev=rev;if(rev.pass){b.pass=true;b.passedAt=b.passedAt||Date.now()}
      const added=first?addBuildToPortfolio(id,c,b):false;
      save();send(r,200,{ok:1,rev,first,added,left:Math.max(0,6-b.dn)});
    }).catch(e=>{b.dn--;b.n--;send(r,e.status===503?503:502,{error:'The reviewer is busy right now. Nothing was used up. Try again in a minute.'})});
    return;
  }
  if(u==='/api/portfolio/mine')return send(r,200,{p:db.docs['portfolio/'+id]||null,completed:done(id),verified:verified(id),built:builtList(id),slug:slug(id),pra:(db.docs['data/users/'+id+'/profile']||{}).pra||{}});
  if(u==='/api/portfolio/save'){
    if(!done(id).length)return send(r,400,{error:'Finish a course to publish your portfolio'});
    const items=(Array.isArray(j.items)?j.items:[]).slice(0,8).map(i=>({title:tx(i.title,80),desc:tx(i.desc,600),link:/^https?:\/\//.test(i.link||'')?tx(i.link,200):''})).filter(i=>i.title);
    db.docs['portfolio/'+id]={headline:tx(j.headline,100),bio:tx(j.bio,600),skills:tx(j.skills,150),contact:tx(j.contact,100),showContact:!!j.showContact,open:!!j.open,published:!!j.published,items,at:Date.now()};
    save();return send(r,200,{ok:1,slug:slug(id)});
  }
  if(u==='/api/portfolio/list')return send(r,200,{list:Object.keys(db.users).map(pub).filter(Boolean)});
  if(u==='/api/jobs/post'){
    const title=tx(j.title,100),desc=tx(j.desc,1000);
    if(title.length<4||desc.length<10)return send(r,400,{error:'Add a title and a description of the work'});
    const job={owner:id,title,desc,budget:tx(j.budget,60),contact:tx(j.contact,100),status:'pending',type:TYPES.includes(j.type)?j.type:'freelance',at:Date.now()};
    if(j.type==='programme'){ // company programmes: internships, training and graduate schemes
      const org=tx(j.org,80),link=String(j.link||'').trim(),deadline=String(j.deadline||'');
      if(org.length<2)return send(r,400,{error:'Add the company or organisation name'});
      if(link&&(link.length>300||!/^https?:\/\/[^\s"'<>]+$/.test(link)))return send(r,400,{error:'The application link must start with https:// and have no spaces'});
      if(deadline&&!(/^\d{4}-\d{2}-\d{2}$/.test(deadline)&&deadline>=new Date().toISOString().slice(0,10)))return send(r,400,{error:'Choose a closing date that has not passed'});
      Object.assign(job,{type:'programme',org,link,deadline});
    }
    db.docs['jobs/JOB-'+crypto.randomBytes(3).toString('hex').toUpperCase()]=job;
    save();return send(r,200,{ok:1});
  }
  if(u==='/api/jobs/list'){
    const jobs=Object.keys(db.docs).filter(k=>k.startsWith('jobs/')&&db.docs[k].status==='approved'&&!(db.docs[k].deadline&&db.docs[k].deadline<new Date().toISOString().slice(0,10))).map(k=>Object.assign({code:k.slice(5)},db.docs[k])).sort((a,b)=>b.at-a.at)
      .map(x=>({code:x.code,type:x.type||'freelance',title:x.title,desc:x.desc,budget:x.budget,org:x.org,link:x.link,deadline:x.deadline,by:nameOf(x.owner)==='Learner'?'Business':nameOf(x.owner),av:nameOf(x.owner)==='Learner'?'':avOf(x.owner),applied:!!db.docs['apps/'+x.code+'/'+id],mine:x.owner===id}));
    return send(r,200,{jobs});
  }
  if(u==='/api/jobs/apply'){
    const jb=db.docs['jobs/'+j.code],k='apps/'+j.code+'/'+id;
    if(!jb||jb.status!=='approved'||(jb.deadline&&jb.deadline<new Date().toISOString().slice(0,10)))return send(r,400,{error:'This work is not open'});
    if(jb.owner===id)return send(r,400,{error:'You cannot apply to your own post'});
    if(db.docs[k])return send(r,400,{error:'You already applied'});
    const pt=db.docs['portfolio/'+id];
    db.docs[k]={msg:tx(j.msg,500),at:Date.now(),slug:pt&&pt.published?slug(id):''};
    if(db.users[jb.owner]){const th='dm/'+pkey(id,jb.owner),d=db.docs[th]=db.docs[th]||{a:id,b:jb.owner,msgs:[]};
      d.msgs.push({from:id,text:'I applied for your work "'+jb.title+'".'+(db.docs[k].msg?' '+db.docs[k].msg:'')+(db.docs[k].slug?' My portfolio: /portfolio.html?u='+db.docs[k].slug:''),at:Date.now(),type:''});d.msgs=d.msgs.slice(-200)}
    save();return send(r,200,{ok:1,contact:jb.contact});
  }
  if(u==='/api/jobs/mine'){
    const posts=Object.keys(db.docs).filter(k=>k.startsWith('jobs/')&&db.docs[k].owner===id).map(k=>{const c=k.slice(5);
      return {code:c,title:db.docs[k].title,status:db.docs[k].status,at:db.docs[k].at,apps:Object.keys(db.docs).filter(a=>a.startsWith('apps/'+c+'/')).map(a=>({id:a.split('/')[2],name:nameOf(a.split('/')[2]),av:avOf(a.split('/')[2]),msg:db.docs[a].msg,slug:db.docs[a].slug,verified:verified(a.split('/')[2]).length>0}))}}).sort((a,b)=>b.at-a.at);
    return send(r,200,{posts});
  }
  // ---- Text the merchant: a small message thread on each deposit (DEP-) or cash out (PAY-), shared by the learner and the merchant.
  if(u==='/api/ordermsg/list'||u==='/api/ordermsg/send'){
    const code=String(j.code||''),o=db.docs[(code.startsWith('DEP-')?'deposits/':code.startsWith('PAY-')?'payouts/':code.startsWith('LSN-')?'lessons/':'x/')+code];
    if(!o||(o.uid!==id&&o.merchant!==id))return send(r,404,{error:'Order not found'});
    const key='omsg/'+code,th=db.docs[key]||{msgs:[]},other=o.uid===id?o.merchant:o.uid;
    if(u==='/api/ordermsg/send'){
      const text=tx(j.text,400);
      if(muted(id))return send(r,403,{error:'Your messaging has been paused. Contact the admin.'});
      if(text.length<1)return send(r,400,{error:'Write a message first'});
      if(limited('om:'+id,30))return send(r,429,{error:'Slow down a little and try again in a minute'});
      th.msgs.push({from:id,text,at:Date.now()});th.msgs=th.msgs.slice(-200);db.docs[key]=th;save();
    }
    return send(r,200,{ok:1,with:o.uid===id?merName(o.merchant)||'Merchant':nameOf(o.uid),order:{code,amount:o.amount,status:o.status},msgs:th.msgs.map(m=>({mine:m.from===id,text:m.text,at:m.at}))});
  }
  if(u==='/api/cashout/mine'){
    const merchants=Object.keys(db.users).filter(m=>isMer(m)&&merName(m)).map(merPub);
    return send(r,200,{available:avail(id),balance:wallet(id),min:MINP,feePct:r2(CASH_FEE*100),merchants,payouts:payoutsOf(id).map(p=>({code:p.code,amount:p.amount,fee:payFee(p),net:payNet(p),status:p.status,note:p.note||'',merchant:merName(p.merchant),rate:p.rate||0,ghs:p.ghs||0}))});
  }
  if(u==='/api/cashout/request'){
    const amt=Math.round(+j.amount*100)/100,det=tx(j.details,200),have=avail(id),m=String(j.merchant||'');
    if(limited('pay:'+id,6))return send(r,429,{error:'Too many requests. Wait a minute and try again.'});
    if(payoutsOf(id).filter(p=>p.status==='pending').length>=5)return send(r,400,{error:'You already have 5 cash outs waiting. Wait for them to be paid first.'});
    if(!(amt>=MINP))return send(r,400,{error:'The minimum cash out is $'+MINP});
    if(amt>have)return send(r,400,{error:'You only have $'+have.toFixed(2)+' available'});
    if(det.length<6)return send(r,400,{error:'Add where the money should be sent'});
    if(!isMer(m)||!merName(m)||m===id)return send(r,400,{error:'Choose a merchant to pay you'});
    const pcode='PAY-'+crypto.randomBytes(3).toString('hex').toUpperCase();
    const prate=merRate(m,'buy'),fee=r2(amt*CASH_FEE),net=r2(amt-fee);db.docs['payouts/'+pcode]={uid:id,amount:amt,fee,net,details:det,merchant:m,status:'pending',rate:prate,ghs:ghs(net,prate),at:Date.now()};
    notify('Withdrawal request: $'+amt.toFixed(2),[['Code',pcode],['User',emailOf(id)],['Amount','$'+amt.toFixed(2)+' (fee $'+fee.toFixed(2)+', pay out $'+net.toFixed(2)+(prate?' = GHS '+ghs(net,prate).toFixed(2)+' at '+prate:'')+')'],['Send to',det],['Merchant',merName(m)]]);
    save();return send(r,200,{ok:1});
  }

  // ---- Become a merchant: free 3-day training, then a final test + application questions, then admin approval.
  if(u.startsWith('/api/mapp/')){
    const DAY=+process.env.MERCHANT_DAY_MS||864e5,DAYS=3,PASS=0.8,RETRY=+process.env.MERCHANT_RETRY_MS||864e5,NQ=12;
    const TR=[
      {n:1,t:'Day 1: What a merchant does',l:[
        {id:'1a',t:'Your role',x:'A learnOVA merchant is a trusted local agent who helps learners move money in and out of their wallet. Learners send you cedis to deposit dollars, and you pay them cedis when they cash out. Your reputation is your business: every learner who trusts you will tell others.'},
        {id:'1b',t:'Trust and honesty',x:'Be honest about your rates, your opening hours and how long you take to reply. Never promise what you cannot do. Never ask a learner for their password, reset code or any code sent to their phone. Real merchants never need these.'},
        {id:'1d',t:'Communication and good service',x:'Reply quickly and politely, in simple clear words. Tell the learner each step: what to send, where to send it and how long it will take. If you will be away, say so in advance. Calm, respectful service is what makes learners come back and recommend you.'},
        {id:'1c',t:'Rates and fees',x:'You set two rates per US$1: the rate a learner pays to deposit and the rate you pay for a cash out. Keep them fair, clear and up to date. A cash out has a small platform fee. Always show the learner the full cedi amount before they pay or before you send.'}]},
      {n:2,t:'Day 2: Deposits and cash outs safely',l:[
        {id:'2a',t:'Handling a deposit',x:'A learner creates a deposit and sends the cedis to you. Only confirm money you can see in your own account or hand. Check the amount, the sender name and the payment reference. A screenshot alone is not proof: always check your own balance or statement.'},
        {id:'2b',t:'Handling a cash out',x:'When a learner asks to cash out, pay the exact cedi amount shown to the account they gave. Check the number or account name twice before sending. Mark the request paid only after the money has really gone, and keep the receipt.'},
        {id:'2c',t:'Common scams',x:'Watch for fake payment screenshots, a payment that is "pending" or reversed later, overpayment followed by a request for a refund, and payments from a third party you do not know. Never release value until the money is confirmed in your own account. If something feels wrong, stop and tell the admin.'}]},
      {n:3,t:'Day 3: Records, disputes and rules',l:[
        {id:'3a',t:'Keeping records',x:'Keep a simple record of every deposit and cash out: date, code, amount, rate, reference and receipt. Good records solve disputes quickly and protect both you and the learner.'},
        {id:'3b',t:'Disputes and mistakes',x:'If a learner says they paid and you cannot see it, or you sent to the wrong account, stay calm and polite, share the facts and record, and ask the admin to help. Never insult, threaten or ignore a learner. Fix honest mistakes quickly.'},
        {id:'3c',t:'Rules, privacy and unusual activity',x:'Follow the law in your country, including any rules on money services in your area. Keep learner details private and use them only to complete the transaction. Do not process payments that look unusual, such as large unexplained amounts, many payments split to avoid checks, or money that someone tells you came from something illegal. Report these to the admin. The admin can remove a merchant who breaks these rules.'}]}];
    const QS=[
      {id:'q1',q:'A learner sends you a screenshot saying they paid. What do you do before confirming?',o:['Check the money in your own account or statement','Confirm because the screenshot looks real','Ask them to send it again','Confirm to be fast'],a:0},
      {id:'q2',q:'A learner asks for their reset code or password to "help" them. You should',o:['Never ask for or accept these','Ask for it to speed things up','Ask only for the reset code','Ask only on weekends'],a:0},
      {id:'q3',q:'Before you mark a cash out as paid you must',o:['Really send the money and keep the receipt','Mark it paid first and send later','Wait for the learner to thank you','Round the amount down'],a:0},
      {id:'q4',q:'A payment shows as "pending" in your mobile money account. You should',o:['Wait until it is fully confirmed','Release value immediately','Cancel the learner account','Ask for a bigger payment'],a:0},
      {id:'q5',q:'Someone overpays and asks you to refund the extra to a different account. This is',o:['A common scam sign, so stop and check','Always safe','A reason to raise your rate','Required by learnOVA'],a:0},
      {id:'q6',q:'What should you do with learner personal details?',o:['Keep them private and use them only for the transaction','Share them in chat groups','Sell them','Post them online'],a:0},
      {id:'q7',q:'You sent a cash out to the wrong number by mistake. Best action?',o:['Be honest, share your record and tell the admin','Hide it','Blame the learner','Delete your records'],a:0},
      {id:'q8',q:'Your rates should be',o:['Clear, fair and kept up to date','Secret','Changed after the learner pays','Different for each message'],a:0},
      {id:'q9',q:'Why keep records of every transaction?',o:['To solve disputes quickly and protect everyone','Only to look busy','Because learners ask for gifts','No reason'],a:0},
      {id:'q10',q:'A person asks you to split one big payment into many small ones to avoid checks. You should',o:['Refuse and report it to the admin','Agree for a fee','Agree if they are polite','Ignore the amounts'],a:0},
      {id:'q11',q:'A deposit payment comes from a third party you do not know. You should',o:['Pause and check with the admin before confirming','Confirm at once','Keep the money and say nothing','Ask for a tip'],a:0},
      {id:'q12',q:'If a learner is angry about a delay you should',o:['Stay polite, explain and update them','Insult them','Block them without a reply','Threaten them'],a:0},
      {id:'q13',q:'Who may remove a merchant who breaks the rules?',o:['The admin','Nobody','Any learner','A random user'],a:0},
      {id:'q14',q:'You must follow',o:['The law in your country and learnOVA merchant rules','Only your own ideas','Rules only when watched','Social media trends'],a:0},
      {id:'q15',q:'Why show the learner the full cedi amount before they pay?',o:['So everyone agrees and no one is surprised','To hide the fee','To confuse them','It is not needed'],a:0}];
    const AQ=[
      {k:'name',l:'Your full legal name (as on your ID)',min:3,max:80},
      {k:'country',l:'Country and city where you operate',min:2,max:80},
      {k:'phone',l:'Phone number learners can reach you on',min:6,max:30},
      {k:'payment',l:'Which mobile money or bank accounts will you use to receive and send cedis?',min:3,max:200},
      {k:'hours',l:'Which hours are you available each day?',min:2,max:120},
      {k:'why',l:'Why do you want to be a learnOVA merchant, and do you have any experience handling money for others?',min:40,max:800},
      {k:'scenario',l:'A learner says they paid you 200 cedis but you cannot see it in your account. What exactly do you do?',min:40,max:800}];
    const mk='mapps/'+id,m=db.docs[mk];
    const unlockAt=n=>m.startedAt+(n-1)*DAY,finalAt=()=>m.startedAt+DAYS*DAY;
    const allRead=()=>TR.every(d=>d.l.every(x=>(m.read||[]).includes(x.id)));
    const stateOf=()=>isMer(id)?'approved':(m.status==='approved'?'rejected':m.status);
    const canTest=()=>{const st=stateOf();return st==='training'||st==='rejected'?(Date.now()>=finalAt()&&allRead()&&Date.now()>=(m.nextAt||0)):false};
    if(u==='/api/mapp/start'){
      if(isMer(id))return send(r,400,{error:'You are already a merchant'});
      if(!m){db.docs[mk]={startedAt:Date.now(),status:'training',read:[],attempts:0};save()}
      return send(r,200,{ok:1});
    }
    if(u==='/api/mapp/status'){
      if(!m)return send(r,200,{state:isMer(id)?'approved':'none',passPct:PASS*100,days:DAYS});
      const now=Date.now();
      return send(r,200,{state:stateOf(),now,startedAt:m.startedAt,finalAt:finalAt(),passPct:PASS*100,nextAt:m.nextAt||0,lastScore:m.lastScore==null?null:m.lastScore,attempts:m.attempts||0,note:m.note||'',submittedAt:m.submittedAt||0,allRead:allRead(),canTest:canTest(),
        days:TR.map(d=>({n:d.n,t:d.t,unlockAt:unlockAt(d.n),unlocked:now>=unlockAt(d.n),lessons:d.l.map(x=>({id:x.id,t:x.t,read:(m.read||[]).includes(x.id),x:now>=unlockAt(d.n)?x.x:''}))}))});
    }
    if(!m)return send(r,400,{error:'Start the free training first'});
    if(u==='/api/mapp/read'){
      const d=TR.find(dd=>dd.l.some(x=>x.id===j.id));
      if(!d||Date.now()<unlockAt(d.n))return send(r,400,{error:'That lesson is not open yet'});
      m.read=m.read||[];if(!m.read.includes(j.id)){m.read.push(j.id);save()}
      return send(r,200,{ok:1});
    }
    if(u==='/api/mapp/test'){
      if(!canTest())return send(r,400,{error:Date.now()<finalAt()?'The final test opens after 3 days of training':!allRead()?'Read every lesson first':'Please wait before your next attempt'});
      const ids=QS.map(q=>q.id).sort(()=>Math.random()-.5).slice(0,NQ);
      m.attempt={ids,at:Date.now()};save();
      return send(r,200,{questions:ids.map(i=>{const q=QS.find(x=>x.id===i);return {id:q.id,q:q.q,o:q.o.slice().sort(()=>Math.random()-.5)}}),app:AQ.map(a=>({k:a.k,l:a.l,min:a.min})),passPct:PASS*100});
    }
    if(u==='/api/mapp/submit'){
      if(!canTest()||!m.attempt)return send(r,400,{error:'Open the final test first'});
      const A=j.app||{},clean={};
      for(const a of AQ){clean[a.k]=tx(A[a.k],a.max);if(clean[a.k].length<a.min)return send(r,400,{error:'Please complete: '+a.l})}
      if(!j.agree)return send(r,400,{error:'Please agree to the merchant rules'});
      const ans=j.answers||{};let right=0;
      for(const qid of m.attempt.ids){const q=QS.find(x=>x.id===qid);if(q&&typeof ans[qid]==='string'&&ans[qid]===q.o[0])right++}
      const score=Math.round(100*right/m.attempt.ids.length);
      m.attempts=(m.attempts||0)+1;m.lastScore=score;delete m.attempt;
      if(score<PASS*100){m.nextAt=Date.now()+RETRY;save();return send(r,200,{passed:false,score,need:PASS*100,nextAt:m.nextAt})}
      m.status='pending';m.app=clean;m.score=score;m.submittedAt=Date.now();m.note='';save();
      notify('Merchant application: '+clean.name,[['User',emailOf(id)],['Test score',score+'%'],['Country',clean.country],['Phone',clean.phone],['Accounts',clean.payment]]);
      return send(r,200,{passed:true,score});
    }
    return send(r,404,{error:'Not found'});
  }
  if(u.startsWith('/api/merchant/')){
    if(!isMer(id))return send(r,403,{error:'Merchant only'});
    if(u==='/api/merchant/profile'){
      const name=tx(j.name,40);if(name.length<2)return send(r,400,{error:'Enter the name learners will see'});
      const rt=v=>{if(v===undefined||v===null||String(v).trim()==='')return 0;const n=Math.round(+v*100)/100;return n>0&&n<1000?n:-1};
      const buy=rt(j.buy),sell=rt(j.sell);
      if(buy<0||sell<0)return send(r,400,{error:'Enter rates as cedis per $1, for example 11.80'});
      if(buy&&sell&&buy>sell)return send(r,400,{error:'Your buying rate should not be higher than your selling rate'});
      const number=tx(j.number,20).replace(/[^0-9+ ]/g,'');
      db.docs['merchants/'+id]={name,info:tx(j.info,160),buy,sell,network:tx(j.network,30),number,account:tx(j.account,60)};save();return send(r,200,{ok:1});
    }
    if(u==='/api/merchant/push'){
      if(j.off){const st=db.docs['mpush/'+id];if(st){st.subs=st.subs.filter(x=>x.endpoint!==String(j.off));save()}return send(r,200,{ok:1})}
      const sb=j.sub||{},ep=String(sb.endpoint||''),k=sb.keys||{};
      if(!push.okEndpoint(ep)||typeof k.p256dh!=='string'||typeof k.auth!=='string'||k.p256dh.length>200||k.auth.length>100)return send(r,400,{error:'This device cannot receive notifications'});
      for(const o of Object.keys(db.docs))if(o.startsWith('mpush/'))db.docs[o].subs=db.docs[o].subs.filter(x=>x.endpoint!==ep);
      const st=db.docs['mpush/'+id]=db.docs['mpush/'+id]||{subs:[],sent:merItems(id).map(x=>x.k)};
      st.subs=st.subs.concat({endpoint:ep,keys:{p256dh:k.p256dh,auth:k.auth}}).slice(-5);save();return send(r,200,{ok:1});
    }
    if(u==='/api/merchant/queue'){
      const list=Object.keys(db.docs).filter(k=>k.startsWith('payouts/')&&db.docs[k].merchant===id).map(k=>{const o=db.docs[k];
        return {code:k.slice(8),amount:o.amount,fee:payFee(o),net:payNet(o),details:o.details,status:o.status,note:o.note||'',at:o.at,learner:nameOf(o.uid),rate:o.rate||0,ghs:o.ghs||0,chat:omc(k.slice(8),o.uid)}}).sort((a,b)=>b.at-a.at);
      const deposits=Object.keys(db.docs).filter(k=>k.startsWith('deposits/')&&db.docs[k].merchant===id&&db.docs[k].status!=='cancelled').map(k=>{const o=db.docs[k];return {code:k.slice(9),amount:o.amount,status:o.status,ref:o.ref||'',at:o.at,learner:nameOf(o.uid),rate:o.rate||0,ghs:o.ghs||0,chat:omc(k.slice(9),o.uid)}}).sort((a,b)=>b.at-a.at);
      const lessons=Object.keys(db.docs).filter(k=>k.startsWith('lessons/')&&db.docs[k].merchant===id).map(k=>{const o=db.docs[k];return {code:k.slice(8),amount:o.amount,status:o.status,ref:o.ref||'',at:o.at,topic:o.topic,learner:nameOf(o.uid),rate:o.rate||0,ghs:o.ghs||0,chat:omc(k.slice(8),o.uid)}}).sort((a,b)=>b.at-a.at);
      return send(r,200,{profile:db.docs['merchants/'+id]||{name:'',info:'',buy:0,sell:0},list,deposits,lessons});
    }
    if(u==='/api/merchant/lesson'){
      const o=db.docs['lessons/'+j.code],ok=j.status==='confirmed';
      if(!o||o.merchant!==id||(ok?o.status!=='submitted':o.status!=='submitted'&&o.status!=='awaiting'))return send(r,400,{error:'This lesson payment is not waiting for you'});
      o.status=ok?'confirmed':'rejected';o.note=tx(j.note,200);o.decidedAt=Date.now();o.decidedBy=id;save();return send(r,200,{ok:1});
    }
    if(u==='/api/merchant/payout'){
      const o=db.docs['payouts/'+j.code];
      if(!o||o.merchant!==id||o.status!=='pending')return send(r,400,{error:'This request is not waiting for you'});
      o.status=j.status==='paid'?'paid':'rejected';o.note=tx(j.note,200);save();return send(r,200,{ok:1});
    }
  }
  if(u==='/api/momo'){
    if(j.save){
      const number=String(j.number||'').replace(/[\s-]/g,''),name=tx(j.name,60),network=tx(j.network,20);
      if(!/^\+?\d{9,15}$/.test(number))return send(r,400,{error:'Enter a valid mobile money number'});
      if(name.length<2)return send(r,400,{error:'Enter the name on the mobile money account'});
      if(!['MTN','Telecel','AirtelTigo'].includes(network))return send(r,400,{error:'Choose your network'});
      db.docs['momo/'+id]={number,name,network};save();
    }
    return send(r,200,{momo:db.docs['momo/'+id]||null});
  }
  if(u==='/api/course/rate'){ // one rating per learner per course, only for owners; no stars = just read mine
    const key0=String(j.course),open=!!extraTitle(key0),c=open?key0:Number(j.course),n=Number(j.stars);
    if(!open&&(!Number.isInteger(c)||!ownedOf(id).includes(c)))return send(r,403,{error:'Only learners with this course can rate it.'});
    if(j.stars!==undefined){if(!Number.isInteger(n)||n<1||n>5)return send(r,400,{error:'Choose 1 to 5 stars'});db.docs['crate/'+c]=Object.assign({},db.docs['crate/'+c],{[id]:n});save()}
    const key='csay/'+c+':'+id;
    if(j.comment!==undefined){
      const t=String(j.comment).replace(/\s+/g,' ').trim();
      if(!t){delete db.docs[key];save()}else{
        if(muted(id))return send(r,403,{error:'Your posting has been paused. Contact the admin.'});
        if(!(db.docs['crate/'+c]||{})[id])return send(r,400,{error:'Choose your stars first'});
        if(t.length<10||t.length>200)return send(r,400,{error:'Write 10 to 200 characters'});
        if(/https?:|www\.|\.(com|net|org|io)\b|@|\d[\d ()-]{6,}/i.test(t))return send(r,400,{error:'Please leave out links, emails and phone numbers'});
        if(limited('say:'+id,5))return send(r,429,{error:'Too many tries. Wait a minute.'});
        db.docs[key]={uid:id,course:c,text:t,at:Date.now()};save();
      }
    }
    const all=Object.values(db.docs['crate/'+c]||{});
    return send(r,200,{pic:picUrl(id),mine:(db.docs['crate/'+c]||{})[id]||0,comment:(db.docs[key]||{}).text||'',n:all.length,avg:all.length?Math.round(all.reduce((a,x)=>a+x,0)/all.length*10)/10:0});
  }
  if(u==='/api/wallet/send'){
    const bad=m=>send(r,400,{error:m});
    if(limited('send:'+id,10))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
    const email=String(j.email||'').trim().toLowerCase(),to=Object.keys(db.users).find(k=>db.users[k].email===email),amt=r2(+j.amount);
    if(muted(id))return bad('Your marketplace access has been paused. Contact the admin.');
    if(!to||db.users[to].banned)return bad('No learnOVA account uses that email');
    if(to===id)return bad('You cannot send money to yourself');
    if(!(amt>=1))return bad('Send at least $1');
    if(amt>avail(id))return bad('You only have $'+avail(id).toFixed(2));
    if(j.check)return send(r,200,{name:nm(to)});
    const code='TRF-'+crypto.randomBytes(4).toString('hex').toUpperCase(),from=db.users[id].email;
    db.docs['transfers/'+code]={from:id,to,amount:amt,at:Date.now()};save();
    mailUser(email,'You received $'+amt.toFixed(2),'Money received',[from+' sent you $'+amt.toFixed(2)+'.','Reference: '+code]);
    mailUser(from,'You sent $'+amt.toFixed(2),'Money sent',['You sent $'+amt.toFixed(2)+' to '+email+'.','Reference: '+code]);
    return send(r,200,{ok:1,balance:wallet(id)});
  }
  if(u==='/api/wallet')return send(r,200,{balance:wallet(id),withdrawable:avail(id),transfers:Object.keys(db.docs).filter(k=>k.startsWith('transfers/')&&(db.docs[k].from===id||db.docs[k].to===id)).map(k=>{const t=db.docs[k],out=t.from===id,o=out?t.to:t.from;return {code:k.slice(10),out,name:db.users[o]?nm(o):'Former member',amount:t.amount,at:t.at}}).sort((a,b)=>b.at-a.at).slice(0,30)});
  if(u==='/api/referrals'){const list=refsOf(id);return send(r,200,{joined:list.length,bought:list.filter(x=>x.bought).length,earned:earned(id),list:list.sort((a,b)=>b.at-a.at).map((x,i)=>({n:i+1,bought:x.bought}))})}
  if(u==='/api/deposit/mine'){
    const merchants=Object.keys(db.users).filter(m=>isMer(m)&&merName(m)).map(merPub);
    return send(r,200,{balance:wallet(id),min:MIND,merchants,deposits:depsOf(id).filter(d=>d.status!=='cancelled').map(d=>({code:d.code,amount:d.amount,status:d.status,at:d.at,mid:d.merchant,note:d.note||'',merchant:merName(d.merchant),rate:d.rate||0,ghs:d.ghs||0,info:(db.docs['merchants/'+d.merchant]||{}).info||''}))});
  }
  if(u==='/api/deposit/create'){
    const amt=Math.round(+j.amount*100)/100,m=String(j.merchant||'');
    if(limited('dep:'+id,6))return send(r,429,{error:'Too many requests. Wait a minute and try again.'});
    if(depsOf(id).filter(d=>d.status==='awaiting'||d.status==='submitted').length>=5)return send(r,400,{error:'You already have 5 open deposits. Finish or wait for them before creating another.'});
    if(!(amt>=MIND))return send(r,400,{error:'The minimum deposit is $'+MIND});
    if(amt>1000)return send(r,400,{error:'The maximum single deposit is $1000'});
    if(!isMer(m)||!merName(m)||m===id)return send(r,400,{error:'Choose a merchant to send your money to'});
    const code='DEP-'+crypto.randomBytes(3).toString('hex').toUpperCase();
    const drate=merRate(m,'sell');db.docs['deposits/'+code]={uid:id,amount:amt,merchant:m,status:'awaiting',ref:'',rate:drate,ghs:ghs(amt,drate),at:Date.now()};
    notify('Deposit started: $'+amt.toFixed(2),[['Code',code],['User',emailOf(id)],['Amount','$'+amt.toFixed(2)+(drate?' = GHS '+ghs(amt,drate).toFixed(2)+' at '+drate:'')],['Merchant',merName(m)],['Status','Waiting for the user to send the money']]);
    save();return send(r,200,{ok:1,code});
  }
  if(u==='/api/deposit/cancel'){
    const d=db.docs['deposits/'+j.code];
    if(!d||d.uid!==id||d.status!=='awaiting')return send(r,400,{error:'This payment can no longer be cancelled'});
    d.status='cancelled';save();return send(r,200,{ok:1});
  }
  if(u==='/api/deposit/paid'){
    const d=db.docs['deposits/'+j.code],ref=tx(j.ref,120);
    if(!d||d.uid!==id||d.status!=='awaiting')return send(r,400,{error:'This deposit is not waiting for your payment details'});
    if(ref.length<3)return send(r,400,{error:'Enter your payment reference or the sender name'});
    d.ref=ref;d.status='submitted';d.paidAt=Date.now();
    notify('Money sent: $'+d.amount.toFixed(2),[['Code',j.code],['User',emailOf(id)],['Amount','$'+d.amount.toFixed(2)+(d.ghs?' = GHS '+d.ghs.toFixed(2)+' at '+d.rate:'')],['Payment reference',ref],['Merchant',merName(d.merchant)]]);
    save();return send(r,200,{ok:1});
  }
  // ---- Study reminders: this device asks to be reminded about every 6 hours
  if(u==='/api/push/key')return send(r,200,{key:push.publicKey()});
  if(u==='/api/push/subscribe'){
    const sb=j.sub||{},ep=String(sb.endpoint||''),k=sb.keys||{};
    if(!push.okEndpoint(ep)||typeof k.p256dh!=='string'||typeof k.auth!=='string'||k.p256dh.length>200||k.auth.length>100)return send(r,400,{error:'This device cannot receive reminders'});
    for(const o of Object.keys(db.docs))if(o.startsWith('push/')&&o!=='push/vapid'&&o!=='push/'+id&&db.docs[o].subs)db.docs[o].subs=db.docs[o].subs.filter(x=>x.endpoint!==ep);
    const st=db.docs['push/'+id]=db.docs['push/'+id]||{subs:[],last:Date.now(),n:0};
    st.subs=st.subs.filter(x=>x.endpoint!==ep);st.subs.push({endpoint:ep,keys:{p256dh:k.p256dh,auth:k.auth}});st.subs=st.subs.slice(-5);
    st.tz=Math.max(-840,Math.min(840,Math.round(+j.tz||0)));st.study=j.study!==false;st.calls=j.calls!==false;save();return send(r,200,{ok:1});
  }
  if(u==='/api/push/test'){
    const st=db.docs['push/'+id];if(!st||!st.subs||!st.subs.length)return send(r,200,{sent:0});
    const m=JSON.stringify(studyMsg(id,st.n||0));
    Promise.all(st.subs.slice().map(sb=>push.send(sb,m))).then(cs=>{st.subs=st.subs.filter((x,i)=>cs[i]!==404&&cs[i]!==410);save();send(r,200,{sent:cs.filter(c=>c>=200&&c<300).length})});
    return;
  }
  if(u==='/api/push/unsubscribe'){
    const st=db.docs['push/'+id];if(st&&st.subs){st.subs=j.endpoint?st.subs.filter(x=>x.endpoint!==j.endpoint):[];save()}
    return send(r,200,{ok:1});
  }
  // ---- Teacher: a full lesson on any topic for $1, paid straight to a merchant. The money never enters or leaves the wallet.
  if(u==='/api/teach/mine'){
    const merchants=Object.keys(db.users).filter(m=>isMer(m)&&merName(m)).map(merPub);
    return send(r,200,{price:TEACH_PRICE,on:brain.enabled,merchants,lessons:lessonsOf(id).map(lessonPub)});
  }
  if(u==='/api/teach/create'){
    if(!brain.enabled)return send(r,503,{error:'The teacher is not available right now. Nothing was charged.'});
    const topic=tx(j.topic,120).replace(/[<>`]/g,' ').replace(/\s+/g,' ').trim(),m=String(j.merchant||'');
    if(limited('teach:'+id,6))return send(r,429,{error:'Too many requests. Wait a minute and try again.'});
    if(topic.length<2)return send(r,400,{error:'Tell me which topic you want to learn'});
    if(lessonsOf(id).filter(l=>l.status==='awaiting'||l.status==='submitted').length>=3)return send(r,400,{error:'You already have 3 lessons waiting for payment. Finish those first.'});
    if(!isMer(m)||!merName(m)||m===id)return send(r,400,{error:'Choose a merchant to pay'});
    brain.vetTopic(topic).then(v=>{
      if(!v.ok)return send(r,400,{error:v.reason||'I cannot teach that topic.'});
      const code='LSN-'+crypto.randomBytes(3).toString('hex').toUpperCase(),rate=merRate(m,'sell');
      db.docs['lessons/'+code]={uid:id,topic,merchant:m,amount:TEACH_PRICE,status:'awaiting',ref:'',rate,ghs:ghs(TEACH_PRICE,rate),at:Date.now()};
      notify('Teacher lesson started: $'+TEACH_PRICE.toFixed(2),[['Code',code],['User',emailOf(id)],['Topic',topic],['Merchant',merName(m)],['Status','Waiting for the user to pay the merchant']]);
      save();send(r,200,{ok:1,code,price:TEACH_PRICE});
    });
    return;
  }
  if(u==='/api/teach/paid'){
    const l=db.docs['lessons/'+j.code],ref=tx(j.ref,120);
    if(!l||l.uid!==id||l.status!=='awaiting')return send(r,400,{error:'This lesson is not waiting for your payment details'});
    if(ref.length<3)return send(r,400,{error:'Enter your payment reference or the sender name'});
    l.ref=ref;l.status='submitted';l.paidAt=Date.now();
    notify('Lesson payment sent: $'+l.amount.toFixed(2),[['Code',j.code],['User',emailOf(id)],['Topic',l.topic],['Payment reference',ref],['Merchant',merName(l.merchant)]]);
    save();return send(r,200,{ok:1});
  }
  // The lesson is made only after the merchant (or admin) confirms the money arrived. It is written in the background (it can take a minute), and the app asks again every few seconds: one long request would be cut off by phones and hosting proxies. A failed attempt keeps the paid lesson, so the learner can try again.
  if(u==='/api/teach/lesson'){
    const code=String(j.code||''),l=db.docs['lessons/'+code];
    if(!l||l.uid!==id)return send(r,404,{error:'Lesson not found'});
    if(l.lesson)return send(r,200,{ok:1,topic:l.topic,lesson:l.lesson});
    if(l.status==='rejected')return send(r,400,{error:l.note||'This lesson payment was not accepted.'});
    if(l.status!=='confirmed')return send(r,400,{error:'The merchant has not confirmed your payment yet.'});
    let job=teachJobs.get(code);
    if(job&&job.state==='running'&&Date.now()-job.at>240000)job=null;
    if(job&&job.state==='running')return send(r,200,{pending:1});
    if(job&&job.state==='error'&&!j.start){teachJobs.delete(code);return send(r,502,{error:job.msg})}
    teachJobs.set(code,{state:'running',at:Date.now()});
    brain.teach({uid:id,topic:l.topic}).then(lesson=>{
      teachJobs.delete(code);delete l.err;l.lesson=lesson;l.status='taught';l.taughtAt=Date.now();save();
    }).catch(e=>{
      const st=e.status||0,why=String(e.message||e).slice(0,300);
      if(e.refuse){teachJobs.delete(code);l.status='rejected';l.note='The teacher cannot teach this topic: '+String(e.message||'').slice(0,160)+' Your merchant will return your payment.';save();return}
      console.error('teach:',why);
      l.err=why+' ('+new Date().toISOString()+')';save();
      notify('Teacher lesson could not be made',[['Code',code],['User',emailOf(id)],['Topic',l.topic],['Reason',why],['Fix','Use Admin > Bot AI > Test the AI now. The learner has not lost their payment and can try again.']]);
      const msg=st===401||st===403?'The teacher\'s AI connection is not set up correctly, and the admin has been told. Your payment is safe: try again later.'
        :st===429?'The AI is very busy right now. Your payment is safe: wait a few minutes and tap Try again.'
        :'The lesson could not be made this time. Your payment is safe: tap Try again in a minute.';
      teachJobs.set(code,{state:'error',msg,at:Date.now()});
    });
    return send(r,200,{pending:1});
  }
  if(u==='/api/weekly'||u==='/api/weekly/submit'){
    const w=chWeek(),k='weekly/'+w+'_'+id,e=db.docs[k];
    if(u==='/api/weekly/submit'){
      const n=Number(j.task),t=weekTasks(w)[n];
      if(!t||Number(j.week)!==w)return send(r,400,{error:'This challenge has changed. Close it and open it again.'});
      if(weeklyAll().some(x=>x.week===w&&x.prize))return send(r,400,{error:'This week\u2019s winner has been picked. A new challenge opens on Monday.'});
      if(limited('weekly:'+id,6))return send(r,429,{error:'Too many tries. Wait a minute.'});
      const f=takeFile(j.data,4000000,['application/pdf']);
      if(typeof f==='string')return send(r,400,{error:'Upload a PDF file up to 4 MB.'});
      if((db.docs['data/users/'+id+'/profile']?.owned||[]).map(Number).includes(t.id)&&!stdOf(id).includes(t.id))return send(r,400,{error:'You already own '+t.course+'. Choose the other task.'});
      const d=db.docs[k]=e||{uid:id,week:w,files:{}};
      Object.values(d.files).forEach(x=>fileDrop(x.f));d.files={}; // one entry: the course you want to win
      d.files[n]={f:newFile(id,'weekly',f.mime,f.buf),id:t.id,course:t.course,q:t.q,name:tx(j.name,80)||'answer.pdf',at:Date.now()};
      save();
      notify('Weekly challenge answer',[['User',emailOf(id)],['Course',t.course],['Where','Admin page, Weekly tab']]);
    }
    const d=db.docs[k];
    // result of the latest decided week this learner entered (winner or not)
    const all=weeklyAll(),mine=all.filter(x=>x.uid===id&&x.week>=w-2&&all.some(y=>y.week===x.week&&y.prize)).sort((a,b)=>b.week-a.week)[0];
    const result=mine?{week:mine.week,won:!!mine.prize,course:mine.prize?COURSE_T[mine.prize]||'your course':''}:null;
    return send(r,200,{week:w,ends:((w+1)*7-3)*864e5,tasks:weekTasks(w),sent:d?Object.keys(d.files).map(Number):[],result});
  }
  if(u==='/api/buy'){
    const k='data/users/'+id+'/profile',pr=db.docs[k]=db.docs[k]||{},have=pr.owned||[];
    const todo=[...new Set((Array.isArray(j.ids)?j.ids:[]).map(Number))].filter(n=>PRICES[n]&&!RETIRED.includes(n)&&(!have.includes(n)||stdOf(id).includes(n)));
    const asStd=(Array.isArray(j.std)?j.std:[]).map(Number),std=stdOf(id);
    if(todo.some(n=>have.includes(n)&&asStd.includes(n)))return send(r,400,{error:'You already own this course.'});
    const cost=n=>asStd.includes(n)?stdPrice(n):have.includes(n)?PRICES[n]-stdPrice(n):PRICES[n];
    if(!todo.length)return send(r,400,{error:'Nothing to buy'});
    let total=todo.reduce((a,n)=>a+cost(n),0);if(pr.used&&!have.length)total=Math.round(total*85)/100;
    const bal=wallet(id);
    if(total>bal)return send(r,400,{error:'Your wallet has GH\u20b5'+(bal*cediRate()).toFixed(2)+' ($'+bal.toFixed(2)+') but this costs GH\u20b5'+(total*cediRate()).toFixed(2)+' ($'+total.toFixed(2)+'). Tap Deposit on Home to add money first.'});
    db.docs['buys/BUY-'+crypto.randomBytes(3).toString('hex').toUpperCase()]={uid:id,ids:todo,total,at:Date.now()};
    pr.owned=[...new Set([...have,...todo])];pr.std=[...std.filter(n=>!todo.includes(n)),...todo.filter(n=>asStd.includes(n))];save();
    return send(r,200,{owned:pr.owned,std:pr.std,balance:wallet(id)});
  }
  // ---- Unlock codes: only the admin makes them; each one opens one course for one learner, once ----
  if(u==='/api/redeem'){
    if(limited('redeem:'+id,8))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
    let code=String(j.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.startsWith('LN')&&code.length===10)code=code.slice(2);
    const n=Number(j.id),c=code.length===8?db.docs['unlock/'+code]:null;
    if(!PRICES[n])return send(r,400,{error:'Choose a course first.'});
    if(RETIRED.includes(n))return send(r,400,{error:'This course is no longer offered. Your code has not been used.'});
    if(!c||c.usedBy)return send(r,400,{error:c?'This code has already been used.':'That code is not valid. Check it and try again.'});
    if(c.course&&c.course!==n)return send(r,400,{error:'This code is for a different course.'});
    const k='data/users/'+id+'/profile',pr=db.docs[k]=db.docs[k]||{},have=(pr.owned||[]).map(Number),std=stdOf(id);
    // never spend a code on something the learner already has
    if(have.includes(n)&&(c.std||!std.includes(n)))return send(r,400,{error:'You already own this course. Your code has not been used.'});
    c.usedBy=id;c.usedAt=Date.now();c.usedCourse=n;
    pr.owned=[...new Set([...have,n])];pr.std=c.std?[...new Set([...std,n])]:std.filter(x=>x!==n);save();
    return send(r,200,{owned:pr.owned,std:pr.std,course:n});
  }
  // ---- Classrooms: a teacher makes a class and shares a code; students join with it ----
  if(u.startsWith('/api/class/')){
    const me=id,ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const newCode=()=>{let c;do{c='';const b=crypto.randomBytes(6);for(let i=0;i<6;i++)c+=ALPHA[b[i]%ALPHA.length]}while(Object.keys(db.docs).some(k=>k.startsWith('classes/')&&db.docs[k].code===c));return c};
    const find=x=>{const k='classes/'+String(x||'').replace(/[^a-f0-9]/g,'').slice(0,16);return db.docs[k]?[k,db.docs[k]]:[null,null]};
    const role=c=>c.teacher===me?'teacher':c.members.includes(me)?'student':null;
    const stop=m=>send(r,404,{error:m||'Class not found'});
    if(u==='/api/class/mine'){
      const list=Object.keys(db.docs).filter(k=>k.startsWith('classes/')).map(k=>[k,db.docs[k]]).filter(x=>role(x[1])).map(x=>{const c=x[1];return {id:x[0].slice(8),name:c.name,desc:c.desc,role:role(c),teacher:nm(c.teacher),members:c.members.length,code:c.teacher===me?c.code:undefined,closed:!!c.closed,at:Math.max(c.at,(c.posts[0]||{at:0}).at,(c.msgs[c.msgs.length-1]||{at:0}).at)}}).sort((a,b)=>b.at-a.at);
      return send(r,200,{classes:list});
    }
    if(u==='/api/class/create'){
      const name=tx(j.name,60),desc=tx(j.desc,200);
      if(muted(me))return send(r,403,{error:'Your posting has been paused. Contact the admin.'});
      if(name.length<3)return send(r,400,{error:'Give the class a name of at least 3 letters'});
      if(Object.keys(db.docs).filter(k=>k.startsWith('classes/')&&db.docs[k].teacher===me).length>=10)return send(r,400,{error:'You can run up to 10 classes. Delete one you no longer need.'});
      if(limited(me))return send(r,429,{error:'Slow down a little and try again in a minute'});
      const cid=crypto.randomBytes(4).toString('hex'),code=newCode();
      db.docs['classes/'+cid]={teacher:me,name,desc,code,members:[],posts:[],msgs:[],at:Date.now(),closed:false};
      save();return send(r,200,{id:cid,code});
    }
    if(u==='/api/class/join'){
      let code=String(j.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length>6&&code.startsWith('CLS'))code=code.slice(3);
      if(limited('join'+me,8))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
      const k=Object.keys(db.docs).find(x=>x.startsWith('classes/')&&db.docs[x].code===code),c=k&&db.docs[k];
      if(!c)return send(r,404,{error:'No class has that code. Check it with your teacher.'});
      if(c.teacher===me)return send(r,400,{error:'You are the teacher of this class'});
      if(c.members.includes(me))return send(r,200,{id:k.slice(8),name:c.name,already:1});
      if(c.closed)return send(r,400,{error:'This class is closed to new students.'});
      if(c.members.length>=200)return send(r,400,{error:'This class is full.'});
      c.members.push(me);save();return send(r,200,{id:k.slice(8),name:c.name});
    }
    const [ck,c]=find(j.id);
    if(!c||!role(c))return stop();
    const dropFiles=list=>list.forEach(x=>{if(x&&x.voice)fileDrop(x.voice.f);if(x&&x.file)fileDrop(x.file.f)});
    const teacher=c.teacher===me;
    if(u==='/api/class/open'){
      return send(r,200,{id:ck.slice(8),name:c.name,desc:c.desc,role:role(c),teacher:nm(c.teacher),closed:!!c.closed,code:teacher?c.code:undefined,count:c.members.length,tav:avOf(c.teacher),members:teacher?c.members.map(x=>({id:x,name:nm(x),av:avOf(x)})):undefined,
        posts:c.posts.slice(0,50).map(p=>({id:p.id,kind:p.kind,text:p.text,due:p.due,at:p.at,file:p.file?{f:p.file.f,name:p.file.name,size:p.file.size}:undefined})),
        msgs:c.msgs.slice(-80).map(x=>({name:nm(x.uid),av:avOf(x.uid),mine:x.uid===me,teacher:x.uid===c.teacher,text:x.text,at:x.at,voice:x.voice?{f:x.voice.f,d:x.voice.d}:undefined}))});
    }
    if(u==='/api/class/msg'){
      const text=tx(j.text,400),hasVoice=!!j.voice;
      if(muted(me))return send(r,403,{error:'Your posting has been paused. Contact the admin.'});
      if(c.closed)return send(r,400,{error:'This class is closed.'});
      if(!text&&!hasVoice)return send(r,400,{error:'Write something first'});
      if(limited(me,hasVoice?8:15))return send(r,429,{error:'Slow down a little and try again in a minute'});
      let at=Date.now();while(c.msgs.some(x=>x.at===at))at++;
      const m={uid:me,text:hasVoice?'':text,at};
      if(hasVoice){
        const f=takeFile(j.voice,700000,['audio/webm','audio/ogg','audio/mp4']);if(typeof f==='string')return send(r,400,{error:f.replace('file','voice note')});
        const d=Math.max(1,Math.min(120,Math.round(+j.dur||0)||1));
        m.voice={f:newFile(me,'voice',f.mime,f.buf,{cls:ck.slice(8)}),d};
      }
      c.msgs.push(m);if(c.msgs.length>300){dropFiles(c.msgs.slice(0,c.msgs.length-300));c.msgs=c.msgs.slice(-300)}
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/class/file'){   // members only: voice notes and PDFs are never public
      const fid=String(j.file||''),hit=c.msgs.map(x=>x.voice).concat(c.posts.map(x=>x.file)).find(x=>x&&x.f===fid),meta=db.docs['files/'+fid];
      if(!hit||!meta)return send(r,404,{error:'That file is no longer available'});
      fileLoad(fid).then(b=>{
        if(!b)return send(r,404,{error:'That file is no longer available'});
        const nameSafe=String(hit.name||'file').replace(/[^\w.\- ]+/g,'_').slice(0,80);
        r.writeHead(200,{'Content-Type':meta.mime,'Content-Length':b.length,'Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff','Content-Disposition':meta.mime==='application/pdf'?'attachment; filename="'+nameSafe+'"':'inline'});r.end(b);
      });
      return;
    }
    if(u==='/api/class/report'){db.docs['reports/'+crypto.randomBytes(4).toString('hex')]={by:me,type:'msg',target:tx('class '+ck.slice(8)+':'+j.at,60),at:Date.now()};save();return send(r,200,{ok:1})}
    if(u==='/api/class/leave'){
      if(teacher)return send(r,400,{error:'Teachers cannot leave. Close or delete the class instead.'});
      c.members=c.members.filter(x=>x!==me);save();return send(r,200,{ok:1});
    }
    // everything below is for the teacher only
    if(!teacher)return send(r,403,{error:'Only the teacher can do that'});
    if(u==='/api/class/post'){
      const text=tx(j.text,800),kind=['announcement','assignment'].includes(j.kind)?j.kind:'announcement',due=/^\d{4}-\d{2}-\d{2}$/.test(String(j.due||''))?String(j.due):'';
      const pdf=j.pdf&&typeof j.pdf==='object'?j.pdf:null;
      if(text.length<2&&!pdf)return send(r,400,{error:'Write something first'});
      if(limited(me))return send(r,429,{error:'Slow down a little and try again in a minute'});
      const post={id:crypto.randomBytes(3).toString('hex'),kind,text:text||'Class notes',due,at:Date.now()};
      if(pdf){
        if(c.posts.filter(x=>x.file).length>=30)return send(r,400,{error:'This class already has 30 PDFs. Remove an old one first.'});
        const f=takeFile(pdf.data,4000000,['application/pdf']);if(typeof f==='string')return send(r,400,{error:f.replace('file','PDF')+' PDFs up to 4 MB are allowed.'});
        const name=(String(pdf.name||'notes.pdf').replace(/\.pdf$/i,'').replace(/[^\w.\- ]+/g,'_').trim().slice(0,60)||'notes')+'.pdf';
        post.file={f:newFile(me,'pdf',f.mime,f.buf,{cls:ck.slice(8)}),name,size:f.buf.length};
      }
      c.posts.unshift(post);if(c.posts.length>100){dropFiles(c.posts.slice(100));c.posts.length=100}
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/class/unpost'){dropFiles(c.posts.filter(p=>p.id===String(j.post||'')));c.posts=c.posts.filter(p=>p.id!==String(j.post||''));save();return send(r,200,{ok:1})}
    if(u==='/api/class/remove'){c.members=c.members.filter(x=>x!==String(j.member||''));save();return send(r,200,{ok:1})}
    if(u==='/api/class/close'){c.closed=!!j.closed;save();return send(r,200,{closed:c.closed})}
    if(u==='/api/class/newcode'){c.code=newCode();save();return send(r,200,{code:c.code})}
    if(u==='/api/class/delete'){dropFiles(c.posts);dropFiles(c.msgs);delete db.docs[ck];save();return send(r,200,{ok:1})}
    return send(r,404,{error:'Not found'});
  }
  if(u.startsWith('/api/c/')){
    const me=id,g=Number(j.group||0),isGm=c=>{const x=db.docs['grp/'+c];return !!x&&x.members.includes(me)},canGroup=c=>c===0||ownedOf(me).includes(c)||isGm(c);
    const shape=(k,p)=>({id:k.slice(6),name:nm(p.uid),av:avOf(p.uid),kind:p.kind,text:p.text,at:p.at,group:p.group,likes:p.likes.length,liked:p.likes.includes(me),mine:p.uid===me,replies:p.replies.map(x=>({name:nm(x.uid),av:avOf(x.uid),text:x.text,at:x.at}))});
    const postOf=()=>{const p=db.docs['posts/'+j.id];return p&&!p.removed&&canGroup(p.group)?p:null};
    if(u==='/api/c/feed'){
      if(!canGroup(g))return send(r,403,{error:'Buy this course to join its group'});
      const posts=Object.keys(db.docs).filter(k=>k.startsWith('posts/')&&db.docs[k].group===g&&!db.docs[k].removed).map(k=>[k,db.docs[k]]).sort((a,b)=>b[1].at-a[1].at).slice(0,40).map(x=>shape(x[0],x[1]));
      return send(r,200,{posts});
    }
    if(u==='/api/c/post'){
      const text=tx(j.text,500);
      if(muted(me))return send(r,403,{error:'Your posting has been paused. Contact the admin.'});
      if(text.length<2)return send(r,400,{error:'Write something first'});
      if(!canGroup(g))return send(r,403,{error:'Buy this course to post in its group'});
      if(limited(me))return send(r,429,{error:'Slow down a little and try again in a minute'});
      db.docs['posts/'+crypto.randomBytes(4).toString('hex')]={uid:me,kind:KINDS.includes(j.kind)?j.kind:'update',text,group:g,at:Date.now(),likes:[],replies:[]};
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/rooms'){
      const count=gr=>Object.keys(db.users).filter(x=>ownedOf(x).includes(gr)).length;
      const last=gr=>{const m=(db.docs['rooms/'+gr]||{msgs:[]}).msgs,l=m[m.length-1];return {last:l?l.text:'',lastBy:l?nm(l.uid):'',mine:!!l&&l.uid===me,at:l?l.at:0}};
      const mine=Object.keys(db.docs).filter(k=>k.startsWith('grp/')&&db.docs[k].members.includes(me)).map(k=>db.docs[k]);
      return send(r,200,{rooms:[...ownedOf(me).map(gr=>({group:gr,...last(gr),members:count(gr)})),...mine.map(x=>({group:x.id,custom:true,name:x.name,about:x.about,vis:x.vis,owner:x.owner===me,code:x.owner===me?x.code:'',pic:x.pic||'',...last(x.id),members:x.members.length}))]});
    }
    // ---- Groups people make themselves (course groups stay as they are) ----
    if(u==='/api/c/grp/create'){
      const name=tx(j.name,40),about=tx(j.about,140),vis=j.vis==='private'?'private':'public';
      if(muted(me))return send(r,403,{error:'Your chat access has been paused. Contact the admin.'});
      if(name.length<3)return send(r,400,{error:'Give the group a name of at least 3 letters'});
      if(limited('gc:'+me,5))return send(r,429,{error:'Slow down and try again in a minute'});
      const all=Object.keys(db.docs).filter(k=>k.startsWith('grp/')).map(k=>db.docs[k]);
      if(all.filter(x=>x.owner===me).length>=5)return send(r,400,{error:'You can create up to 5 groups'});
      if(all.some(x=>x.name.toLowerCase()===name.toLowerCase()))return send(r,400,{error:'A group with that name already exists'});
      const gid=Math.max(9999,...all.map(x=>x.id))+1,code=crypto.randomBytes(3).toString('hex').toUpperCase();
      db.docs['grp/'+gid]={id:gid,name,about,vis,code,owner:me,members:[me],at:Date.now()};save();
      return send(r,200,{ok:1,group:gid,code});
    }
    if(u==='/api/c/grp/find'){
      const q=tx(j.q,40).toLowerCase();
      const list=Object.keys(db.docs).filter(k=>k.startsWith('grp/')).map(k=>db.docs[k]).filter(x=>x.vis==='public'&&!x.members.includes(me)&&(!q||(x.name+' '+x.about).toLowerCase().includes(q))).sort((a,b)=>b.members.length-a.members.length||b.at-a.at).slice(0,30);
      return send(r,200,{groups:list.map(x=>({id:x.id,name:x.name,about:x.about,members:x.members.length,by:nm(x.owner)}))});
    }
    if(u==='/api/c/grp/join'){
      const c=String(j.code||'').trim().toUpperCase(),x=c?Object.keys(db.docs).filter(k=>k.startsWith('grp/')).map(k=>db.docs[k]).find(y=>y.code===c):db.docs['grp/'+Number(j.id)];
      if(!x||(!c&&x.vis!=='public'))return send(r,404,{error:c?'No group has that code':'Group not found'});
      if(x.members.includes(me))return send(r,200,{ok:1,group:x.id});
      if(x.members.length>=200)return send(r,400,{error:'This group is full'});
      x.members.push(me);save();return send(r,200,{ok:1,group:x.id,name:x.name});
    }
    if(u==='/api/c/grp/info'||u==='/api/c/grp/pic'||u==='/api/c/grp/tag'){
      const x=db.docs['grp/'+Number(j.id)];if(!x||!x.members.includes(me))return send(r,404,{error:'Group not found'});
      if(u==='/api/c/grp/info')return send(r,200,{name:x.name,about:x.about,pic:x.pic||'',owner:x.owner===me,members:x.members.map(m=>{const n=db.docs['net/'+m]||{},show=!!n.visible||m===me;
        return {id:m,name:nm(m),av:avOf(m),tag:(x.tags||{})[m]||'',maker:m===x.owner,me:m===me,levels:levelsOf(m),goal:show?n.goal||'':'',courses:show?ownedOf(m):[]}})});
      if(x.owner!==me)return send(r,403,{error:'Only the person who made the group can change this'});
      if(muted(me))return send(r,403,{error:'Your chat access has been paused. Contact the admin.'});
      if(u==='/api/c/grp/tag'){const m=String(j.member||''),t=tx(j.tag,24);if(!x.members.includes(m))return send(r,404,{error:'That person is not in the group'});x.tags=x.tags||{};if(t)x.tags[m]=t;else delete x.tags[m];save();return send(r,200,{ok:1})}
      if(limited('gp:'+me,6))return send(r,429,{error:'Too many tries. Wait a minute and try again.'});
      let pic='';
      if(!j.clear){const f=takeFile(j.data,250000,['image/jpeg','image/png','image/webp']);if(typeof f==='string')return send(r,400,{error:f.replace('file','picture')});pic='p:'+newFile(me,'avatar',f.mime,f.buf)}
      if(x.pic)fileDrop(x.pic.slice(2));x.pic=pic;save();return send(r,200,{pic});
    }
    if(u==='/api/c/grp/leave'||u==='/api/c/grp/delete'){
      const x=db.docs['grp/'+Number(j.id)];if(!x||!x.members.includes(me))return send(r,404,{error:'Group not found'});
      if(u==='/api/c/grp/delete'){if(x.owner!==me)return send(r,403,{error:'Only the person who made the group can delete it'});if(x.pic)fileDrop(x.pic.slice(2));delete db.docs['grp/'+x.id];delete db.docs['rooms/'+x.id];}
      else{if(x.owner===me)return send(r,400,{error:'You made this group, so delete it instead of leaving'});x.members=x.members.filter(m=>m!==me);if(x.tags)delete x.tags[me]}
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/ringing'){   // calls going on in my groups that I have not joined
      const now=Date.now(),out=[];
      for(const [room,call] of CALLS){
        for(const [k,p] of call)if(now-p.seen>12000)call.delete(k);
        if(!call.size||call.has(me))continue;
        const info=roomInfo(room);if(!info||!info.members.includes(me))continue;
        const first=call.has(call.starter)?call.starter:[...call.keys()][0];
        out.push({room,id:call.started||0,name:info.name,from:nm(first),count:call.size,age:now-(call.started||now)});
      }
      return send(r,200,{calls:out.slice(0,3)});
    }
    if(u==='/api/c/call'){   // voice call set-up; kept in memory only, no audio passes through here
      const cid=String(j.cls||'').replace(/[^a-f0-9]/g,'').slice(0,16),cl=cid?db.docs['classes/'+cid]:null,room=cid?'k:'+cid:g;
      if(!cid)return send(r,403,{error:'Voice calls are not available in groups'});
      if(!(cl&&!cl.closed&&(cl.teacher===me||cl.members.includes(me))))return send(r,403,{error:'This class call is not available to you'});
      const teach=!!cl&&cl.teacher===me;
      if(muted(me))return send(r,403,{error:'Your chat access has been paused. Contact the admin.'});
      const call=CALLS.get(room)||new Map(),now=Date.now(),sid=String(j.sid||'').slice(0,16);
      for(const [k,p] of call)if(now-p.seen>12000)call.delete(k);
      const others=()=>[...call.keys()].filter(k=>k!==me).map(k=>({id:k,name:nm(k)}));
      if(j.action==='join'){if(!call.has(me)&&call.size>=6&&!teach)return send(r,400,{error:'The call is full (6 people)'});if(!call.size){call.started=now;call.starter=me;ringRoom(room,me)}call.set(me,{sid,seen:now,inbox:[]});CALLS.set(room,call);
        const ice=[{urls:'stun:stun.l.google.com:19302'}],e=process.env;if(e.TURN_URL)ice.push({urls:e.TURN_URL,username:e.TURN_USER||'',credential:e.TURN_PASS||''});
        return send(r,200,{peers:others(),ice})}
      const mine=call.get(me);
      if(!mine||mine.sid!==sid)return send(r,409,{error:'The call ended on this device'});
      if(j.action==='leave'){call.delete(me);if(!call.size)CALLS.delete(room);return send(r,200,{ok:1})}
      mine.seen=now;
      if(j.action==='signal'){const to=call.get(String(j.to||'')),data=j.data;if(to&&data&&JSON.stringify(data).length<20000&&to.inbox.length<200)to.inbox.push({from:me,data});return send(r,200,{ok:1})}
      return send(r,200,{peers:others(),inbox:mine.inbox.splice(0)});
    }
    if(u==='/api/c/room'){
      if(!canGroup(g))return send(r,403,{error:'Buy this course to join its group chat'});
      const m=(db.docs['rooms/'+g]||{msgs:[]}).msgs.slice(-80);
      const tags=(db.docs['grp/'+g]||{}).tags||{};
      return send(r,200,{msgs:m.map(x=>({tag:tags[x.uid]||'',name:nm(x.uid),av:avOf(x.uid),mine:x.uid===me,text:x.text,at:x.at}))});
    }
    if(u==='/api/c/room/send'){
      const text=tx(j.text,400);
      if(muted(me))return send(r,403,{error:'Your chat access has been paused. Contact the admin.'});
      if(text.length<1)return send(r,400,{error:'Write a message first'});
      if(!canGroup(g))return send(r,403,{error:'Buy this course to chat in its group'});
      if(limited(me,30))return send(r,429,{error:'Slow down a little and try again in a minute'});
      const room=db.docs['rooms/'+g]=db.docs['rooms/'+g]||{msgs:[]};let at=Date.now();while(room.msgs.some(x=>x.at===at))at++;
      room.msgs.push({uid:me,text,at});room.msgs=room.msgs.slice(-300);save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/like'){const p=postOf();if(!p)return send(r,404,{error:'Post not found'});const i=p.likes.indexOf(me);i<0?p.likes.push(me):p.likes.splice(i,1);save();return send(r,200,{ok:1})}
    if(u==='/api/c/reply'){
      const p=postOf(),text=tx(j.text,300);
      if(!p)return send(r,404,{error:'Post not found'});
      if(muted(me))return send(r,403,{error:'Your posting has been paused. Contact the admin.'});
      if(text.length<1)return send(r,400,{error:'Write a reply first'});
      if(limited(me))return send(r,429,{error:'Slow down a little and try again in a minute'});
      p.replies.push({uid:me,text,at:Date.now()});p.replies=p.replies.slice(-50);save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/report'){db.docs['reports/'+crypto.randomBytes(4).toString('hex')]={by:me,type:['user','msg'].includes(j.type)?j.type:'post',target:tx(j.id,60),at:Date.now()};save();return send(r,200,{ok:1})}
    if(u==='/api/c/me'){
      const pk=db.docs['partners/'+me],net=db.docs['net/'+me]||{};
      return send(r,200,{net,name:nm(me),owned:ownedOf(me),levels:levelsOf(me),canMentor:done(me).length>0||isPro(me),
        partner:pk&&db.users[pk.with]?{id:pk.with,name:nm(pk.with),av:avOf(pk.with),levels:levelsOf(pk.with)}:null,av:avOf(me)});
    }
    if(u==='/api/c/profile'){
      db.docs['net/'+me]={goal:tx(j.goal,140),visible:!!j.visible,mentor:!!j.mentor&&(done(me).length>0||isPro(me)),partnerOpen:!!j.partnerOpen};
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/people'){
      const mine=new Set(ownedOf(me)),words=new Set(String((db.docs['net/'+me]||{}).goal||'').toLowerCase().split(/\W+/).filter(w=>w.length>3));
      let list=Object.keys(db.users).filter(x=>x!==me&&(db.docs['net/'+x]||{}).visible&&!muted(x)).map(x=>{
        const n=db.docs['net/'+x],oc=ownedOf(x),sh=oc.filter(c=>mine.has(c)).length+String(n.goal||'').toLowerCase().split(/\W+/).filter(w=>words.has(w)).length;
        return {id:x,name:nm(x),av:avOf(x),goal:n.goal||'',courses:oc,mentor:!!n.mentor,pro:isPro(x),partnerOpen:!!n.partnerOpen,sim:sh,levels:levelsOf(x)}});
      if(j.filter==='mentors')list=list.filter(p=>p.mentor);if(j.filter==='partners')list=list.filter(p=>p.partnerOpen);
      return send(r,200,{people:list.sort((a,b)=>b.sim-a.sim).slice(0,40)});
    }
    if(u==='/api/c/dm/send'){
      const to=String(j.to||''),text=tx(j.text,400),th='dm/'+pkey(me,to),old=db.docs[th];
      if(!db.users[to]||to===me)return send(r,400,{error:'Choose someone to message'});
      if(muted(me))return send(r,403,{error:'Your messaging has been paused. Contact the admin.'});
      if(text.length<1)return send(r,400,{error:'Write a message first'});
      if(!old&&!((db.docs.follows||{})[me]||[]).includes(to)&&!(db.docs['net/'+to]||{}).visible)return send(r,403,{error:'Follow this person to send them a message'});
      if(limited(me,30))return send(r,429,{error:'Slow down a little and try again in a minute'});
      const d=db.docs[th]=old||{a:me,b:to,msgs:[]};
      d.msgs.push({from:me,text,at:Date.now(),type:['mentor','partner'].includes(j.type)?j.type:''});d.msgs=d.msgs.slice(-200);
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/dm/list'){
      const list=Object.keys(db.docs).filter(k=>k.startsWith('dm/')&&(db.docs[k].a===me||db.docs[k].b===me)).map(k=>{const d=db.docs[k],o=d.a===me?d.b:d.a,l=d.msgs[d.msgs.length-1];return {id:o,name:nm(o),av:avOf(o),last:l.text,mine:l.from===me,at:l.at}}).sort((a,b)=>b.at-a.at);
      return send(r,200,{list});
    }
    if(u==='/api/c/dm/open'){
      const o=String(j.with||''),d=db.docs['dm/'+pkey(me,o)]||{msgs:[]};
      return send(r,200,{name:db.users[o]?nm(o):'',av:avOf(o),msgs:d.msgs.slice(-50).map(m=>({mine:m.from===me,text:m.text,at:m.at,type:m.type})),
        canAccept:d.msgs.some(m=>m.type==='partner'&&m.from===o)&&!db.docs['partners/'+me]&&!db.docs['partners/'+o]});
    }
    if(u==='/api/c/partner/accept'){
      const o=String(j.with||''),d=db.docs['dm/'+pkey(me,o)];
      if(!d||!d.msgs.some(m=>m.type==='partner'&&m.from===o))return send(r,400,{error:'There is no partner request to accept'});
      if(db.docs['partners/'+me]||db.docs['partners/'+o])return send(r,400,{error:'One of you already has an accountability partner'});
      db.docs['partners/'+me]={with:o,at:Date.now()};db.docs['partners/'+o]={with:me,at:Date.now()};
      d.msgs.push({from:me,text:'I accepted. We are accountability partners now!',at:Date.now(),type:''});save();return send(r,200,{ok:1});
    }
    if(u==='/api/c/partner/end'){const p=db.docs['partners/'+me];if(p)delete db.docs['partners/'+p.with];delete db.docs['partners/'+me];save();return send(r,200,{ok:1})}
    if(u==='/api/c/live'){
      const now=Date.now();
      return send(r,200,{sessions:Object.keys(db.docs).filter(k=>k.startsWith('live/')&&db.docs[k].when>now-3*3600e3).map(k=>{const s=db.docs[k];return {id:k.slice(5),title:s.title,desc:s.desc,host:s.host,when:s.when,link:s.link,going:s.rsvp.length,rsvp:s.rsvp.includes(me)}}).sort((a,b)=>a.when-b.when)});
    }
    if(u==='/api/c/live/rsvp'){const s=db.docs['live/'+j.id];if(!s)return send(r,404,{error:'Session not found'});const i=s.rsvp.indexOf(me);i<0?s.rsvp.push(me):s.rsvp.splice(i,1);save();return send(r,200,{ok:1})}
  }
  if(u.startsWith('/api/m/')){
    const me=id,ord=()=>db.docs['morders/'+j.order],bad=m=>send(r,400,{error:m||'Not allowed'});
    if(u==='/api/m/list'){
      const cat=String(j.category||'All');
      const gigs=gigsAll().filter(g=>g.status==='approved'&&!muted(g.uid)&&(cat==='All'||g.category===cat)).sort((a,b)=>b.at-a.at).map(g=>{
        const rs=mordersAll().filter(o=>o.gig===g.id&&o.stars);
        return {id:g.id,uid:g.uid,seller:nm(g.uid),av:avOf(g.uid),title:g.title,img:g.img||'',desc:g.desc,price:g.price,days:g.days,category:g.category,verified:verified(g.uid).length>0,
          rating:rs.length?Math.round(rs.reduce((a,o)=>a+o.stars,0)/rs.length*10)/10:0,reviews:rs.length,mine:g.uid===me}});
      return send(r,200,{gigs});
    }
    if(u==='/api/m/mine'){
      const view=o=>({id:o.id,title:o.title,price:o.price,status:o.status,note:o.note,contact:o.contact||'',dispute:o.dispute||'',stars:o.stars||0,earn:Math.round(o.price*(1-FEE)*100)/100,buyer:nm(o.buyer),seller:nm(o.seller),buyerAv:avOf(o.buyer),sellerAv:avOf(o.seller),at:o.at});
      return send(r,200,{canSell:done(me).length>0,fee:Math.round(FEE*100),
        gigs:gigsAll().filter(g=>g.uid===me).map(g=>({id:g.id,title:g.title,price:g.price,status:g.status,category:g.category})),
        selling:mordersAll().filter(o=>o.seller===me).sort((a,b)=>b.at-a.at).map(view),buying:mordersAll().filter(o=>o.buyer===me).sort((a,b)=>b.at-a.at).map(view)});
    }
    if(u==='/api/m/gig'){
      const title=tx(j.title,100),desc=tx(j.desc,600),price=Math.round(+j.price*100)/100,days=Math.round(+j.days);
      if(!done(me).length)return bad('Finish all 4 levels of a course before you sell your skills');
      if(muted(me))return bad('Your marketplace access has been paused. Contact the admin.');
      if(title.length<4||desc.length<20)return bad('Add a clear title and a description of at least 20 characters');
      if(!(price>=3&&price<=500))return bad('The price must be between $3 and $500');
      if(!(days>=1&&days<=60))return bad('Delivery time must be 1 to 60 days');
      if(gigsAll().filter(g=>g.uid===me&&g.status!=='rejected').length>=10)return bad('You can have up to 10 services');
      let img='';if(j.image){const f=takeFile(j.image,250000,['image/jpeg','image/png','image/webp']);if(typeof f==='string')return bad(f.replace('file','picture'));img=newFile(me,'gig',f.mime,f.buf)}
      db.docs['gigs/'+crypto.randomBytes(3).toString('hex')]={img,uid:me,title,desc,price,days,category:CATS.includes(j.category)?j.category:'Other',status:'pending',at:Date.now()};
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/m/order'){
      const g=db.docs['gigs/'+j.gig];
      if(!g||g.status!=='approved'||(db.users[g.uid]||{}).banned)return bad('This service is not available');
      if(g.uid===me)return bad('You cannot order your own service');
      if(muted(me))return bad('Your marketplace access has been paused. Contact the admin.');
      const contact=tx(j.contact,100);if(contact.length<6)return bad('Add a phone number or email so the seller can contact you');
      const bal=wallet(me);if(bal<g.price)return bad('Your wallet has $'+bal.toFixed(2)+' but this costs $'+g.price.toFixed(2)+'. Tap Deposit on Home to add money first.');
      db.docs['morders/ORD-'+crypto.randomBytes(3).toString('hex').toUpperCase()]={buyer:me,seller:g.uid,gig:j.gig,title:g.title,price:g.price,status:'paid',contact,note:tx(j.note,300),delivery:'',at:Date.now()};
      save();return send(r,200,{ok:1,balance:wallet(me)});
    }
    if(u==='/api/m/deliver'){const o=ord();if(!o||o.seller!==me||o.status!=='paid')return bad();o.status='delivered';o.deliveredAt=Date.now();save();return send(r,200,{ok:1})}
    if(u==='/api/m/decline'){const o=ord();if(!o||o.seller!==me||o.status!=='paid')return bad();o.status='refunded';save();return send(r,200,{ok:1})}
    if(u==='/api/m/accept'){const o=ord();if(!o||o.buyer!==me||o.status!=='delivered')return bad();o.status='completed';save();return send(r,200,{ok:1})}
    if(u==='/api/m/dispute'){const o=ord();if(!o||(o.buyer!==me&&o.seller!==me)||o.status!=='delivered')return bad();o.status='disputed';o.dispute=tx(j.note,300)||'No reason given';save();return send(r,200,{ok:1})}
    if(u==='/api/m/rate'){const o=ord(),n=Math.round(+j.stars);if(!o||o.buyer!==me||o.status!=='completed'||o.stars||!(n>=1&&n<=5))return bad();o.stars=n;save();return send(r,200,{ok:1})}
  }
  if(u.startsWith('/api/admin/')){
    if(!ADMIN||db.users[id].email!==ADMIN)return send(r,403,{error:'Admin only'});
    if(u==='/api/admin/comments'){
      if(j.del&&String(j.del).startsWith('csay/')){delete db.docs[j.del];save()}
      return send(r,200,{list:Object.keys(db.docs).filter(k=>k.startsWith('csay/')).map(k=>({key:k,text:db.docs[k].text,name:nm(db.docs[k].uid),course:COURSE_T[db.docs[k].course]||extraTitle(String(db.docs[k].course)),at:db.docs[k].at})).sort((a,b)=>b.at-a.at)});
    }
    if(u==='/api/admin/alerts')return send(r,200,{items:adminItems(),rate:cediRate()});
    if(u==='/api/admin/rate'){const v=Math.round(Number(j.rate)*100)/100;if(!(v>=5&&v<=50))return send(r,400,{error:'Enter how many cedis make 1 dollar (5 to 50).'});db.settings=Object.assign({},db.settings,{cedi:v});save();return send(r,200,{rate:v})}
    if(u==='/api/admin/push'){
      const sb=j.sub||{},ep=String(sb.endpoint||''),k=sb.keys||{};
      if(!push.okEndpoint(ep)||typeof k.p256dh!=='string'||typeof k.auth!=='string'||k.p256dh.length>200||k.auth.length>100)return send(r,400,{error:'This device cannot receive notifications'});
      const a=db.adminPush=db.adminPush||{subs:[]};a.subs=a.subs.filter(x=>x.endpoint!==ep).concat({endpoint:ep,keys:{p256dh:k.p256dh,auth:k.auth}}).slice(-5);
      a.sent=adminItems().map(x=>x.k);save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/bottest'){brain.diag().then(x=>send(r,200,x)).catch(e=>send(r,200,{ok:false,problem:String(e&&e.message||e).slice(0,200),steps:[]}));return}
    if(u==='/api/admin/finals'){
      const list=[];
      for(const k in db.docs){if(!k.startsWith('finals/'))continue;const uid=k.slice(7);
        for(const c in db.docs[k]){const x=db.docs[k][c];list.push({uid,course:+c,title:COURSE_T[c]||'Course',task:(FINALS[c]||{}).title||'',deliverable:(FINALS[c]||{}).deliverable||'',email:emailOf(uid),name:x.name,at:x.at,status:x.status,note:x.note||''})}}
      return send(r,200,{list:list.sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.at-a.at)});
    }
    if(u==='/api/admin/final/file'){
      const x=finalsOf(String(j.uid))[Number(j.course)];if(!x)return send(r,404,{error:'File not found'});
      fileLoad(x.f).then(b=>b?send(r,200,{data:b.toString('base64')}):send(r,404,{error:'File not found'}));return;
    }
    if(u==='/api/admin/final/review'){
      const x=finalsOf(String(j.uid))[Number(j.course)],note=tx(j.note,500);
      if(!x)return send(r,404,{error:'Submission not found'});
      if(j.status!=='approved'&&j.status!=='revise')return send(r,400,{error:'Choose approve or request changes.'});
      if(j.status==='revise'&&!note)return send(r,400,{error:'Write what the learner should improve.'});
      if(Number(j.at)!==x.at)return send(r,409,{error:'The learner sent a newer file. Reload and check it first.'});
      x.status=j.status;x.note=note;x.reviewedAt=Date.now();save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/weekly'){
      const w=chWeek();
      if(Array.isArray(j.tasks)){const t=j.tasks.slice(0,2).map(x=>({id:Number(x&&x.id),q:tx(x&&x.q,600)}));
        if(t.length!==2||t.some(x=>!PRICES[x.id]||!x.q)||t[0].id===t[1].id)return send(r,400,{error:'Choose two different courses and write both questions.'});db.docs['weeklyset/'+w]=t;save()}
      return send(r,200,{week:w,tasks:weekTasks(w),entries:weeklyAll().sort((a,b)=>b.week-a.week).map(d=>({key:d.week+'_'+d.uid,week:d.week,email:emailOf(d.uid),prize:d.prize||0,files:Object.entries(d.files).map(([n,f])=>({task:+n,id:f.id,course:f.course,q:f.q,name:f.name}))}))});
    }
    if(u==='/api/admin/weekly/file'){
      const d=db.docs['weekly/'+String(j.key)],x=d&&d.files[Number(j.task)];
      if(!x)return send(r,404,{error:'File not found'});
      fileLoad(x.f).then(b=>b?send(r,200,{data:b.toString('base64')}):send(r,404,{error:'File not found'}));return;
    }
    if(u==='/api/admin/weekly/win'){
      const d=db.docs['weekly/'+String(j.key)],n=d&&Number(Object.values(d.files)[0]?.id);
      if(!d||!PRICES[n]||RETIRED.includes(n)||!Object.hasOwn(db.users,d.uid))return send(r,400,{error:'Entry not found.'});
      if(weeklyAll().some(x=>x.week===d.week&&x.prize))return send(r,400,{error:'That week already has a winner.'});
      const k='data/users/'+d.uid+'/profile',pr=db.docs[k]=db.docs[k]||{},have=(pr.owned||[]).map(Number),std=stdOf(d.uid);
      if(have.includes(n)&&!std.includes(n))return send(r,400,{error:'The learner already owns that course. Choose another.'});
      pr.owned=[...new Set([...have,n])];pr.std=std.filter(x=>x!==n);d.prize=n;save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/biz/reset'){db.docs.bizreset={at:Date.now(),ref:bizStats().refAll};save();return send(r,200,{ok:1})}
    if(u==='/api/admin/overview'){
      const users=[],practicals=[];let purchases=0,referrals=0;
      for(const uid in db.users){
        const pr=db.docs['data/users/'+uid+'/profile']||{},owned=pr.owned||[],rv=db.docs['reviews/'+uid]||{};
        purchases+=owned.length;users.push({id:uid,approved:!!db.users[uid].vbadge,email:db.users[uid].email,owned,prog:pr.prog||{},verified:verified(uid),merchant:isMer(uid),pro:isPro(uid),muted:muted(uid),banned:!!db.users[uid].banned,isAdmin:db.users[uid].email===ADMIN,seen:db.users[uid].seen||0,bal:wallet(uid)});
        for(const k in (pr.pra||{}))practicals.push({uid,email:db.users[uid].email,key:k,text:pr.pra[k],review:rv[k]||null});
      }
      for(const k in db.docs)if(/^refs\/[^/]+\/uses\/[^/]+$/.test(k))referrals++;
      const requests=Object.keys(db.docs).filter(k=>k.startsWith('requests/')).map(k=>Object.assign({id:k.slice(9)},db.docs[k],{email:(db.users[db.docs[k].uid]||{}).email}));
      const deposits=Object.keys(db.docs).filter(k=>k.startsWith('deposits/')).map(k=>Object.assign({code:k.slice(9),email:(db.users[db.docs[k].uid]||{}).email,merchantName:merName(db.docs[k].merchant)},db.docs[k]));
      const lessons=Object.keys(db.docs).filter(k=>k.startsWith('lessons/')).map(k=>{const o=db.docs[k];return {code:k.slice(8),email:(db.users[o.uid]||{}).email,merchantName:merName(o.merchant),topic:o.topic,amount:o.amount,status:o.status,ref:o.ref||'',note:o.note||'',err:o.err||'',rate:o.rate||0,ghs:o.ghs||0,at:o.at}}).sort((a,b)=>b.at-a.at);
      const jobs=Object.keys(db.docs).filter(k=>k.startsWith('jobs/')).map(k=>Object.assign({code:k.slice(5),email:(db.users[db.docs[k].owner]||{}).email},db.docs[k]));
      const payouts=Object.keys(db.docs).filter(k=>k.startsWith('payouts/')).map(k=>Object.assign({code:k.slice(8),email:(db.users[db.docs[k].uid]||{}).email,merchantName:merName(db.docs[k].merchant)},db.docs[k]));
      const reports=Object.keys(db.docs).filter(k=>k.startsWith('reports/')).map(k=>{const x=db.docs[k];let text='',author='';
        if(x.type==='post'&&/^hp:/.test(String(x.target))){const po=(db.docs['homepdfs']||[]).find(y=>y.id===String(x.target).slice(3));if(po){text='PDF post: '+po.title;author=po.uid||''}}
        else if(x.type==='post'&&/^fd:/.test(String(x.target))){const po=(db.docs.feed||[]).find(y=>y.id===String(x.target).slice(3));if(po){text='Feed post: '+po.text;author=po.uid}}
        else if(x.type==='post'){const po=db.docs['posts/'+x.target];if(po){text=po.text;author=po.uid}}
        else if(x.type==='msg'){const pr=String(x.target).split(':'),m=(db.docs['rooms/'+pr[0]]||{msgs:[]}).msgs.find(y=>String(y.at)===pr[1]);if(m){text=m.text;author=m.uid}}
        else author=x.target;
        return {id:k.slice(8),type:x.type,by:(db.users[x.by]||{}).email,at:x.at,target:x.target,text,author,authorEmail:((db.users[author]||{}).email)||''}}).sort((a,b)=>b.at-a.at);
      const live=Object.keys(db.docs).filter(k=>k.startsWith('live/')).map(k=>Object.assign({id:k.slice(5)},db.docs[k])).sort((a,b)=>a.when-b.when);
      const gigs=gigsAll().map(g=>Object.assign({},g,{email:(db.users[g.uid]||{}).email})).sort((a,b)=>b.at-a.at);
      const disputes=mordersAll().filter(o=>o.status==='disputed').map(o=>Object.assign({},o,{buyerEmail:(db.users[o.buyer]||{}).email,sellerEmail:(db.users[o.seller]||{}).email}));
      const mapps=Object.keys(db.docs).filter(k=>k.startsWith('mapps/')&&db.docs[k].app).map(k=>{const o=db.docs[k],uid=k.slice(6);return {uid,email:(db.users[uid]||{}).email,status:isMer(uid)?'approved':(o.status==='approved'?'rejected':o.status),score:o.score,at:o.submittedAt||0,app:o.app,note:o.note||'',started:o.startedAt,attempts:o.attempts||0}}).sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.at-a.at);
      const unlocks=Object.keys(db.docs).filter(k=>k.startsWith('unlock/')).map(k=>{const c=db.docs[k],x=k.slice(7);return {code:'LN-'+x.slice(0,4)+'-'+x.slice(4),course:c.course,std:c.std,at:c.at,usedAt:c.usedAt||0,usedCourse:c.usedCourse||0,usedBy:((db.users[c.usedBy]||{}).email)||(c.usedBy?'removed account':'')}}).sort((a,b)=>b.at-a.at);
      const training=Object.keys(db.docs).filter(k=>k.startsWith('training/')).map(k=>Object.assign({code:k.slice(9)},db.docs[k]));
      return send(r,200,{training,unlocks,homepdfs:pdfList().map(x=>Object.assign({},x,{by:x.uid?(db.users[x.uid]||{}).email:'admin',likes:(x.likes||[]).length})),stats:{users:users.length,purchases,referrals,requests:requests.length,pending:practicals.filter(x=>!x.review).length,pendingDeposits:deposits.filter(o=>o.status==='submitted').length,pendingLessons:lessons.filter(o=>o.status==='submitted').length},biz:bizStats(),users,practicals,requests,deposits,lessons,jobs,payouts,reports,live,gigs,disputes,mapps});
    }
    if(u==='/api/admin/unlock/make'){
      const course=Number(j.course)||0,count=Math.floor(Number(j.count)||1);
      if(course&&(!PRICES[course]||RETIRED.includes(course)))return send(r,400,{error:'Choose a course'});
      if(count<1||count>50)return send(r,400,{error:'Make between 1 and 50 codes at a time'});
      const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',made=[];
      while(made.length<count){let x='';for(let i=0;i<8;i++)x+=A[crypto.randomInt(A.length)];if(db.docs['unlock/'+x])continue;
        db.docs['unlock/'+x]={course,std:!!j.std,at:Date.now()};made.push('LN-'+x.slice(0,4)+'-'+x.slice(4))}
      save();return send(r,200,{codes:made});
    }
    if(u==='/api/admin/unlock/delete'){
      const k='unlock/'+String(j.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^LN(?=.{8}$)/,''),c=db.docs[k];
      if(!c)return send(r,404,{error:'Code not found'});
      if(c.usedBy)return send(r,400,{error:'Used codes are kept as a record'});
      delete db.docs[k];save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/homepdf/set'){const e=addPdf(id,j);return typeof e==='string'?send(r,400,{error:e}):send(r,200,{ok:1})}
    if(u==='/api/admin/homepdf/clear'){
      const l=db.docs['homepdfs']||[],gone=j.id?l.filter(x=>x.id===String(j.id)):l;
      gone.forEach(x=>fileDrop(x.f));db.docs['homepdfs']=l.filter(x=>!gone.includes(x));save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/verify'){const x=String(j.uid||'');if(!Object.hasOwn(db.users,x))return send(r,404,{error:'Learner not found'});db.users[x].vbadge=!!j.on;save();return send(r,200,{ok:1})}
    if(u==='/api/admin/ban'){
      const us=db.users[j.uid];if(!us)return send(r,404,{error:'No such user'});
      if(us.email===ADMIN)return send(r,400,{error:'You cannot ban the admin account'});
      us.banned=!!j.on;
      if(us.banned)for(const t in db.sessions)if(db.sessions[t]===j.uid)delete db.sessions[t];
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/resetcode'){
      const us=db.users[j.uid];if(!us)return send(r,404,{error:'No such user'});
      const code=String(crypto.randomInt(100000,999999));us.reset={code,exp:Date.now()+864e5};save();return send(r,200,{code});
    }
    if(u==='/api/admin/training'){
      const k='training/'+j.code,t=Object.hasOwn(db.docs,k)&&db.docs[k];if(!t)return send(r,404,{error:'No such request'});
      if(j.remove===true)delete db.docs[k];
      else if(TRAIN_STATUS.includes(j.status))t.status=j.status;
      else return send(r,400,{error:'Choose a status'});
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/job'){
      const jb=db.docs['jobs/'+j.code];if(!jb)return send(r,404,{error:'No such post'});
      jb.status=j.status==='approved'?'approved':'rejected';save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/mapp'){
      const o=db.docs['mapps/'+j.uid];if(!o||!db.users[j.uid])return send(r,404,{error:'No such application'});
      if(j.status==='approved'){o.status='approved';db.users[j.uid].merchant=true;o.nextAt=0}
      else{o.status='rejected';o.nextAt=Date.now()+(+process.env.MERCHANT_RETRY_MS||864e5*7);db.users[j.uid].merchant=false}
      o.note=tx(j.note,200);o.decidedAt=Date.now();save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/merchant'){
      if(!db.users[j.uid])return send(r,404,{error:'No such user'});
      db.users[j.uid].merchant=!!j.on;save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/deposit'){
      const d=db.docs['deposits/'+j.code];if(!d)return send(r,404,{error:'No such deposit'});
      if(d.status==='approved')return send(r,400,{error:'Already approved'});
      if(d.status==='rejected')return send(r,400,{error:'Already rejected. Ask the learner to create a new deposit.'});
      d.status=j.status==='approved'?'approved':'rejected';d.note=tx(j.note,200);save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/lesson'){
      const o=db.docs['lessons/'+j.code];if(!o)return send(r,404,{error:'No such lesson payment'});
      if(o.status==='taught')return send(r,400,{error:'This lesson was already taught'});
      o.status=j.status==='confirmed'?'confirmed':'rejected';o.note=tx(j.note,200);o.decidedAt=Date.now();o.decidedBy=id;save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/live'){
      if(j.del){delete db.docs['live/'+j.id];save();return send(r,200,{ok:1})}
      const when=Date.parse(j.when),link=tx(j.link,300),title=tx(j.title,100);
      if(!title||!(when>0))return send(r,400,{error:'Add a title and a valid date and time'});
      if(link&&!/^https:\/\//.test(link))return send(r,400,{error:'The join link must start with https://'});
      db.docs['live/'+crypto.randomBytes(3).toString('hex')]={title,desc:tx(j.desc,300),host:tx(j.host,60),when,link,rsvp:[],at:Date.now()};save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/mod'){
      if(j.action==='delpost'){if(/^hp:/.test(String(j.id)))dropPdf(String(j.id).slice(3));else if(/^fd:/.test(String(j.id))){const F=db.docs.feed||[],i=F.findIndex(p=>p.id===String(j.id).slice(3));if(i>=0)F.splice(i,1)[0].files.forEach(f=>fileDrop(f.id))}else{const p=db.docs['posts/'+j.id];if(p)p.removed=true}}
      else if(j.action==='mute'&&db.users[j.uid])db.users[j.uid].muted=!!j.on;
      else if(j.action==='pro'&&db.users[j.uid])db.users[j.uid].pro=!!j.on;
      else if(j.action==='delmsg'){const rm=db.docs['rooms/'+Number(j.group)];if(rm)rm.msgs=rm.msgs.filter(y=>String(y.at)!==String(j.at))}
      else if(j.action==='dismiss')delete db.docs['reports/'+j.id];
      else return send(r,400,{error:'Unknown action'});
      save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/gig'){
      const g=db.docs['gigs/'+j.id];if(!g)return send(r,404,{error:'No such service'});
      g.status=j.status==='approved'?'approved':'rejected';save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/morder'){
      const o=db.docs['morders/'+j.id];if(!o||o.status!=='disputed')return send(r,400,{error:'This order is not in dispute'});
      o.status=j.action==='release'?'completed':'refunded';save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/payout'){
      const o=db.docs['payouts/'+j.code];if(!o)return send(r,404,{error:'No such request'});
      if(o.status!=='pending')return send(r,400,{error:'This request was already '+o.status+' and cannot be changed'});
      o.status=j.status==='paid'?'paid':'rejected';o.note=tx(j.note,200);save();return send(r,200,{ok:1});
    }
    if(u==='/api/admin/review'){
      const uid=String(j.uid),key=String(j.key),st=j.status==='approved'?'approved':'revise';
      if(!db.users[uid])return send(r,404,{error:'No such user'});
      const rv=db.docs['reviews/'+uid]=db.docs['reviews/'+uid]||{};
      rv[key]={status:st,feedback:String(j.feedback||'').slice(0,500),at:Date.now()};
      if(st==='revise'){const pr=db.docs['data/users/'+uid+'/profile'],a=key.split(':');
        if(pr&&pr.dn&&pr.dn[a[0]+':'+a[1]])pr.dn[a[0]+':'+a[1]]=pr.dn[a[0]+':'+a[1]].filter(x=>x!==+a[2]);}
      save();return send(r,200,{ok:1});
    }
  }
  if(u==='/api/db'){
    const p=String(j.path||'').replace(/^\/+|\/+$/g,''),s=p.split('/');
    if(s[0]==='data'&&s[1]==='users'&&s[2]!==id)return send(r,403,{error:'Private data'});
    if(s[0]==='reviews'&&s[1]!==id)return send(r,403,{error:'Private data'});
    if(s[0]==='data'&&!(s.length===4&&s[1]==='users'&&s[2]===id&&s[3]==='profile'))return send(r,403,{error:'Private data'});
    const ownCode=c=>(db.docs['codes/'+c]||{}).owner===id;
    if(s[0]==='refs'&&!(s[3]===id||ownCode(s[1])))return send(r,403,{error:'Private data'});
    if(j.op==='get'){if(!['data','codes','refs','reviews'].includes(s[0]))return send(r,403,{error:'Not allowed'});return send(r,200,{data:db.docs[p]||null})}
    if(j.op==='set'){
      if(!['data','codes','refs'].includes(s[0]))return send(r,403,{error:'Not allowed'});
      if(s[0]==='codes'){
        if(s.length!==2||!/^[A-Z0-9-]{4,30}$/.test(s[1]))return send(r,403,{error:'Invalid code'});
        if(db.docs[p]&&db.docs[p].owner!==id)return send(r,403,{error:'Code taken'});
        if(!j.data||j.data.owner!==id)return send(r,403,{error:'Invalid code'});
      }
      if(s[0]==='refs'){
        const c=db.docs['codes/'+s[1]];
        if(s.length!==4||s[2]!=='uses'||s[3]!==id||!c||c.owner===id||db.docs[p])return send(r,403,{error:'Invalid referral'});
        if(refKeys()[id]||Object.keys(db.docs).some(k=>k.startsWith('buys/')&&db.docs[k].uid===id))return send(r,403,{error:'A friend code can only be used once, before your first purchase'});
      }
      if(s[0]==='codes'){db.docs[p]={owner:id};save();return send(r,200,{ok:1})}
      if(s[0]==='refs'){db.docs[p]={at:Date.now()};save();return send(r,200,{ok:1})}
      if(s[0]==='data'){
        if(!j.data||typeof j.data!=='object'||Array.isArray(j.data))return send(r,400,{error:'Invalid data'});
        const old=db.docs[p]||{},rv=db.docs['reviews/'+id];
        if(rv&&old.pra)for(const k in rv)if(old.pra[k]!==(j.data.pra||{})[k])delete rv[k]; // edited after review: needs review again
        j.data.owned=old.owned||[];j.data.std=old.std||[];delete j.data.bal;
        { // the 15% first-course code is only valid if the learner really joined under it (refs/<code>/uses/<me>); it cannot be typed into the profile
          const uc=String(j.data.used||'').trim().toUpperCase();
          j.data.used=old.used||(uc&&db.docs['refs/'+uc+'/uses/'+id]?uc:''); }
        // which courses were just finished (all 4 levels passed) for the first time? Email the learner once per course.
        const mailed=(old.mailed||[]).map(Number);j.data.mailed=mailed;
        var fresh=Object.keys(j.data.prog||{}).filter(c=>+j.data.prog[c]>=4&&!(+((old.prog||{})[c])>=4)&&!mailed.includes(+c));
        fresh.forEach(c=>mailed.push(+c));
        // completion dates for certificates are stamped here and kept; whatever the phone sends is ignored
        const doneAt=Object.assign({},old.doneAt);
        for(const c in j.data.prog||{})if(+j.data.prog[c]>=4&&!(+((old.prog||{})[c])>=4)&&!doneAt[c])doneAt[c]=Date.now();
        j.data.doneAt=doneAt;
        db.docs[p]=j.data;save();fresh.forEach(c=>courseDoneMail(id,c));return send(r,200,{ok:1});
      }
    }
    if(j.op==='add'){
      if(p!=='requests')return send(r,403,{error:'Not allowed'});
      if(limited('req:'+id,10))return send(r,429,{error:'Too many requests. Wait a minute.'});
      const k=crypto.randomUUID();db.docs[p+'/'+k]=Object.assign({},j.data,{uid:id});save();return send(r,200,{id:k});
    }
    if(j.op==='list'){
      if(s[0]==='requests'&&(!ADMIN||db.users[id].email!==ADMIN))return send(r,403,{error:'Admin only'});
      if(!['refs','requests'].includes(s[0]))return send(r,403,{error:'Not allowed'});
      const pre=p+'/';
      return send(r,200,{docs:Object.keys(db.docs).filter(k=>k.startsWith(pre)&&!k.slice(pre.length).includes('/')).map(k=>({id:k.slice(pre.length),data:db.docs[k]}))});
    }
  }
  send(r,404,{error:'Not found'});
}

process.on('unhandledRejection',e=>console.error('Unhandled:',e&&e.message||e));
const server=http.createServer((q,r)=>{
  r.setHeader('X-Content-Type-Options','nosniff');
  r.setHeader('X-Frame-Options','SAMEORIGIN');
  r.setHeader('Content-Security-Policy',"frame-ancestors 'self'; object-src 'none'; base-uri 'self'");
  r.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  r.setHeader('Strict-Transport-Security','max-age=31536000');
  if(q.url.startsWith('/api/'))r.setHeader('Cache-Control','no-store');
  if(q.url.startsWith('/api/')){
    const lim=/^\/api\/(avatar\/upload|final\/submit|class\/(msg|post)|homepdf\/post|feed\/post|weekly\/submit|admin\/homepdf\/set)(\?|$)/.test(q.url)?7e6:1e6;
    let b='',big=false;q.on('data',d=>{if(big)return;b+=d;if(b.length>lim){big=true;send(r,413,{error:'Request too large'});q.destroy()}});
    q.on('end',()=>{if(big)return;let j={};try{j=JSON.parse(b||'{}')}catch(e){}if(!j||typeof j!=='object'||Array.isArray(j))j={};try{api(q,r,j)}catch(e){console.error(e);if(!r.headersSent)send(r,500,{error:'Server error'});else r.end()}});return;
  }
  const fm=/^\/f\/([a-f0-9]{24})$/.exec(q.url.split('?')[0]);
  if(fm){const m=db.docs['files/'+fm[1]];
    if(!m||!['avatar','gig'].includes(m.kind)||q.method!=='GET'){r.writeHead(404);return r.end('Not found')}
    return fileLoad(fm[1]).then(b=>{if(!b){r.writeHead(404);return r.end('Not found')}r.writeHead(200,{'Content-Type':m.mime,'Content-Length':b.length,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'});r.end(b)});
  }
  let f;try{f=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end('Bad request')}
  if(f==='/'||f==='/app')f='/index.html';
  if(f.indexOf('\0')>=0){r.writeHead(400);return r.end()}
  const exam=f==='/practice-bank.json';   // exam questions for the Practice tab, shared with the bot
  const p=exam?path.join(__dirname,'bot-pq.json'):path.join(PUB,path.normalize(f));
  if(!exam&&p!==PUB&&!p.startsWith(PUB+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(p,(e,d)=>{
    if(e){const g=iconFallback(f);if(g){r.writeHead(200,{'Content-Type':'image/png','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'});return r.end(g)}r.writeHead(404);return r.end('Not found')}
    const h={'Content-Type':types[path.extname(p)]||'application/octet-stream','X-Content-Type-Options':'nosniff'};
    const b=path.basename(p);if(b==='sw.js'||b==='manifest.webmanifest'||b==='admin.webmanifest'||b==='index.html'){h['Cache-Control']='no-cache';if(b==='sw.js')h['Service-Worker-Allowed']='/'}
    /* code files: always check with the server, and answer "not changed" (304) so phones do not download them again */
    if(/\.(html|js|mjs|css|json|webmanifest)$/.test(p)){
      const tag='"'+require('crypto').createHash('sha1').update(d).digest('base64')+'"';h['Cache-Control']='no-cache';h.ETag=tag;
      if(String(q.headers['if-none-match']||'').replace(/W\//g,'')===tag){r.writeHead(304,h);return r.end()}
    }
    r.writeHead(200,h);r.end(d);
  });
});
initStore().then(()=>{grandfather();secureSessions()}).then(()=>server.listen(PORT,process.env.HOST||(process.env.PORT&&process.env.NODE_ENV!=='test'?'0.0.0.0':'127.0.0.1'),()=>console.log('learnOVA running on port '+PORT))).catch(()=>process.exit(1));
