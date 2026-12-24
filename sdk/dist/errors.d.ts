export type ErrorCode = 'unauthenticated' | 'missing_scope' | 'mfa_required' | 'outside_managed_range' | 'invalid_argument' | 'not_found' | 'rate_limited' | 'not_implemented';
/** SDK 只丟這一種錯誤。`hint` 直接寫下一步怎麼改，給人看，也給 AI 看。 */
export declare class TwspError extends Error {
    readonly code: ErrorCode;
    readonly hint: string;
    constructor(code: ErrorCode, message: string, hint: string);
    get status(): number;
    /** 轉成 RFC 9457 Problem Details，API 直接回傳這個。 */
    toProblem(): {
        type: string;
        title: string;
        status: number;
        detail: string;
    };
}
