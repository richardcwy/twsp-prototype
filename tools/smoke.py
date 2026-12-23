#!/usr/bin/env python3
"""用真的 Chrome 打開每個畫面，桌機與手機寬度各一次。需要 pip install playwright 與系統的 Chrome。"""
import functools
import http.server
import sys
import threading

from playwright.sync_api import sync_playwright

from build import ROOT

bad = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    for w, h in ((1440, 900), (390, 844)):
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
        pg.on('pageerror', lambda e: bad.append(f'{w}px JS 錯誤：{e}'))
        pg.goto((ROOT / 'index.html').as_uri())
        ids = pg.evaluate("[...document.querySelectorAll('.screen')].map(x=>x.id)")
        for i in ids:
            pg.evaluate('i=>{location.hash=i}', i)
            pg.wait_for_timeout(60)
            on, over = pg.evaluate("[[...document.querySelectorAll('.screen.on')].map(x=>x.id),"
                                   "document.documentElement.scrollWidth-innerWidth]")
            if on != [i]:
                bad.append(f'{w}px #{i} 沒有正確切換')
            if over > 1:
                bad.append(f'{w}px #{i} 橫向溢出 {over}px')
        print(f'{w}px：{len(ids)} 個畫面')
    # SDK 頁用 ES module，要經過 HTTP 才能載入
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}/'
    for w, h in ((1440, 900), (390, 844)):
        pg = b.new_page(viewport={'width': w, 'height': h})
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        pg.on('pageerror', lambda e: bad.append(f'{w}px SDK 頁 JS 錯誤：{e}'))
        pg.goto(base + 'sdk/')
        tabs = pg.locator('#tabs button')
        tabs.first.wait_for()
        for i in range(tabs.count()):
            tabs.nth(i).click()
            pg.wait_for_timeout(100)
            if pg.locator('#out .err').count() or not pg.locator('#audit tr').count():
                bad.append(f'{w}px SDK 範例 {i + 1} 執行失敗')
        pg.wait_for_function("![...document.querySelectorAll('#mods pre')].some(p=>p.textContent==='載入中…')")
        if pg.evaluate("[...document.querySelectorAll('#mods pre')].some(p=>/^(找不到|讀不到)/.test(p.textContent))"):
            bad.append(f'{w}px SDK 模組介面沒有對到 types.ts')
        pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
        if pg.evaluate('document.documentElement.scrollWidth-innerWidth') > 1:
            bad.append(f'{w}px SDK 頁橫向溢出')
        print(f'{w}px：SDK 頁 {tabs.count()} 個範例')
    b.close()
for x in bad:
    print('錯誤：' + x)
sys.exit(bool(bad))
