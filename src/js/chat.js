(function(){
/* ===== 訊息：切換頻道與私訊、討論串側板、送出訊息 =====
   送出的內容只留在這一頁的記憶體，重新整理就還原；沒有連到任何後端或 AI。 */
var r=document.getElementById('s-chat'),D={"av":{"張雅婷":["雅","#E8F5EC","#15803D"],"林志豪":["志","#FEF3E2","#B45309"],"李宗翰":["宗","#E6F4F6","#0E7490"],"許美玲":["美","#F0F2F5","#3F4654"],"王小明":["明","#EEF2FF","#2A4FD7"],"陳怡君":["怡","#E6F4F6","#0E7490"],"吳俊傑":["俊","#EEF2FF","#2A4FD7"],"林佳蓉":["佳","#FEF3E2","#B45309"],"周建宏":["宏","#E8F5EC","#15803D"],"柏翰":["翰","#F0F2F5","#3F4654"],"黃郁雯":["郁","#FEF3E2","#B45309"],"蔡承恩":["承","#E6F4F6","#0E7490"]},"c":{"財務部 全體":["組織頻道","46 位成員 · 擁有者 財務部部長","o",[["黃郁雯","09:10","財務部尾牙分組名單放在公告了，有要換組的今天下班前跟我說。"],["李宗翰","09:32","會計課這邊沒問題。",[["黃郁雯","09:35","收到，謝謝！"]]]]],"新竹辦公室":["組織頻道","312 位成員 · 擁有者 行政處","o",[["黃郁雯","08:45","3 樓茶水間的飲水機今天下午換濾心，14:00–15:00 請先用 2 樓的。"],["周建宏","11:16","有人撿到一張識別證，放在 1 樓櫃台。"]]],"報帳系統無法上傳發票":["戰情群組","14 位成員","w",[["陳怡君","09:50","09:41 起，報帳系統上傳發票會失敗，已經有 23 位同仁回報。我是這班的值班，先在這裡同步。"],["張雅婷","10:02","會計課這邊確認受影響，年底關帳 12/27 截止，請優先處理。"],["周建宏","10:15","檔案服務正常，問題在報帳系統的憑證，正在更新。",[["陳怡君","10:18","更新要多久？"],["周建宏","10:21","約 30 分鐘，完成後請會計課幫忙測試。"]]],["陳怡君","10:40","暫時做法：先送出報帳單，發票晚點補傳，不影響收件時間。"],["陳怡君","10:58","憑證更新完成，會計課測試中。確認沒問題後標示已解決。"]],{"id":"SUP-1045","st":"處理中","team":"財務系統組","duty":"陳怡君（到 20:00）","next":"周建宏","org":"財務部、資訊處、供應鏈系統組"}],"月結匯率沒有更新":["戰情群組","7 位成員","w",[["李宗翰","11:05","今天的匯率還停在 12/18，匯兌損益先不要認列。"],["周建宏","11:20","匯率來源的排程昨晚沒跑完，正在重跑。",[["李宗翰","11:26","跑完請通知我，我再核對一次。"]]],["周建宏","13:12","重跑完成，請會計課核對。"]],{"id":"SUP-1044","st":"處理中","team":"財務系統組","duty":"周建宏（到 20:00）","next":"陳怡君","org":"財務部、資訊處"}],"新竹三廠門禁刷卡異常":["戰情群組","11 位成員","w",[["黃郁雯","08:30","三廠 B 棟東側門刷卡沒有反應，已派警衛協助人工登記。"],["吳俊傑","08:52","B 棟早班已改走西側門，現場沒有受阻。"],["黃郁雯","12:40","廠商確認是讀卡機故障，備品今天 16:00 到。"]],{"id":"SUP-1041","st":"處理中","team":"總務處 門禁組","duty":"黃郁雯（到 24:00）","next":"總務處夜班","org":"總務處、新竹三廠、資訊處、門禁廠商（外部）"}],"供應商付款檔重複產生":["戰情群組","6 位成員","w",[["許美玲","昨天 15:10","同一批付款檔產生了兩次，我已經先擋下，沒有送銀行。"],["周建宏","昨天 15:35","謝謝，重複的那份已經作廢，正在查為什麼會產生兩次。"]],{"id":"SUP-1039","st":"處理中","team":"供應鏈系統組","duty":"周建宏（到 20:00）","next":"陳怡君","org":"財務部、供應鏈系統組"}],"差旅訂票網頁打不開":["戰情群組","9 位成員","w",[["蔡承恩","12/21 09:15","訂票網頁一直打不開，業務處好幾個人都一樣。"],["陳怡君","12/21 10:05","已恢復，是網路設定造成的。請再試一次，沒問題我就結案。"]],{"id":"SUP-1036","st":"已解決","team":"資訊處 桌面支援","duty":"—","next":"—","org":"業務處、資訊處"}],"實驗室冷氣異常":["戰情群組","8 位成員","w",[["柏翰","12/18 14:20","二樓實驗室溫度升到 27 度，量測先暫停。"],["黃郁雯","12/18 16:05","冷氣已修復，目前 22 度，會再觀察到明天早上。"]],{"id":"SUP-1031","st":"已解決","team":"總務處 空間組","duty":"—","next":"—","org":"研發一處、總務處"}],"差旅與報帳問答":["共用群組","1,204 位成員 · 擁有者 張雅婷","p",[["柏翰","10:48","請問搭高鐵沒留票根，電子票證的截圖可以嗎？",[["張雅婷","10:55","可以，截圖要看得到日期、區間和金額。"]]],["蔡承恩","12:36","國內出差的膳雜費需要附收據嗎？"]]],"新進同仁 2027-01":["共用群組","15 位成員 · 擁有者 人資專員","p",[["林佳蓉","昨天 11:05","大家好，我 2027/01/01 調到會計課，請多指教。"],["李宗翰","昨天 11:20","歡迎！第一天我帶你熟悉系統。"]]],"全公司公告":["共用群組","唯讀 · 只有發布單位可以發言","r",[["黃郁雯","12/21 09:00","元旦連假 2027/01/01 至 01/03，完整公告請到「公告」查看。"]]]},"d":{"張雅婷":["財務部 會計課 · 在線",[["張雅婷","11:34","你 12 月的停車費單據好像還沒附。"],["張雅婷","11:35","今天補就來得及。"]]],"陳怡君":["資訊處 · 在線",[["王小明","昨天 17:40","筆電那張採購單我明天看。"],["陳怡君","09:20","謝謝！今天 18:00 前簽就可以，新人 1 月初要用。"]]],"吳俊傑":["財務部 · 課長 · 在線",[["吳俊傑","10:30","下午的關帳進度會你主持可以嗎？我可能會晚 5 分鐘。"],["王小明","10:33","可以，我先開始。"]]],"李宗翰":["財務部 會計課 · 組長 · 在線",[["王小明","11:25","checklist 第 4 步改得很清楚，謝謝。"],["李宗翰","11:28","不客氣，有漏的再跟我說。"]]],"許美玲":["財務部 會計課 · 在線",[["許美玲","10:35","志豪的付款審核我接手了，今天有 3 筆要你確認。"],["王小明","10:50","好，我中午前看完。"]]],"林志豪":["財務部 會計課 · 請假至 12/24，代理人 許美玲",[["林志豪","昨天 17:55","我明天開始請假，交接清單放在頻道的文件裡。"],["王小明","昨天 18:02","收到，好好休息。"]]],"林佳蓉":["2027/01/01 調入 會計課 · 離線",[["林佳蓉","昨天 15:12","想先了解月結流程，有建議先看的文件嗎？"],["王小明","昨天 15:30","先看「年底關帳 checklist」，報到後我再跟你講一次。"]]],"周建宏":["供應鏈系統組 · 在線",[["周建宏","12/21 10:05","供應商主檔的清單麻煩財務在 12/30 前確認。"],["王小明","12/21 10:20","沒問題，美玲會先看。"]]],"柏翰":["研發一處 · 離線",[["柏翰","12/18 16:42","實驗耗材的預算科目要掛哪一個？"],["王小明","12/18 17:01","掛「研發用耗材」，單價超過 8 萬的另外走資產。"]]],"黃郁雯":["財務部 · 在線",[["黃郁雯","09:12","尾牙你要帶眷屬嗎？"],["王小明","09:14","一位，謝謝。"]]],"蔡承恩":["業務處 · 公出，離線",[["蔡承恩","12/21 13:20","客戶的付款條件想改成月結 60 天，需要財務評估。"],["王小明","12/21 14:10","請把客戶資料寄給我，我這週回覆。"]]]}};
var HOME='c:財務部 會計課',ME='王小明',cur=HOME,from=null,used=false,drafts={},boxes={},open_=null;
var q=function(s,p){return (p||r).querySelector(s)},qa=function(s,p){return [].slice.call((p||r).querySelectorAll(s))};
var input=q('.mn .cp input'),PX=q('[data-panel="x"]'),STAR=q('.av.ai').innerHTML;
boxes[HOME]=q('.ms');
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function name(c){return (c[0]==='c'?'# ':'')+c.slice(2)}
function avatar(n,s){var a=D.av[n],e=el('span','av',a[0]);e.setAttribute('aria-hidden','true');e.style.cssText='width:'+s+'px;height:'+s+'px;background:'+a[1]+';color:'+a[2]+';font-size:'+(s>30?14:12)+'px';return e}
function rich(e,t){t.split(/(@AI(?![A-Za-z0-9]))/i).forEach(function(p){if(/^@AI$/i.test(p))e.appendChild(el('span','at','@AI'));else if(p)e.appendChild(document.createTextNode(p))});return e}
function msg(n,t,x){var m=el('div','m'),b=el('div'),w=el('div','w');m.appendChild(avatar(n,36));w.appendChild(el('b','',n));w.appendChild(document.createTextNode(' '));w.appendChild(el('span','meta',t));b.appendChild(w);b.appendChild(rich(el('div','x'),x));m.appendChild(b);return m}
function aiMsg(who){var m=el('div','m'),a=el('span','av ai'),b=el('div'),w=el('div','w'),k=el('span','chip','AI'),n=el('div','an');a.setAttribute('aria-hidden','true');a.style.cssText='width:36px;height:36px';a.innerHTML=STAR;k.style.cssText='background:#EEF2FF;color:#1D3BA8';
 w.appendChild(el('b','','TW$P 助理'));w.appendChild(document.createTextNode(' '));w.appendChild(k);w.appendChild(document.createTextNode(' '));w.appendChild(el('span','meta',now()+' · 回覆 '+who));
 n.appendChild(el('div','','這裡是 prototype，沒有連到真的 AI，所以不會產生答案。'));n.appendChild(el('div','bn','正式版會在這裡回覆，並列出依據。完整的樣子請看「# 財務部 會計課」許美玲的提問。'));
 b.appendChild(w);b.appendChild(n);m.appendChild(a);m.appendChild(b);return m}
function now(){return '剛剛'}
function end(b){b.scrollTop=b.scrollHeight}
function chipText(b,n,last){b.textContent='';var s=el('span','stk');b._who.forEach(function(w){s.appendChild(avatar(w,24))});b.appendChild(s);b.appendChild(document.createTextNode(n+' 則回覆'));b.appendChild(el('small','','最後回覆 '+last))}
function box(c){
 if(boxes[c])return boxes[c];
 var b=el('div','ms'),l=c[0]==='c'?D.c[c.slice(2)][3]:D.d[c.slice(2)][1],day='';b.setAttribute('role','log');b.setAttribute('aria-label',name(c)+' 的訊息');b.tabIndex=0;
 l.forEach(function(x){var p=x[1].split(' '),d=p.length>1?p[0]:'今天';if(d!==day){day=d;b.appendChild(el('div','day',d))}
  var m=msg(x[0],p[p.length-1],x[2]);
  if(x[3]){var t=el('button','th');t.type='button';t.setAttribute('aria-expanded','false');t._who=x[3].map(function(z){return z[0]}).filter(function(z,i,a){return a.indexOf(z)===i});t._t={root:x,c:c,m:m,chip:t};chipText(t,x[3].length,x[3][x[3].length-1][1].split(' ').pop());m.lastChild.appendChild(t)}
  b.appendChild(m)});
 b.hidden=true;boxes[HOME].parentNode.insertBefore(b,boxes[HOME].nextSibling);return boxes[c]=b}
/* 討論串：會計課的四則是寫好的側板，其他對話用共用側板 x */
function open(t,focus){
 if(t&&t!=='all')show('msg');
 open_=t;var y=typeof t==='object'&&t?t:null,id=y?'x':t;
 if(y){q('.tn',PX).textContent=name(y.c);q('.ta',PX).textContent='同時傳到 '+name(y.c);q('.cp input',PX).value='';q('.al input',PX).checked=false;
  var tb=q('.tb',PX);tb.textContent='';var o=y.root;tb.appendChild(msg(o[0],o[1].split(' ').pop(),o[2]));var d=el('div','day',o[3].length+' 則回覆');d.style.marginTop='8px';tb.appendChild(d);o[3].forEach(function(z){tb.appendChild(z[0]==='AI'?aiMsg(z[2]):msg(z[0],z[1].split(' ').pop(),z[2]))})}
 qa('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==id});
 qa('.mn .m').forEach(function(m){m.classList.toggle('sel',!!t&&(y?m===y.m:m.dataset.root===t))});
 qa('.th,[aria-expanded][data-th]').forEach(function(b){b.setAttribute('aria-expanded',String(!!t&&(y?b._t===y:b.dataset.th===t)))});
 if(focus){var p=id&&q('[data-panel="'+id+'"] .xb');if(p)p.focus();else if(from&&from.offsetParent)from.focus()}
}
function go(c,keep){
 if(c===cur)return;
 drafts[cur]=input.value;clearUnread(cur);boxes[cur].hidden=true;cur=c;var b=box(c);clearUnread(c);
 if(!keep)open('');
 var ch=c[0]==='c',home=c===HOME,i=home?['組織頻道','14 位成員 · 擁有者 吳俊傑（課長）','o']:ch?D.c[c.slice(2)]:null,ro=ch&&i[2]==='r';
 q('.ct').textContent=name(c);q('.cm').textContent=ch?(home?i[1]:i[0]+' · '+i[1]):D.d[c.slice(2)][0];caseBar(i&&i[4]);
 q('.cb').hidden=!ch||ro;if(ch)q('.cb').setAttribute('href',i[2]==='o'?'#s-orgchannel':'#s-channel');
 tabs();
 input.value=drafts[c]||'';input.disabled=ro;input.placeholder=ro?'這個頻道只有發布單位可以發言':'傳訊息'+(ch?'到 ':'給 ')+name(c);q('.mn .cp').classList.toggle('ro',ro);
 q('.hp').lastChild.textContent=ch?' 可以直接問 TW$P 助理，頻道裡的人都看得到問題與回覆。':' 可以直接問 TW$P 助理，你和'+c.slice(2)+'都看得到問題與回覆。';q('.hp').style.visibility=ro?'hidden':'';
 qa('[data-c]').forEach(function(a){if(a.dataset.c===c)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 end(b);if(innerWidth<=720)q('.mn').scrollIntoView();
}
/* 戰情群組：編號與狀態來自案件（Support 的 SUP 流水號），群組本身不另外編號 */
function caseBar(k){var w=q('.wr');w.hidden=!k;w.textContent='';if(!k)return;
 var f=function(l,v,c){var s=el('span','',l+' ');s.appendChild(el('b',c||'',v));w.appendChild(s)};
 f('案件',k.id,'id');w.appendChild(el('span','chip '+(k.st==='已解決'?'ok':'ing'),k.st));if(k.duty!=='—')f('值班',k.duty);if(k.next!=='—')f('下一班',k.next);f('負責',k.team);f('參與單位',k.org)}
function clearUnread(c){var a=q('[data-c="'+c+'"]'),b=a&&q('.bdg',a);if(b)b.remove();if(a)a.classList.remove('un')}
function post(c,x){var b=box(c);b.appendChild(msg(ME,now(),x));end(b)}
function ask(x,f){if(/@AI(?![A-Za-z0-9])/i.test(x))setTimeout(f,700)}
r.addEventListener('submit',function(e){
 e.preventDefault();var f=e.target,i=q('input',f),x=i.value.trim(),p=f.closest('.tp');if(!x||i.disabled)return;i.value='';
 if(!p){var c=cur;drafts[c]='';clearUnread(c);post(c,x);ask(x,function(){var b=box(c);b.appendChild(aiMsg(ME));end(b)});return}
 var tb=q('.tb',p),y=p===PX?open_:null,k=q('.al input',p),c2=y?y.c:HOME,day=qa('.day',tb).pop(),chip=y?y.chip:q('.mn .th[data-th="'+p.dataset.panel+'"]');
 function bump(){
  var n=y?y.root[3].length:(p._n=(p._n==null?(parseInt(day.textContent,10)||0):p._n)+1);day.textContent=n+' 則回覆';
  if(y){if(y.chip._who.indexOf(ME)<0)y.chip._who.push(ME);chipText(chip,n,now())}
  else{chip._who=chip._who||qa('.stk .av',chip).map(function(a){for(var z in D.av)if(D.av[z][0]===a.textContent)return z}).filter(Boolean);if(chip._who.indexOf(ME)<0)chip._who.push(ME);chipText(chip,n,now());var l=q('.li[data-th="'+p.dataset.panel+'"] small');if(l)l.textContent=name(HOME)+' · '+n+' 則回覆 · '+now()}
 }
 function add(node,rec){if(y)y.root[3].push(rec);if(!y||open_===y)tb.appendChild(node);bump();end(tb)}
 add(msg(ME,now(),x),[ME,now(),x]);if(k.checked){post(c2,x);k.checked=false}
 ask(x,function(){add(aiMsg(ME),['AI',now(),ME])});
});
/* 注音、拼音選字時按 Enter 不送出 */
r.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&e.target.matches('.cp input')&&(e.isComposing||e.keyCode===229))e.preventDefault();
 if(e.key==='Escape'&&!e.isComposing&&q('.tp:not([hidden])'))open('',true)});
r.addEventListener('click',function(e){
 var a=e.target.closest('[data-c]');if(a){go(a.dataset.c);return}
 var b=e.target.closest('.th,[data-th]');if(!b)return;var t=b._t||b.dataset.th;
 if(t&&!b.closest('.tp'))from=b;if(b.getAttribute('aria-expanded')==='true')t='';
 if(typeof t==='string'&&/^t\d$/.test(t)&&cur!==HOME)go(HOME,true);
 open(t,true)});
/* ===== 頻道分頁：服務在頻道裡打開 =====
   每個分頁對應一個容器（公告例外，頻道是它的發送對象）。資料只在記憶體，重新整理就還原。 */
var T={"財務部 會計課":[["ann","",[["元旦連假與人事系統停機","人資處","12/21",1,"元旦連假為 2027/01/01 至 01/03。人事系統在 01/02 停機維護，請假請提前送出。"],["年底關帳時程","財務部 會計課","12/18",0,"12/27 收件截止，12/30 調整分錄，12/31 關帳。"]]],["cal","會計課行事曆",[[1,"16:00","關帳進度","吳俊傑"],[2,"","特休（至 12/24）","林志豪"],[2,"10:00","月結系統核對","陳怡君"],[3,"14:00","供應商主檔確認","許美玲"],[4,"","放假：行憲紀念日","公司官方"]]],["doc","會計課文件空間",[["年底關帳 checklist","李宗翰 編輯於 今天 11:18",["1. 收齊員工報帳與供應商發票（12/27 前）。","2. 核對應付帳款與銀行餘額。","3. 確認暫估費用。","4. 先對匯率，再認列匯兌損益。","5. 送課長覆核後關帳（12/31）。"]],["差旅報帳作業規範 v3","張雅婷 編輯於 12/16",["適用國內與國外出差的交通、住宿、膳雜費，於返回後 15 日內在「費用報帳」服務送出。","交通：票根或電子票證。","住宿：發票，抬頭為公司全名。","國外：匯率以出差首日台灣銀行牌告為準。"]],["會議紀錄 12/15","許美玲 編輯於 12/15",["12 月起，報帳統一由新版表單送出。","年底關帳分工維持去年的安排。"]]]],["drv","會計課共用硬碟",[["月結底稿 2026-11.xlsx","2.4 MB","李宗翰","12/10"],["調整分錄範本.xlsx","86 KB","李宗翰","今天"],["發票抬頭與統編說明.pdf","310 KB","張雅婷","12/02"]]],["tsk","會計課日常待辦",[["提醒還沒送單據的同仁","張雅婷","今天",0],["確認暫估費用清單","王小明","12/24",0],["安排林志豪特休期間的代理分工","王小明","12/22",1]]]],"財務部 全體":[["ann","",[["財務部尾牙分組名單","財務部","今天",0,"分組名單如附件，要換組請在今天下班前告訴黃郁雯。"]]],["cal","財務部行事曆",[[1,"17:30","尾牙換組截止","黃郁雯"],[4,"","放假：行憲紀念日","公司官方"]]]],"新竹辦公室":[["ann","",[["3 樓飲水機更換濾心","行政處","今天",0,"14:00–15:00 暫停使用，請改用 2 樓的飲水機。"]]]],"報帳系統無法上傳發票":[["ann","",[]],["tsk","SUP-1045 處理待辦",[["會計課測試上傳發票","張雅婷","今天",0],["更新報帳系統憑證","周建宏","今天",1]]],["doc","SUP-1045 處理紀錄",[["處理紀錄","陳怡君 編輯",["09:41 開始出現上傳失敗。","09:50 開戰情群組，值班 陳怡君。","10:15 查到原因：報帳系統憑證過期。","10:40 公布暫時做法。","10:58 憑證更新完成，測試中。"]]]]],"月結匯率沒有更新":[["ann","",[]],["tsk","SUP-1044 處理待辦",[["核對匯率","李宗翰","今天",0]]],["doc","SUP-1044 處理紀錄",[["處理紀錄","周建宏 編輯",["11:05 發現匯率沒有更新。","11:20 查到排程中斷，開始重跑。","13:12 重跑完成，等會計課核對。"]]]]],"新竹三廠門禁刷卡異常":[["ann","",[]],["tsk","SUP-1041 處理待辦",[["更換 B 棟東側門讀卡機","黃郁雯","今天",0]]],["doc","SUP-1041 處理紀錄",[["處理紀錄","黃郁雯 編輯",["08:20 東側門刷卡沒有反應。","08:30 改為人工登記。","12:40 廠商確認讀卡機故障，等備品。"]]]]],"供應商付款檔重複產生":[["ann","",[]],["tsk","SUP-1039 處理待辦",[["查出重複產生的原因","周建宏","12/24",0]]],["doc","SUP-1039 處理紀錄",[["處理紀錄","周建宏 編輯",["12/21 15:10 發現付款檔重複，已擋下。","12/21 15:35 作廢重複的付款檔。"]]]]],"差旅訂票網頁打不開":[["ann","",[]],["tsk","SUP-1036 處理待辦",[["確認訂票恢復正常","蔡承恩","12/21",1]]],["doc","SUP-1036 處理紀錄",[["處理紀錄","值班人員 編輯",["12/21 09:15 回報無法開啟。","12/21 10:05 修正網路設定，恢復正常。"]]]]],"實驗室冷氣異常":[["ann","",[]],["tsk","SUP-1031 處理待辦",[["隔天早上確認溫度","黃郁雯","12/19",1]]],["doc","SUP-1031 處理紀錄",[["處理紀錄","值班人員 編輯",["12/18 14:20 溫度異常，暫停量測。","12/18 16:05 冷氣修復。"]]]]],"差旅與報帳問答":[["ann","",[]],["doc","差旅與報帳 FAQ",[["沒有票根怎麼報？","張雅婷 編輯於 12/11",["可以用電子票證截圖，要看得到日期、區間和金額。"]]]]],"新進同仁 2027-01":[["ann","",[]],["doc","新人指南",[["第一天要做的事","人資專員 編輯於 12/14",["到 1 樓櫃台領識別證。","登入 TW$P，確認自己的單位與主管。"]]]]],"全公司公告":[["ann","",[["元旦連假公告","人資處","12/21",1,"元旦連假為 2027/01/01 至 01/03。"]]]]},EX={"doc":[["財務部共用文件",[["財務部通訊錄","黃郁雯 編輯於 12/08",["各課窗口與分機。"]]]]],"drv":[["財務部共用硬碟",[["核決權限表 2026.pdf","220 KB","黃郁雯","11/03"]]]],"tsk":[["Q4 預算檢討待辦",[["彙整各課差異說明","王小明","12/28",0]]]],"cal":[["財務部付款行事曆",[[3,"09:00","供應商付款日","許美玲"]]]]},on={},ad=q('.ad'),bx=q('.bx'),nav=q('.tabs'),DAY=['12/21（一）','12/22（二）','12/23（三）','12/24（四）','12/25（五）'];
var K={ann:['公告','','#s-announce'],doc:['文件','文件空間','#s-km','一起寫、一起查的頁面'],drv:['檔案','雲端硬碟','#s-drive','共用的檔案'],tsk:['待辦','待辦專案','#s-task','分工和追蹤進度'],cal:['行事曆','行事曆','#s-calendar','頻道的會議與重要日期']};
function btn(x,c,f){var b=el('button',c,x);b.type='button';b.onclick=f;return b}
function inp(p,l){var i=el('input','fi');i.type='text';i.placeholder=p||'';i.setAttribute('aria-label',l||p);i.maxLength=120;return i}
function list(){return cur[0]==='c'?T[cur.slice(2)]:null}
function label(t){return list().filter(function(x){return x[0]===t[0]})[0]===t?K[t[0]][0]:t[1]}
function tabs(){
 closeAd();var l=list();nav.hidden=!l;nav.textContent='';
 if(l){var a=on[cur]||'msg';[['msg']].concat(l,G[cur.slice(2)]?[['agt']]:[]).forEach(function(t){var id=t[0]==='msg'||t[0]==='agt'?t[0]:t,b=btn(id==='msg'?'訊息':id==='agt'?'Agent':label(t),'',function(){if(id!=='msg')open('');show(id)});if(a===id)b.setAttribute('aria-current','page');nav.appendChild(b)});
  if(cur!=='c:全公司公告'){var p=btn('','pl',function(){ad.hidden?openAd():closeAd(true)});p.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';p.setAttribute('aria-label','新增分頁');p.title='新增分頁';p.setAttribute('aria-expanded','false');nav.appendChild(p)}}
 view()}
function show(id){if((on[cur]||'msg')===id)return;on[cur]=id;tabs()}
function view(){var t=list()&&on[cur],s=!!t&&t!=='msg';boxes[cur].hidden=s;q('.mn .cp').hidden=s;q('.hp').hidden=s;bx.hidden=!s;if(t==='agt')drawAgent();else if(s)draw(t);else{bx.textContent='';end(boxes[cur])}}
function closeAd(f){if(ad.hidden)return;ad.hidden=true;var p=q('.pl',nav);if(p){p.setAttribute('aria-expanded','false');if(f)p.focus()}}
function openAd(){
 var p=q('.pl',nav);p.setAttribute('aria-expanded','true');ad.textContent='';ad.hidden=false;
 ad.appendChild(el('h3','','新增分頁'));ad.appendChild(el('div','meta','選一個共用服務，加到 '+name(cur)));
 var w=el('div');w.style.margin='8px -8px 0';
 ['doc','drv','tsk','cal'].forEach(function(k){var n=list().filter(function(t){return t[0]===k}).length;w.appendChild(row(K[k][0],K[k][3],n?'已有 '+n+' 個':'',function(){pick(k)}))});
 w.appendChild(row('簽核','不能加到頻道；簽核單用卡片分享到聊天','',null));ad.appendChild(w);
 ad.appendChild(el('div','nt','公告不用加：發給這個頻道的公告會自動出現在「公告」分頁。'));
 place();q('.op',ad).focus()}
function place(){var p=q('.pl',nav),m=q('.mn');ad.style.top=(nav.offsetTop+nav.offsetHeight+4)+'px';ad.style.left=Math.max(16,Math.min(p.offsetLeft-nav.scrollLeft,m.clientWidth-ad.offsetWidth-16))+'px'}
function row(n,d,s,f){var b=btn('','op',f);if(!f)b.disabled=true;b.appendChild(el('span','ic',n[0]));var x=el('span','',n);x.appendChild(el('small','',d));b.appendChild(x);if(s)b.appendChild(el('span','chip',s));return b}
function pick(k){
 ad.textContent='';ad.appendChild(el('h3','','新增'+K[k][0]+'分頁'));ad.appendChild(el('div','meta','每個分頁對應一個'+K[k][1]));
 var f=el('form'),nm=inp('','名稱');f.autocomplete='off';nm.value=cur.slice(2)+' '+K[k][0];
 var used=list().map(function(t){return t[1]}),o=[['new','建立新的'+K[k][1]]].concat(EX[k].filter(function(x){return used.indexOf(x[0])<0}).map(function(x){return [x[0],'使用既有的：'+x[0]]}));
 var nt=el('div','nt');
 function hint(){var v=q('input:checked',f).value;nm.hidden=v!=='new';nt.textContent=v==='new'?'頻道成員沿用頻道角色：管理、編輯或檢視。之後可以在「頻道設定與成員」逐一調整。':'只列出你有管理權限的'+K[k][1]+'。原本能用的人不變，頻道成員會依頻道角色多一份權限。'}
 o.forEach(function(x,i){var l=el('label','rd'),r=el('input');r.type='radio';r.name='adk';r.value=x[0];r.checked=!i;r.onchange=hint;l.appendChild(r);l.appendChild(el('span','',x[1]));f.appendChild(l);if(!i)f.appendChild(nm)});
 f.appendChild(nt);var a=el('div','ac');a.appendChild(btn('返回','btn',openAd));var s=el('button','btn p','新增分頁');s.type='submit';a.appendChild(s);f.appendChild(a);
 f.addEventListener('submit',function(e){e.preventDefault();e.stopPropagation();var v=q('input:checked',f).value,n=v==='new'?nm.value.trim():v;if(!n){nm.focus();return}
  var d=v==='new'?[]:EX[k].filter(function(x){return x[0]===v})[0][1].map(function(z){return z.slice()}),t=[k,n,d];t.added=true;list().push(t);
  boxes[cur].appendChild(el('div','sy',ME+' 新增了「'+n+'」分頁'));open('');on[cur]=t;tabs();var b=q('[aria-current]',nav);if(b){b.scrollIntoView({block:'nearest',inline:'nearest'});b.focus()}});
 ad.appendChild(f);hint();place();nm.focus();nm.select()}
/* 容器：在分頁下方的範圍直接使用服務 */
function draw(t,sel){
 var k=t[0],d=t[2],H=el('div','bh'),L=el('div'),A=el('div'),re=function(s){draw(t,s)};bx.textContent='';
 L.appendChild(el('b','',k==='ann'?'發給 '+name(cur)+' 的公告':t[1]));L.appendChild(el('span','meta',k==='ann'?'頻道是發送對象；公告由發布單位管理':K[k][1]+' · 權限沿用頻道角色'));
 if(t.added)A.appendChild(btn('移除分頁','lk',function(){var l=list();l.splice(l.indexOf(t),1);boxes[cur].appendChild(el('div','sy',ME+' 移除了「'+t[1]+'」分頁，'+K[k][1]+'的內容保留'));on[cur]='msg';tabs()}));
 var go_=el('a','lk','在「'+K[k][0]+'」全頁打開');go_.href=K[k][2];A.appendChild(go_);H.appendChild(L);H.appendChild(A);bx.appendChild(H);
 function form(ps,bt,f){var F=el('form','nf');F.autocomplete='off';ps.forEach(function(p){F.appendChild(p)});var b=el('button','btn p',bt);b.type='submit';F.appendChild(b);F.addEventListener('submit',function(e){e.preventDefault();e.stopPropagation();if(!ps[0].value.trim()){ps[0].focus();return}f();re();var i=q('.nf .fi',bx);if(i)i.focus()});bx.appendChild(F)}
 var p=el('div','pn');
 if(k==='ann'){d.forEach(function(x){var r=el('div','r'),g=el('div','g');g.appendChild(el('b','',x[0]));g.appendChild(el('div','meta',x[1]+' · '+x[2]));g.appendChild(el('div','',x[4]));r.appendChild(g);if(x[3])r.appendChild(x.ok?el('span','chip','已確認'):btn('確認已讀','btn',function(){x.ok=true;re()}));p.appendChild(r)});if(!d.length)p.appendChild(el('div','em','目前沒有發給這個頻道的公告。'));bx.appendChild(p)}
 if(k==='tsk'){var a=inp('新增待辦');form([a],'新增',function(){d.push([a.value.trim(),ME,'未定',0])});
  d.forEach(function(x){var r=el('label','r'+(x[3]?' dn':'')),c=el('input');c.type='checkbox';c.checked=!!x[3];c.onchange=function(){x[3]=c.checked?1:0;r.classList.toggle('dn',c.checked)};r.appendChild(c);r.appendChild(el('span','g',x[0]));r.appendChild(el('span','meta',x[1]+' · '+(x[2]==='未定'?'未定期限':x[2]+' 到期')));p.appendChild(r)});if(!d.length)p.appendChild(el('div','em','還沒有待辦，從上面新增第一項。'));bx.appendChild(p)}
 if(k==='drv'){var u=el('input','vh');u.type='file';u.multiple=true;u.tabIndex=-1;u.setAttribute('aria-label','選擇檔案');u.onchange=function(){[].forEach.call(u.files,function(z){d.unshift([z.name,z.size>1048576?(z.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(z.size/1024))+' KB',ME,'剛剛'])});re()};var B=el('div','nf');B.style.position='relative';B.appendChild(u);B.appendChild(btn('上傳檔案','btn p',function(){u.click()}));var n=el('span','meta','prototype 只列出檔名，檔案不會離開你的電腦。');n.style.alignSelf='center';B.appendChild(n);bx.appendChild(B);
  d.forEach(function(x){var r=el('div','r');r.appendChild(el('span','g',x[0]));r.appendChild(el('span','meta',x[1]+' · '+x[2]+' · '+x[3]));p.appendChild(r)});if(!d.length)p.appendChild(el('div','em','還沒有檔案。'));bx.appendChild(p)}
 if(k==='cal'){var ti=inp('新增事件，例如：對帳'),dy=el('select','fi'),tm=el('input','fi');dy.setAttribute('aria-label','日期');DAY.forEach(function(x,i){var o=el('option','',x);o.value=i;dy.appendChild(o)});dy.value=1;tm.type='time';tm.value='15:00';tm.setAttribute('aria-label','時間');form([ti,dy,tm],'新增',function(){d.push([+dy.value,tm.value,ti.value.trim(),ME])});
  var w=el('div','wk');DAY.forEach(function(x,i){var c=el('div',i===1?'td':'');c.appendChild(el('h4','',x+(i===1?' 今天':'')));d.filter(function(z){return z[0]===i}).sort(function(m,n){return m[1]<n[1]?-1:1}).forEach(function(z){var v=el('div','ev'+(z[1]?'':' al2'),z[2]);v.appendChild(el('small','',(z[1]?z[1]+' · ':'全天 · ')+z[3]));c.appendChild(v)});w.appendChild(c)});bx.appendChild(w)}
 if(k==='doc'){var s=Math.min(sel||0,d.length-1),N=el('nav'),C=el('div','dc'),R=el('article');N.setAttribute('aria-label','頁面');
  d.forEach(function(x,i){var b=btn(x[0],'',function(){re(i)});if(i===s)b.setAttribute('aria-current','page');N.appendChild(b)});
  var q_=inp('新頁面標題');form([q_],'新增頁面',function(){d.push([q_.value.trim(),ME+' 編輯於 剛剛',['']]);sel=d.length-1;setTimeout(function(){re(sel);var z=q('.ed',bx);if(z)z.click()})});
  if(d.length){var x=d[s],tx=el('div','tx',x[2].join('\n')),ed=btn('編輯','lk ed',function(){if(tx.isContentEditable){x[2]=tx.innerText.replace(/\n$/,'').split('\n');x[1]=ME+' 編輯於 剛剛';re(s);q('.ed',bx).focus()}else{tx.setAttribute('contenteditable','plaintext-only');if(!tx.isContentEditable)tx.setAttribute('contenteditable','true');tx.setAttribute('role','textbox');tx.setAttribute('aria-label','頁面內容');ed.textContent='完成';tx.focus()}});
   var hh=el('div','bh');hh.style.margin='0';var hl=el('div');hl.appendChild(el('h3','',x[0]));hl.appendChild(el('span','meta',x[1]));hh.appendChild(hl);hh.appendChild(ed);R.appendChild(hh);R.appendChild(tx)}else R.appendChild(el('div','em','還沒有頁面，從上面新增第一頁。'));
  C.appendChild(N);C.appendChild(R);bx.appendChild(C)}
}
/* ===== Agent 分頁：群組管控符合條件，擁有者才能加入 Agent =====
   G：每個群組的五項條件（空字串＝符合時的說明在 ok，不符合的寫在 no）與已加入的 Agent。答案是寫好的示意，沒有連到 AI。 */
var CK=['擁有者明確','成員覆核沒有逾期','資料分級已標示','服務權限沒有未覆核的例外','沒有外部成員'];
var W=function(o){return {ok:['值班 '+o+'；換班時自動交接','案件群組，結案時封存，不用逐季覆核','內部','處理待辦、處理紀錄都沿用群組角色','參與單位都是公司同仁'],ag:['case']}};
var G={"財務部 會計課":{ok:['吳俊傑（課長）','下次 2027/03/01','內部','4 個服務都沿用群組角色','14 位都是公司同仁'],ag:['close','receipt']},
"財務部 全體":{ok:['財務部部長','下次 2027/03/01','內部','行事曆沿用群組角色','46 位都是公司同仁'],ag:[]},
"新竹辦公室":{ok:['行政處','','內部','沒有綁定容器型服務','312 位都是公司同仁'],no:{1:['逾期，原定 2026/11/30','請擁有者完成覆核']},ag:[]},
"報帳系統無法上傳發票":W('陳怡君'),"月結匯率沒有更新":W('周建宏'),"供應商付款檔重複產生":W('周建宏'),"差旅訂票網頁打不開":W('資訊處 桌面支援'),"實驗室冷氣異常":W('總務處 空間組'),
"新竹三廠門禁刷卡異常":{ok:['值班 黃郁雯；換班時自動交接','案件群組，結案時封存，不用逐季覆核','內部','處理待辦、處理紀錄都沿用群組角色',''],no:{4:['有門禁廠商 1 位','廠商離開群組後即符合；第一版不支援含外部成員的群組']},ag:[]},
"差旅與報帳問答":{ok:['張雅婷','下次 2027/02/15','公司內公開','文件沿用群組角色','1,204 位都是公司同仁'],ag:['faq']},
"新進同仁 2027-01":{ok:['人資專員','下次 2027/01/31','','文件沿用群組角色','15 位都是公司同仁'],no:{2:['「新人指南」還沒標示','請擁有者標示資料分級']},ag:[]}};
/* 每個 Agent：名稱、提供單位、用途、需要的服務、會改動的事、提問 [問題, 回答, 依據, 要確認的動作] */
var AG={
close:['關帳助理','財務系統組','追蹤關帳進度，整理還沒完成的項目。',['doc','cal','tsk'],'新增待辦，每次都要你確認',[
 ['關帳還差哪些？',['12/27 前收齊單據，待辦「提醒還沒送單據的同仁」還沒完成。','暫估費用清單 12/24 到期，負責人是你。','今天 16:00 有關帳進度會。'],'文件「年底關帳 checklist」、行事曆、待辦'],
 ['把調整分錄加到待辦',['會新增 1 項待辦：「完成調整分錄」，負責人 李宗翰，12/30 到期。'],'公告「年底關帳時程」',{t:'完成調整分錄',w:'李宗翰',d:'12/30'}]]],
receipt:['單據檢查','財務系統組','依報帳規範說明單據要求，找出檔案裡的範本。',['doc','drv'],'不會改動資料',[
 ['國外出差的匯率怎麼算？',['以出差首日台灣銀行牌告匯率為準，返回後 15 日內送出。'],'文件「差旅報帳作業規範 v3」']]],
case:['案件助理','資訊處 服務台','整理案件時間軸，準備交接給下一班。',['doc','tsk'],'不會改動資料',[
 ['整理交接摘要',null,'案件資料、處理紀錄、處理待辦']]],
faq:['報帳問答','財務部 會計課','用已核准的 FAQ 回答報帳問題。',['doc'],'不會改動資料',[
 ['沒有票根怎麼報？',['可以用電子票證截圖，要看得到日期、區間和金額。'],'文件「差旅與報帳 FAQ」']]],
minutes:['會議整理','資訊處 協作平台組','整理行事曆上的會議，列出這週的重點。',['cal'],'不會改動資料',[
 ['這週有哪些事？',null,'行事曆']]]};
function drawAgent(){
 var c=cur.slice(2),g=G[c],no=g.no||{},pass=!Object.keys(no).length,has=function(k){return list().some(function(t){return t[0]===k})};
 bx.textContent='';
 var H=el('div','bh'),L=el('div'),A=el('div');L.appendChild(el('b','','這個群組的 Agent'));
 L.appendChild(el('span','meta',!pass?'管控條件還沒全部符合，目前不能使用 Agent':g.ag.length?'只讀這個群組綁定的服務，而且不超過你自己的權限':'管控條件都符合，可以加入 Agent'));
 var go_=el('a','lk','在「AI Agent」全頁打開');go_.href='#s-agent';A.appendChild(go_);H.appendChild(L);H.appendChild(A);bx.appendChild(H);
 var Z=el('div','ag'),M=el('div'),S=el('aside','cd');S.setAttribute('aria-label','管控條件');
 var n=5-Object.keys(no).length,sh=el('div','bh');sh.appendChild(el('h3','','管控條件'));sh.appendChild(el('span','chip',n+' / 5 符合'));S.appendChild(sh);
 var ul=el('ul','ck');CK.forEach(function(t,i){var x=no[i],li=el('li',x?'no':''),ic=el('i','',x?'!':'✓'),d=el('div');ic.setAttribute('aria-hidden','true');d.appendChild(el('b','',t));d.appendChild(el('small','',x?'未符合：'+x[0]:g.ok[i]));if(x)d.appendChild(el('small','',x[1]));li.appendChild(ic);li.appendChild(d);ul.appendChild(li)});S.appendChild(ul);
 S.appendChild(el('div','nt','五項都符合，擁有者才能加入 Agent。之後有一項不符合，Agent 會自動暫停，恢復後再開。'));
 if(!pass){var e=el('div','cd');e.appendChild(el('h3','','還不能加入 Agent'));e.appendChild(el('div','','Agent 會讀群組裡的內容，所以要先確定誰在群組裡、誰看得到什麼。還差 '+Object.keys(no).length+' 項：'+Object.keys(no).map(function(i){return CK[i]}).join('、')+'。'));
  var a=el('div','ac'),b=btn(g.told?'已提醒擁有者':'提醒擁有者處理','btn p',function(){g.told=true;boxes[cur].appendChild(el('div','sy',ME+' 提醒擁有者處理 Agent 的管控條件'));drawAgent()});b.disabled=!!g.told;if(g.told)b.style.opacity='.6';a.appendChild(b);e.appendChild(a);M.appendChild(e)}
 else{g.ag.forEach(function(k){M.appendChild(card(k))});
  var o=Object.keys(AG).filter(function(k){return g.ag.indexOf(k)<0&&(k!=='case'||D.c[c]&&D.c[c][4])&&(k==='case'||k==='minutes'||c.indexOf('財務部')===0&&k!=='faq')});
  if(o.length){var pn=el('div','cd');pn.appendChild(el('h3','','從 Agent 目錄加入'));pn.appendChild(el('div','meta','只列出 IT 審核過、適用這個群組的 Agent'));
   o.forEach(function(k){var x=AG[k],mi=x[3].filter(function(s){return !has(s)}).map(function(s){return K[s][0]}),r=el('div','bh');r.style.cssText='margin:12px 0 0;flex-wrap:nowrap';var t=el('div');t.appendChild(el('b','',x[0]));t.lastChild.style.fontSize='14px';t.appendChild(el('span','meta',mi.length?'要先用「＋」加入：'+mi.join('、'):x[2]));r.appendChild(t);
    var b=btn('加入','btn',function(){g.ag.push(k);boxes[cur].appendChild(el('div','sy',ME+' 加入了 Agent「'+x[0]+'」'));drawAgent();bx.scrollTop=0});b.setAttribute('aria-label','加入 '+x[0]);b.style.flex='none';b.disabled=!!mi.length;if(mi.length)b.style.opacity='.5';r.appendChild(b);pn.appendChild(r)});M.appendChild(pn)}}
 Z.appendChild(M);Z.appendChild(S);bx.appendChild(Z);
 function card(k){
  var x=AG[k],C=el('section','cd'),h=el('div','bh'),l=el('div'),dl=el('dl'),qs=el('div','qs'),out=el('div');C.setAttribute('aria-label',x[0]);out.setAttribute('aria-live','polite');
  l.appendChild(el('b','',x[0]));l.appendChild(el('span','meta',x[1]+' 提供'));h.appendChild(l);
  var rm=btn('移除','lk',function(){g.ag.splice(g.ag.indexOf(k),1);boxes[cur].appendChild(el('div','sy',ME+' 移除了 Agent「'+x[0]+'」'));drawAgent()});rm.setAttribute('aria-label','移除 '+x[0]);h.appendChild(rm);C.appendChild(h);C.appendChild(el('div','',x[2]));
  [['讀取',x[3].map(function(s){return K[s][0]}).join('、')+(k==='case'?'、案件資料':'')],['改動',x[4]]].forEach(function(z){dl.appendChild(el('dt','',z[0]));dl.appendChild(el('dd','',z[1]))});C.appendChild(dl);
  x[5].forEach(function(z){qs.appendChild(btn(z[0],'',function(){ans(k,z,out)}))});C.appendChild(qs);C.appendChild(out);return C}
 function ans(k,z,out){
  var L_=z[1]||auto(k),n=el('div','an'),u=el('ul'),ac=el('div','ac'),done=function(t){ac.textContent='';ac.appendChild(el('span','chip',t))};out.textContent='';
  if(z[3])n.appendChild(el('b','','等你確認'));L_.forEach(function(t){u.appendChild(el('li','',t))});n.appendChild(u);
  if(z[3]){var ts=list().filter(function(t){return t[0]==='tsk'})[0];ac.appendChild(btn('確認新增','btn p',function(){ts[2].unshift([z[3].t,z[3].w,z[3].d,0]);done('已新增到「'+ts[1]+'」')}));ac.appendChild(btn('取消','btn',function(){out.textContent=''}))}
  else ac.appendChild(btn('分享到聊天','btn',function(){post(cur,AG[k][0]+'整理的「'+z[0]+'」：'+L_.join(' '));done('已分享到聊天')}));
  n.appendChild(ac);n.appendChild(el('div','bn','依據：'+z[2]+'。'+(z[3]?'確認前不會改動任何資料。':'這份回答只有你看得到，分享後群組成員才看得到。')));out.appendChild(n)}
 function auto(k){
  if(k==='minutes')return list().filter(function(t){return t[0]==='cal'})[0][2].map(function(e){return DAY[e[0]]+' '+(e[1]||'全天')+' '+e[2]});
  var s=D.c[c][4],d=list().filter(function(t){return t[0]==='doc'})[0],t=list().filter(function(t){return t[0]==='tsk'})[0],op=t?t[2].filter(function(x){return !x[3]}):[];
  return [s.id+' 目前'+s.st+'，負責 '+s.team+(s.next!=='—'?'，下一班 '+s.next:'')+'。'].concat(d?d[2][0][2].slice(-2):[],op.length?['還沒完成：'+op.map(function(x){return x[0]+'（'+x[1]+'）'}).join('、')+'。']:['沒有未完成的待辦。'])}
}
document.addEventListener('pointerdown',function(e){if(!ad.hidden&&!e.target.closest('#s-chat .ad,#s-chat .pl'))closeAd()});
r.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ad.hidden){e.stopImmediatePropagation();closeAd(true)}},true);
/* 訊息裡引用的文件，直接在這個頻道的文件分頁打開 */
r.addEventListener('click',function(e){var a=e.target.closest('[data-doc]');if(!a)return;e.preventDefault();var t=T['財務部 會計課'].filter(function(x){return x[0]==='doc'})[0];if(cur!==HOME)go(HOME);open('');show(t);draw(t,t[2].map(function(p){return p[0]}).indexOf(a.dataset.doc));bx.scrollTop=0});
tabs();
/* 第一次進入：桌機先打開一則討論串，訊息捲到最新 */
function enter(){if(used||location.hash!=='#s-chat')return;used=true;if(innerWidth>1180)open('t3');requestAnimationFrame(function(){end(boxes[HOME])})}
window.addEventListener('hashchange',enter);enter();
})();
