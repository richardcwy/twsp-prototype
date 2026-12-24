import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sdk from '@twsp/sdk';
import { createMock } from '@twsp/sdk/mock';
import { createTwsp } from '@twsp/sdk/server';
import { examples } from '../examples.js';

const ALL = { app: 'demo', title: '示範', summary: '測試用', owner: { unit: 'U-10020', maintainers: ['E-100045', 'E-100302'], support: '服務台' }, classification: 'confidential', scopes: Object.fromEntries(sdk.SCOPES.map(s => [s, '測試用'])),
  surfaces: ['full-page'], events: { publishes: ['evt.demo.post.published'], subscribes: ['evt.demo.post.published', 'evt.todo.action.completed'] } };
const make = (o = {}, app = {}) => createMock({ app: sdk.defineApp({ ...ALL, ...app }), ...o });
const as = (t, id, c) => t.auth.verify(t.requestAs(id, c));
const code = c => e => e instanceof sdk.TwspError && e.code === c && e.hint.length > 0;

// 〈公告服務權限情境〉第三節的情境表
const CTX = { full: {}, vpn: { network: 'vpn' }, phone: { network: 'internet', device: 'personal' }, fo: { device: 'fo-shared' } };
for (const [who, object, ctx, read, download] of [
  ['operator', 'announcement:1228', 'full', '', ''],
  ['operator', 'announcement:1228', 'vpn', '', ''],
  ['operator', 'announcement:1228', 'phone', '', 'x'],
  ['operator', 'announcement:1228', 'fo', 'auto-logout', 'x'],
  ['finance-staff', 'announcement:0900', 'full', 'watermark', 'watermark'],
  ['finance-staff', 'announcement:0900', 'vpn', 'watermark,preview-only', 'x'],
  ['finance-staff', 'announcement:0900', 'phone', 'x', 'x'],
  ['finance-staff', 'announcement:0900', 'fo', 'x', 'x'],
  ['finance-staff', 'announcement:1228', 'full', 'x', 'x'],
]) test(`授權：${who} ${object} ${ctx}`, async () => {
  const t = make(), s = await as(t, who, CTX[ctx]);
  const got = (await t.authz.checkMany(s, [{ action: 'read', object }, { action: 'download', object }])).map(d => d.allowed ? d.obligations.join() : 'x');
  assert.deepEqual(got, [read, download]);
});

