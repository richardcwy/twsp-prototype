(function(){
/* ===== 競品介面對照：情境、平台、標出區塊，都只改根元素的 data 屬性 ===== */
var r=document.querySelector('#s-uiref .uiref'),ALL='tsdfcgw'.split(''),bs=[].slice.call(r.querySelectorAll('button[data-k]'));
var st={scene:'msg',show:ALL.slice(),hl:''};
function draw(){r.setAttribute('data-scene',st.scene);r.setAttribute('data-show',st.show.join(' '));r.setAttribute('data-hl',st.hl);
 bs.forEach(function(b){var k=b.getAttribute('data-k'),v=b.getAttribute('data-v');if(k==='all'||k==='solo')return;b.setAttribute('aria-pressed',String(k==='show'?st.show.indexOf(v)>=0:st[k]===v))})}
r.addEventListener('click',function(e){
 var f=e.target.closest('a.fn');if(f){e.preventDefault();document.getElementById('ui-src').scrollIntoView({block:'start'});return}
 var b=e.target.closest('button[data-k]');if(!b)return;var k=b.getAttribute('data-k'),v=b.getAttribute('data-v');
 if(k==='scene')st.scene=v;else if(k==='hl')st.hl=st.hl===v?'':v;else if(k==='all')st.show=ALL.slice();else if(k==='solo')st.show=[v];
 else{var n=ALL.filter(function(x){return x===v?st.show.indexOf(v)<0:st.show.indexOf(x)>=0});st.show=n.length?n:[v]}
 draw()});
draw();
})();
