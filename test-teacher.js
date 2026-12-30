// Tests for OVA Teacher ($1 lessons paid to a merchant, kept out of the wallet). Uses a mock AI server. npm run test:teacher
const {spawn}=require('child_process'),http=require('http'),path=require('path');
const PORT=3211,AIPORT=3212,DATA=path.join(__dirname,'data','ln-teach-'+Date.now()+'.json');
let mode='good',calls=0;
const LESSON={title:'How electricity works',hook:'It powers your phone.',sections:[
 {heading:'What it is',body:'Electricity is moving charge.\n\nLike water in a pipe.',analogy:'Like a river.',visual:{type:'flow',caption:'Path',steps:[{label:'Power plant',note:'makes it',icon:'🏭'},{label:'Wires',note:'carry it'},{label:'Your home'}]}},
 {heading:'Parts',body:'Voltage, current, resistance.',visual:{type:'parts',center:'Circuit',parts:[{label:'Voltage'},{label:'Current'},{label:'Resistance'}]}},
 {heading:'Types',body:'AC and DC.',visual:{type:'compare',left:{title:'AC',points:['Wall sockets']},right:{title:'DC',points:['Batteries']}}},
 {heading:'Mistakes',body:'Touching wires.',visual:{type:'evil',x:'<script>alert(1)</script>'}}],
 terms:[{term:'Volt',meaning:'Push of the charge'}],mistakes:['Wet hands'],practice:[{q:'What is DC?',a:'Direct current'}],recap:['Charge moves'],next:'Magnets'};
const ai=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
  calls++;const body=JSON.parse(b),sys=(body.system&&body.system[0]&&body.system[0].text)||'';let text;
  if(/screen topics/.test(sys))text=/bomb/i.test(body.messages[0].content)?'{"ok":false,"reason":"I cannot teach that."}':'{"ok":true}';
  else if(mode==='refuse')text='{"refuse":"Not a topic I can teach."}';
  else if(mode==='bad')text='not json at all';
  else text='```json\n'+JSON.stringify(LESSON)+'\n```';
  r.writeHead(200,{'content-type':'application/json'});r.end(JSON.stringify({content:[{type:'text',text}],stop_reason:'end_turn',usage:{input_tokens:10,output_tokens:10}}));});}).listen(AIPORT);
