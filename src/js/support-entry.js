(function(){
/* ===== Support 入口方案：切換情境，四個選項一起變 ===== */
var r=document.getElementById('s-support'),b=[].slice.call(r.querySelectorAll('.pl'));
r.addEventListener('click',function(e){
 var f=e.target.closest('a.fn');if(f){e.preventDefault();document.getElementById('sup-src').scrollIntoView({block:'start'});return}
 var p=e.target.closest('.pl');if(!p)return;r.setAttribute('data-scene',p.getAttribute('data-v'));b.forEach(function(x){x.setAttribute('aria-pressed',String(x===p))})});
})();
