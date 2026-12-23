(function(){
/* ===== 行事曆：畫面樣板在上面的 #cal-tpl，資料與邏輯和設計稿 Calendar.dc.html 相同；這段先放一個小型樣板引擎 ===== */
var root=document.getElementById('cal-root'),tpl=new DOMParser().parseFromString(document.getElementById('cal-tpl').textContent.trim(),'application/xml').documentElement;
function get(p,s){return p.trim().split('.').reduce(function(o,k){return o==null?undefined:o[k]},s)}
function build(n,s){
 if(n.nodeType===3)return n.nodeValue.trim()?[document.createTextNode(n.nodeValue.replace(/{{([^}]+)}}/g,function(_,p){var v=get(p,s);return v==null?'':v}))]:[];
 if(n.nodeType!==1)return [];
 function kids(sc){return [].concat.apply([],[].map.call(n.childNodes,function(c){return build(c,sc)}))}
 function val(a){var m=/^{{([^}]+)}}$/.exec(a);return m?get(m[1],s):a}
 if(n.tagName==='sc-if')return val(n.getAttribute('value'))?kids(s):[];
 if(n.tagName==='sc-for')return [].concat.apply([],(val(n.getAttribute('list'))||[]).map(function(it){var c=Object.create(s);c[n.getAttribute('as')]=it;return kids(c)}));
 var el=document.createElement(n.tagName);el._h={};el._p={};
 [].forEach.call(n.attributes,function(a){var v=val(a.value),k=a.name;
  if(/^on[A-Z]/.test(k))el._h[k.slice(2).toLowerCase()]=v;
  else if(k==='value'&&n.tagName!=='option'||k==='checked')el._p[k]=v;
  else if(v!=null)el.setAttribute(k,String(v))});
 kids(s).forEach(function(c){el.appendChild(c)});return [el];
}
function wire(el){Object.keys(el._p).forEach(function(k){if(el[k]!==el._p[k])el[k]=el._p[k]});el._l=el._l||{};
 Object.keys(el._h).forEach(function(t){if(el._l[t])return;el._l[t]=1;
  el.addEventListener(t,function(e){if(!e.isComposing&&el._h[t])el._h[t](e)});
  if(t==='input')el.addEventListener('compositionend',function(e){if(el._h.input)el._h.input(e)})})}
