(function(){
/* ===== nav groups：把頂部導覽依類別收進下拉選單 =====
   對照表：導覽連結 <span> 裡的類別 → 下拉選單名稱。沒列到的類別自成一組；DIRECT 裡的類別維持直接顯示。 */
var MAP={'核心服務':'核心服務','Dashboard':'核心服務','更多服務':'服務目錄','FO':'客群畫面','RD':'客群畫面','HR':'客群畫面','IT':'客群畫面','頻道擁有者':'客群畫面','設計準則':'設計準則','Roadmap':'Roadmap','Backlog':'Backlog','週會':'週會','設計說明':'設計說明'};
var DIRECT={'導覽':1};
var nav=document.querySelector('.top nav');if(!nav)return;
var links=[].slice.call(nav.querySelectorAll(':scope > a'));
var groups={},order=[];
links.forEach(function(a){
 var s=a.querySelector('span'),cat=s?s.textContent.trim():'';
 if(DIRECT[cat])return;
 var g=MAP[cat]||cat||'其他';
 if(!groups[g]){groups[g]=[];order.push({g:g,at:a})}
 groups[g].push(a);
});
var menus=[];
order.forEach(function(o){
 var wrap=document.createElement('div');wrap.className='ng';
 var btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-haspopup','true');
 var menu=document.createElement('div');menu.className='ng-menu';menu.setAttribute('aria-label',o.g);
 menu.id='ng-'+menus.length;btn.setAttribute('aria-controls',menu.id);
 nav.insertBefore(wrap,o.at);wrap.appendChild(btn);document.body.appendChild(menu);
 groups[o.g].forEach(function(a){menu.appendChild(a)});
 menus.push({g:o.g,btn:btn,menu:menu,links:groups[o.g]});
});
function label(m){
 var cur=null;m.links.forEach(function(a){if(a.classList.contains('on'))cur=a});
 var name=cur?cur.lastChild.textContent||'':'';
 if(cur){var t=[].slice.call(cur.childNodes).filter(function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join('').trim();name=t}
 var dot=m.links.some(function(a){return a.querySelector('.mt-dot')});
 m.btn.innerHTML='<span>'+(cur?m.g:m.links.length+' 個畫面')+'</span>'+(cur?name:m.g)+(dot?'<i class="mt-dot" title="有最近更新的畫面"></i>':'');
 m.btn.classList.toggle('on',!!cur);
}
function closeAll(except){menus.forEach(function(m){if(m!==except){m.menu.classList.remove('open');m.btn.setAttribute('aria-expanded','false')}})}
function place(m){
 var r=m.btn.getBoundingClientRect();m.menu.style.top=(r.bottom+6)+'px';
 var w=m.menu.offsetWidth,left=Math.min(r.left,window.innerWidth-w-8);m.menu.style.left=Math.max(8,left)+'px';
}
menus.forEach(function(m){
 m.btn.addEventListener('click',function(e){e.stopPropagation();var open=!m.menu.classList.contains('open');closeAll(m);
  m.menu.classList.toggle('open',open);m.btn.setAttribute('aria-expanded',String(open));if(open){place(m);var f=m.menu.querySelector('a.on')||m.menu.querySelector('a');f&&f.focus()}});
 m.menu.addEventListener('click',function(e){if(e.target.closest('a'))closeAll()});
 m.menu.addEventListener('keydown',function(e){var as=[].slice.call(m.menu.querySelectorAll('a')),i=as.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();as[(i+1)%as.length].focus()}
  else if(e.key==='ArrowUp'){e.preventDefault();as[(i-1+as.length)%as.length].focus()}
  else if(e.key==='Escape'){closeAll();m.btn.focus()}});
});
document.addEventListener('click',function(e){if(!e.target.closest('.ng-menu'))closeAll()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
window.addEventListener('resize',function(){closeAll()});
document.querySelector('.top').addEventListener('scroll',function(){menus.forEach(function(m){if(m.menu.classList.contains('open'))place(m)})});
function refresh(){menus.forEach(label)}
window.addEventListener('hashchange',function(){setTimeout(refresh,0);closeAll()});
refresh();
})();
