(function(){
/* ===== 筆記模式 =====
   預設關閉；用 ?notes=1 在這台裝置開啟，?notes=0 關閉。
   筆記先存在這台裝置（localStorage）；連接私有 GitHub repo 後，每則筆記同步成一個 issue。
   筆記內容與權杖不會寫進這個公開網站，權杖只會送到 api.github.com。 */
var K='twsp-notes',KF=K+'-on',KC=K+'-cfg',KD=K+'-draft',API='https://api.github.com';
var KINDS=['想法','問題','要改','決議'];
var LS={get:function(k){try{return localStorage.getItem(k)}catch(x){return null}},set:function(k,v){try{localStorage.setItem(k,v);return true}catch(x){return false}},del:function(k){try{localStorage.removeItem(k)}catch(x){}}};
function json(k,d){try{var v=JSON.parse(LS.get(k));return v&&typeof v==='object'?v:d}catch(x){return d}}
var q=new URLSearchParams(location.search);
if(q.has('notes')){
 if(q.get('notes')==='0')LS.del(KF);else LS.set(KF,'1');
 var forced=q.get('notes')!=='0';q.delete('notes');var qs=q.toString();
 try{history.replaceState(null,'',location.pathname+(qs?'?'+qs:'')+location.hash)}catch(x){}
}
if(!forced&&LS.get(KF)!=='1'&&!window.TWSP_NOTES_PREVIEW)return;

var arr=json(K,[]);if(!Array.isArray(arr))arr=[];
var cfg=json(KC,{}),st={scope:'page',done:false,busy:false,msg:'',err:false},picking=false,cur=null,pins=[];
function persist(){if(!LS.set(K,JSON.stringify(arr))){toast('這個瀏覽器無法儲存筆記，請先用「複製全部」保留內容');return false}return true}
function now(){return new Date().toISOString()}
function live(){return arr.filter(function(n){return !n.del})}
function el(t,p,kids){var x=document.createElement(t);p=p||{};Object.keys(p).forEach(function(k){if(k==='on')Object.keys(p.on).forEach(function(v){x.addEventListener(v,p.on[v])});else if(k==='text')x.textContent=p.text;else if(p[k]===true)x.setAttribute(k,'');else if(p[k]!==false&&p[k]!=null)x.setAttribute(k,p[k])});(kids||[]).forEach(function(c){if(c)x.appendChild(typeof c==='string'?document.createTextNode(c):c)});return x}
function btn(t,c,f,p){return el('button',Object.assign({type:'button','class':c||null,text:t,on:{click:f}},p||{}))}
function fmt(s){var d=new Date(s);function z(n){return('0'+n).slice(-2)}return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())}
function squash(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,60)}
var RL=document.getElementById('twsp-rail'),HD=document.getElementById('twsp-head');
function screenEl(){return document.querySelector('.screen.on')}
function scrName(id){var s=document.getElementById(id);return s?s.getAttribute('aria-label')||id:id}
function version(){var v=document.querySelector('#mt-log .mt-ver');return v?v.textContent:''}

/* ---------- 錨點：元素路徑＋文字；改版後先比對文字，找不到就不硬放 ---------- */
function pathOf(x,root){var p=[];while(x&&x!==root){p.unshift(x.tagName.toLowerCase()+':nth-child('+([].indexOf.call(x.parentNode.children,x)+1)+')');x=x.parentElement}return p.join('>')}
function find(n){
 var root=document.getElementById(n.screen);if(!root||!n.sel)return null;
 var x=null,ir=/^@(rail|head)>/.test(n.sel);if(ir)root=n.sel[1]==='r'?RL:HD;try{x=root.querySelector(':scope>'+(ir?n.sel.slice(6):n.sel))}catch(e){}
 if(x&&squash(x.textContent)===n.txt)return x;
 if(!n.txt)return null;
 var tag=n.sel.split('>').pop().split(':')[0],hit=[].filter.call(root.getElementsByTagName(tag),function(y){return squash(y.textContent)===n.txt});
 return hit.length?hit[0]:null;
}
function clipped(x,l,t){for(var p=x.parentElement;p&&p!==document.body;p=p.parentElement){var o=getComputedStyle(p);if(o.overflowX!=='visible'||o.overflowY!=='visible'){var r=p.getBoundingClientRect();if(l<r.left-1||l>r.right+1||t<r.top-1||t>r.bottom+1)return true}}return false}