/* 只更新有變的節點，輸入中的欄位與焦點不會被重建 */
function patch(par,list){
 list.forEach(function(n,i){var o=par.childNodes[i];
  if(!o||o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){var k=[].slice.call(n.childNodes);if(n.nodeType===1){k.forEach(function(c){n.removeChild(c)})}o?par.replaceChild(n,o):par.appendChild(n);if(n.nodeType===1){patch(n,k);wire(n)}return}
  if(n.nodeType===3){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
  [].slice.call(o.attributes).forEach(function(a){if(!n.hasAttribute(a.name))o.removeAttribute(a.name)});
  [].forEach.call(n.attributes,function(a){if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value)});
  o._h=n._h;o._p=n._p;patch(o,[].slice.call(n.childNodes));wire(o)});
 while(par.childNodes.length>list.length)par.removeChild(par.lastChild);
}
class DCLogic{constructor(p){this.props=p||{}}setState(o){Object.assign(this.state,typeof o==='function'?o(this.state):o);this.draw()}draw(){patch(root,build(tpl,this.renderVals()))}}
/* 行事曆：資料都是示意。kind 決定顏色：me 我的、group 群組、person 同事、leave 差勤、company 公司、other 其他 */
const TODAY = '2026-12-22', H0 = 8, H1 = 19, HH = 46;
const CALS = [
 { id: 'me', sec: 'mine', kind: 'me', n: '王小明', sub: 1, on: 1 },
 { id: 'todo', sec: 'mine', kind: 'todo', n: '待辦到期日', sub: 1, on: 1 },
 { id: 'acct', sec: 'team', kind: 'group', n: '財務部 會計課', owner: '課行事曆 · 擁有者 吳俊傑', see: '完整內容。你是這個群組的成員', sub: 1, on: 1 },
 { id: 'jie', sec: 'team', kind: 'person', n: '吳俊傑', i: '傑', owner: '會計課 · 課長', see: '時間與標題。同部門的預設', sub: 1, on: 1 },
 { id: 'shan', sec: 'team', kind: 'person', n: '李佩珊', i: '珊', owner: '會計課', see: '時間與標題。同部門的預設', sub: 1, on: 1 },
 { id: 'han', sec: 'team', kind: 'person', n: '李宗翰', i: '翰', owner: '會計課 · 組長', see: '時間與標題。同部門的預設', sub: 1, on: 0 },
 { id: 'hao', sec: 'team', kind: 'person', n: '林志豪', i: '豪', owner: '會計課', see: '時間與標題。同部門的預設', sub: 1, on: 0 },
 { id: 'yi', sec: 'team', kind: 'person', n: '陳怡君', i: '怡', owner: '資訊處', see: '只看忙閒，看不到標題。不同部門的預設', busy: 1 },
 { id: 'aacct', sec: 'leave', kind: 'leave', n: '會計課差勤', owner: '人資處提供 · 14 人', see: '誰請假、公出或遠端。看不到假別', sub: 1, on: 1 },
 { id: 'afin', sec: 'leave', kind: 'leave', n: '出納課差勤', owner: '人資處提供 · 9 人', see: '誰請假、公出或遠端。看不到假別' },
 { id: 'afab', sec: 'leave', kind: 'leave', n: '新竹三廠 B 線差勤', owner: '人資處提供 · 86 人', see: '不開放。只有該單位的人與主管可以訂閱', deny: '不在開放範圍' },
 { id: 'hol', sec: 'company', kind: 'company', n: '放假日', owner: '人資處發布 · 全公司', see: '國定假日與公司放假日', sub: 1, on: 1, lock: 1 },
 { id: 'comp', sec: 'company', kind: 'company', n: '公司活動', owner: '總部行政發布 · 全公司', see: '尾牙、運動會等全公司活動', sub: 1, on: 1, lock: 1 },
 { id: 'plant', sec: 'company', kind: 'company', n: '新竹廠公告時段', owner: '新竹廠行政課發布 · 新竹廠', see: '停電、歲修等公告的時間，可連回公告', sub: 1, on: 1 },
 { id: 'welf', sec: 'company', kind: 'company', n: '福委會活動', owner: '職工福利委員會發布 · 全公司', see: '社團、優惠與節慶活動' },
 { id: 'room', sec: 'other', kind: 'other', n: '會議室 新竹 A3-12', owner: '總務處管理 · 12 人', see: '預約時段與預約人', sub: 1, on: 0 },
 { id: 'proj', sec: 'other', kind: 'other', n: '新竹三廠 2027 歲修', owner: '專案群組 · 擁有者 廠務課', see: '核准後可看完整內容。你不是這個群組的成員', ask: 1 },
];
const EV = [
 ['me', '2026-12-21', 14, 15.5, '年度查核準備', '新竹 A3-10'],
 ['acct', '2026-12-22', 10, 11, '課務會議', '新竹 A3-12'],
 ['me', '2026-12-22', 14, 15, '年底關帳檢討', '線上會議 · 6 人'],
 ['me', '2026-12-22', 16.5, 17, '與吳俊傑 1:1', 'B 棟 2F'],
 ['me', '2026-12-23', 10, 11.5, '月結對帳', '線上會議'],
 ['me', '2026-12-23', 14, 15, '請款系統教育訓練', '新竹 A3-12'],
 ['me', '2026-12-24', 9.5, 10.5, '供應商付款確認', '線上會議'],
 ['acct', '2026-12-28', 9, 11, '部門週會', '新竹 A3-12'],
 ['me', '2026-12-29', 14, 15, 'Q4 預算檢討', '新竹 A3-12'],
 ['me', '2026-12-31', 14, 15, '供應商會議', '視訊'],
 ['acct', '2027-01-04', 9, 11, '部門週會', '新竹 A3-12'],
 ['acct', '2027-01-11', 9, 11, '部門週會', '新竹 A3-12'],
 ['jie', '2026-12-21', 9, 10.5, '處務會議'], ['jie', '2026-12-22', 13, 14, ''], ['jie', '2026-12-22', 16.5, 17, '與王小明 1:1', '', 1],
 ['jie', '2026-12-23', 13, 14.5, '主管會議'], ['jie', '2026-12-23', 16, 17, ''], ['jie', '2026-12-24', 13.5, 15, '預算審查'], ['jie', '2026-12-29', 10, 11, '處務會議'], ['jie', '2026-12-30', 10, 12, ''],
 ['shan', '2026-12-21', 11, 12, '憑證覆核'], ['shan', '2026-12-22', 8.5, 10, '銀行對帳'], ['shan', '2026-12-23', 9, 10, '憑證覆核'], ['shan', '2026-12-23', 15.5, 17, 'Q4 預算文件整理'], ['shan', '2026-12-24', 11, 12, '固定資產盤點'], ['shan', '2026-12-30', 14, 16, '銀行對帳'],
 ['han', '2026-12-22', 15, 16, '結帳排程確認'], ['han', '2026-12-23', 10, 11.5, '月結對帳'], ['han', '2026-12-23', 14, 15, '稅務申報討論'], ['han', '2026-12-24', 15, 16.5, '結帳排程確認'], ['han', '2026-12-29', 13, 14, '稅務申報討論'],
 ['hao', '2026-12-21', 15, 16, '應付帳款核對'], ['hao', '2026-12-22', 11, 12, '代理分工交接'], ['hao', '2026-12-29', 9, 10, '應付帳款核對'],
 ['yi', '2026-12-22', 9, 11, ''], ['yi', '2026-12-23', 9.5, 12, ''], ['yi', '2026-12-23', 14, 16, ''], ['yi', '2026-12-24', 10, 11, ''],
 ['room', '2026-12-22', 10, 11, '課務會議', '預約人 吳俊傑'], ['room', '2026-12-23', 14, 15, '請款系統教育訓練', '預約人 王小明'],
];
/* 全天項目：[行事曆, 日期, 標題, 時間地點] */
const AD = [
 ['hol', '2026-12-25', '行憲紀念日 放假', '全天'], ['hol', '2027-01-01', '開國紀念日 放假', '全天'],
 ['comp', '2027-01-09', '家庭日暨運動會', '09:00–15:00 · 新竹廠區運動場'], ['comp', '2027-01-22', '尾牙', '17:30–21:00 · 地點另行公告'],
 ['plant', '2026-12-28', '停電通知', '08:00–17:00 · 新竹廠'],
 ['welf', '2026-12-24', '耶誕點心日', '15:00–16:30 · 員工餐廳'], ['welf', '2027-01-15', '春聯揮毫', '12:00–13:00 · 大廳'],
 ['todo', '2026-12-22', '到期：確認新筆電領取時間', '來自 IT 工單'], ['todo', '2026-12-24', '到期：補充 Q4 預算第 3 節', '來自 文件'],
];
const LV = [
 ['aacct', '李宗翰', '遠端', '2026-12-21', '2026-12-21', '全天'], ['aacct', '李佩珊', '公出', '2026-12-22', '2026-12-22', '下午'],
 ['aacct', '林志豪', '請假', '2026-12-23', '2026-12-24', '全天'], ['aacct', '許雅婷', '請假', '2026-12-24', '2026-12-24', '全天'], ['aacct', '李宗翰', '遠端', '2026-12-24', '2026-12-24', '上午'],
 ['aacct', '許雅婷', '請假', '2026-12-28', '2026-12-29', '全天'], ['aacct', '李佩珊', '請假', '2026-12-31', '2026-12-31', '全天'],
 ['aacct', '吳俊傑', '公出', '2027-01-06', '2027-01-07', '全天'], ['aacct', '林志豪', '請假', '2027-01-13', '2027-01-13', '下午'], ['aacct', '李宗翰', '請假', '2027-01-18', '2027-01-20', '全天'],
 ['afin', '周美玲', '請假', '2026-12-23', '2026-12-23', '全天'], ['afin', '蔡文彥', '公出', '2026-12-22', '2026-12-22', '全天'],
];
const WD = ['一', '二', '三', '四', '五', '六', '日'];
const dt = (s) => new Date(s + 'T00:00:00Z');
const iso = (d) => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = dt(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = (s) => (dt(s).getUTCDay() + 6) % 7;
const mon = (s) => add(s, -dow(s));
const md = (s) => (+s.slice(5, 7)) + '/' + (+s.slice(8));
const hm = (h) => String(Math.floor(h)).padStart(2, '0') + ':' + (h % 1 ? '30' : '00');
const SKIN = {
 me: 'background:#EEF2FF;border:1px solid #DCE3FB;color:#1D3BA8;', group: 'background:#fff;border:1px solid #2A4FD7;color:#1D3BA8;',
 person: 'background:#F0F2F5;border:1px solid #D5D9E0;color:#14171C;', busy: 'background:#fff;border:1px dashed #5B6270;color:#5B6270;',
 leave: 'background:#E8F5EC;border:1px solid #E8F5EC;color:#15803D;', company: 'background:#14171C;border:1px solid #14171C;color:#fff;',
 other: 'background:#E6F4F6;border:1px solid #E6F4F6;color:#0E7490;', todo: 'background:#fff;border:1px solid #D5D9E0;color:#3F4654;',
};
const TINT = { me: '#2A4FD7', group: '#2A4FD7', person: '#5B6270', leave: '#15803D', company: '#14171C', other: '#0E7490', todo: '#5B6270' };
const KN = { group: '群組', person: '同事', leave: '差勤', company: '公司官方', other: '會議室與專案' };
const SECS = [['mine', '我的行事曆'], ['team', '團隊與同事'], ['leave', '差勤'], ['company', '公司官方'], ['other', '會議室與專案']];
const PILL = 'display:inline-block;font-size:12px;font-weight:500;border-radius:6px;padding:2px 8px;white-space:nowrap;';
const stSkin = (s) => PILL + (s === '請假' ? 'background:#E8F5EC;color:#15803D' : 'background:#F0F2F5;color:#3F4654');
const cal = (id) => CALS.find((c) => c.id === id);

class Component extends DCLogic {
constructor(p) {
super(p);
const on = {}, sub = {}, open = {};
CALS.forEach((c) => { on[c.id] = !!c.on; sub[c.id] = !!c.sub; });
SECS.forEach((s) => { open[s[0]] = true; });
const v = (p && p.view) || 'week', d = (p && p.start) || TODAY;
if (v === 'day') { on.han = true; on.hao = true; }
this.state = { view: v === 'subscribe' ? 'week' : v, page: v === 'subscribe' ? 'sub' : 'cal', d, on, sub, open, asked: {}, tab: 'all', q: '', pop: null, form: null, mine: [], ads: [] };
}
vis(id) { return this.state.sub[id] && this.state.on[id]; }
/* 點項目時，把說明卡放在項目旁邊並留在畫面內 */
pick(e, o) {
const b = e.currentTarget.getBoundingClientRect(), m = e.currentTarget.closest('[data-cal]'), r = m.getBoundingClientRect(), k = r.width / m.offsetWidth || 1, w = Math.min(320, m.offsetWidth - 32);
let x = (b.right - r.left) / k + 8; if (x + w > m.offsetWidth - 16) x = (b.left - r.left) / k - w - 8;
x = Math.max(16, Math.min(x, m.offsetWidth - w - 16));
const y = Math.max(16, Math.min((b.top - r.top) / k, m.offsetHeight - 300));
this.setState({ form: null, pop: { ...o, st: 'position:absolute;z-index:20;box-sizing:border-box;background:#fff;border:1px solid #D5D9E0;border-radius:12px;padding:16px 18px;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px' } });
}
leaves(day) { return LV.filter((l) => this.vis(l[0]) && l[3] <= day && day <= l[4] && dow(day) < 5); }
chips(day) {
const out = [], full = md(day) + '（' + WD[dow(day)] + '）';
AD.concat(this.state.ads).filter((a) => a[1] === day && this.vis(a[0])).forEach((a) => {
const c = cal(a[0]), co = c.kind === 'company';
const why = c.kind === 'todo' ? '待辦到期日只有你看得到。' : c.kind === 'me' ? '這是你從公司行事曆複製過來的項目。' : a[0] === 'plant' ? '這是公告的時間，內容與權限都以公告為準。公告更新，這裡也會更新。' : c.lock ? '公司預設訂閱。可以在左側隱藏，不能退訂。' : '你訂閱了這個行事曆，可以隨時退訂。';
out.push({ t: a[2], tip: a[2], st: SKIN[c.kind] + 'width:100%;white-space:nowrap;text-overflow:ellipsis;', go: (e) => this.pick(e, { t: a[2], when: full + ' · ' + a[3], people: [], src: c.n, why, link: a[0] === 'plant',
copy: co ? () => this.setState((s) => ({ pop: null, ads: s.ads.concat([['me', day, a[2], a[3]]]) })) : null }) });
});
CALS.filter((c) => c.kind === 'leave').forEach((c) => {
const l = this.leaves(day).filter((x) => x[0] === c.id); if (!l.length) return;
const off = l.filter((x) => x[2] === '請假'), rest = l.length - off.length;
const t = off.length ? '請假 ' + off.map((x) => x[1]).join('、') + (rest ? '，另 ' + rest + ' 人外出或遠端' : '') : l.map((x) => x[2] + ' ' + x[1]).join('、');
out.push({ t, tip: t, st: SKIN.leave + 'width:100%;', go: (e) => this.pick(e, { t: c.n, when: full, people: l.map((x) => ({ n: x[1], d: x[5] + (x[3] !== x[4] ? ' · ' + md(x[3]) + '–' + md(x[4]) : ''), s: x[2], st: stSkin(x[2]) })), src: '人資差勤（簽核通過後自動更新）', why: '這裡只顯示狀態，不顯示假別。假別只有本人與簽核主管看得到。' }) });
});
return out;
}
/* 同一天重疊的項目並排 */
place(list, showName) {
const a = list.map((e) => ({ e })).sort((x, y) => x.e[2] - y.e[2] || y.e[3] - x.e[3]);
let grp = [], end = -1; const out = [];
const flush = () => { const n = Math.max(0, ...grp.map((g) => g.c)) + 1; grp.forEach((g) => { g.n = n; out.push(g); }); grp = []; };
a.forEach((g) => { if (g.e[2] >= end) { flush(); end = -1; } let c = 0; while (grp.some((o) => o.c === c && o.e[3] > g.e[2])) c++; g.c = c; grp.push(g); end = Math.max(end, g.e[3]); });
flush();
return out.map(({ e, c, n }) => {
const k = cal(e[0]), per = k.kind === 'person', priv = per && (!e[4] || k.busy), t = priv ? '忙碌' : e[4], w = 100 / n;
const when = md(e[1]) + '（' + WD[dow(e[1])] + '） ' + hm(e[2]) + '–' + hm(e[3]);
const why = priv ? (k.busy ? '不同部門的同事，只看得到忙閒。' : k.n + ' 把這個項目設為私人，所以只顯示忙碌。') : per ? '同部門可以看到時間與標題。地點與參加者要由 ' + k.n + ' 分享才看得到。' : k.kind === 'me' ? '同部門的同事看得到標題；設為私人後只顯示忙碌。' : k.kind === 'group' ? '課內成員都看得到完整內容。' : '會議室的預約資訊，由總務處管理。';
return { t: (per && showName ? k.n + '：' : '') + t, s: n > 1 && e[3] - e[2] < 1.5 ? '' : hm(e[2]) + (n < 2 && e[3] - e[2] >= 1 ? '–' + hm(e[3]) + (e[5] && e[3] - e[2] > 1 ? ' ' + e[5] : '') : ''), tip: (per ? k.n + '：' : '') + t + ' ' + when,
st: SKIN[priv ? 'busy' : k.kind] + 'position:absolute;z-index:1;display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;top:' + ((e[2] - H0) * HH + 1) + 'px;height:' + ((e[3] - e[2]) * HH - 2) + 'px;left:calc(' + c * w + '% + 2px);width:calc(' + w + '% - 4px);' + (e[3] - e[2] < 1 ? 'padding:1px 6px;' : ''),
go: (ev) => this.pick(ev, { t, when: when + (e[5] ? ' · ' + e[5] : ''), people: [], src: per ? k.n + '的行事曆' : k.n + (k.kind === 'me' ? '的行事曆' : ''), why, copy: null }) };
});
}
renderVals() {
const S = this.state, set = (o) => this.setState({ pop: null, form: null, ...o }), evs = EV.concat(S.mine);
const isM = S.view === 'month', isD = S.view === 'day';
const step = (n) => () => { if (isM) { const d = dt(S.d.slice(0, 8) + '01'); d.setUTCMonth(d.getUTCMonth() + n); set({ d: iso(d) }); } else set({ d: add(S.d, isD ? n : 7 * n) }); };
const ym = (s) => s.slice(0, 4) + ' 年 ' + (+s.slice(5, 7)) + ' 月', m0 = mon(S.d), hol = (s) => AD.some((a) => a[0] === 'hol' && a[1] === s) && this.vis('hol');
const line = 'border-left:1px solid #EEF0F3;box-sizing:border-box;min-width:0;';
const shade = (s) => (dow(s) > 4 || hol(s) ? 'background-color:#F7F8FA;' : '');
const bodySt = line + 'position:relative;height:' + (H1 - H0) * HH + 'px;background-image:repeating-linear-gradient(to bottom,#EEF0F3 0,#EEF0F3 1px,transparent 1px,transparent ' + HH + 'px);';
let cols;
if (isD) {
const ppl = CALS.filter((c) => (c.id === 'me' || c.kind === 'person') && this.vis(c.id));
cols = ppl.map((c) => {
const l = LV.find((x) => x[1] === c.n && x[3] <= S.d && S.d <= x[4] && this.vis(x[0])), part = l && l[5];
const mine = evs.filter((e) => e[1] === S.d && (e[0] === c.id || (e[0] === 'acct' && !c.busy && this.vis('acct') && !(l && part === '全天'))));
const a = part === '下午' ? 13 : H0, b = part === '上午' ? 12 : H1;
return { person: true, date: false, n: c.id === 'me' ? '我' : c.n, i: c.id === 'me' ? '明' : c.i, status: l ? l[2] + ' · ' + part : hol(S.d) ? '放假' : c.owner || '財務部 會計課',
stt: l ? stSkin(l[2]) : 'font-size:12px;color:#5B6270', av: 'width:32px;height:32px;border-radius:999px;flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;' + (c.id === 'me' ? 'background:#2A4FD7;color:#fff' : 'background:#ECEEF2;color:#14171C'),
head: line + 'padding:8px 6px;', all: line + 'padding:4px;', chips: [], body: bodySt + shade(S.d), evs: this.place(mine, false), now: S.d === TODAY,
off: l ? l[2] + '（' + part + '）' : '', offSt: 'position:absolute;left:4px;right:4px;top:' + ((a - H0) * HH + 2) + 'px;height:' + ((b - a) * HH - 4) + 'px;box-sizing:border-box;border-radius:8px;background:#E8F5EC;color:#15803D;font-size:13px;font-weight:600;padding:8px;text-align:center' };
});
} else {
cols = [0, 1, 2, 3, 4, 5, 6].map((i) => { const s = add(m0, i), t = s === TODAY; return { date: true, person: false, w: '週' + WD[i], n: +s.slice(8), goL: md(s) + ' 團隊並排檢視', go: () => set({ view: 'day', d: s }),
num: 'width:36px;height:36px;border-radius:999px;text-align:center;font-size:20px;font-weight:600;' + (t ? 'background:#2A4FD7;color:#fff' : dow(s) > 4 || hol(s) ? 'color:#5B6270' : ''),
head: line + 'text-align:center;padding:8px 4px 4px;' + shade(s), all: line + 'padding:4px 3px;display:flex;flex-direction:column;gap:3px;' + shade(s), chips: this.chips(s), body: bodySt + shade(s), evs: this.place(evs.filter((e) => e[1] === s && this.vis(e[0]) && !(e[6] && this.vis('me'))), true), now: t, off: '' }; });
}
const N = Math.max(cols.length, 1), tpl = 'display:grid;grid-template-columns:52px repeat(' + N + ',minmax(0,1fr));';
const allDay = isD ? this.chips(S.d) : null;
if (isD && cols.length) cols[0].chips = [];
const g0 = mon(S.d.slice(0, 8) + '01'), days = Array.from({ length: 42 }, (_, i) => add(g0, i)), inM = (s) => s.slice(0, 7) === S.d.slice(0, 7);
const month = days.map((s) => {
const ch = this.chips(s).concat(this.place(evs.filter((e) => e[1] === s && (e[0] === 'me' || e[0] === 'acct') && this.vis(e[0])), true).map((x, i) => { const e = x; return { t: e.s.slice(0, 5) + ' ' + e.t, tip: e.tip, go: e.go, st: 'width:100%;white-space:nowrap;text-overflow:ellipsis;background:none;border:0;color:#1D3BA8;' }; })).map((c) => ({ ...c, st: c.st + 'white-space:nowrap;text-overflow:ellipsis;' }));
const k = ch.length > 3 ? 2 : 3;
return { n: +s.slice(8) === 1 ? md(s) : +s.slice(8), l: md(s) + ' 團隊並排檢視', go: () => set({ view: 'day', d: s }), chips: ch.slice(0, k), more: ch.length > k ? '還有 ' + (ch.length - k) + ' 項' : '',
st: 'min-width:0;min-height:118px;box-sizing:border-box;border-top:1px solid #EEF0F3;border-left:1px solid #EEF0F3;padding:4px;display:flex;flex-direction:column;gap:3px;align-items:flex-start;' + shade(s),
num: 'min-width:28px;height:28px;padding:0 4px;border-radius:999px;text-align:center;font-size:13px;font-weight:600;align-self:center;' + (s === TODAY ? 'background:#2A4FD7;color:#fff' : inM(s) ? '' : 'color:#5B6270;font-weight:400') };
});
const seg = (on) => 'font:inherit;font-size:14px;height:36px;padding:0 14px;border:0;border-radius:8px;cursor:pointer;' + (on ? 'background:#fff;color:#14171C;font-weight:600' : 'background:none;color:#3F4654');
const we = add(m0, 6);
const lvDay = (d) => LV.filter((l) => l[0] === 'aacct' && l[2] === '請假' && l[3] <= d && d <= l[4]).map((l) => l[1]);
const F = S.form, upd = (k) => (e) => { const v = e.target.value; this.setState((s) => ({ form: { ...s.form, [k]: v } })); };
const hit = (c) => (S.tab === 'all' || S.tab === c.sec) && (!S.q || (c.n + c.owner).includes(S.q.trim()));
const rows = CALS.filter((c) => c.sec !== 'mine' && hit(c)).map((c) => {
const sub = S.sub[c.id], ask = S.asked[c.id];
return { n: c.n, owner: c.owner, k: KN[c.kind], see: c.see, kSt: PILL + SKIN[c.kind] + (c.kind === 'group' ? '' : 'border-color:transparent;'), note: c.lock ? '預設訂閱，不能退訂' : c.deny || (ask ? '已送出，等擁有者核准' : ''),
b: sub ? '已訂閱' : c.ask ? '申請訂閱' : '訂閱', aL: (sub ? '取消訂閱 ' : c.ask ? '申請訂閱 ' : '訂閱 ') + c.n,
act: c.lock || c.deny || ask ? null : c.ask ? () => this.setState((s) => ({ asked: { ...s.asked, [c.id]: true } })) : () => this.setState((s) => ({ sub: { ...s.sub, [c.id]: !sub }, on: { ...s.on, [c.id]: !sub } })),
bSt: 'font:inherit;font-size:14px;height:40px;min-width:96px;border-radius:8px;cursor:pointer;padding:0 14px;' + (sub ? 'background:#EEF2FF;border:1px solid #DCE3FB;color:#1D3BA8;font-weight:600' : 'background:#fff;border:1px solid #2A4FD7;color:#2A4FD7') };
});
return {
isCal: S.page === 'cal', isSub: S.page === 'sub', isGrid: !isM, isMonth: isM,
title: isM ? ym(S.d) : isD ? ym(S.d) + ' ' + (+S.d.slice(8)) + ' 日（' + WD[dow(S.d)] + '）' : ym(m0) + (m0.slice(0, 7) !== we.slice(0, 7) ? ' – ' + (m0.slice(0, 4) !== we.slice(0, 4) ? ym(we) : (+we.slice(5, 7)) + ' 月') : ''),
goToday: () => set({ d: TODAY }), prev: step(-1), next: step(1), prevL: isM ? '上個月' : isD ? '前一天' : '上一週', nextL: isM ? '下個月' : isD ? '後一天' : '下一週',
views: [['day', '團隊並排'], ['week', '週'], ['month', '月']].map((v) => ({ n: v[1], on: S.view === v[0], st: seg(S.view === v[0]), go: () => set({ view: v[0] }) })),
wd: WD, miniT: ym(S.d),
mini: days.map((s) => ({ n: +s.slice(8), l: md(s), go: () => set({ d: s }), st: 'height:28px;width:28px;margin:0 auto;border-radius:999px;text-align:center;font-size:12px;' + (s === TODAY ? 'background:#2A4FD7;color:#fff;font-weight:600' : s === S.d ? 'background:#EEF2FF;color:#1D3BA8;font-weight:600' : inM(s) ? '' : 'color:#5B6270') })),
secs: SECS.map(([id, n]) => ({ n, open: S.open[id], ar: S.open[id] ? '▾' : '▸', tog: () => this.setState((s) => ({ open: { ...s.open, [id]: !s.open[id] } })), addL: '訂閱' + n, add: id === 'mine' ? null : () => set({ page: 'sub', tab: id, q: '' }),
items: CALS.filter((c) => c.sec === id && S.sub[c.id]).map((c) => { const l = c.kind === 'person' && LV.find((x) => x[1] === c.n && x[3] <= TODAY && TODAY <= x[4] && this.vis(x[0])); return { n: c.n, on: S.on[c.id], ck: 'accent-color:' + TINT[c.kind], tag: l ? '今天' + l[2] : '', tagSt: l ? stSkin(l[2]) : '', tog: () => this.setState((s) => ({ pop: null, on: { ...s.on, [c.id]: !s.on[c.id] } })) }; }) })),
openSub: () => set({ page: 'sub', tab: 'all', q: '' }), closeSub: () => set({ page: 'cal' }),
cols: cols.map((c, i) => ({ ...c, all: isD ? (i ? 'display:none' : line + 'grid-column:2 / -1;padding:4px;display:flex;flex-wrap:wrap;gap:4px;min-height:32px') : c.all, chips: isD ? (i ? [] : allDay.map((x) => ({ ...x, st: x.st + 'width:auto;' }))) : c.chips })),
gridW: 'min-width:' + (52 + N * 100) + 'px', row: tpl, rowAll: tpl + 'border-top:1px solid #EEF0F3;border-bottom:1px solid #E3E6EB;', rowBody: tpl,
hours: Array.from({ length: H1 - H0 }, (_, i) => ({ t: i ? hm(H0 + i) : '', st: 'position:absolute;right:6px;font-size:12px;color:#5B6270;top:' + (i * HH - 9) + 'px' })),
nowSt: 'position:absolute;z-index:2;left:0;right:0;height:2px;background:#C2410C;top:' + 3.3 * HH + 'px',
month,
legend: [['me', '我的'], ['group', '群組'], ['person', '同事'], ['busy', '忙碌（看不到內容）'], ['leave', '差勤'], ['company', '公司官方']].map((l) => ({ n: l[1], st: SKIN[l[0]] + 'width:14px;height:14px;box-sizing:border-box;border-radius:4px;display:inline-block' })),
tabs: [['all', '全部'], ['team', '團隊與同事'], ['leave', '差勤'], ['company', '公司官方'], ['other', '會議室與專案']].map((t) => ({ n: t[1], on: S.tab === t[0], go: () => this.setState({ tab: t[0] }), st: 'font:inherit;font-size:14px;height:40px;padding:0 16px;border-radius:999px;cursor:pointer;border:1px solid transparent;' + (S.tab === t[0] ? 'background:#14171C;color:#fff' : 'background:#F0F2F5;color:#3F4654') })),
q: S.q, setQ: (e) => this.setState({ q: e.target.value }), rows, none: !rows.length,
pop: S.pop, closePop: () => this.setState({ pop: null }),
openNew: () => this.setState({ pop: null, form: { t: '', d: S.d, a: '15', n: '1' } }),
form: F && { ...F, setT: upd('t'), setD: upd('d'), setA: upd('a'), setN: upd('n'), opts: Array.from({ length: (H1 - H0) * 2 - 1 }, (_, i) => ({ v: String(H0 + i / 2), t: hm(H0 + i / 2) })),
hint: !F.d ? '先選日期。' : hol(F.d) ? '這天是放假日。' : lvDay(F.d).length ? '會計課當天請假：' + lvDay(F.d).join('、') : '會計課當天沒有人請假。',
cancel: () => this.setState({ form: null }), save: () => F.d && this.setState((s) => ({ form: null, d: F.d, mine: s.mine.concat([['me', F.d, +F.a, Math.min(H1, +F.a + +F.n), F.t.trim() || '（無標題）', '']]) })) },
};
}
}

var app=new Component({});app.draw();
root.addEventListener('keydown',function(e){if(e.key==='Escape'&&(app.state.pop||app.state.form))app.setState({pop:null,form:null})});
})();
