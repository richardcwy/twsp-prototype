import { TwspError } from './errors.js';
import type { ActionDefinition, AppManifest, Scope, Surface, WidgetDefinition, WidgetShape } from './types.js';

export const SCOPES: readonly Scope[] = ['iam.directory.read', 'notify.send', 'notify.high', 'calendar.items.read',
  'calendar.items.write', 'todo.write', 'announcement.read', 'announcement.publish'];
export const SURFACES: readonly Surface[] = ['full-page', 'channel-tab', 'card', 'link-unfurl', 'widget', 'todo-item', 'calendar-item', 'ai-tool'];
const UNIT = /^U-\d{5}$/, STAFF = /^E-\d{6}$/;
const EVENT = /^evt(\.[a-z][a-z0-9-]*){3}$/;

function need(ok: unknown, message: string, hint: string): asserts ok {
  if (!ok) throw new TwspError('invalid_argument', message, hint);
}
function checkScopes(scopes: readonly string[]) {
  for (const s of scopes) need((SCOPES as readonly string[]).includes(s), `沒有這個 scope：${s}`, `可用的 scope：${SCOPES.join('、')}`);
}

/** 宣告應用/服務清單。寫錯時當場報錯，不用等到上架審查。 */
export function defineApp(manifest: AppManifest): AppManifest {
  need(/^[a-z][a-z0-9-]*$/.test(manifest.app), `服務代號格式不對：${manifest.app}`, '用小寫英數與連字號，例如 shutdown-notice');
  need(manifest.summary?.trim(), '缺少一句話說明', '填 summary，會顯示在服務目錄');
  const o = manifest.owner;
  need(o && typeof o === 'object', '缺少負責團隊', "owner 要寫成 { unit, maintainers, support }，例如 { unit: 'U-20418', maintainers: ['E-100231', 'E-100587'], support: '廠務服務台' }");
  need(UNIT.test(o.unit), `單位代碼格式不對：${o.unit}`, '填 owner.unit，用組織目錄裡的單位代碼，例如 U-20418，不要寫團隊名稱');
  need(Array.isArray(o.maintainers), '缺少維護者', '填 owner.maintainers，至少兩位的員工編號');
  for (const m of o.maintainers) need(STAFF.test(m), `員工編號格式不對：${m}`, 'owner.maintainers 填員工編號，例如 E-100231，不要寫姓名');
  need(new Set(o.maintainers).size >= 2, '維護者至少要兩位', '在 owner.maintainers 加上另一位；同一個人只算一位');
  need(o.support?.trim(), '缺少支援窗口', '填 owner.support，寫使用者出問題時找哪個窗口');
  need(manifest.scopes && typeof manifest.scopes === 'object' && !Array.isArray(manifest.scopes), '權限要附上用途', "scopes 寫成 { 權限: 用途 }，例如 { 'notify.send': '停電前通知受影響的同仁' }；不需要權限就填 {}");
  checkScopes(Object.keys(manifest.scopes));
  for (const [s, why] of Object.entries(manifest.scopes)) need(typeof why === 'string' && why.trim(), `沒有寫 ${s} 的用途`, '用一句話寫清楚拿來做什麼，使用者會直接看到這段文字');
  for (const s of manifest.surfaces) need(SURFACES.includes(s), `沒有這個介面位置：${s}`, `可用的位置：${SURFACES.join('、')}`);
  for (const t of [...(manifest.events?.publishes ?? []), ...(manifest.events?.subscribes ?? [])])
    need(EVENT.test(t), `事件名稱格式不對：${t}`, '格式是 evt.<領域>.<物件>.<動作過去式>，例如 evt.announce.post.published');
  return Object.freeze({ ...manifest, owner: Object.freeze({ ...o }), scopes: Object.freeze({ ...manifest.scopes }) });
}

/** 宣告一個動作。登記後同時成為 API、SDK 方法、自動化步驟與 AI 工具。 */
export function defineAction<I = Record<string, unknown>, O = unknown>(action: ActionDefinition<I, O>): ActionDefinition<I, O> {
  need(/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(action.id), `動作代號格式不對：${action.id}`, '格式是 <領域>.<動詞>，例如 todo.create');
  need(action.description?.trim(), `動作 ${action.id} 缺少說明`, '填 description；AI 靠這段決定什麼時候用它');
  for (const k of action.input.required ?? []) need(action.input.properties[k], `必填欄位沒有定義：${k}`, `在 input.properties 加上 ${k}`);
  checkScopes(action.scopes);
  return Object.freeze({ ...action });
}

/** 宣告一個 widget。服務只回傳標準形狀的資料，外框由平台畫。 */
export function defineWidget<S extends WidgetShape>(widget: WidgetDefinition<S>): WidgetDefinition<S> {
  need(widget.sizes.length > 0, `widget ${widget.id} 沒有尺寸`, "至少填一種，例如 sizes: ['M']");
  checkScopes(widget.scopes);
  return Object.freeze({ ...widget });
}