/* ---------- 介面骨架 ---------- */
var root=el('div',{'class':'nt-ui',id:'nt-root'}),layer=el('div');
var addB=btn('＋ 加筆記','',startPick),listB=btn('筆記','',function(){panel.hidden?openPanel():closePanel()});
var bar=el('div',{id:'nt-bar',role:'group','aria-label':'筆記'},[addB,listB]);
var hint=el('div',{id:'nt-hint',role:'status',hidden:true},['點一下要加筆記的位置',btn('整頁筆記','',function(){stopPick();openEdit({screen:screenEl().id,sel:'',txt:'',rx:0,ry:0})}),btn('取消','',stopPick)]);
var box=el('div',{id:'nt-box',hidden:true});
var panel=el('section',{'class':'nt-panel',id:'nt-panel',hidden:true,'aria-label':'筆記清單'});
var edit=el('section',{'class':'nt-panel',id:'nt-edit',hidden:true,role:'dialog','aria-label':'筆記內容'});
var tst=el('div',{id:'nt-toast',role:'status',hidden:true}),tt;
[layer,box,bar,hint,panel,edit,tst].forEach(function(x){root.appendChild(x)});document.body.appendChild(root);
function toast(s){tst.textContent=s;tst.hidden=false;clearTimeout(tt);tt=setTimeout(function(){tst.hidden=true},3200)}

/* ---------- 選位置 ---------- */
function startPick(){if(!edit.hidden)return;closePanel();picking=true;hint.hidden=false;bar.hidden=true;document.body.classList.add('nt-picking')}
function stopPick(){picking=false;hint.hidden=true;bar.hidden=false;box.hidden=true;document.body.classList.remove('nt-picking')}
function target(e){var s=screenEl(),x=e.target;if(!s||!x.closest||x===s||x===RL||x===HD||!(s.contains(x)||RL.contains(x)||HD.contains(x)))return null;var v=x.closest('svg');if(v&&v.parentElement!==s)x=v.parentElement;return x}
window.addEventListener('click',function(e){
 if(!picking||root.contains(e.target))return;
 var x=target(e);if(!x){if(e.target.closest&&e.target.closest('.top'))stopPick();return}
 e.preventDefault();e.stopPropagation();
 var r=x.getBoundingClientRect(),f=function(v,a,b){return b?Math.round(Math.min(1,Math.max(0,(v-a)/b))*1000)/1000:0},s=screenEl();
 stopPick();openEdit({screen:s.id,sel:RL.contains(x)?'@rail>'+pathOf(x,RL):HD.contains(x)?'@head>'+pathOf(x,HD):pathOf(x,s),txt:squash(x.textContent),rx:f(e.clientX,r.left,r.width),ry:f(e.clientY,r.top,r.height)});
},true);
window.addEventListener('pointermove',function(e){if(!picking||e.pointerType==='touch')return;var x=target(e);box.hidden=!x;if(x){var r=x.getBoundingClientRect();box.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'}},{passive:true});
window.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(picking)stopPick();else if(!edit.hidden)closeEdit();else if(!panel.hidden)closePanel()});

/* ---------- 編輯 ---------- */
function openEdit(n){
 cur=Object.assign({kind:KINDS[0],body:'',ctx:cfg.ctx||''},n);
 edit.textContent='';
 var ta=el('textarea',{id:'nt-body',placeholder:'剛剛討論了什麼？'}),cx=el('input',{type:'text',id:'nt-ctx',placeholder:'例如：週三架構討論',autocomplete:'off'});
 ta.value=cur.body;cx.value=cur.ctx;
 function draft(){cur.body=ta.value;cur.ctx=cx.value;LS.set(KD,JSON.stringify(cur))}
 ta.addEventListener('input',draft);cx.addEventListener('input',draft);
 ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))save()});
 var ks=el('div',{'class':'nt-row',role:'group','aria-label':'類型'},KINDS.map(function(k){return btn(k,'nt-pill',function(){cur.kind=k;[].forEach.call(ks.children,function(b){b.setAttribute('aria-pressed',b.textContent===k)});draft()},{'aria-pressed':String(cur.kind===k)})}));
 edit.appendChild(el('div',{'class':'nt-hd'},[el('h2',{text:n.id?'編輯筆記':'新筆記'}),btn('×','nt-x',closeEdit,{'aria-label':'關閉，不儲存'})]));
 edit.appendChild(el('div',{'class':'nt-bd'},[el('div',{'class':'nt-at',text:scrName(cur.screen)+(cur.sel?'：'+(cur.txt||'（圖形）'):'：整頁')}),ks,el('label',{'for':'nt-body',text:'內容'}),ta,el('label',{'for':'nt-ctx',text:'場合或對象（選填，會記住）'}),cx]));
 edit.appendChild(el('div',{'class':'nt-ft'},[btn('儲存','nt-btn pri',save),btn('取消','nt-btn',closeEdit)]));
 edit.hidden=false;bar.hidden=true;ta.focus();
}
function closeEdit(){edit.hidden=true;bar.hidden=false;cur=null;LS.del(KD)}
function save(){
 var ta=edit.querySelector('#nt-body'),b=ta.value.trim();if(!b){toast('請先寫內容');ta.focus();return}
 cur.body=b;cur.ctx=edit.querySelector('#nt-ctx').value.trim();cfg.ctx=cur.ctx;LS.set(KC,JSON.stringify(cfg));
 var n=cur.id&&arr.filter(function(x){return x.id===cur.id})[0];
 if(n)Object.assign(n,{body:cur.body,kind:cur.kind,ctx:cur.ctx});
 else{n=Object.assign({},cur,{id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),ct:now(),ver:version(),done:false});arr.push(n)}
 if(!touch(n))return;closeEdit();toast(cfg.token?'已儲存，正在同步':'已存在這台裝置');
}
function touch(n){n.ut=now();n.dirty=true;var ok=persist();render();later();return ok}

