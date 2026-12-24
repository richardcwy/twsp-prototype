(function(){
/* ===== TW$P prototype 輔助資訊：更新紀錄、議題目錄、每頁更新標示 =====
   之後每次更新 prototype：在 LOG 最前面加一筆；新議題加到 TOPICS。畫面本身不用改。 */
var REPO='https://github.com/richardcwy/TWSP/blob/main/';
@@include data/log.js@@
@@include data/topics.js@@
LOG.sort(function(a,b){return a.t<b.t?1:a.t>b.t?-1:0});
var TN={meta:'輔助資訊',base:'初版'};TOPICS.forEach(function(t){TN[t.id]=t.name});
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nm(id){var s=document.getElementById(id);return s?(s.getAttribute('aria-label')||id):id}
function scr(id){return '<a class="mt-scr" href="#'+id+'">'+e(nm(id))+'</a>'}
function md(t){return t.slice(5,10).replace('-','/')+' '+t.slice(11)}
/* 每個畫面的最後更新與相關議題 */
var LAST={},TOP={};
LOG.slice().reverse().forEach(function(x){x.added.concat(x.changed).forEach(function(id){LAST[id]=x})});
var ALL=null;LOG.forEach(function(x){if(!ALL&&x.all)ALL=x});
function lastFor(id){var x=LAST[id];if(ALL&&(!x||ALL.t>x.t))return ALL;return x}
function ids(s){return [].concat(s[0])}
TOPICS.forEach(function(t){t.screens.forEach(function(s){ids(s).forEach(function(id){(TOP[id]=TOP[id]||[]).indexOf(t.id)<0&&TOP[id].push(t.id)})})});
/* 頂部導覽：最近一次（不含本輔助資訊）更新動到的畫面加藍點 */
var latest=LOG.filter(function(x){return x.topic!=='meta'&&x.added.length+x.changed.length})[0];
var fresh={};if(latest)latest.added.concat(latest.changed).forEach(function(id){fresh[id]=1});
document.querySelectorAll('.top nav a').forEach(function(a){var id=(a.getAttribute('href')||'').slice(1);if(fresh[id]){var d=document.createElement('i');d.className='mt-dot';d.title='最近更新：'+latest.t;a.appendChild(d)}});
/* 議題目錄 */
var h='';
TOPICS.forEach(function(t){
 var last=null;LOG.forEach(function(x){if(!last&&x.topic===t.id)last=x});
 h+='<article class="mt-card"><div class="mt-head"><h2>'+e(t.name)+'</h2><span class="mt-chip">'+e(t.status)+'</span>'+(last?'<span class="mt-when">最後更新 '+e(md(last.t))+'</span>':'')+'</div><p class="mt-sum">'+e(t.sum)+'</p>';
 h+='<h3>要看哪些畫面</h3><ul class="mt-look">';t.screens.forEach(function(s){var l=ids(s);h+='<li class="'+(l.length>1?'mt-multi':'')+'">'+(l.length>1?'<span class="mt-scrs">'+l.map(scr).join('')+'</span>':scr(l[0]))+'<span>'+e(s[1])+'</span></li>'});h+='</ul>';
 if(t.docs.length){h+='<h3>參考文件</h3><ul class="mt-docs">';t.docs.forEach(function(d){h+='<li><a href="'+e(REPO+encodeURI(d[1]))+'" target="_blank" rel="noopener">'+e(d[0])+'</a></li>'});h+='</ul>'}
 h+='</article>';
});
document.getElementById('mt-topics').innerHTML=h;
/* 更新紀錄 */
var fsel='all';
function renderLog(){
 var f=document.getElementById('mt-filter'),b='';
 [['all','全部']].concat(TOPICS.map(function(t){return[t.id,t.name]})).forEach(function(p){if(p[0]!=='all'&&!LOG.some(function(x){return x.topic===p[0]}))return;b+='<button class="mt-pill" data-f="'+p[0]+'" aria-pressed="'+(fsel===p[0])+'">'+e(p[1])+'</button>'});
 f.innerHTML=b;f.querySelectorAll('button').forEach(function(x){x.onclick=function(){fsel=x.getAttribute('data-f');renderLog()}});
 var r='';LOG.filter(function(x){return fsel==='all'||x.topic===fsel}).forEach(function(x){
  r+='<li class="mt-entry"><div class="mt-meta"><time>'+e(x.t)+'</time><span class="mt-ver">v'+e(x.v)+'</span></div><div class="mt-body"><div class="mt-title">'+e(x.title)+' <span class="mt-chip">'+e(TN[x.topic]||x.topic)+'</span></div><p>'+e(x.note)+'</p>';
  if(x.added.length)r+='<div class="mt-row"><b>新增</b>'+x.added.map(scr).join('')+'</div>';
  if(x.changed.length)r+='<div class="mt-row"><b>修改</b>'+x.changed.map(scr).join('')+'</div>';
  r+='</div></li>'});
 document.getElementById('mt-log').innerHTML=r;
}
renderLog();
document.getElementById('mt-ver').textContent='目前版本 v'+LOG[0].v+' · '+LOG[0].t+'（台北時間）';
/* 每頁右下角的更新標示 */
var chip=document.createElement('aside');chip.id='mt-pagechip';chip.setAttribute('aria-label','本頁更新資訊');document.body.appendChild(chip);
var hidden=false;
function upd(){
 var id=(location.hash||'#s-main').slice(1);if(id==='s-capabilities')id='s-philosophy';if(!document.getElementById(id)||!/^s-/.test(id))id='s-main';
 if(hidden||id==='s-topics'||id==='s-changelog'){chip.style.display='none';return}
 var x=lastFor(id),tp=(TOP[id]||[]).map(function(k){return TN[k]});
 if(!x){chip.style.display='none';return}
 chip.innerHTML='<a href="#s-changelog">本頁更新 '+e(md(x.t))+'</a>'+(LOG[0].t>x.t?'<span>·</span><a href="#s-changelog">網站更新 '+e(md(LOG[0].t))+'</a>':'')+(tp.length?'<span>·</span><a href="#s-topics">議題：'+e(tp.slice(0,2).join('、'))+(tp.length>2?' 等':'')+'</a>':'')+'<button type="button" aria-label="隱藏更新標示" title="隱藏（重新整理後恢復）">×</button>';
 chip.querySelector('button').onclick=function(){hidden=true;upd()};
 chip.style.display='flex';
}
window.addEventListener('hashchange',upd);upd();
})();
