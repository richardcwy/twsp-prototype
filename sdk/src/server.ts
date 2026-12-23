import { TwspError } from './errors.js';
import type { AppManifest, Twsp } from './types.js';

/** 正式版入口。v0.1 還沒有後端可以連，所以一定會丟出 `not_implemented`。 */
export function createTwsp(_options: { app: AppManifest }): Twsp {
  throw new TwspError('not_implemented', '正式版後端尚未完成', "v0.1 請改用 import { createMock } from '@twsp/sdk/mock'，介面相同");
}
