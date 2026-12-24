/**
 * 記憶體裡的 mock。不連任何真實系統，重新建立就還原。
 * 授權規則照〈公告服務權限情境〉的情境表；角色、部門與數字都是示意。
 */
import { defineAction } from './define.js';
import { TwspError } from './errors.js';
import type { ActionDefinition, AppManifest, Audience, AuthzAction, CheckInput, Classification, Decision, DecisionReason, ObjectRef,
  Obligation, PlatformEvent, RequestContext, Scope, Session, TimeItem, Twsp, User, VisibleTimeItem, WidgetDefinition } from './types.js';

/** `count` 含子部門，`own` 只算直屬；沒寫 `own` 代表沒有子部門。 */
const DEPTS: Record<string, { name: string; parent?: string; count: number; own?: number }> = {
  all: { name: '全公司', count: 100000, own: 50 },
  hsinchu: { name: '新竹廠', parent: 'all', count: 8000, own: 120 },
  'hsinchu-facility': { name: '新竹廠 廠務課', parent: 'hsinchu', count: 60 },
  'hsinchu-fab3': { name: '新竹三廠 B 線', parent: 'hsinchu', count: 320 },
  taichung: { name: '台中廠', parent: 'all', count: 6500 },
  hq: { name: '台北總部', parent: 'all', count: 1800, own: 40 },
  finance: { name: '財務部', parent: 'hq', count: 140 },
  comms: { name: '企業溝通部', parent: 'hq', count: 25 },
};
const person = (id: string, name: string, departmentId: string): User =>
  ({ id, name, departmentId, departmentName: DEPTS[departmentId]!.name, active: true });
/** 示意角色，不是真實人物。 */
export const MOCK_USERS: readonly User[] = [
  person('facility-admin', '廠務行政', 'hsinchu-facility'),
  person('operator', '產線同仁', 'hsinchu-fab3'),
  person('finance-staff', '財務同仁', 'finance'),
  person('comms-admin', '企業溝通管理員', 'comms'),
];
/** 誰能發給哪個範圍。 */
const MANAGES: Record<string, string> = { 'facility-admin': 'hsinchu', 'comms-admin': 'all' };

interface Resource { title: string; classification: Classification; owner: string; viewers: string }
const RESOURCES: Record<ObjectRef, Resource> = {
  'announcement:1228': { title: '12/28 新竹二廠歲修停電通知', classification: 'department', owner: 'facility-admin', viewers: 'hsinchu' },
  'announcement:0101': { title: '2027 年行事曆公告', classification: 'public', owner: 'comms-admin', viewers: 'all' },
  'announcement:0900': { title: '年度預算調整說明', classification: 'confidential', owner: 'comms-admin', viewers: 'hq' },
};
const MFA_THRESHOLD = 5000;
const MAX_DEPTH = 5;

const within = (dept: string, root: string): boolean => {
  for (let d: string | undefined = dept; d; d = DEPTS[d]?.parent) if (d === root) return true;
  return false;
};
const deny = (reason: DecisionReason, message: string, requestAccessUrl?: string): Decision =>
  ({ allowed: false, reason, message, obligations: [], ...(requestAccessUrl ? { requestAccessUrl } : {}) });
const allow = (...obligations: Obligation[]): Decision => ({ allowed: true, reason: 'allowed', message: '允許', obligations });

const RANK: Record<Classification, number> = { public: 0, department: 1, confidential: 2 };