/* ---------- 釘點 ---------- */
function drawPins(){
 layer.textContent='';pins=[];var s=screenEl();if(!s)return;
 live().filter(function(n){return n.screen===s.id&&n.sel&&(!n.done||st.done)}).forEach(function(n){
  var x=find(n);if(!x)return;
  var b=btn(String(num(n)),'nt-pin'+(n.done?' done':''),function(){st.scope='page';openPanel(n.id)},{'aria-label':'筆記 '+num(n)+'：'+n.body.slice(0,40),title:n.body.slice(0,120)});
  layer.appendChild(b);pins.push([n,x,b])});
 place();
}
function num(n){return live().filter(function(x){return x.screen===n.screen}).sort(function(a,b){return a.ct<b.ct?-1:1}).indexOf(n)+1}
var raf=0;function place(){raf=0;pins.forEach(function(p){var r=p[1].getBoundingClientRect(),l=r.left+p[0].rx*r.width,t=r.top+p[0].ry*r.height;var off=!r.width||t<(p[0].sel.charAt(0)==='@'?60:113)||t>innerHeight+28||l<0||l>innerWidth||clipped(p[1],l,t);p[2].hidden=off;p[2].style.left=Math.min(l,innerWidth-30)+'px';p[2].style.top=Math.max(t,86)+'px'})}
function queue(){if(!raf)raf=requestAnimationFrame(place)}
window.addEventListener('scroll',queue,{capture:true,passive:true});window.addEventListener('resize',queue);
window.addEventListener('hashchange',function(){if(picking)stopPick();setTimeout(render,0)});
window.addEventListener('load',queue);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queue);
var mo=new MutationObserver(function(){clearTimeout(mo.t);mo.t=setTimeout(drawPins,80)});
[].forEach.call(document.querySelectorAll('.screen'),function(s){mo.observe(s,{childList:true,subtree:true})});

