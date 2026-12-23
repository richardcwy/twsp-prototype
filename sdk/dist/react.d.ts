/**
 * 前端介面。v0.1 只有型別，沒有實作；用來討論開發者會寫出什麼樣的程式。
 * 前端的判斷只決定畫面，不是安全防線；後端一定要再呼叫一次 `authz.check`。
 */
import type { Audience, AuthzAction, Decision, ObjectRef, User, WidgetData } from './types.js';
export type Loadable<T> = {
    state: 'loading';
} | {
    state: 'ready';
    data: T;
} | {
    state: 'denied';
    decision: Decision;
} | {
    state: 'error';
    message: string;
    retry(): void;
};
export declare function useCurrentUser(): User;
/** 載入中與查不到時都是 `allowed: false`。 */
export declare function useCan(action: AuthzAction, object: ObjectRef): Decision;
export declare function useWidgetData(widgetId: string): Loadable<WidgetData>;
export declare function useAction<O = unknown>(actionId: string): {
    run(input: Record<string, unknown>): Promise<O>;
    pending: boolean;
};
/** 選人、選部門。只列出目前使用者管理範圍內的對象。 */
export interface AudiencePickerProps {
    value: Audience;
    onChange(next: Audience): void;
    allow?: readonly Audience['kind'][];
}
/** 統一的「沒有權限／申請存取」畫面。 */
export interface AccessDeniedProps {
    decision: Decision;
}
