/* learnOVA: full module lessons for Premium courses. Adds the long-form lesson to each topic and to the level outline.
   The server sends them only to Premium owners (/api/lessons). Standard courses are not changed. */
(function(){
  var HAVE=["42-0", "42-1", "42-2", "42-3", "41-0", "41-1", "41-2", "41-3", "40-0", "40-1", "40-2", "40-3", "39-0", "39-1", "39-2", "39-3", "38-0", "38-1", "38-2", "38-3", "37-0", "37-1", "37-2", "37-3", "36-0", "36-1", "36-2", "36-3", "35-0", "35-1", "35-2", "35-3", "34-0", "34-1", "34-2", "34-3", "33-0", "33-1", "33-2", "33-3", "32-0", "32-1", "32-2", "32-3", "31-0", "31-1", "31-2", "31-3", "30-0", "30-1", "30-2", "30-3", "29-0", "29-1", "29-2", "29-3", "28-0", "28-1", "28-2", "28-3", "26-0", "26-1", "26-2", "26-3", "25-0", "25-1", "25-2", "25-3", "24-0", "24-1", "24-2", "24-3", "23-0", "23-1", "23-2", "23-3", "27-1", "27-2", "27-3", "21-2", "21-3", "21-0", "21-1", "16-0", "16-1", "16-2", "16-3", "15-0", "15-1", "15-2", "15-3", "19-1", "19-2", "19-3", "19-0", "27-0", "1-0", "1-1", "1-2", "1-3", "2-0", "2-1", "2-2", "2-3", "3-0", "3-1", "3-2", "3-3", "4-0", "4-1", "4-2", "4-3", "5-0", "5-1", "5-2", "5-3", "6-0", "6-1", "6-2", "6-3", "7-0", "7-1", "7-2", "7-3", "8-0", "8-1", "8-2", "8-3", "11-0", "11-1", "11-2", "11-3", "12-0", "12-1", "12-2", "12-3", "13-0", "13-1", "13-2", "13-3", "14-0", "14-1", "14-2", "14-3", "18-0", "18-1", "18-2", "18-3", "20-0", "20-1", "20-2", "20-3", "22-0", "22-1", "22-2", "22-3"], CACHE={};
  var css=document.createElement('style');
  css.textContent='.fl{background:var(--card);color:var(--text);border-radius:16px;padding:14px;margin:0 0 12px;line-height:1.6;overflow-wrap:anywhere}'+
    '.fl summary{cursor:pointer;font-weight:700;padding:6px 0;min-height:32px}.fl details{border-top:1px solid #8884;padding:4px 0}'+
    '.fl h3{font-size:17px;margin:18px 0 8px}.fl h4{font-size:15px;margin:14px 0 6px}.fl ul,.fl ol{padding-left:20px}'+
    '.fl pre{overflow-x:auto;background:#8882;border-radius:10px;padding:10px;font-size:13px;line-height:1.45;white-space:pre;overflow-wrap:normal}'+
    '.fl code{font-family:monospace}.fl-scroll{overflow-x:auto}.fl table{border-collapse:collapse;font-size:13px;min-width:100%}'+
    '.fl th,.fl td{border:1px solid #8886;padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:normal;min-width:70px}'+
    '.fl blockquote{border-left:4px solid #e97022;margin:10px 0;padding:2px 12px}';
  document.head.appendChild(css);
  function premium(){return !!cur&&(window.STD||[]).indexOf(cur.id)<0 /* ownership is checked by the server */}
  function load(c,l){
    var k=c+'-'+l;
    if(!CACHE[k])CACHE[k]=wapi('/api/lessons',{c:c,l:l}).then(function(d){if(!d||!d.topics)throw new Error('none');return d}).catch(function(e){delete CACHE[k];throw e});
    return CACHE[k];
  }
  function view(){return cur?cur.id+'-'+cur.lv+':'+cur.m+':'+(cur.li||0):''}
  function add(){
    if(!cur||(cur.m!=='o'&&cur.m!=='l')||!premium())return;
    var k=cur.id+'-'+cur.lv; if(HAVE.indexOf(k)<0)return;
    var was=view(), mode=cur.m, li=cur.li||0;
    load(cur.id,cur.lv).then(function(d){
      var box=document.getElementById('player'), at=box&&box.querySelector('.lesson');
      if(!at||view()!==was||!premium()||box.querySelector('.fl'))return;
      var el=document.createElement('div'); el.className='fl';
      if(mode==='l'){
        var t=d.topics[li]; if(!t)return;
        el.innerHTML='<details open><summary>Full lesson: '+t.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</summary>'+t.h+'</details>';
      }else{
        var h='<details><summary>Read the full lessons for this level</summary><details><summary>Welcome</summary>'+d.intro+'</details>';
        Object.keys(d.topics).map(Number).sort(function(a,b){return a-b}).forEach(function(i){
          var t=d.topics[i];
          h+='<details><summary>'+(i+1)+'. '+t.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</summary>'+t.h+'</details>';
        });
        el.innerHTML=h+'<details><summary>Summary and knowledge check</summary>'+d.end+'</details></details>';
      }
      at.parentNode.insertBefore(el,at.nextSibling);
    }).catch(function(){});
  }
  var base=drawP;
  drawP=function(){base.apply(this,arguments);add()};
})();
