function show(){if(location.hash==='#s-capabilities'){history.replaceState(null,'','#s-philosophy')}var id=(location.hash||'#s-main').slice(1);if(!document.getElementById(id)||!/^s-/.test(id))id='s-main';
document.querySelectorAll('.screen').forEach(function(e){e.classList.toggle('on',e.id===id)});
document.querySelectorAll('.top nav a,.ng-menu a').forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+id)});
/* header 的個人資料：示意畫面以哪個客群的身分在看，就顯示誰 */
var ME={'s-rd':['翰','柏翰','研發一處'],'s-hr':['人','人資專員','人資處'],'s-itconsole':['宏','周建宏','供應鏈系統組'],'s-channel':['傑','吳俊傑','新竹三廠'],'s-orgchannel':['傑','吳俊傑','財務部 · 課長']}[id]||['明','王小明','財務部 · 新竹'];
document.querySelector('#twsp-me .av').textContent=ME[0];[['#twsp-me .nm b',1],['#twsp-me .nm small',2],['#twsp-me-p .mn',1],['#twsp-me-p .md',2]].forEach(function(x){document.querySelector(x[0]).textContent=ME[x[1]]});
document.getElementById('twsp-me').setAttribute('aria-label','個人選單：'+ME[1]);
/* 側欄標示目前位置：RAIL 把沒有自己一格的畫面歸到所屬服務；設計說明、導覽與 FO 手機版不標示 */
var RAIL={'s-widgets':'s-main','s-channel':'s-chat','s-orgchannel':'s-chat','s-servicedetail':'s-catalog','s-team':'s-catalog','s-itconsole':'s-catalog'};
document.querySelectorAll('#twsp-rail .nav').forEach(function(a){if(a.getAttribute('href')==='#'+(RAIL[id]||id)){a.setAttribute('aria-current','page');var r=a.parentNode;if(r.scrollWidth>r.clientWidth)r.scrollLeft=a.offsetLeft-r.clientWidth/2+34}else a.removeAttribute('aria-current')});
setTimeout(function(){window.scrollTo(0,0)},0);}
window.addEventListener('hashchange',show);show();
document.addEventListener('click',function(e){var a=e.target.closest('a[href="#"]');if(a)e.preventDefault();});
window.addEventListener('load',function(){setTimeout(function(){window.scrollTo(0,0)},0)});
