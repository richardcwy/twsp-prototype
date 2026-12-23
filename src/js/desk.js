(function(){
/* ===== Support：自建案件的模擬 =====
   案件、回覆與狀態只留在這一頁的記憶體，重新整理就還原；沒有連到任何後端或 AI。
   STORE 是唯一讀寫案件的地方，日後換成真的 API 或 ITSM 只改這一段。 */
var R=document.getElementById('s-desk'),SD=document.getElementById('dk-side'),MN=document.getElementById('dk-main');
var ST=['已送出','處理中','等你補件','已解決','已結案'],TEAM={'報帳系統':'財務系統組','門禁':'總務處 門禁組','印表機':'資訊處 桌面支援','會議室':'總務處 空間組','其他':'Support 服務台'},IMP=['只有我','我們團隊','很多人'];
var STORE={n:1047,
 cases:[{id:'SUP-1046',t:'門禁卡補發',s:'門禁',i:'只有我',st:2,log:[['我','門禁卡遺失，需要補發。','12/22 16:20'],['總務處 門禁組','請補上遺失日期與最後使用的門。','12/23 09:05']]},
  {id:'SUP-1042',t:'三樓印表機卡紙',s:'印表機',i:'我們團隊',st:1,log:[['我','三樓東側的印表機一直卡紙。','12/22 10:12'],['資訊處 桌面支援','已派人處理，預計下午完成。','12/22 11:30']]}],
 ideas:[{t:'一次上傳多張發票',s:'報帳系統',n:12,st:'評估中'},{t:'行事曆顯示交通車時刻',s:'其他',n:31,st:'已排入'},{t:'會議室可以候補',s:'會議室',n:8,st:'評估中'}],
 add:function(c){c.id='SUP-'+STORE.n++;c.st=0;c.log=[['我',c.d||c.t,now()]];STORE.cases.unshift(c);return c},
 say:function(c,who,txt,st){c.log.push([who,txt,now()]);if(st!=null)c.st=st}};
var KB=[[/差旅|出差/,'可以，回程後 30 天內都能送出報帳。','差旅報帳作業規範'],[/密碼|登入/,'改用公司帳號單一登入後，不必再記各系統的密碼。忘記密碼請在登入頁按「忘記密碼」。','單一登入說明'],[/請假|特休/,'請假從「人事」申請，核准後行事曆會自動顯示為外出。','請假作業說明']];
var v={view:'me',sel:null,chat:[]};
function now(){var d=new Date();return (d.getMonth()+1)+'/'+d.getDate()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
function e(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function chip(n){return '<span class="st st'+n+'">'+(n===2&&v.view==='team'?'等使用者補件':ST[n])+'</span>'}
function guess(q){return /報帳|發票|差旅/.test(q)?'報帳系統':/門禁|刷卡/.test(q)?'門禁':/印表機|卡紙/.test(q)?'印表機':/會議室/.test(q)?'會議室':'其他'}
function form(d,man){return '<form class="cd" data-form="case"><h3>'+(man?'填表單報案':'報案草稿')+'</h3><div class="f"><label for="dk-t">問題</label><input id="dk-t" name="t" required maxlength="60" value="'+e(d.t)+'"><label for="dk-s">服務</label><select id="dk-s" name="s">'+Object.keys(TEAM).map(function(k){return '<option'+(k===d.s?' selected':'')+'>'+k+'</option>'}).join('')+'</select><label for="dk-i">影響</label><select id="dk-i" name="i">'+IMP.map(function(k){return '<option>'+k+'</option>'}).join('')+'</select><label for="dk-d">補充說明</label><textarea id="dk-d" name="d" rows="3">'+e(d.d||'')+'</textarea><span>送給</span><div class="to">'+TEAM[d.s]+'</div><span>自動附上</span><div>服務版本、發生時間、traceId</div></div><div class="bt"><button class="b p">送出報案</button><button type="button" class="b" data-a="cancel">取消</button></div></form>'}
function side(){
 var L=STORE.cases,h='';
 if(v.view==='me'){
  h='<button type="button" class="new" data-a="new">問問題或報案</button><h2>我的案件</h2>'+L.map(item).join('')+'<h2>我的建議</h2>'+(STORE.ideas.filter(function(x){return x.me}).map(function(x){return '<button type="button" class="it" data-a="ideas">'+e(x.t)+'<span>'+x.st+'，'+x.n+' 人附議</span></button>'}).join('')||'<p class="nt" style="margin:4px 10px">還沒有。附議或提出後會列在這裡。</p>')+'<button type="button" class="it" data-a="ideas"'+(v.sel==='ideas'?' aria-current="true"':'')+' style="color:#2A4FD7">看所有建議</button><h2>服務狀態</h2><div class="ok">全部正常</div>';
 }else{
  h=[[0,'待接手'],[1,'處理中'],[2,'等使用者補件'],[3,'等使用者確認'],[4,'已結案']].map(function(g){var a=L.filter(function(c){return c.st===g[0]});return a.length?'<h2>'+g[1]+'（'+a.length+'）</h2>'+a.map(item).join(''):''}).join('');
 }
 SD.innerHTML=h;
 var w=L.filter(function(c){return c.st===2||c.st===3}).length,r=document.querySelector('#twsp-rail .nav[href="#s-desk"]'),s=r.querySelector('.sum');s.textContent=w;s.style.display=w?'':'none';r.setAttribute('aria-label','Support'+(w?'，'+w+' 則等你回應':''))}
function item(c){return '<button type="button" class="it" data-case="'+c.id+'"'+(v.sel===c.id?' aria-current="true"':'')+'>'+e(c.t)+'<span>'+chip(c.st)+c.id+'</span></button>'}
function main(){
 var c=STORE.cases.filter(function(x){return x.id===v.sel})[0];
 if(c)return MN.innerHTML=detail(c);
 if(v.sel==='ideas')return MN.innerHTML='<div class="hd"><h2>建議</h2></div><p class="nt">有相同想法就附議，負責團隊會一起看。有結果時通知你。</p>'+STORE.ideas.map(function(x,i){return '<div class="cd" style="margin:0"><h3 style="margin:0">'+e(x.t)+'</h3><p class="nt" style="margin-top:4px">'+TEAM[x.s]+'，'+x.st+'，'+x.n+' 人附議</p><div class="bt"><button type="button" class="b'+(x.me?'':' p')+'" data-up="'+i+'">'+(x.me?'取消附議':'附議並追蹤')+'</button></div></div>'}).join('');
 if(v.view==='team')return MN.innerHTML='<div class="hd"><h2>選一個案件開始處理</h2></div><p class="nt">這裡示範負責團隊看到的畫面。接手、要求補件或標示已解決後，切回「我」就看得到變化。</p>';
 MN.innerHTML=(v.chat.length?'':'<div class="hd"><h2>需要什麼協助？</h2></div><p class="nt">直接描述就好。Support 先找答案，解決不了再幫你報案，送出前你都能修改。</p><div class="sug"><button type="button" class="b" data-q="上個月的差旅還能報帳嗎？">上個月的差旅還能報帳嗎？</button><button type="button" class="b" data-q="報帳系統沒辦法上傳發票">報帳系統沒辦法上傳發票</button><button type="button" class="b" data-q="建議發票可以一次上傳多張">建議發票可以一次上傳多張</button></div>')+v.chat.map(function(m){return m[0]==='me'?'<div class="me">'+e(m[1])+'</div>':'<div class="ag"><b>Support</b>'+m[1]+'</div>'}).join('')+'<form class="ask" data-form="ask"><input name="q" aria-label="描述問題" placeholder="描述問題，或提出建議" autocomplete="off"><button class="b p">送出</button></form><p class="nt">不想用 AI？<button type="button" class="b" data-a="manual" style="margin-left:8px">改填表單</button> <button type="button" class="b" data-a="human">找真人</button></p>'}
function detail(c){
 var t=v.view==='team',own=TEAM[c.s],o=[0,1,3,4],a='';
 if(t){a=c.st===0?'<div class="bt"><button type="button" class="b p" data-to="1" data-m="已接手，正在查看。">接手</button></div>':c.st===1?'<form data-form="reply"><div class="bt" style="flex-wrap:nowrap"><input name="q" class="b" style="flex:1;min-width:0;cursor:text" aria-label="回覆內容" placeholder="回覆使用者" autocomplete="off"><button class="b">回覆</button></div></form><div class="bt"><button type="button" class="b" data-to="2" data-m="請補上錯誤畫面的截圖或發生步驟。">要求補件</button><button type="button" class="b p" data-to="3" data-m="問題已修正，請再試一次。">標示已解決</button></div>':'<p class="nt" style="margin-top:12px">'+(c.st===4?'案件已結案。':'等使用者回應。切回「我」可以繼續。')+'</p>'}
 else a=c.st===3?'<div class="bt"><button type="button" class="b p" data-to="4" data-m="確認已解決。">確認解決</button><button type="button" class="b" data-to="1" data-m="還沒解決，請再看一下。">還沒解決</button></div>':c.st===4?'<div class="bt"><button type="button" class="b" data-to="1" data-m="問題又出現了，重新開啟。">重新開啟</button></div>':'<form data-form="reply"><div class="bt" style="flex-wrap:nowrap"><input name="q" class="b" style="flex:1;min-width:0;cursor:text" aria-label="'+(c.st===2?'補件內容':'補充內容')+'" placeholder="'+(c.st===2?'補上對方要的資料':'補充說明')+'" autocomplete="off"><button class="b p">'+(c.st===2?'送出補件':'送出')+'</button></div></form>';
 var cur=c.st===2?1:c.st;
 return '<div class="cd" style="margin:0"><div class="hd"><h2>'+e(c.t)+'</h2>'+chip(c.st)+'<span class="nt">'+c.id+'</span></div><ol class="stp">'+o.map(function(n){return '<li class="'+(n<=cur?'d':'')+(n===cur?' n':'')+'">'+ST[n]+'</li>'}).join('')+'</ol><dl class="dl"><dt>服務</dt><dd>'+e(c.s)+'</dd><dt>負責團隊</dt><dd>'+own+'</dd><dt>影響</dt><dd>'+e(c.i)+'</dd></dl></div><div class="cd" style="margin:0"><h3>往來紀錄</h3><ol class="lg">'+c.log.map(function(l){return '<li><b>'+e(l[0]==='我'&&t?'王小明':l[0])+'</b><small>'+l[2]+'</small><br>'+e(l[1])+'</li>'}).join('')+'</ol>'+a+'</div>'}
function draw(){[].forEach.call(R.querySelectorAll('[data-view]'),function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v.view))});side();main()}
function ask(q){
 v.sel=null;v.chat.push(['me',q]);var g=guess(q),k=KB.filter(function(x){return x[0].test(q)})[0];
 if(/建議|希望|可不可以|能不能/.test(q)){var i=STORE.ideas.map(function(x){return x.t}).findIndex(function(t){return /多張|發票/.test(q)&&/發票/.test(t)||/會議室/.test(q)&&/會議室/.test(t)});
  v.last=q;v.chat.push(['ag',i>=0?'已經有一則相同的建議：<b>'+e(STORE.ideas[i].t)+'</b>，'+STORE.ideas[i].n+' 人附議，'+STORE.ideas[i].st+'。<div class="bt"><button type="button" class="b p" data-up="'+i+'" data-on="1">附議並追蹤</button><button type="button" class="b" data-a="idea">另外提一則</button></div>':'目前沒有相同的建議。要送給'+TEAM[g]+'嗎？<div class="bt"><button type="button" class="b p" data-a="idea">送出建議</button></div>'])}
 else if(k&&!/沒辦法|失敗|不能|壞|錯誤|無法/.test(q)){v.last=q;v.chat.push(['ag',k[1]+'<div class="sr">出處：'+k[2]+'</div><div class="bt"><button type="button" class="b" data-a="done">解決了</button><button type="button" class="b" data-a="file">沒解決，幫我報案</button></div>'])}
 else v.chat.push(['ag','目前沒有公告中的事故。我先整理好草稿，你確認後才會送出。'+form({t:q.slice(0,60),s:g})]);
 draw();foot()}
function drop(){v.chat.forEach(function(m){if(m[0]==='ag')m[1]=m[1].replace(/<form[\s\S]*<\/form>/,'').replace(/<div class="bt">[\s\S]*?<\/div>/g,'')})}
function foot(){var f=MN.querySelector('.ask');if(f){f.scrollIntoView({block:'nearest'});}}
R.addEventListener('click',function(ev){
 var b=ev.target.closest('button');if(!b)return;var d=b.dataset,c;
 if(d.view){v.view=d.view;if(d.view==='team'&&v.sel==='ideas')v.sel=null;return draw()}
 if(d.case){v.sel=d.case;return draw()}
 if(d.q)return ask(d.q);
 if(d.to){c=STORE.cases.filter(function(x){return x.id===v.sel})[0];STORE.say(c,v.view==='team'?TEAM[c.s]:'我',d.m,+d.to);return draw()}
 if(d.up){var x=STORE.ideas[+d.up];if(d.on){if(!x.me){x.me=1;x.n++}drop();v.chat.push(['ag','已附議，共 '+x.n+' 人。有結果時會通知你。'])}else{x.me=x.me?0:1;x.n+=x.me?1:-1}return draw()}
 if(d.a==='new'){v.sel=null;v.chat=[];draw();var q=MN.querySelector('.ask input');return q&&q.focus()}
 if(d.a==='ideas'){v.sel='ideas';return draw()}
 if(d.a==='done'){drop();v.chat.push(['ag','太好了，這次不會留下案件。']);return draw()}
 if(d.a==='file'){drop();v.chat.push(['ag','我把剛才的內容整理成草稿。'+form({t:v.last.slice(0,60),s:guess(v.last)})]);draw();return foot()}
 if(d.a==='idea'){drop();STORE.ideas.unshift({t:v.last.slice(0,60),s:guess(v.last),n:1,st:'已收到',me:1});v.chat.push(['ag','建議已送出，會列在「我的建議」。']);return draw()}
 if(d.a==='manual'){drop();v.chat.push(['ag','不經過 AI，直接填寫：'+form({t:'',s:'其他'},1)]);draw();document.getElementById('dk-t').focus();return}
 if(d.a==='human'){drop();v.chat.push(['ag','示範：這裡會轉給 Support 服務台的值班同仁，並沿用同一段對話，不必重講一次。非上班時間則改成留言報案。']);return draw()}
 if(d.a==='cancel'){drop();v.chat.push(['ag','已取消，沒有送出。']);return draw()}
});
R.addEventListener('change',function(ev){if(ev.target.name==='s')R.querySelector('.to').textContent=TEAM[ev.target.value]});
R.addEventListener('submit',function(ev){ev.preventDefault();var f=ev.target,k=f.dataset.form,q=f.elements.q&&f.elements.q.value.trim(),c;
 if(k==='ask'){if(q)ask(q);return}
 if(k==='reply'){if(!q)return;c=STORE.cases.filter(function(x){return x.id===v.sel})[0];STORE.say(c,v.view==='team'?TEAM[c.s]:'我',q,v.view==='me'&&c.st===2?1:null);return draw()}
 c=STORE.add({t:f.elements.t.value.trim()||'未命名的問題',s:f.elements.s.value,i:f.elements.i.value,d:f.elements.d.value.trim()});drop();v.chat.push(['ag','已送出 <b>'+c.id+'</b>，由'+TEAM[c.s]+'處理。<div class="bt"><button type="button" class="b p" data-case="'+c.id+'">查看案件</button></div>']);draw()});
draw();
})();
