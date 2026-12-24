# TW$P SDK v0.1

介面草案與 mock。線上文件與試跑：https://richardcwy.github.io/twsp-prototype/sdk/

- `src/types.ts` 是介面契約，要討論介面就改這裡。
- `src/mock.ts` 是記憶體裡的 mock，角色、部門與數字都是示意；文件與範例一律用角色稱呼，不寫人名。
- `examples.js` 是網頁試跑與測試共用的範例；`llms.txt` 是給 AI 開發工具讀的規則。
- `dist/` 由 `npm test` 產生，要一起 commit。

```sh
npm ci && npm test
```

這是介面草案，正式的 SDK 會另開 repo。`private: true` 是刻意的，避免誤發佈到公開套件庫。
