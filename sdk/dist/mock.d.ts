import type { AppManifest, RequestContext, Twsp, User } from './types.js';
/** 示意角色，不是真實人物。 */
export declare const MOCK_USERS: readonly User[];
export interface AuditEntry {
    what: string;
    who: string;
    result: string;
}
export interface MockOptions {
    app: AppManifest;
    /** 模擬授權服務中斷，用來確認你的程式會預設拒絕。 */
    authzDown?: boolean;
    /** 每個應用/服務可以發幾則通知，預設 100。 */
    notifyLimit?: number;
}
export interface MockTwsp extends Twsp {
    /** 產生測試用的請求。正式環境由平台閘道帶入。 */
    requestAs(userId: string, context?: Partial<RequestContext>): {
        headers: Record<string, string>;
    };
    /** 模擬產生的紀錄，方便在測試裡檢查。 */
    readonly audit: readonly AuditEntry[];
    readonly todos: readonly {
        title: string;
        assignee: string;
    }[];
}
export declare function createMock({ app, authzDown, notifyLimit }: MockOptions): MockTwsp;
