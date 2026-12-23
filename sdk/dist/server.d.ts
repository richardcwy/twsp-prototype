import type { AppManifest, Twsp } from './types.js';
/** 正式版入口。v0.1 還沒有後端可以連，所以一定會丟出 `not_implemented`。 */
export declare function createTwsp(_options: {
    app: AppManifest;
}): Twsp;