test('情境不明、服務中斷都預設拒絕', async () => {
  const t = make(), s = await t.auth.verify({ headers: { authorization: 'Mock operator' } });
  assert.equal((await t.authz.check(s, 'read', 'announcement:0101')).reason, 'context_unknown');
  const d = make({ authzDown: true });
  assert.equal((await d.authz.check(await as(d, 'operator'), 'read', 'announcement:0101')).reason, 'authz_unavailable');
});
test('自己組的 session 不接受', async () => {
  const t = make(), s = await as(t, 'facility-admin');
  await assert.rejects(t.authz.check({ ...s }, 'read', 'announcement:1228'), code('unauthenticated'));
  await assert.rejects(t.auth.verify({ headers: {} }), code('unauthenticated'));
});
test('物件不存在與沒有權限看起來一樣', async () => {
  const t = make(), s = await as(t, 'finance-staff');
  const [a, b] = await t.authz.checkMany(s, [{ action: 'read', object: 'announcement:1228' }, { action: 'read', object: 'announcement:9999' }]);
  assert.equal(a.reason, b.reason); assert.equal(a.message, b.message);
});
test('超過 5,000 人要 MFA；保密不能轉傳', async () => {
  const t = make();
  const hsinchu = { kind: 'department', id: 'hsinchu', includeChildren: true };
  const pub = async (c, audience = hsinchu) => (await t.authz.check(await as(t, 'facility-admin', c), 'publish', 'announcement:new', { audience })).reason;
  assert.equal(await pub({}, { ...hsinchu, includeChildren: false }), 'allowed');
  assert.equal(await pub(), 'mfa_required'); assert.equal(await pub({ authStrength: 'mfa' }), 'allowed');
  assert.equal((await t.authz.check(await as(t, 'finance-staff'), 'share', 'announcement:0900')).reason, 'classification_policy');
});
test('發布：沒說發給誰、超出管理範圍都不允許', async () => {
  const t = make(), s = await as(t, 'facility-admin', { authStrength: 'mfa' });
  assert.equal((await t.authz.check(s, 'publish', 'announcement:new')).reason, 'audience_required');
  assert.equal((await t.authz.check(s, 'publish', 'announcement:new', { audience: { kind: 'everyone' } })).reason, 'outside_managed_range');
});
test('通知與發布用同一套規則：超過 5,000 人要 MFA', async () => {
  const t = make(), n = { to: { kind: 'department', id: 'hsinchu', includeChildren: true }, title: 'x', link: 'x', idempotencyKey: 'a' };
  await assert.rejects(t.notify.send({ ...n, onBehalfOf: await as(t, 'facility-admin') }), code('mfa_required'));
  assert.equal((await t.notify.send({ ...n, onBehalfOf: await as(t, 'facility-admin', { authStrength: 'mfa' }) })).acceptedCount, 8000);
});
test('應用/服務不能處理超過自己等級的內容', async () => {
  const t = make({}, { classification: 'department' });
  assert.equal((await t.authz.check(await as(t, 'finance-staff'), 'read', 'announcement:0900')).reason, 'app_classification');
});
test('idempotencyKey 不能用在不同內容', async () => {
  const t = make(), n = { to: { kind: 'users', ids: ['operator'] }, title: 'x', link: 'x', idempotencyKey: 'a' };
  await t.notify.send(n);
  await assert.rejects(t.notify.send({ ...n, title: 'y' }), code('invalid_argument'));
  await t.actions.run('todo.create', { title: 'x', assignee: 'operator' }, { idempotencyKey: 'a' });
  await assert.rejects(t.actions.run('todo.create', { title: 'y', assignee: 'operator' }, { idempotencyKey: 'a' }), code('invalid_argument'));
});
test('通知：範圍、scope、重送、上限', async () => {
  const t = make({ notifyLimit: 1 }), s = await as(t, 'facility-admin', { authStrength: 'mfa' });
  const n = { to: { kind: 'department', id: 'hsinchu', includeChildren: true }, title: 'x', link: 'twsp://x', idempotencyKey: 'a', onBehalfOf: s };
  assert.equal((await t.notify.send(n)).duplicate, false); assert.equal((await t.notify.send(n)).duplicate, true);
  await assert.rejects(t.notify.send({ ...n, idempotencyKey: 'b' }), code('rate_limited'));
  await assert.rejects(t.notify.send({ ...n, to: { kind: 'everyone' } }), code('outside_managed_range'));
  await assert.rejects(t.notify.send({ ...n, onBehalfOf: undefined }), code('invalid_argument'));
  const u = make({}, { scopes: { 'notify.send': '測試用' } });
  await assert.rejects(u.notify.send({ to: { kind: 'users', ids: ['facility-admin'] }, title: 'x', link: 'x', idempotencyKey: 'a', importance: 'high' }), code('missing_scope'));
});
test('動作：欄位檢查、重送只執行一次', async () => {
  const t = make(), k = { idempotencyKey: 'a' };
  await assert.rejects(t.actions.run('todo.create', { title: 'x' }, k), code('invalid_argument'));
  await assert.rejects(t.actions.run('todo.create', { title: 'x', assignee: 'facility-admin', foo: 1 }, k), code('invalid_argument'));
  await t.actions.run('todo.create', { title: 'x', assignee: 'facility-admin' }, k); await t.actions.run('todo.create', { title: 'x', assignee: 'facility-admin' }, k);
  assert.equal(t.todos.length, 1);
});
test('自動化：迴圈會停；訂閱者出錯不影響發布者', async () => {
  const t = make();
  t.actions.when('evt.todo.action.completed', 'todo.create', () => ({ title: '迴圈', assignee: 'facility-admin' }));
  await t.actions.run('todo.create', { title: 'x', assignee: 'facility-admin' }, { idempotencyKey: 'a' });
  assert.equal(t.todos.length, 5); assert.ok(t.audit.some(a => a.result.includes('無限迴圈')));
  t.events.subscribe('evt.demo.post.published', () => { throw new Error('壞掉'); });
  await t.events.publish('evt.demo.post.published', {});
  assert.ok(t.audit.some(a => a.result === '失敗：壞掉'));
});
test('SDK 裡只用角色稱呼，不寫人名', () => {
  for (const f of ['index.html', 'examples.js', 'llms.txt', 'README.md', 'src/mock.ts', 'src/types.ts', 'architecture.svg'])
    assert.doesNotMatch(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /Richard|\bSP\b|\bJ\b|林雅婷|阮氏芳|王小明|許文雯/, f);
});
test('清單寫錯當場報錯；正式版入口尚未完成', () => {
  for (const x of [{ app: 'Bad Name' }, { summary: '' }, { scopes: { nope: '測試用' } }, { scopes: ['notify.send'] }, { scopes: undefined }, { scopes: { 'notify.send': ' ' } }, { events: { publishes: ['posted'] } }])
    assert.throws(() => sdk.defineApp({ ...ALL, ...x }), code('invalid_argument'));
  assert.throws(() => createTwsp({ app: ALL }), code('not_implemented'));
});

