import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sdk from '@twsp/sdk';
import { createMock } from '@twsp/sdk/mock';
import { createTwsp } from '@twsp/sdk/server';
import { examples } from '../examples.js';

const ALL = { app: 'demo', title: '示範', owner: '平台團隊', support: '服務台', classification: 'confidential', scopes: sdk.SCOPES,
  surfaces: ['full-page'], events: { publishes: ['evt.demo.post.published'], subscribes: ['evt.demo.post.published', 'evt.todo.action.completed'] } };
const make = (o = {}, app = {}) => createMock({ app: sdk.defineApp({ ...ALL, ...app }), ...o });
const as = (t, id, c) => t.auth.verify(t.requestAs(id, c));
const code = c => e => e instanceof sdk.TwspError && e.code === c && e.hint.length > 0;

// 〈公告服務權限情境〉第三節的情境表
const CTX = { full: {}, vpn: { network: 'vpn' }, phone: { network: 'internet', device: 'personal' }, fo: { device: 'fo-shared' } };
for (const [who, object, ctx, read, download] of [
  ['ruan', 'announcement:1228', 'full', '', ''],
  ['ruan', 'announcement:1228', 'vpn', '', ''],
  ['ruan', 'announcement:1228', 'phone', '', 'x'],
  ['ruan', 'announcement:1228', 'fo', 'auto-logout', 'x'],
  ['wang', 'announcement:0900', 'full', 'watermark', 'watermark'],
  ['wang', 'announcement:0900', 'vpn', 'watermark,preview-only', 'x'],
  ['wang', 'announcement:0900', 'phone', 'x', 'x'],
  ['wang', 'announcement:0900', 'fo', 'x', 'x'],
  ['wang', 'announcement:1228', 'full', 'x', 'x'],
]) test(`授權：${who} ${object} ${ctx}`, async () => {
  const t = make(), s = await as(t, who, CTX[ctx]);
  const got = (await t.authz.checkMany(s, [{ action: 'read', object }, { action: 'download', object }])).map(d => d.allowed ? d.obligations.join() : 'x');
  assert.deepEqual(got, [read, download]);
});