/* ---------- 清單 ---------- */
function openPanel(id){panel.hidden=false;bar.hidden=true;renderPanel();if(id){var x=panel.querySelector('[data-id="'+id+'"]');if(x)x.scrollIntoView({block:'center'})}}
function closePanel(){panel.hidden=true;if(edit.hidden)bar.hidden=false}
function pill(t,on,f){return btn(t,'nt-pill',f,{'aria-pressed':String(on)})}
function status(){if(!cfg.token)return'只存在這台裝置';var d=arr.filter(function(n){return n.dirty}).length;return st.busy?'同步中…':st.msg||(d?d+' 則待同步':'已同步')}
function renderPanel(){
 var s=screenEl(),y=panel.querySelector('.nt-bd'),top=y?y.scrollTop:0,all=live().filter(function(n){return st.scope==='all'||n.screen===s.id}),vis=all.filter(function(n){return st.done||!n.done}).sort(function(a,b){return a.ct<b.ct?1:-1});
 panel.textContent='';
 panel.appendChild(el('div',{'class':'nt-hd'},[el('h2',{text:'筆記'}),el('span',{'class':'nt-chip'+(st.err||!cfg.token?' w':''),text:status()}),btn('×','nt-x',closePanel,{'aria-label':'關閉'})]));
 var bd=el('div',{'class':'nt-bd'},[el('div',{'class':'nt-row',style:'margin-bottom:16px'},[pill('這一頁',st.scope==='page',function(){st.scope='page';render()}),pill('全部畫面',st.scope==='all',function(){st.scope='all';render()}),pill('顯示已處理',st.done,function(){st.done=!st.done;render()})])]);
 vis.forEach(function(n){bd.appendChild(item(n))});
 if(!vis.length)bd.appendChild(el('p',{'class':'nt-sm',text:'這裡還沒有筆記。按「加筆記」，再點畫面上的位置。'}));
 bd.appendChild(settings());panel.appendChild(bd);
 panel.appendChild(el('div',{'class':'nt-ft'},[btn('＋ 加筆記','nt-btn pri',startPick),btn('複製'+(st.scope==='all'?'全部':'這一頁'),'nt-btn',function(){copy(md(vis))}),cfg.token?btn('同步','nt-btn',sync):null]));
 bd.scrollTop=top;
}
function item(n){
 var x=n.sel?find(n):true,confirmDel=false;
 var del=btn('刪除','',function(){if(!confirmDel){confirmDel=true;del.textContent='確定刪除？';return}n.del=true;if(n.issue)touch(n);else{arr=arr.filter(function(y){return y!==n});persist();render()}});
 return el('article',{'class':'nt-item','data-id':n.id},[
  el('div',{'class':'nt-meta'},[el('span',{'class':'nt-chip',text:n.kind}),el('span',{text:(st.scope==='all'?scrName(n.screen)+' ':'')+'#'+num(n)}),el('span',{text:fmt(n.ct)}),n.ctx?el('span',{text:n.ctx}):null,n.done?el('span',{'class':'nt-chip',text:'已處理'}):null,x?null:el('span',{'class':'nt-chip w',text:'原位置已改版'})]),
  el('p',{'class':'nt-txt',text:n.body}),
  n.txt?el('div',{'class':'nt-sm',style:'margin:0 0 4px',text:'位置：'+n.txt}):null,
  el('div',{'class':'nt-act'},[document.getElementById(n.screen)?btn('前往','',function(){go(n)}):null,btn('編輯','',function(){closePanel();openEdit(n)}),btn(n.done?'重新打開':'標為已處理','',function(){n.done=!n.done;touch(n)}),del])]);
}
function go(n){closePanel();if(screenEl().id!==n.screen)location.hash=n.screen;setTimeout(function(){var x=n.sel&&find(n);if(!x)return;x.scrollIntoView({block:'center',inline:'center'});x.classList.add('nt-flash');setTimeout(function(){x.classList.remove('nt-flash')},1800);queue()},120)}
function render(){var c=live().filter(function(n){return !n.done}).length;listB.textContent=c?'筆記 '+c:'筆記';drawPins();if(!panel.hidden)renderPanel()}
function md(l){return l.map(function(n){return'- ['+(n.done?'x':' ')+'] **'+n.kind+'**｜'+scrName(n.screen)+(n.txt?'｜「'+n.txt+'」':'')+'\n  '+n.body.replace(/\n/g,'\n  ')+'\n  （'+fmt(n.ct)+(n.ctx?'，'+n.ctx:'')+(n.ver?'，prototype '+n.ver:'')+'）'}).join('\n')}
function copy(t){if(!t){toast('沒有可複製的筆記');return}function old(){var a=el('textarea');a.value=t;root.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(x){}a.remove();toast(ok?'已複製':'無法複製，請改用其他瀏覽器')}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('已複製')},old);else old()}