/** 能不能發給這些人、大約幾人。通知與發布都用這一支，規則才不會各寫各的。 */
function audienceOf(user: User | undefined, a: Audience) {
  if (a.kind === 'users') {
    const missing = a.ids.filter(i => !MOCK_USERS.some(u => u.id === i));
    return missing.length || !a.ids.length
      ? { allowed: false, estimatedCount: 0, label: '指定人員', message: missing.length ? `查無此人：${missing.join('、')}` : '沒有指定任何人' }
      : { allowed: true, estimatedCount: new Set(a.ids).size, label: '指定人員', message: '可以發送' };
  }
  const id = a.kind === 'everyone' ? 'all' : a.id, d = DEPTS[id];
  if (!d) return { allowed: false, estimatedCount: 0, label: id, message: `沒有這個部門：${id}` };
  const root = user && MANAGES[user.id], ok = !!root && within(id, root);
  const n = a.kind === 'department' && !a.includeChildren ? d.own ?? d.count : d.count;
  return { allowed: ok, estimatedCount: n, label: d.name, message: ok ? '可以發送' : `${d.name}不在你的管理範圍內` };
}
const needsMfa = (count: number, c: RequestContext) => count > MFA_THRESHOLD && c.authStrength !== 'mfa';
const MFA_MESSAGE = `發給超過 ${MFA_THRESHOLD.toLocaleString('en-US')} 人，需要先完成多因素驗證`;

function decide(s: Session, { action, object, audience }: CheckInput, ceiling: Classification): Decision {
  const { user, context: c } = s;
  if (c.network === 'unknown' || c.device === 'unknown') return deny('context_unknown', '無法確認你的網路或裝置，所以先不開放');
  if (action === 'publish') {
    if (!MANAGES[user.id]) return deny('no_relation', '你沒有發布公告的權限');
    if (!audience) return deny('audience_required', '要先指明發給誰，才能判斷');
    const a = audienceOf(user, audience);
    if (!a.allowed) return deny('outside_managed_range', a.message);
    if (needsMfa(a.estimatedCount, c)) return deny('mfa_required', MFA_MESSAGE);
    return allow();
  }
  const r = RESOURCES[object];
  const owner = r?.owner === user.id;
  // 物件不存在與沒有權限回同一個結果，避免被用來探測有哪些物件
  if (!r || !(owner || within(user.departmentId, r.viewers))) return deny('no_relation', '你沒有權限看這份內容', `/access-request?object=${object}`);
  if (RANK[r.classification] > RANK[ceiling]) return deny('app_classification', '這個應用/服務沒有申請處理這個保密等級的內容');
  if (action === 'edit') return owner ? allow() : deny('no_relation', '只有擁有者可以編輯');
  if (r.classification === 'public') return allow();
  const secret = r.classification === 'confidential';
  if (secret && (c.network === 'internet' || c.device === 'fo-shared')) return deny('context_policy', '請在內網或公司管理的裝置開啟');
  if (action === 'share') return secret ? deny('classification_policy', '保密內容不能轉傳') : allow();
  if (action === 'download') {
    if (c.device !== 'managed') return deny('context_policy', '附件只能在公司管理的裝置下載');
    if (secret && c.network !== 'intranet') return deny('context_policy', '保密附件在 VPN 上只能線上預覽');
  }
  const o: Obligation[] = [];
  if (secret) o.push('watermark');
  if (secret && c.network === 'vpn') o.push('preview-only');
  if (c.device === 'fo-shared') o.push('auto-logout');
  return allow(...o);
}

export interface AuditEntry { what: string; who: string; result: string }
export interface MockOptions {
  app: AppManifest;
  /** 模擬授權服務中斷，用來確認你的程式會預設拒絕。 */
  authzDown?: boolean;
  /** 每個應用/服務可以發幾則通知，預設 100。 */
  notifyLimit?: number;
}
export interface MockTwsp extends Twsp {
  /** 產生測試用的請求。正式環境由平台閘道帶入。 */
  requestAs(userId: string, context?: Partial<RequestContext>): { headers: Record<string, string> };
  /** 模擬產生的紀錄，方便在測試裡檢查。 */
  readonly audit: readonly AuditEntry[];
  readonly todos: readonly { title: string; assignee: string }[];
}