test('情境不明、服務中斷都預設拒絕', async () => {
  const t = make(), s = await t.auth.verify({ headers: { authorization: 'Mock ruan' } });
  assert.equal((await t.authz.check(s, 'read', 'announcement:0101')).reason, 'context_unknown');
  const d = make({ authzDown: true });
  assert.equal((await d.authz.check(await as(d, 'ruan'), 'read', 'announcement:0101')).reason, 'authz_unavailable');
});
test('自己組的 session 不接受', async () => {
  const t = make(), s = await as(t, 'lin');
  await assert.rejects(t.authz.check({ ...s }, 'read', 'announcement:1228'), code('unauthenticated'));
  await assert.rejects(t.auth.verify({ headers: {} }), code('unauthenticated'));
});
test('物件不存在與沒有權限看起來一樣', async () => {
  const t = make(), s = await as(t, 'wang');
  const [a, b] = await t.authz.checkMany(s, [{ action: 'read', object: 'announcement:1228' }, { action: 'read', object: 'announcement:9999' }]);
  assert.equal(a.reason, b.reason); assert.equal(a.message, b.message);
});
test('超過 5,000 人要 MFA；保密不能轉傳', async () => {
  const t = make();
  const pub = async c => (await t.authz.check(await as(t, 'lin', c), 'publish', 'announcement:new', { recipientCount: 8000 })).reason;
  assert.equal(await pub(), 'mfa_required'); assert.equal(await pub({ authStrength: 'mfa' }), 'allowed');
  assert.equal((await t.authz.check(await as(t, 'wang'), 'share', 'announcement:0900')).reason, 'classification_policy');
});
test('通知：範圍、scope、重送、上限', async () => {
  const t = make({ notifyLimit: 1 }), s = await as(t, 'lin');
  const n = { to: { kind: 'department', id: 'hsinchu', includeChildren: true }, title: 'x', link: 'twsp://x', idempotencyKey: 'a', onBehalfOf: s };
  assert.equal((await t.notify.send(n)).duplicate, false); assert.equal((await t.notify.send(n)).duplicate, true);
  await assert.rejects(t.notify.send({ ...n, idempotencyKey: 'b' }), code('rate_limited'));
  await assert.rejects(t.notify.send({ ...n, to: { kind: 'everyone' } }), code('outside_managed_range'));
  await assert.rejects(t.notify.send({ ...n, onBehalfOf: undefined }), code('invalid_argument'));
  const u = make({}, { scopes: ['notify.send'] });
  await assert.rejects(u.notify.send({ to: { kind: 'users', ids: ['lin'] }, title: 'x', link: 'x', idempotencyKey: 'a', importance: 'high' }), code('missing_scope'));
});
test('動作：欄位檢查、重送只執行一次', async () => {
  const t = make(), k = { idempotencyKey: 'a' };
  await assert.rejects(t.actions.run('todo.create', { title: 'x' }, k), code('invalid_argument'));
  await assert.rejects(t.actions.run('todo.create', { title: 'x', assignee: 'lin', foo: 1 }, k), code('invalid_argument'));
  await t.actions.run('todo.create', { title: 'x', assignee: 'lin' }, k); await t.actions.run('todo.create', { title: 'x', assignee: 'lin' }, k);
  assert.equal(t.todos.length, 1);
});
test('自動化：迴圈會停；訂閱者出錯不影響發布者', async () => {
  const t = make();
  t.actions.when('evt.todo.action.completed', 'todo.create', () => ({ title: '迴圈', assignee: 'lin' }));
  await t.actions.run('todo.create', { title: 'x', assignee: 'lin' }, { idempotencyKey: 'a' });
  assert.equal(t.todos.length, 5); assert.ok(t.audit.some(a => a.result.includes('無限迴圈')));
  t.events.subscribe('evt.demo.post.published', () => { throw new Error('壞掉'); });
  await t.events.publish('evt.demo.post.published', {});
  assert.ok(t.audit.some(a => a.result === '失敗：壞掉'));
});
test('清單寫錯當場報錯；正式版入口尚未完成', () => {
  for (const x of [{ app: 'Bad Name' }, { owner: '' }, { scopes: ['nope'] }, { events: { publishes: ['posted'] } }])
    assert.throws(() => sdk.defineApp({ ...ALL, ...x }), code('invalid_argument'));
  assert.throws(() => createTwsp({ app: ALL }), code('not_implemented'));
});

const Async = (async () => {}).constructor;
const run = async (src) => {
  const out = [];
  await new Async('sdk', 'createMock', 'print', `const {defineApp,defineAction,defineWidget}=sdk;${src}`)(sdk, createMock, (...a) => out.push(a));
  return out;
};
const EXPECT = {
  authz: o => assert.deepEqual(o.map(x => x[2]), ['下載：允許', '下載：附件只能在公司管理的裝置下載']),
  notify: o => { assert.equal(o[0][2], 8000); assert.equal(o[2][0].duplicate, true); assert.equal(o[3][0].status, 403); },
  calendar: o => assert.deepEqual(o.map(x => x[1]), ['新竹二廠歲修停電', '忙碌']),
  actions: o => { assert.equal(o[1][0].name, 'shutdown_confirm-power'); assert.equal(o[2][0].length, 1); },
  widget: o => assert.deepEqual(o.map(x => x[1].length), [2, 1]),
};
for (const e of examples) test(`範例：${e.id}`, async () => EXPECT[e.id](await run(e.code)));
test('llms.txt 的範例可以執行', async () => {
  const src = readFileSync(new URL('../llms.txt', import.meta.url), 'utf8').match(/```js\n([\s\S]*?)```/)[1];
  await run(src.replace(/^import .*$/gm, ''));
});