/* ---------- 同步設定 ---------- */
function settings(){
 var d=el('details',{style:'margin-top:20px;border-top:1px solid #EEF0F3;padding-top:12px'},[el('summary',{text:'跨裝置同步（GitHub 私有 repo）',style:'cursor:pointer;font-weight:600;min-height:32px'})]);
 if(st.msg)d.appendChild(el('p',{'class':'nt-sm'+(st.err?' nt-err':''),text:st.msg}));
 if(cfg.token){d.appendChild(el('p',{'class':'nt-sm',text:'已連接 '+cfg.repo+'。每則筆記是一個 issue，標為已處理就會關閉。'}));d.appendChild(btn('中斷連接並清除權杖','nt-btn',function(){delete cfg.token;delete cfg.since;st.msg='';st.err=false;LS.set(KC,JSON.stringify(cfg));render()},{style:'margin-top:8px'}));d.open=st.err;return d}
 var r=el('input',{type:'text',id:'nt-repo',autocomplete:'off',autocapitalize:'off',spellcheck:'false'}),t=el('input',{type:'password',id:'nt-token',autocomplete:'off'}),er=el('p',{'class':'nt-sm nt-err',role:'alert'});r.value=cfg.repo||'richardcwy/twsp-notes';
 var b=btn('連接','nt-btn pri',function(){
  var rp=r.value.trim(),tk=t.value.trim();er.textContent='';
  if(!/^[\w.-]+\/[\w.-]+$/.test(rp)||!tk){er.textContent='請填 repo（擁有者/名稱）與權杖。';return}
  b.disabled=true;call('GET','/repos/'+rp,null,tk).then(function(i){
   if(!i.private)throw new Error('這個 repo 是公開的，筆記會被任何人看到。請改用私有 repo。');
   if(cfg.repo&&cfg.repo!==rp)arr.forEach(function(n){delete n.issue;n.dirty=true});
   cfg.repo=rp;cfg.token=tk;delete cfg.since;if(!LS.set(KC,JSON.stringify(cfg)))throw new Error('這個瀏覽器無法儲存設定。');
   persist();sync();
  }).catch(function(x){er.textContent=x.message;b.disabled=false})});
 [el('p',{'class':'nt-sm',text:'只填這個 repo 專用的 fine-grained token，權限只開 Issues 讀寫。權杖存在這台裝置的瀏覽器，不要在共用裝置上連接。'}),el('label',{'for':'nt-repo',text:'私有 repo'}),r,el('label',{'for':'nt-token',text:'權杖'}),t,er,b].forEach(function(x){d.appendChild(x)});
 return d;
}

