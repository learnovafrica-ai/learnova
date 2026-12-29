/* Interactive catalog and cart. Ownership and wallet charges remain server-authoritative. */
(function(){
'use strict';
var mode='all',view='grid',pending=false,lastBought=[];
var E=esc2;
function money(n){return window.money(n)}
function has(id){return owned.indexOf(id)>-1}
function progress(id){return Math.min(100,Math.max(0,(prog[id]||0)*25))}
function cartIds(){return cart.map(function(k){return Number(k.split(':')[0])})}
function walletBalance(){return window.LNAPI?Number(EARN||0):Number(bal||0)}
function tag(text,cls){return '<span class="ui-tag '+(cls||'')+'">'+E(text)+'</span>'}
function prepare(){
 if($('catalog-tools'))return;
 var tools=document.createElement('div');tools.id='catalog-tools';tools.className='catalog-tools';
 tools.innerHTML='<div class="catalog-scope" role="group" aria-label="Course library filter"><button data-scope="all" aria-pressed="true">Explore all</button><button data-scope="owned" aria-pressed="false">My learning <span id="owned-count">0</span></button></div><button class="catalog-cart" data-go="mine">Your cart <span id="ui-cart-count">0</span> ↗</button><div class="catalog-bottom"><p id="catalog-count" role="status"></p><div class="catalog-layout" role="group" aria-label="Course layout"><button data-layout="grid" aria-pressed="true" aria-label="Grid view">▦</button><button data-layout="list" aria-pressed="false" aria-label="List view">☰</button></div></div>';
 $('clist').before(tools);
 var banner=document.createElement('div');banner.id='purchase-banner';banner.className='purchase-banner';banner.hidden=true;banner.setAttribute('role','status');tools.before(banner);
 $('clist').setAttribute('aria-label','Course catalog');
 var mine=$('mine');mine.classList.add('ui-cart-page');
 var cartBox=document.createElement('div');cartBox.className='cart-layout';$('cart').before(cartBox);cartBox.append($('cart'));
 var summary=document.createElement('aside');summary.className='cart-summary';summary.setAttribute('aria-label','Order summary');
 summary.innerHTML='<span class="eyebrow">YOUR NEXT CHAPTER</span><h2>Order summary</h2><div id="cart-breakdown"></div><div class="summary-total"><b>Total today</b><b id="total">$0.00</b></div><p class="wallet-note" id="wallet-note"></p>';
 var duplicate=mine.querySelectorAll('#total');if(duplicate.length)duplicate[0].parentElement.remove();
 summary.append($('checkout'));summary.append($('cardpay'));summary.insertAdjacentHTML('beforeend','<p class="secure-note">Wallet checkout · All 4 levels included<br>Your learning progress stays in your account.</p><button class="cart-browse" data-go="courses">← Keep exploring</button>');
 cartBox.append(summary);
}
function instagram(){var x=$('igfollow');if(!x||x.classList.contains('ig-spotlight'))return;x.classList.add('ig-spotlight');
 var icon=document.createElement('span');icon.className='ig-icon';icon.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="5" width="22" height="22" rx="7"/><circle cx="16" cy="16" r="5"/><circle cx="23" cy="9" r="1" fill="currentColor" stroke="none"/></svg>';x.prepend(icon);
 var text=x.querySelector('div');text.classList.add('ig-copy');text.querySelector('b').textContent='Your learning goes beyond the app.';
 var eyebrow=document.createElement('span');eyebrow.className='eyebrow';eyebrow.textContent='THE LEARNOVA COMMUNITY';text.prepend(eyebrow);
 text.querySelector('small').textContent='Fresh tips and inspiration, every day.';
 var a=$('iglink');a.textContent='Follow on Instagram ↗';a.setAttribute('aria-label','Follow learnOVA Africa on Instagram (opens in a new tab)');
}
var oldHome=drawHome;drawHome=function(){oldHome();instagram()};
function courseCard(c){
 var bought=has(c.id),inCart=cartIds().indexOf(c.id)>-1,l=lv[c.id]||0,pc=progress(c.id),p=ctab==='std'?stdPrice(c):price(c,l),isStd=(window.STD||[]).indexOf(c.id)>-1,key=c.id+(ctab==='std'?':s':':0');
 inCart=cart.indexOf(key)>-1;
 var label=bought?'Purchased':inCart?'In your cart':'4 levels included';
 var info=(D[c.id]&&D[c.id][l]||[]).filter(function(t){return t[0]!=='@'&&!t.includes('|')}).slice(0,3).map(function(t){return t.split(':')[0]});
 return '<article class="course ui-course'+(bought?' is-owned':'')+(inCart?' is-cart':'')+'" data-course-id="'+c.id+'"><div class="course-art">'+cover(c,'')+'<div class="course-art-label">'+tag(c.c)+' '+tag(label,bought?'owned':inCart?'queued':'')+'</div></div><div class="cb"><h3>'+E(c.t)+'</h3><p class="course-caption">'+E(c.m)+'</p>'+(bought?'<div class="course-progress"><span>'+ (pc===100?'Course complete':pc+'% complete')+'</span><span>'+Math.min(4,prog[c.id]||0)+' / 4 levels</span><div role="progressbar" aria-label="'+E(c.t)+' progress" aria-valuenow="'+pc+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pc+'%"></i></div></div><p class="course-nudge">'+(pc>=100?'You did it! Get your certificate 🎓':pc>=50?'Past halfway. Finish strong 💪':pc>0?'Great start. Keep your streak going 🔥':'Your course is ready. Take the first step today 🚀')+'</p>':'<p class="course-promise">Learn at your pace · Practical activities</p>')+'<div class="steps2" role="group" aria-label="'+E(c.t)+' level preview">'+LV.map(function(n,i){return '<button class="lvl'+(i===l?' on':'')+'" data-lv="'+c.id+':'+i+'" aria-pressed="'+(i===l)+'">'+E(n)+'</button>'}).join('')+'</div><details class="course-preview"><summary>Peek inside · Level '+(l+1)+'</summary><p>'+E(LD[l])+'</p><ul>'+info.map(function(t){return '<li>'+E(t)+'</li>'}).join('')+'</ul><small>All four levels are included in one purchase.</small></details><div class="buy'+(bought?' buy-owned':'')+'"><div class="price">'+(bought?'<span class="access-price">Yours to learn</span>':money(p)+'<small>one-time purchase</small>')+'</div>'+(bought?'<button class="mini'+(pc?' go':' start')+'" data-open="'+c.id+'">'+(pc===100?'Certificate ↗':pc?'Continue →':'Start learning →')+'</button>':'<button class="mini'+(inCart?' added':'')+'" data-add="'+key+'" aria-pressed="'+inCart+'"'+(pending?' disabled':'')+'>'+(inCart?'✓ In cart':'＋ Add to cart')+'</button>')+(bought&&isStd&&ctab!=='std'?'<button class="mini" data-up="'+c.id+'">Add Builder mode · '+money(c.p-stdPrice(c))+'</button>':'')+'</div></div></article>';
}
prepare();
drawCourses=function(){
 Array.from($('ctabs').children).forEach(function(b){var on=b.dataset.ct===ctab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 var note=$('cnote');note.hidden=ctab!=='paid';
 var free=ctab==='free';$('chips').style.display=free?'none':'';$('csearch').style.display=free?'none':'';
 $('catalog-tools').querySelector('.catalog-scope').hidden=free;
 $('owned-count').textContent=owned.length;$('ui-cart-count').textContent=cart.length;
 document.querySelectorAll('[data-scope]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.scope===mode)});
 document.querySelectorAll('[data-layout]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.layout===view)});
 $('clist').classList.toggle('catalog-list',view==='list');
 if(free){$('clist').innerHTML=freeCards();$('catalog-count').textContent=FREE.length+' free courses · Start learning today';return}
 var list=courses.filter(function(c){return (mode==='owned'?has(c.id):GONE.indexOf(c.id)<0)&&(cat==='All'||c.c===cat)&&(!qs||c.t.toLowerCase().includes(qs))});
 // The saved ownership array is chronological: its newest entry always ranks first.
 list.sort(function(a,b){var ao=owned.indexOf(a.id),bo=owned.indexOf(b.id);if(ao>-1||bo>-1)return (bo>-1?bo+1:0)-(ao>-1?ao+1:0);var ac=cart.indexOf(a.id+':0'),bc=cart.indexOf(b.id+':0');return (bc>-1?bc+1:0)-(ac>-1?ac+1:0)});
 $('catalog-count').textContent=list.length+' course'+(list.length===1?'':'s')+' · '+(mode==='owned'?'Your learning library':'Purchased courses always appear first');
 $('clist').innerHTML=list.length?list.map(courseCard).join(''):'<div class="catalog-empty"><span aria-hidden="true">⌕</span><h2>'+(mode==='owned'&&!owned.length?'Your next chapter starts here':'No matching courses')+'</h2><p>'+(mode==='owned'&&!owned.length?'Explore the catalog and choose a skill to build.':'Try a different search or clear your filters.')+'</p><button class="btn" data-reset-catalog="1">Explore all courses</button></div>';
};
drawCart=function(){
 cart=cart.filter(function(k){return !has(+k.split(':')[0])&&GONE.indexOf(+k.split(':')[0])<0&&courses.some(function(c){return c.id===+k.split(':')[0]})});cartBadge();
 var sum=cart.reduce(function(s,k){return s+item(k).p},0),discount=PR&&PR.used&&!owned.length?Math.round(sum*15)/100:0,total=Math.round((sum-discount)*100)/100,balance=walletBalance();
 $('cart').innerHTML=cart.length?'<div class="cart-heading"><h2>Your learning picks</h2><span>'+cart.length+' course'+(cart.length>1?'s':'')+'</span></div>'+cart.slice().reverse().map(function(k){var it=item(k),c=it.c;return '<article class="cart-course"><div class="cart-art">'+cover(c,'')+'</div><div class="cart-course-copy">'+tag(c.c)+'<h3>'+E(c.t)+'</h3><p>All 4 levels · '+E(String(c.m||'').replace(/\s*·\s*4 levels$/,''))+'</p><div class="cart-course-actions"><b>'+money(it.p)+'</b><button data-cart-preview="'+c.id+'">View course ↗</button><button data-cart-remove="'+E(k)+'" aria-label="Remove '+E(c.t)+' from cart"'+(pending?' disabled':'')+'>Remove</button></div><div class="cart-code"><input type="text" data-code-for="'+c.id+'" maxlength="14" placeholder="Unlock code" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Unlock code for '+E(c.t)+'"><button data-redeem="'+c.id+'">Unlock</button></div></div></article>'}).join(''):'<div class="cart-empty"><div aria-hidden="true">✦</div><h2>A new skill is waiting.</h2><p>Your cart is empty. Find a course you love and take the next step.</p><button class="btn" data-go="courses">Explore courses →</button></div>';
 $('cart-breakdown').innerHTML='<div><span>Subtotal ('+cart.length+')</span><b>'+money(sum)+'</b></div>'+(discount?'<div class="discount"><span>Referral saving · 15%</span><b>−'+money(discount)+'</b></div>':'')+'<div><span>Wallet balance</span><b>'+money(balance)+'</b></div>';
 $('total').textContent=money(total);
 $('wallet-note').innerHTML=total>balance?'You need '+money(total-balance)+' more in your wallet. <button data-go="deposit">Add funds ↗</button>':cart.length?'After purchase: '+money(balance-total)+' in your wallet.':'Choose a course to see your total.';
 $('checkout').textContent=pending?'Processing purchase…':cart.length?'Purchase '+cart.length+' course'+(cart.length>1?'s':'')+' · '+money(total):'Add a course to continue';$('checkout').disabled=pending||!cart.length;
 if($('ui-cart-count'))$('ui-cart-count').textContent=cart.length;
};
function reset(){mode='all';cat='All';qs='';ctab='paid';$('csearch').value='';drawChips();drawCourses()}
function success(ids){lastBought=ids;reset();var titles=ids.map(function(id){return cById(id).t});$('purchase-banner').hidden=false;$('purchase-banner').innerHTML='<span class="purchase-check" aria-hidden="true">✓</span><div><b>Welcome to your next chapter!</b><p>'+E(titles.join(' · '))+' '+(ids.length>1?'are':'is')+' ready. Find your newest purchase first below.</p></div><button data-dismiss-purchase="1" aria-label="Dismiss purchase confirmation">×</button>';go('courses');toast('Purchased! Your new course'+(ids.length>1?'s are':' is')+' at the top.');window.scrollTo({top:0,behavior:'smooth'})}
buyReal=function(){
 if(pending)return;var ids=cartIds().filter(function(id){return !has(id)});if(!ids.length){toast('Add a course first');return}
 pending=true;drawCart();drawCourses();
 wapi('/api/buy',{ids:ids,std:stdIds()}).then(function(r){window.STD=r.std;owned=live(r.owned);EARN=r.balance;showBal();cart=cart.filter(function(k){return !has(+k.split(':')[0])});pending=false;drawCart();drawHome();success(ids)}).catch(function(e){pending=false;drawCart();drawCourses();toast(e.message||'Purchase failed. Please try again.')});
};
function redeem(id,btn){
 var input=btn.parentNode.querySelector('input'),code=input.value.trim();if(!code){toast('Type your code first');input.focus();return}
 if(pending)return;if(!window.LNAPI){toast('Sign in to use a code');return}
 btn.disabled=true;
 wapi('/api/redeem',{id:id,code:code}).then(function(r){window.STD=r.std;owned=live(r.owned);cart=cart.filter(function(k){return +k.split(':')[0]!==id});drawCart();drawHome();success([id]);toast('Code accepted. Your course is open.')}).catch(function(e){btn.disabled=false;toast(e.message)});
}
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.codeFor)e.target.parentNode.querySelector('button').click()});
var originalCheckout=$('checkout').onclick;$('checkout').onclick=function(){if(pending)return;if(window.LNAPI){buyReal();return}var before=owned.slice();originalCheckout();var ids=owned.filter(function(id){return before.indexOf(id)<0});if(ids.length)success(ids)};
document.addEventListener('click',function(e){
 var b=e.target.closest('button');if(!b)return;
 if(b.dataset.scope){mode=b.dataset.scope;drawCourses()}
 if(b.dataset.layout){view=b.dataset.layout;drawCourses()}
 if(b.dataset.resetCatalog)reset();
 if(b.dataset.redeem){redeem(+b.dataset.redeem,b);return}
 if(b.dataset.cartRemove){if(pending)return;cart=cart.filter(function(k){return k!==b.dataset.cartRemove});drawCart();drawCourses();toast('Course removed from cart');var focus=$('cart').querySelector('[data-cart-remove]')||$('cart').querySelector('button');if(focus)focus.focus()}
 if(b.dataset.cartPreview){reset();go('courses');var a=$('clist').querySelector('[data-course-id="'+b.dataset.cartPreview+'"]');if(a){a.scrollIntoView({behavior:'smooth',block:'center'});a.querySelector('details').open=true;a.querySelector('summary').focus({preventScroll:true})}}
 if(b.dataset.dismissPurchase)$('purchase-banner').hidden=true;
});
// Prevent cart changes while the server is committing a purchase.
$('clist').addEventListener('click',function(e){if(pending&&e.target.closest('[data-add]')){e.preventDefault();e.stopImmediatePropagation()}},true);
// Keyboard support for existing clickable Home cards.
document.querySelectorAll('#home .row[data-go]').forEach(function(r){r.setAttribute('role','button');r.tabIndex=0;r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();r.click()}})});
$('ctabs').addEventListener('keydown',function(e){if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();var tabs=Array.from(this.querySelectorAll('[role="tab"]')),i=tabs.indexOf(document.activeElement);i=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[i].focus();tabs[i].click()});
instagram();drawCourses();drawCart();window.LN_INTERACTIVE_UI={ready:true};
})();
