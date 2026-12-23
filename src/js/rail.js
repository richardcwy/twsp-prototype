(function(){
/* ===== 側欄規則：固定 5 格＋自選 3 格＝最多 8 格；沒釘選的服務打開時暫放一格，離開就收起 =====
   釘選記在這台瀏覽器；RD、HR 畫面示範管理員依客群給的預設。 */
var N=document.getElementById('twsp-rail'),M=document.getElementById('twsp-more'),KEY='twsp-pins',MAX=3;
var FIX=['s-agent','s-main','s-approval','s-task','s-chat'],OPT=['s-announce','s-calendar','s-km','s-drive','s-rd','s-hr'],CNT={'s-announce':1};
var DEF={'s-rd':['s-rd','s-km','s-calendar'],'s-hr':['s-hr','s-announce','s-calendar']},BASE=['s-announce','s-calendar','s-km'],mine=null;
try{mine=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(mine))mine=null;else mine=mine.filter(function(x){return OPT.indexOf(x)>=0}).slice(0,MAX)}catch(x){}
function a(id){return N.querySelector('.nav[href="#'+id+'"]')}
function nm(id){return a(id).querySelector('span>span:last-child').textContent}
function id(){return (location.hash||'#s-main').slice(1)}
function pins(){return DEF[id()]||mine||BASE}
var more=a('s-catalog'),sep=N.querySelectorAll('[role=separator]'),tip=document.createElement('span');tip.className='sum';tip.setAttribute('aria-hidden','true');more.firstElementChild.appendChild(tip);
var lab=more.querySelector('span>span:not(.sum)');more.firstElementChild.appendChild(lab);more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-expanded','false');
function draw(){
 var p=pins(),cur=N.querySelector('.nav[aria-current]'),c=cur&&cur.getAttribute('href').slice(1),t=OPT.indexOf(c)>=0&&p.indexOf(c)<0?c:null,n=0;
 OPT.forEach(function(x){a(x).hidden=true;a(x).classList.remove('tmp');a(x).title=nm(x)});
 p.concat(t||[]).forEach(function(x){var el=a(x);el.hidden=false;N.insertBefore(el,sep[1])});
 if(t){a(t).classList.add('tmp');a(t).title=nm(t)+'（暫時顯示，離開後收起）'}
 OPT.forEach(function(x){if(a(x).hidden)n+=CNT[x]||0});
 tip.textContent=n;tip.hidden=!n;tip.style.display=n?'':'none';more.setAttribute('aria-label','更多服務'+(n?'，'+n+' 則未處理':''));
 if(M.hidden)return;
 var preset=!!DEF[id()],full=p.length>=MAX;
 M.innerHTML='<h2>更多服務</h2><p>'+(preset?'這個畫面示範管理員依客群給的預設，不能在這裡改。':'自選 '+p.length+'／'+MAX+' 格。'+(full?'要換成別的，先取消一個。':'還可以再釘選 '+(MAX-p.length)+' 個。'))+'</p>'+[['已釘選',p,1],['沒有釘選',OPT.filter(function(x){return p.indexOf(x)<0}),0]].map(function(g){return g[1].length?'<h3>'+g[0]+'</h3>'+g[1].map(function(x){return '<div class="r"><a href="#'+x+'">'+nm(x)+(CNT[x]&&!g[2]?'<span class="ct">'+CNT[x]+'</span>':'')+'</a><button type="button" data-p="'+x+'"'+(preset||(!g[2]&&full)?' disabled':'')+' aria-label="'+(g[2]?'取消釘選':'釘選')+nm(x)+'">'+(g[2]?'取消釘選':'釘選')+'</button></div>'}).join(''):''}).join('')+'<a class="all" href="#s-catalog">打開服務目錄</a>'}
function open(o){M.hidden=!o;more.setAttribute('aria-expanded',String(o));draw();if(o){var f=M.querySelector('a');f&&f.focus({preventScroll:true})}}
more.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();open(M.hidden)});
M.addEventListener('click',function(ev){ev.stopPropagation();var b=ev.target.closest('[data-p]');if(b){var x=b.getAttribute('data-p'),p=pins().slice(),i=p.indexOf(x);if(i>=0)p.splice(i,1);else if(p.length<MAX)p.push(x);mine=p;try{localStorage.setItem(KEY,JSON.stringify(p))}catch(y){}draw();var n=M.querySelector('[data-p="'+x+'"]');if(n)n.focus();return}if(ev.target.closest('a'))open(false)});
document.addEventListener('click',function(){if(!M.hidden)open(false)});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!M.hidden){open(false);more.focus()}});
window.addEventListener('hashchange',function(){M.hidden=true;more.setAttribute('aria-expanded','false');draw()});
draw();
})();
