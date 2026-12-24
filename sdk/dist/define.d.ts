import type { ActionDefinition, AppManifest, Scope, Surface, WidgetDefinition, WidgetShape } from './types.js';
export declare const SCOPES: readonly Scope[];
export declare const SURFACES: readonly Surface[];
/** 宣告應用/服務清單。寫錯時當場報錯，不用等到上架審查。 */
export declare function defineApp(manifest: AppManifest): AppManifest;
/** 宣告一個動作。登記後同時成為 API、SDK 方法、自動化步驟與 AI 工具。 */
export declare function defineAction<I = Record<string, unknown>, O = unknown>(action: ActionDefinition<I, O>): ActionDefinition<I, O>;
/** 宣告一個 widget。服務只回傳標準形狀的資料，外框由平台畫。 */
export declare function defineWidget<S extends WidgetShape>(widget: WidgetDefinition<S>): WidgetDefinition<S>;
