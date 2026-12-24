/* "Add cash from" / "Cash out to" sheet, and the saved mobile money number. */
(function(){
var css=document.createElement('style');
css.textContent='.pc{position:fixed;inset:0;z-index:1400;background:#000a;display:flex;align-items:flex-end;justify-content:center}'+
'.pc-box{width:100%;max-width:520px;box-sizing:border-box;background:var(--pop);color:var(--text);border-radius:30px 30px 0 0;padding:24px 18px calc(22px + env(safe-area-inset-bottom))}'+
'.pc button{font:inherit;color:inherit;border:0;cursor:pointer}.pc button:focus-visible{outline:3px solid var(--orange)}'+
'.pc-h{display:flex;justify-content:space-between;align-items:center}.pc-h h2{margin:0;font-size:20px}.pc-x{width:42px;height:42px;border-radius:50%;background:var(--c2);font-size:24px!important}'+
'.pc-o{width:100%;display:flex;align-items:center;gap:18px;text-align:left;margin-top:14px;padding:18px;border-radius:22px;background:var(--c2)}.pc-o[disabled]{opacity:.55;cursor:default}'+
'.pc-o svg{flex:none;width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:2}.pc-o b{font-size:17px;margin-right:8px}.pc-o small{display:block;margin-top:5px;color:var(--mute);font-size:14px;line-height:1.4}'+
'.pc-t{display:inline-block;font-size:12px;font-weight:700;color:var(--orange);background:var(--card);border-radius:999px;padding:3px 10px}';
document.head.appendChild(css);
var ARROWS='<svg viewBox="0 0 24 24"><path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/></svg>',CARD='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/></svg>';
function opt(icon,title,tag,text,off){return '<button type="button" class="pc-o"'+(off?' disabled':' data-ok="1"')+'>'+icon+'<span><b>'+title+'</b><span class="pc-t">'+tag+'</span><small>'+text+'</small></span></button>'}
window.PayChoose=function(kind){
  if(window.LNTOUR)return;
  var old=document.querySelector('.pc');if(old)old.remove();
  var dep=kind==='deposit',title=dep?'Add cash from':'Cash out to',o=document.createElement('div');
  o.className='pc';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',title);
  o.innerHTML='<div class="pc-box"><div class="pc-h"><h2>'+title+'</h2><button type="button" class="pc-x" aria-label="Close">&times;</button></div>'+
    (dep?opt(ARROWS,'Agent Deposit','~5 min','Deposit by MoMo through a learnOVA merchant.'):opt(ARROWS,'Mobile Money','Via merchant','A learnOVA merchant pays your mobile money number.'))+
    opt(CARD,'Paystack','Coming soon',dep?'Pay online with Paystack.':'Cash out with Paystack.',true)+'</div>';
  document.body.appendChild(o);
  o.addEventListener('click',function(e){
    if(e.target.closest('[data-ok]'))o.remove();
    else if(e.target===o||e.target.closest('.pc-x')){o.remove();go('home')}
  });
  o.querySelector('[data-ok]').focus();
};
var saved=null;
function v(id){var e=document.getElementById(id);return e?e.value.trim():''}
window.momoForm=function(){return '<h3>Your mobile money number</h3><div id="mmcard" aria-live="polite"></div><select id="mmw" class="fld" aria-label="Network"><option value="">Choose network</option><option>MTN</option><option>Telecel</option><option>AirtelTigo</option></select><input id="mmn" class="fld" type="tel" inputmode="tel" placeholder="Mobile money number" aria-label="Mobile money number"><input id="mma" class="fld" placeholder="Name on the account" aria-label="Name on the account"><button type="button" class="chip" data-momo="1">Save number</button>'};
/* Official logo files go in public/img/networks/. Until then the first letter shows. */
function card(m){var c=document.getElementById('mmcard');if(!c)return;c.textContent='';
  var r=document.createElement('div'),badge=document.createElement('span'),t=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),img=new Image();
  r.className='row';r.style.cssText='display:flex;align-items:center;gap:12px;margin-bottom:8px';
  badge.style.cssText='width:46px;height:46px;flex:none;border-radius:12px;background:var(--c2);display:grid;place-items:center;font-weight:800;font-size:20px;overflow:hidden';
  badge.textContent=m.network.charAt(0);img.alt=m.network+' logo';img.style.cssText='width:100%;height:100%;object-fit:contain';
  img.onload=function(){badge.textContent='';badge.appendChild(img)};img.src='img/networks/'+m.network.toLowerCase()+'.png';
  b.textContent=m.number;s.textContent=m.network+', '+m.name;s.style.display='block';t.append(b,s);r.append(badge,t);c.appendChild(r)}
function fill(){var m=saved;if(!m||!document.getElementById('mmn'))return;card(m);document.getElementById('mmw').value=m.network;document.getElementById('mmn').value=m.number;document.getElementById('mma').value=m.name}
window.momoLoad=function(){wapi('/api/momo').then(function(d){saved=d.momo;fill()}).catch(function(e){toast(e.message)})};
window.momoDetails=function(){var n=v('mmn'),a=v('mma'),w=v('mmw');return n&&a&&w?w+' MoMo '+n+', '+a:''};
document.addEventListener('click',function(e){if(!e.target.closest('[data-momo]'))return;
  wapi('/api/momo',{save:1,network:v('mmw'),number:v('mmn'),name:v('mma')}).then(function(d){saved=d.momo;fill();toast('Mobile money number saved')}).catch(function(x){toast(x.message)})});
})();