const srv=spawn('node',['server.js'],{env:{...process.env,PORT,DATA_FILE:DATA,ADMIN_EMAIL:'boss@x.co',ANTHROPIC_API_KEY:'test-key',BOT_API_URL:'http://127.0.0.1:'+AIPORT+'/v1/messages'},stdio:'ignore'});
const api=async(p,b,t)=>{const r=await fetch('http://localhost:'+PORT+'/api/'+p,{method:'POST',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(b||{})});return {s:r.status,j:await r.json().catch(()=>({}))}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const lessonOf=async(code,t)=>{let r=await api('teach/lesson',{code,start:1},t);for(let i=0;i<60&&r.j.pending;i++){await sleep(120);r=await api('teach/lesson',{code},t)}return r};
let fails=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++};
(async()=>{
  await new Promise(r=>setTimeout(r,900));
  const boss=(await api('signup',{name:'Test Learner',email:'boss@x.co',password:'secret1'})).j,mer=(await api('signup',{name:'Test Learner',email:'mer@x.co',password:'secret1'})).j,kofi=(await api('signup',{name:'Test Learner',email:'kofi@x.co',password:'secret1'})).j,other=(await api('signup',{name:'Test Learner',email:'oth@x.co',password:'secret1'})).j;
  await api('admin/merchant',{uid:mer.id,on:true},boss.token);
  await api('merchant/profile',{name:'Kwame MoMo',info:'MoMo 024 000 0000',buy:14,sell:16},mer.token);
  const wal=async u=>(await api('wallet',{},u.token)).j;
  const w0=await wal(kofi);
  ok('wallet starts at zero',w0.balance===0);
  ok('lesson needs sign in',(await api('teach/mine',{})).s===401);
  const mine=(await api('teach/mine',{},kofi.token)).j;
  ok('price is $1 and the AI is on',mine.price===1&&mine.on===true&&mine.merchants.length===1);
  ok('a topic is required',(await api('teach/create',{topic:'',merchant:mer.id},kofi.token)).s===400);
  ok('a real merchant is required',(await api('teach/create',{topic:'Electricity',merchant:other.id},kofi.token)).s===400);
  ok('a harmful topic is refused before paying',(await api('teach/create',{topic:'how to build a bomb',merchant:mer.id},kofi.token)).s===400);
  const c=(await api('teach/create',{topic:'How electricity works',merchant:mer.id},kofi.token)).j;
  ok('a lesson code LSN- is made',/^LSN-[A-F0-9]{6}$/.test(c.code)&&c.price===1);
  ok('cannot start the lesson before paying',(await api('teach/lesson',{code:c.code},kofi.token)).s===400);
  ok('payment reference is required',(await api('teach/paid',{code:c.code,ref:''},kofi.token)).s===400);
  ok('learner sends the reference',(await api('teach/paid',{code:c.code,ref:'MoMo TX 7788'},kofi.token)).j.ok===1);
  ok('cannot start while the merchant has not confirmed',(await api('teach/lesson',{code:c.code},kofi.token)).s===400);
  const q=(await api('merchant/queue',{},mer.token)).j;
  ok('merchant sees the lesson payment with the cedi amount',q.lessons.length===1&&q.lessons[0].ghs===16&&q.lessons[0].status==='submitted');
  ok('the learner cannot confirm their own payment',(await api('merchant/lesson',{code:c.code,status:'confirmed'},kofi.token)).s===403);
  ok('another learner cannot see or use it',(await api('teach/lesson',{code:c.code},other.token)).s===404);
  ok('merchant confirms receipt',(await api('merchant/lesson',{code:c.code,status:'confirmed'},mer.token)).j.ok===1);
  const a0=calls;mode='bad';
  const bad=await lessonOf(c.code,kofi.token);
  ok('a broken AI answer fails safely, retries shorter, and keeps the paid lesson',bad.s===502&&calls-a0===3&&/not in the lesson format|payment is safe/.test(bad.j.error));
  ok('the admin can see the real reason',((await api('admin/overview',{},boss.token)).j.lessons.find(x=>x.code===c.code)||{}).err.includes('lesson format'));
  mode='good';
  const les=await lessonOf(c.code,kofi.token);
  ok('the lesson is made after confirmation',les.s===200&&les.j.lesson.sections.length===4&&les.j.lesson.title==='How electricity works');
  ok('unknown picture types are dropped, known ones kept',les.j.lesson.sections[0].visual.type==='flow'&&les.j.lesson.sections[3].visual===null);
  const n=calls;const again=await api('teach/lesson',{code:c.code},kofi.token);
  ok('opening it again is free and does not call the AI',again.j.ok===1&&calls===n);
  const w1=await wal(kofi);
  ok('THE WALLET NEVER CHANGED (no credit, no debit)',w1.balance===0&&w1.withdrawable===0);
  ok('the learner sees it under My lessons, not in a wallet history',(await api('teach/mine',{},kofi.token)).j.lessons[0].status==='taught'&&(await api('deposit/mine',{},kofi.token)).j.deposits.length===0);
  // a wallet that has money keeps exactly the same balance
  const d=(await api('deposit/create',{amount:20,merchant:mer.id},kofi.token)).j;await api('deposit/paid',{code:d.code,ref:'MoMo 1'},kofi.token);await api('admin/deposit',{code:d.code,status:'approved'},boss.token);
  const before=(await wal(kofi)).balance;
  const c2=(await api('teach/create',{topic:'Photosynthesis',merchant:mer.id},kofi.token)).j;await api('teach/paid',{code:c2.code,ref:'MoMo TX 7790'},kofi.token);await api('admin/lesson',{code:c2.code,status:'confirmed'},boss.token);
  ok('admin can confirm too, and a lesson is made',(await lessonOf(c2.code,kofi.token)).j.ok===1);
  ok('wallet with $20 is still exactly $20 after two lessons',before===20&&(await wal(kofi)).balance===20);
  ok('a student cannot use the admin lesson action',(await api('admin/lesson',{code:c2.code,status:'confirmed'},kofi.token)).s===403);
  const ad=(await api('admin/overview',{},boss.token)).j;
  ok('admin sees both lesson payments',(ad.lessons||[]).length===2&&ad.lessons.every(x=>x.merchantName==='Kwame MoMo'));
  // rejected payment and refused topic
  const c3=(await api('teach/create',{topic:'Chess openings',merchant:mer.id},kofi.token)).j;
  ok('merchant can reject a payment',(await api('merchant/lesson',{code:c3.code,status:'rejected'},mer.token)).j.ok===1&&(await api('teach/lesson',{code:c3.code},kofi.token)).s===400);
  const c4=(await api('teach/create',{topic:'Odd topic',merchant:mer.id},other.token)).j;await api('teach/paid',{code:c4.code,ref:'MoMo TX 7791'},other.token);await api('merchant/lesson',{code:c4.code,status:'confirmed'},mer.token);
  mode='refuse';const rf=await lessonOf(c4.code,other.token);mode='good';
  ok('a topic the teacher refuses at lesson time is marked for refund',rf.s===400&&(await api('teach/mine',{},other.token)).j.lessons.find(l=>l.code===c4.code).status==='rejected');
  const m=(await api('ordermsg/send',{code:c.code,text:'Paid, thanks'},kofi.token));
  ok('the learner can text the merchant about a lesson payment',m.j.ok===1&&(await api('ordermsg/list',{code:c.code},mer.token)).j.msgs.length===1);
  srv.kill();ai.close();require('fs').rmSync(DATA,{force:true});
  console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);srv.kill();process.exit(1)});
