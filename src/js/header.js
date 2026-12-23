(function(){
/* ===== 共用框架：header 的通知與個人選單 ===== */
var hd=document.getElementById('twsp-head'),bs=[].slice.call(hd.querySelectorAll('.hb'));
function pn(b){return document.getElementById(b.getAttribute('aria-controls'))}
function set(b,o){b.setAttribute('aria-expanded',o);pn(b).hidden=!o}
function shut(x){bs.forEach(function(b){if(b!==x)set(b,false)})}
bs.forEach(function(b){b.addEventListener('click',function(){var o=pn(b).hidden;shut(b);set(b,o)})});
document.addEventListener('click',function(e){if(!e.target.closest('#twsp-head .hw'))shut()});
hd.addEventListener('click',function(e){if(e.target.closest('.hp a'))shut()});
window.addEventListener('hashchange',function(){shut()});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'){var o=bs.filter(function(b){return !pn(b).hidden})[0];if(o){shut();o.focus()}}
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'){e.preventDefault();document.getElementById('twsp-q').focus()}
});
})();
