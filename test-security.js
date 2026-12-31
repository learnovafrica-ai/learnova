// Security checks: node test-security.js (starts its own server on port 3300 with throwaway data).
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const PORT=3300,DATA=path.join(require('os').tmpdir(),'ln-sec-'+Date.now()+'.json');
const srv=spawn('node',['server.js'],{cwd:__dirname,env:{...process.env,PORT,DATA_FILE:DATA,RESEND_API_KEY:'',SUPABASE_URL:'',NODE_ENV:'test'},stdio:'ignore'});
const api=async(p,b,t)=>{const r=await fetch('http://127.0.0.1:'+PORT+'/api/'+p,{method:'POST',headers:{authorization:'Bearer '+(t||'')},body:JSON.stringify(b||{})});return {s:r.status,j:await r.json(),h:r.headers}};
let fails=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++};
(async()=>{
  await new Promise(r=>setTimeout(r,900));
  const mk=async e=>(await api('signup',{name:'Test Person',email:e,password:'secret1'})).j;
  const a=await mk('a@x.co'),b=await mk('b@x.co'),c=await mk('c@x.co');
  const db=(o,p,d,u)=>api('db',{op:o,path:p,data:d},u.token);
  ok('cannot read another profile',(await db('get','data/users/'+a.id+'/profile',null,b)).s===403);
  ok('cannot write outside own profile',(await db('set','data/anything',{x:1},b)).s===403);
  ok('own profile still saves',(await db('set','data/users/'+b.id+'/profile',{name:'B'},b)).s===200);
  await db('set','codes/LN-AAAAAA',{owner:a.id},a);await db('set','codes/LN-BBBBBB',{owner:b.id},b);
  ok('first friend code works',(await db('set','refs/LN-AAAAAA/uses/'+c.id,{},c)).s===200);
  ok('second friend code is refused',(await db('set','refs/LN-BBBBBB/uses/'+c.id,{},c)).s===403);
  ok('cannot list another person\'s referrals',(await db('list','refs/LN-AAAAAA/uses',null,b)).s===403);
  const h=(await api('wallet',{},a.token)).h;
  ok('security headers are sent',h.get('x-frame-options')==='SAMEORIGIN'&&!!h.get('strict-transport-security'));
  await new Promise(r=>setTimeout(r,500));
  ok('sign-in tokens are not stored in readable form',!fs.readFileSync(DATA,'utf8').includes(a.token));
  await api('logout',{},a.token);
  ok('sign out ends the session',(await api('wallet',{},a.token)).s===401);
  for(let i=0;i<8;i++)await api('login',{email:'b@x.co',password:'wrongpass'});
  ok('password guessing is blocked',(await api('login',{email:'b@x.co',password:'secret1'})).s===429);
  srv.kill();fs.rmSync(DATA,{force:true});console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})();
