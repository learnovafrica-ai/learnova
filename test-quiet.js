// Tests for the noise check while reading (fake microphone). npm run test:quiet
let amp=0.0005,mode='ok',store={},handlers=[],said=[],spoke=[],dispatched=0,paused=0;
const btn={textContent:'Start reading',closest:s=>btn,dispatchEvent(ev){dispatched++;return true}};
global.window={addEventListener:(t,h,c)=>handlers.push(h),bubble:t=>said.push(t),speak:t=>spoke.push(t),robo(){},toast(){},ST:{noise:true}};
global.window.AudioContext=function(){this.state='running';this.createAnalyser=()=>({fftSize:0,getFloatTimeDomainData:b=>b.fill(amp)});this.createMediaStreamSource=()=>({connect(){}});this.close=()=>{}};
global.document={getElementById:()=>null,querySelector:()=>null};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>mode==='deny'?Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'})):Promise.resolve({getTracks:()=>[{stop(){}}]})}}});
global.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]};
global.MouseEvent=class{constructor(t,o){this.type=t}};
global.AudioContext=window.AudioContext;
require(''+__dirname+'/public/quiet-check.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=()=>{const e={target:btn,stopped:false,stopPropagation(){this.stopped=true},preventDefault(){}};handlers[0](e);return e};
let fails=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)fails++};
(async()=>{
  const Q=window.LNQuiet;
  ok('quiet room is not noisy',!Q.judge(Array(20).fill(-60)).noisy);
  ok('a loud room is noisy',Q.judge(Array(20).fill(-30)).noisy);
  ok('one short bang is not noisy',!Q.judge([...Array(18).fill(-60),-20,-20]).noisy);
  ok('mostly loud with a few gaps is noisy',Q.judge([...Array(5).fill(-60),...Array(15).fill(-35)]).noisy);
  ok('the message says what you asked for',/busy or the place is too noisy/.test(Q.message)&&/quiet place/.test(Q.message)&&/here anytime/.test(Q.message));
  // quiet room: holds the tap, listens, then reads
  amp=0.0005;let e=click();ok('the tap is held while the bot listens',e.stopped&&dispatched===0);
  await sleep(2700);ok('quiet room: reading then starts',dispatched===1&&spoke.length===0);
  // noisy room
  amp=0.05;e=click();await sleep(2700);
  ok('noisy room: reading does not start',dispatched===1);
  ok('noisy room: the bot says it, aloud and in a bubble',spoke.length===1&&spoke[0]===Q.message&&said.includes(Q.message));
  e=click();ok('tapping Start again reads anyway',!e.stopped);
  // microphone denied
  store={};handlers.length=0;
  // fresh module state
  delete require.cache[require.resolve(''+__dirname+'/public/quiet-check.js')];require(''+__dirname+'/public/quiet-check.js');
  mode='deny';e=click();await sleep(400);
  ok('mic denied: it just reads, and remembers not to ask again',dispatched===2&&store.ln_noise_denied==='1');
  e=click();ok('after a denial the check is skipped',!e.stopped);
  window.ST.noise=false;store={};mode='ok';e=click();ok('turned off in Settings: skipped',!e.stopped);
  console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})();