export function createMock({ app, authzDown = false, notifyLimit = 100 }: MockOptions): MockTwsp {
  const audit: AuditEntry[] = [], todos: { title: string; assignee: string }[] = [];
  const sessions = new WeakSet<Session>(), sent = new Map<string, { id: string; acceptedCount: number; same: string }>();
  const items = new Map<ObjectRef, TimeItem>(), subs = new Map<string, Set<(e: PlatformEvent<any>) => void | Promise<void>>>();
  const actions = new Map<string, ActionDefinition<any, any>>(), done = new Map<string, { same: string; out: unknown }>(), widgets = new Map<string, WidgetDefinition<any>>();
  let seq = 0;
  const log = (what: string, who: string, result: string) => { audit.push({ what, who, result }); };
  const scope = (s: Scope) => {
    if (!app.scopes.includes(s)) throw new TwspError('missing_scope', `應用/服務 ${app.app} 沒有 ${s}`, `在 defineApp 的 scopes 加上 '${s}'，並重新送審`);
  };
  const real = (s: Session) => {
    if (!s || !sessions.has(s)) throw new TwspError('unauthenticated', '這不是平台驗證過的身分', '用 await twsp.auth.verify(request) 取得 session，不要自己組物件');
  };
  const bad = (m: string, h: string) => new TwspError('invalid_argument', m, h);

  const emit = async <T>(type: string, data: T, depth: number, source = app.app): Promise<PlatformEvent<T>> => {
    const e: PlatformEvent<T> = { id: `evt-${++seq}`, type, source, time: new Date().toISOString(), data, depth };
    log(`事件 ${type}`, source, `第 ${depth} 層`);
    // 訂閱者出錯只留紀錄，不影響發布事件的服務
    for (const h of [...(subs.get(type) ?? [])]) try { await h(e); } catch (err) { log(`訂閱 ${type}`, app.app, `失敗：${(err as Error).message}`); }
    return e;
  };
  const on = (type: string, h: (e: PlatformEvent<any>) => void | Promise<void>) => {
    if (!app.events?.subscribes?.includes(type)) throw bad(`清單沒有宣告會訂閱 ${type}`, `在 defineApp 的 events.subscribes 加上 '${type}'`);
    if (!subs.has(type)) subs.set(type, new Set());
    subs.get(type)!.add(h);
    return () => { subs.get(type)?.delete(h); };
  };

  const runAction = async (id: string, input: Record<string, unknown>, key: string, depth: number): Promise<unknown> => {
    const a = actions.get(id);
    if (!a) throw new TwspError('not_found', `沒有這個動作：${id}`, `已登記的動作：${[...actions.keys()].join('、')}`);
    a.scopes.forEach(scope);
    if (!key) throw bad('缺少 idempotencyKey', '同一件事重送時用同一個值，例如 `todo-${公告編號}`');
    for (const k of a.input.required ?? []) if (input[k] === undefined) throw bad(`動作 ${id} 缺少欄位：${k}`, a.input.properties[k]!.description);
    for (const [k, v] of Object.entries(input)) {
      const p = a.input.properties[k];
      if (!p) throw bad(`動作 ${id} 沒有這個欄位：${k}`, `可用的欄位：${Object.keys(a.input.properties).join('、')}`);
      if (typeof v !== p.type) throw bad(`欄位 ${k} 應該是 ${p.type}`, p.description);
    }
    const slot = `${id}|${key}`, same = JSON.stringify(input), old = done.get(slot);
    if (old && old.same !== same) throw bad('這個 idempotencyKey 已經用在不同的輸入', '輸入不同時，換一個值');
    if (old) { log(`動作 ${id}`, app.app, '重送，沒有再執行'); return old.out; }
    const out = await a.run(input, { idempotencyKey: key });
    done.set(slot, { same, out });
    log(`動作 ${id}`, app.app, '完成');
    await emit(`evt.${id.split('.')[0]}.action.completed`, { action: id }, depth + 1, 'platform');
    return out;
  };

  const twsp: MockTwsp = {
    app, audit, todos,
    requestAs: (id, ctx = {}) => ({ headers: { authorization: `Mock ${id}`, 'x-mock-context':
      JSON.stringify({ network: 'intranet', device: 'managed', authStrength: 'password', ...ctx }) } }),
    auth: {
      async verify({ headers }) {
        const user = MOCK_USERS.find(u => headers.authorization === `Mock ${u.id}`);
        if (!user) throw new TwspError('unauthenticated', 'token 無效或已過期', '請使用者重新登入；測試時用 twsp.requestAs(使用者代號) 產生請求');
        const context: RequestContext = { network: 'unknown', device: 'unknown', authStrength: 'password', ...JSON.parse(headers['x-mock-context'] ?? '{}') };
        const s: Session = Object.freeze({ user, context: Object.freeze(context), traceId: `trace-${++seq}` });
        sessions.add(s);
        return s;
      },
    },
    authz: {
      async check(s, action, object, options) { return (await twsp.authz.checkMany(s, [{ action, object, ...options }]))[0]!; },
      async checkMany(s, inputs) {
        real(s);
        return inputs.map(i => {
          const d = authzDown ? deny('authz_unavailable', '目前無法確認權限，請稍後再試') : decide(s, i, app.classification);
          log(`權限 ${i.action} ${i.object}`, s.user.name, d.allowed ? ['允許', ...d.obligations].join('，') : `拒絕（${d.reason}）`);
          return d;
        });
      },
    },
    directory: {
      async getUser(s, id) {
        real(s); scope('iam.directory.read');
        const u = MOCK_USERS.find(x => x.id === id);
        if (!u) throw new TwspError('not_found', `查無此人：${id}`, '先用 directory.searchUsers 找到代號');
        return u;
      },
      async searchUsers(s, q) { real(s); scope('iam.directory.read'); return MOCK_USERS.filter(u => u.name.includes(q) || u.departmentName.includes(q)); },
      async previewAudience(s, a) { real(s); scope('iam.directory.read'); return audienceOf(s.user, a); },
    },
    notify: {
      async send(n) {
        scope('notify.send');
        if (n.importance === 'high') scope('notify.high');
        if (!n.idempotencyKey) throw bad('缺少 idempotencyKey', '同一件事重送時用同一個值，例如 `ann-${公告編號}`');
        if (n.onBehalfOf) real(n.onBehalfOf);
        if (n.to.kind !== 'users' && !n.onBehalfOf) throw bad('發給部門或全員時要指明是誰發的', '加上 onBehalfOf: session，平台會檢查他的管理範圍');
        const p = audienceOf(n.onBehalfOf?.user, n.to);
        if (!p.allowed) {
          log(`通知「${n.title}」`, n.onBehalfOf?.user.name ?? app.app, `拒絕：${p.message}`);
          throw n.to.kind === 'users' ? bad(p.message, '先用 directory.searchUsers 找到代號')
            : new TwspError('outside_managed_range', p.message, '改選範圍內的對象，或先用 directory.previewAudience 確認');
        }
        if (n.onBehalfOf && needsMfa(p.estimatedCount, n.onBehalfOf.context)) {
          log(`通知「${n.title}」`, n.onBehalfOf.user.name, '拒絕：需要多因素驗證');
          throw new TwspError('mfa_required', MFA_MESSAGE, '請使用者完成多因素驗證，再用新的 session 重送');
        }
        const { onBehalfOf: _who, idempotencyKey: _key, ...content } = n, same = JSON.stringify(content);
        const old = sent.get(n.idempotencyKey);
        if (old && old.same !== same) throw bad('這個 idempotencyKey 已經用在另一則通知', '內容或對象不同時，換一個值');
        if (old) { log(`通知「${n.title}」`, app.app, '重送，沒有再發'); return { id: old.id, acceptedCount: old.acceptedCount, duplicate: true }; }
        if (sent.size >= notifyLimit) throw new TwspError('rate_limited', '通知超過上限，這一則沒有送出', '合併成摘要再發，或申請提高上限');
        const r = { id: `ntf-${++seq}`, acceptedCount: p.estimatedCount };
        sent.set(n.idempotencyKey, { ...r, same });
        log(`通知「${n.title}」`, n.onBehalfOf?.user.name ?? app.app, `已受理，約 ${p.estimatedCount.toLocaleString('en-US')} 人`);
        return { ...r, duplicate: false };
      },
    },
    calendar: {
      async publishItem(s, item) {
        real(s); scope('calendar.items.write');
        if (!(Date.parse(item.start) < Date.parse(item.end))) throw bad('起訖時間不對', '用含時區的 ISO 8601，而且 start 要早於 end');
        if (!(await twsp.authz.check(s, 'edit', item.source)).allowed) throw bad(`不能替 ${item.source} 發布時間項目`, '只有來源物件的擁有者可以發布');
        items.set(item.source, { ...item });
        log(`行事曆項目 ${item.source}`, s.user.name, '已發布');
      },
      async listItems(s, { from, to }) {
        real(s); scope('calendar.items.read');
        const hit = [...items.values()].filter(i => Date.parse(i.start) < Date.parse(to) && Date.parse(i.end) > Date.parse(from));
        const ds = await twsp.authz.checkMany(s, hit.map(i => ({ action: 'read', object: i.source })));
        return hit.flatMap((i, n): VisibleTimeItem[] => ds[n]!.allowed ? [{ title: i.title, start: i.start, end: i.end, detailUrl: i.detailUrl, masked: false }]
          : i.busy ? [{ title: '忙碌', start: i.start, end: i.end, masked: true }] : []);
      },
    },
    events: {
      async publish(type, data) {
        if (!app.events?.publishes?.includes(type)) throw bad(`清單沒有宣告會發布 ${type}`, `在 defineApp 的 events.publishes 加上 '${type}'`);
        return emit(type, data, 0);
      },
      subscribe: on,
    },
    actions: {
      register(a) {
        if (actions.has(a.id)) throw bad(`動作代號已經有人用：${a.id}`, '換一個代號，或直接使用現有的動作');
        actions.set(a.id, a);
        const [ns, verb] = a.id.split('.') as [string, string];
        return {
          api: { method: 'POST', path: `/${ns}/v1/actions/${verb}` },
          sdk: `twsp.actions.run('${a.id}', input, { idempotencyKey })`,
          automationStep: { id: a.id, title: a.title, form: a.input },
          mcpTool: { name: a.id.replace('.', '_'), description: a.description, inputSchema: a.input,
            annotations: { idempotentHint: a.idempotent, openWorldHint: a.egress } },
        };
      },
      run: (id, input, { idempotencyKey }) => runAction(id, input, idempotencyKey, 0) as Promise<any>,
      when(type, id, map) {
        return on(type, async e => {
          if (e.depth >= MAX_DEPTH) {
            log(`自動化 ${type} → ${id}`, 'platform', `停止：連續觸發 ${MAX_DEPTH} 層，疑似無限迴圈`);
            return;
          }
          await runAction(id, map(e), `${id}-${e.id}`, e.depth);
        });
      },
    },
    widgets: {
      register(w) { widgets.set(w.id, w); },
      async load(s, id) {
        real(s);
        const w = widgets.get(id);
        if (!w) throw new TwspError('not_found', `沒有這個 widget：${id}`, '先用 twsp.widgets.register 登記');
        w.scopes.forEach(scope);
        const d = await w.load(s, twsp);
        if (d.shape !== w.shape) throw bad(`widget ${id} 宣告 ${w.shape}，卻回傳 ${d.shape}`, `讓 load 回傳 { shape: '${w.shape}', … }`);
        log(`widget ${id}`, s.user.name, '已載入');
        return d;
      },
    },
  };

  twsp.actions.register(defineAction<{ title: string; assignee: string }>({
    id: 'todo.create', title: '建立待辦', description: '替一位同仁建立一筆待辦。', scopes: ['todo.write'], egress: false, idempotent: true,
    input: { type: 'object', required: ['title', 'assignee'], properties: {
      title: { type: 'string', description: '待辦標題，動詞開頭' }, assignee: { type: 'string', description: '負責人的使用者代號' } } },
    async run({ title, assignee }) { todos.push({ title, assignee }); return { created: true, title, assignee }; },
  }));
  return twsp;
}
