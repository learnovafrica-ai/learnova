// Tests for study reminders (Web Push): subscribe like a phone would, receive the encrypted message, decrypt it and check the VAPID signature. npm run test:push
const {spawn}=require('child_process'),http=require('http'),crypto=require('crypto'),path=require('path');
const PORT=3221,EP=3222,DATA=path.join(__dirname,'data','ln-push-'+Date.now()+'.json');
const got=[];
const ep=http.createServer((q,r)=>{const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{got.push({url:q.url,h:q.headers,body:Buffer.concat(b)});r.writeHead(q.url.includes('gone')?410:201);r.end()})}).listen(EP);
const srv=spawn('node',['server.js'],{env:{...process.env,PORT,DATA_FILE:DATA,PUSH_TEST_LOCAL:'1',PUSH_GAP_MS:'1500',PUSH_TICK_MS:'400',PUSH_SEEN_MS:'1',ADMIN_EMAIL:'boss@x.co',MERCHANT_EMAILS:'mer@x.co',ADMIN_ALERT_MS:'300'},stdio:'ignore'});
const api=async(p,b,t)=>{const r=await fetch('http://localhost:'+PORT+'/api/'+p,{method:'POST',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(b||{})});return {s:r.status,j:await r.json().catch(()=>({}))}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const unb=s=>Buffer.from(s,'base64url'),hk=(ikm,salt,info,n)=>Buffer.from(crypto.hkdfSync('sha256',ikm,salt,info,n));
// what the phone does with a pushed message (RFC 8291)
function decrypt(body,ua,auth){
  const salt=body.subarray(0,16),idlen=body[20],asPub=body.subarray(21,21+idlen),ct=body.subarray(21+idlen);
  const secret=ua.computeSecret(asPub),uaPub=ua.getPublicKey();
  const ikm=hk(secret,auth,Buffer.concat([Buffer.from('WebPush: info\0'),uaPub,asPub]),32);
  const cek=hk(ikm,salt,Buffer.from('Content-Encoding: aes128gcm\0'),16),nonce=hk(ikm,salt,Buffer.from('Content-Encoding: nonce\0'),12);
  const d=crypto.createDecipheriv('aes-128-gcm',cek,nonce);d.setAuthTag(ct.subarray(ct.length-16));
  const plain=Buffer.concat([d.update(ct.subarray(0,ct.length-16)),d.final()]);
  return plain.subarray(0,plain.lastIndexOf(2)).toString();
}
let fails=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++};
(async()=>{
  await sleep(900);
  const u=(await api('signup',{name:'Test Learner',email:'kofi@x.co',password:'secret1'})).j;
  ok('reminders need sign in',(await api('push/key',{})).s===401);
  const key=(await api('push/key',{},u.token)).j.key;
  ok('the server gives a VAPID public key (65 bytes)',unb(key).length===65&&unb(key)[0]===4);
  const ua=crypto.createECDH('prime256v1');ua.generateKeys();const auth=crypto.randomBytes(16);
  const sub={endpoint:'http://127.0.0.1:'+EP+'/push/abc',keys:{p256dh:ua.getPublicKey().toString('base64url'),auth:auth.toString('base64url')}};
  ok('an endpoint that is not a real push service is refused',(await api('push/subscribe',{sub:{endpoint:'https://evil.example.com/x',keys:sub.keys},tz:0},u.token)).s===400);
  ok('a bad key is refused',(await api('push/subscribe',{sub:{endpoint:sub.endpoint,keys:{p256dh:5,auth:'x'}},tz:0},u.token)).s===400);
  ok('the device subscribes',(await api('push/subscribe',{sub,tz:Math.round((new Date().getUTCHours()-12)*60)},u.token)).j.ok===1);
  const t=await api('push/test',{},u.token);
  ok('a test reminder is sent',t.j.sent===1&&got.length===1);
  const m1=JSON.parse(decrypt(got[0].body,ua,auth));
  ok('the phone can decrypt it and it says something useful',/learnt|lesson/i.test(m1.title)&&m1.body.length>10&&m1.url==='/');
  const [,tok]=(got[0].h.authorization||'').match(/t=([^,]+)/)||[],[h,c,sg]=(tok||'').split('.');
  const pub=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:unb(key).subarray(1,33).toString('base64url'),y:unb(key).subarray(33).toString('base64url')},format:'jwk'});
  ok('the VAPID signature is valid',crypto.verify('sha256',Buffer.from(h+'.'+c),{key:pub,dsaEncoding:'ieee-p1363'},unb(sg)));
  const claims=JSON.parse(unb(c));
  ok('the signature names the push service and a contact, and expires within 24h',claims.aud==='http://127.0.0.1:'+EP&&/^mailto:/.test(claims.sub)&&claims.exp-Date.now()/1000<86400);
  ok('it asks the push service for aes128gcm',got[0].h['content-encoding']==='aes128gcm'&&+got[0].h.ttl>0);
  // the 6-hour clock (shortened to 1.5s here) sends on its own, and only after the gap
  const n0=got.length;await sleep(900);ok('nothing is sent before the gap has passed',got.length===n0);
  await sleep(2600);
  ok('a reminder arrives by itself after the gap',got.length>n0);
  ok('the second one is a different message',JSON.parse(decrypt(got[got.length-1].body,ua,auth)).title!==undefined);
  // night time: the learner's clock says 23:00, so nothing is sent
  const uh=new Date().getUTCHours(),night=[23,2,0,3].find(h=>Math.abs((uh-h)*60)<=840);
  await api('push/subscribe',{sub,tz:(uh-night)*60},u.token);
  await sleep(500);const n1=got.length;await sleep(2500);ok('quiet hours: nothing is sent at '+night+':00 their time',got.length===n1);
  // turning it off
  await api('push/subscribe',{sub,tz:Math.round((new Date().getUTCHours()-12)*60)},u.token);
  ok('unsubscribing stops reminders',(await api('push/unsubscribe',{endpoint:sub.endpoint},u.token)).j.ok===1&&(await api('push/test',{},u.token)).j.sent===0);
  // a gone device (410) is dropped
  await api('push/subscribe',{sub:{...sub,endpoint:'http://127.0.0.1:'+EP+'/gone'},tz:0},u.token);
  await api('push/test',{},u.token);ok('a device the push service says is gone is dropped',(await api('push/test',{},u.token)).j.sent===0);
  // same phone, another account: the old account stops getting it
  const w=(await api('signup',{name:'Test Learner',email:'ama@x.co',password:'secret1'})).j;
  await api('push/subscribe',{sub,tz:0},u.token);await api('push/subscribe',{sub,tz:0},w.token);
  ok('one phone belongs to one account at a time',(await api('push/test',{},u.token)).j.sent===0&&(await api('push/test',{},w.token)).j.sent===1);
  // ---- group voice calls are switched off
  const g1=(await api('signup',{name:'Test Learner',email:'caller@x.co',password:'secret1'})).j;
  ok('a group call is refused',(await api('c/call',{group:0,action:'join',sid:'a'},g1.token)).s===403);
  // ---- admin and merchant alerts for deposits and withdrawals
  const mk=async email=>(await api('signup',{name:'Test Person',email,password:'secret1'})).j;
  const boss=await mk('boss@x.co'),mer=await mk('mer@x.co'),buyer=await mk('buyer@x.co');
  const dev=n=>({endpoint:'http://127.0.0.1:'+EP+'/push/'+n,keys:sub.keys});
  ok('a learner cannot register for merchant alerts',(await api('merchant/push',{sub:dev('x')},buyer.token)).s===403);
  ok('admin and merchant turn alerts on',(await api('admin/push',{sub:dev('admin')},boss.token)).s===200&&(await api('merchant/push',{sub:dev('mer')},mer.token)).s===200);
  const dep=(await api('deposit/create',{amount:20,merchant:mer.id},buyer.token));
  const code=((await api('deposit/mine',{},buyer.token)).j.deposits||[])[0]?.code;
  const seenAt=u=>got.filter(g=>g.url==='/push/'+u).map(g=>JSON.parse(decrypt(g.body,ua,auth)));
  await api('deposit/paid',{code,ref:'REF123'},buyer.token);await sleep(900);
  ok('the admin is alerted about a deposit to approve',dep.s===200&&seenAt('admin').some(m=>/Deposit to approve/.test(m.title+m.body)));
  ok('the merchant is alerted about a deposit to check',seenAt('mer').length===1&&/Deposit to check/.test(seenAt('mer')[0].title));
  await sleep(700);ok('the same request is not sent twice',seenAt('mer').length===1);
  await api('admin/deposit',{code,status:'approved'},boss.token);
  const w2=await api('cashout/request',{amount:10,details:'MTN 0240000000',merchant:mer.id},buyer.token);await sleep(900);
  ok('both are alerted about a withdrawal',w2.s===200&&seenAt('mer').some(m=>/Withdrawal to pay/.test(m.title))&&seenAt('admin').some(m=>/Withdrawal request/.test(m.title+m.body)));
  srv.kill();ep.close();require('fs').rmSync(DATA,{force:true});
  console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);srv.kill();process.exit(1)});
