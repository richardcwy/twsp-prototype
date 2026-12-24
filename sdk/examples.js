/** 網頁「試跑」與自動測試共用的範例。改了這裡，兩邊一起變。 */
const APP = `const app = defineApp({
  app: 'shutdown-notice',
  title: '歲修通知',
  summary: '歲修停電的時間、範圍與注意事項',
  owner: { unit: 'U-30112', maintainers: ['E-100231', 'E-100587'], support: '廠務服務台' },
  classification: 'department',
  scopes: {
    'iam.directory.read': '確認通知會發給哪些部門',
    'notify.send': '停電前通知受影響的同仁',
    'announcement.read': '顯示你看得到的歲修公告',
    'calendar.items.read': '顯示同時段的其他行程',
    'calendar.items.write': '把停電時段放上行事曆',
    'todo.write': '建立停電前的檢查待辦',
  },
  surfaces: ['full-page', 'widget', 'calendar-item'],
  events: {
    publishes: ['evt.announce.post.published'],
    subscribes: ['evt.announce.post.published'],
  },
});
const twsp = createMock({ app });
`;
export const examples = [
  { id: 'authz', title: '權限：同一則公告，不同情境', note: '產線同仁屬於新竹廠，看得到公告；換成個人手機在外網，就不能下載附件。把 operator 改成 finance-staff（財務同仁）再跑一次。',
    code: `${APP}
for (const context of [
  { network: 'intranet', device: 'managed' },
  { network: 'internet', device: 'personal' },
]) {
  const session = await twsp.auth.verify(twsp.requestAs('operator', context));
  const [read, download] = await twsp.authz.checkMany(session, [
    { action: 'read', object: 'announcement:1228' },
    { action: 'download', object: 'announcement:1228' },
  ]);
  print(context.network, '閱讀：' + read.message, '下載：' + download.message);
}` },
  { id: 'notify', title: '通知：先看範圍，再發送', note: '廠務行政只管新竹廠。發給 8,000 人要先完成多因素驗證；重送同一則不會重複通知；改發台中廠會被擋下，錯誤會寫明怎麼改。',
    code: `${APP}
const session = await twsp.auth.verify(twsp.requestAs('facility-admin'));
const to = { kind: 'department', id: 'hsinchu', includeChildren: true };

const preview = await twsp.directory.previewAudience(session, to);
print(preview.label, '約', preview.estimatedCount, '人');

const message = { to, title: '12/28 歲修停電通知', link: 'twsp://announcement/1228',
  idempotencyKey: 'ann-1228', onBehalfOf: session };
try {
  await twsp.notify.send(message); // 只用密碼登入
} catch (error) {
  print(error.message);
}

const mfa = await twsp.auth.verify(
  twsp.requestAs('facility-admin', { authStrength: 'mfa' }));
print(await twsp.notify.send({ ...message, onBehalfOf: mfa }));
print(await twsp.notify.send({ ...message, onBehalfOf: mfa })); // 重送

try {
  await twsp.notify.send({ ...message, idempotencyKey: 'ann-1228-tc',
    to: { kind: 'department', id: 'taichung', includeChildren: true } });
} catch (error) {
  print(error.toProblem());
}` },
  { id: 'calendar', title: '行事曆：權限跟著來源走', note: '同一個停電時段，新竹廠的產線同仁看到標題，台北的財務同仁只看到「忙碌」。',
    code: `${APP}
const owner = await twsp.auth.verify(twsp.requestAs('facility-admin'));
await twsp.calendar.publishItem(owner, {
  source: 'announcement:1228', title: '新竹二廠歲修停電',
  start: '2026-12-28T08:00:00+08:00', end: '2026-12-28T17:00:00+08:00',
  detailUrl: 'twsp://announcement/1228', busy: true,
});
const week = { from: '2026-12-28T00:00:00+08:00', to: '2027-01-04T00:00:00+08:00' };
for (const id of ['operator', 'finance-staff']) {
  const session = await twsp.auth.verify(twsp.requestAs(id));
  const [item] = await twsp.calendar.listItems(session, week);
  print(session.user.name, item.title, item.detailUrl ?? '沒有連結');
}` },
  { id: 'actions', title: '自動化：登記一次，四個出口', note: '動作登記後，同時得到 API、SDK、自動化步驟與 AI 工具。下半段是「公告發布後，就建立待辦」。',
    code: `${APP}
const outlets = twsp.actions.register(defineAction({
  id: 'shutdown.confirm-power',
  title: '確認復電',
  description: '歲修結束後，記錄某一區已經復電。',
  input: { type: 'object', required: ['area'],
    properties: { area: { type: 'string', description: '區域名稱' } } },
  scopes: [], egress: false, idempotent: true,
  async run({ area }) { return { area, power: 'on' }; },
}));
print(outlets.api);
print(outlets.mcpTool);

twsp.actions.when('evt.announce.post.published', 'todo.create',
  (event) => ({ title: '確認停電準備：' + event.data.id, assignee: 'facility-admin' }));
await twsp.events.publish('evt.announce.post.published', { id: 'announcement:1228' });
print(twsp.todos);` },
  { id: 'widget', title: 'Widget：只回傳標準形狀', note: '服務回傳 list 形狀，外框與載入狀態由平台畫。每個人只看得到自己有權限的公告。',
    code: `${APP}
twsp.widgets.register(defineWidget({
  id: 'announcement.latest', title: '最新公告', shape: 'list',
  sizes: ['M', 'L'], scopes: ['announcement.read'],
  refreshOn: ['evt.announce.post.published'], open: '/announcement',
  async load(session, twsp) {
    const posts = [
      { object: 'announcement:1228', title: '12/28 新竹二廠歲修停電通知' },
      { object: 'announcement:0101', title: '2027 年行事曆公告' },
    ];
    const decisions = await twsp.authz.checkMany(session,
      posts.map(({ object }) => ({ action: 'read', object })));
    return { shape: 'list', items: posts.filter((_, i) => decisions[i].allowed)
      .map(({ title }) => ({ title })) };
  },
}));
for (const id of ['operator', 'finance-staff']) {
  const session = await twsp.auth.verify(twsp.requestAs(id));
  const { items } = await twsp.widgets.load(session, 'announcement.latest');
  print(session.user.name, items.map((x) => x.title));
}` },
];
