const STATUS = {
    unauthenticated: 401, missing_scope: 403, mfa_required: 403, outside_managed_range: 403, invalid_argument: 400,
    not_found: 404, rate_limited: 429, not_implemented: 501,
};
/** SDK 只丟這一種錯誤。`hint` 直接寫下一步怎麼改，給人看，也給 AI 看。 */
export class TwspError extends Error {
    code;
    hint;
    constructor(code, message, hint) {
        super(message);
        this.code = code;
        this.hint = hint;
        this.name = 'TwspError';
    }
    get status() { return STATUS[this.code]; }
    /** 轉成 RFC 9457 Problem Details，API 直接回傳這個。 */
    toProblem() {
        return { type: `urn:twsp:error:${this.code}`, title: this.message, status: this.status, detail: this.hint };
    }
}
