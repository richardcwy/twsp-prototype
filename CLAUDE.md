# TW$P prototype 的更新方式

每次更新都照這個流程，細節見 README.md：

1. 先 `git fetch`，從最新的 `origin/main` 開始。
2. 只改 `src/`。**不要直接改 `index.html`**，它由 `python3 tools/build.py` 產生。
3. 網站內容有變時，在 `src/data/log.js` 最前面加一筆更新紀錄；有新議題時更新 `src/data/topics.js`。
4. 執行 `python3 tools/build.py`，再執行 `python3 tools/check.py --base origin/main` 與 `python3 tools/smoke.py`，兩個都要通過。
5. Richard 同意後，把 `src/` 和 `index.html` 一起 commit，推到 `main`。
6. 等 GitHub Actions「檢查並發佈」成功，再確認線上版。失敗時線上會維持舊版，修好再推。

`index.html` 有合併衝突時，只解決 `src/` 的衝突，再重新執行 `build.py`。

`sdk/` 是另一頁（`/sdk/`），不經過 `build.py`：改完執行 `cd sdk && npm ci && npm test`，`dist/` 一起 commit，也要加一筆更新紀錄。SDK 裡一律用角色稱呼（PM、EM、廠務行政），不寫人名。架構圖是 `sdk/architecture.svg`。

檢查沒過就不要推。推送要和檢查分開執行，不要串在同一個指令裡。更新紀錄的時間用當下的台北時間。

不要新增 `CNAME`，不要把 Pages 的 Source 改回 branch。這個 repo 是公開的，只放示意資料。
