# TW$P prototype

線上版：https://richardcwy.github.io/twsp-prototype/ 。畫面中的人名與數字皆為示意。

**`index.html` 是自動產生的，不要直接改。** 改 `src/`，再執行：

```sh
python3 tools/build.py    # 把 src/ 合併成 index.html
python3 tools/check.py --base origin/main   # 檢查，需要 node
```

把 `src/` 和 `index.html` 一起 commit。推到 `main` 後，GitHub Actions 會再檢查一次，通過才發佈。

| 想改什麼 | 改哪裡 |
|---|---|
| 某個畫面的內容 | `src/screens/s-<畫面>.html` |
| 某個畫面的樣式 | `src/css/*-s-<畫面>.css` |
| 平台側欄與 header、最上方導覽 | `src/shell/`、`src/css/*-shell.css`、`src/css/*-topnav.css` |
| 互動 | `src/js/` |
| 更新紀錄、議題目錄 | `src/data/log.js`、`src/data/topics.js` |
| 新增畫面 | 新增上面的檔案，並在 `src/index.template.html` 加一行 `@@include 路徑@@` |

- `sdk/` 是 SDK v0.1 的介面、mock 與文件頁，發佈在 `/sdk/`；改完執行 `cd sdk && npm ci && npm test`，`dist/` 一起 commit。
- CSS 依模板裡的順序合併，順序會影響畫面，不要重排。
- 合併時 `index.html` 有衝突：先解決 `src/` 的衝突，再重新執行 `build.py`。
- 這個 repo 是公開的，只放示意資料。