/* ---------- GitHub Issues 同步 ---------- */
function call(m,p,b,tk){
 return fetch(API+p,{method:m,cache:'no-store',headers:Object.assign({Accept:'application/vnd.github+json',Authorization:'Bearer '+(tk||cfg.token),'X-GitHub-Api-Version':'2022-11-28'},b?{'Content-Type':'application/json'}:{}),body:b?JSON.stringify(b):undefined}).then(function(r){
  if(r.ok)return r.json();
  throw new Error(r.status===401?'權杖無效或已過期，請重新連接。':r.status===404?'找不到 repo，或權杖沒有這個 repo 的權限。':r.status===403||r.status===429?'GitHub 拒絕了請求：權杖缺少 Issues 讀寫權限，或已達流量上限。':'GitHub 回應錯誤（'+r.status+'）。');
 },function(){throw new Error('目前連不上 GitHub，筆記已留在這台裝置，稍後會再同步。')});
}
var SEP='\n\n<!-- note-info -->\n',META=['id','screen','sel','txt','rx','ry','ver','kind','ctx','ct','ut','del'];
function toIssue(n){
 var m={};META.forEach(function(k){if(n[k]!=null&&n[k]!=='')m[k]=n[k]});
 var url=location.origin+location.pathname+'#'+n.screen;
 return{title:'['+n.kind+'] '+scrName(n.screen)+'：'+squash(n.body),state:n.done||n.del?'closed':'open',
  body:n.body+SEP+'---\n畫面：['+scrName(n.screen)+']('+url+')'+(n.txt?'\n位置：'+n.txt:'')+(n.ctx?'\n場合：'+n.ctx:'')+'\n時間：'+fmt(n.ct)+(n.ver?'（prototype '+n.ver+'）':'')+'\n<!-- twsp-note '+JSON.stringify(m).replace(/[<>-]/g,function(c){return'\\u00'+c.charCodeAt(0).toString(16)})+' -->'};
}
function fromIssue(i){
 var b=String(i.body||'').replace(/\r\n/g,'\n'),k=b.match(/<!-- twsp-note (\{.*\}) -->/);if(!k||i.pull_request)return null;
 try{var m=JSON.parse(k[1]);if(typeof m.id!=='string'||typeof m.screen!=='string')return null;
  var n={sel:'',txt:'',rx:0,ry:0,kind:KINDS[0],ctx:'',ver:'',ct:i.created_at,ut:i.updated_at};META.forEach(function(x){if(m[x]!=null)n[x]=/^(rx|ry)$/.test(x)?Number(m[x])||0:x==='del'?m[x]===true:String(m[x])});
  n.body=b.split(SEP.trim())[0].trim();n.done=i.state==='closed';n.issue=i.number;return n}catch(x){return null}
}
function pull(page,since){
 return call('GET','/repos/'+cfg.repo+'/issues?state=all&sort=updated&direction=asc&per_page=100&page='+page+(since?'&since='+encodeURIComponent(since):'')).then(function(l){
  l.forEach(function(i){var r=fromIssue(i);if(i.updated_at>(cfg.next||''))cfg.next=i.updated_at;if(!r)return;
   var n=arr.filter(function(x){return x.id===r.id})[0];
   if(n&&n.dirty){n.issue=r.issue;return}
   if(r.del){arr=arr.filter(function(x){return x!==n});return}
   if(n)Object.assign(n,r);else arr.push(r)});
  return l.length===100?pull(page+1,since):null});
}
function push(){
 var n=arr.filter(function(x){return x.dirty})[0];if(!n)return Promise.resolve();
 var ut=n.ut,id=n.id,d=toIssue(n),p='/repos/'+cfg.repo+'/issues';
 return (n.issue?call('PATCH',p+'/'+n.issue,d):call('POST',p,{title:d.title,body:d.body}).then(function(i){
  var c=byId(id);if(c){c.issue=i.number;persist()}return d.state==='closed'?call('PATCH',p+'/'+i.number,{state:'closed'}):i})).then(function(){
  var c=byId(id);if(c&&c.ut===ut){if(c.del)arr=arr.filter(function(x){return x!==c});else delete c.dirty}
  persist();return push()});
}
function byId(id){return arr.filter(function(x){return x.id===id})[0]}
var tm,again=false;function later(){clearTimeout(tm);if(cfg.token)tm=setTimeout(sync,1200)}
function sync(){
 if(!cfg.token)return;if(st.busy){again=true;return}
 st.busy=true;st.msg='';st.err=false;cfg.next=cfg.since||'';if(!panel.hidden)renderPanel();
 pull(1,cfg.since).then(push).then(function(){if(cfg.next)cfg.since=cfg.next},function(x){st.msg=x.message;st.err=true}).then(function(){st.busy=false;delete cfg.next;LS.set(KC,JSON.stringify(cfg));persist();render();if(again){again=false;later()}});
}
window.addEventListener('online',sync);document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});
window.addEventListener('storage',function(e){if(e.key===K){arr=json(K,[]);render()}else if(e.key===KC)cfg=json(KC,{})});

render();sync();
var dr=json(KD,null);if(dr&&dr.screen&&dr.body){openEdit(dr);toast('已還原上次沒存完的筆記')}
})();