test('負責團隊：單位代碼、至少兩位維護者、支援窗口，缺一不可', () => {
  const bad = o => assert.throws(() => sdk.defineApp({ ...ALL, owner: o }), code('invalid_argument'));
  for (const o of [undefined, '平台團隊', {}]) bad(o);
  for (const x of [{ unit: '平台團隊' }, { unit: undefined }, { maintainers: undefined }, { maintainers: 'E-100045' }, { maintainers: [] }, { maintainers: ['E-100045'] },
    { maintainers: ['E-100045', 'E-100045'] }, { maintainers: ['E-100045', '某人'] }, { support: ' ' }]) bad({ ...ALL.owner, ...x });
  assert.equal(sdk.defineApp(ALL).owner.unit, 'U-10020');
});

const Async = (async () => {}).constructor;
const run = async (src) => {
  const out = [];
  await new Async('sdk', 'createMock', 'print', `const {defineApp,defineAction,defineWidget}=sdk;${src}`)(sdk, createMock, (...a) => out.push(a));
  return out;
};
const EXPECT = {
  authz: o => assert.deepEqual(o.map(x => x[2]), ['下載：允許', '下載：附件只能在公司管理的裝置下載']),
  notify: o => { assert.equal(o[0][2], 8000); assert.match(o[1][0], /多因素/); assert.equal(o[2][0].duplicate, false); assert.equal(o[3][0].duplicate, true); assert.match(o[4][0].type, /outside_managed_range/); },
  calendar: o => assert.deepEqual(o.map(x => x[1]), ['新竹二廠歲修停電', '忙碌']),
  actions: o => { assert.equal(o[1][0].name, 'shutdown_confirm-power'); assert.equal(o[2][0].length, 1); },
  widget: o => assert.deepEqual(o.map(x => x[1].length), [2, 1]),
};
for (const e of examples) test(`範例：${e.id}`, async () => EXPECT[e.id](await run(e.code)));
test('llms.txt 的範例可以執行', async () => {
  const src = readFileSync(new URL('../llms.txt', import.meta.url), 'utf8').match(/```js\n([\s\S]*?)```/)[1];
  await run(src.replace(/^import .*$/gm, ''));
});
