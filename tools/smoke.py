#!/usr/bin/env python3
"""用真的 Chrome 打開每個畫面，桌機與手機寬度各一次。需要 pip install playwright 與系統的 Chrome。"""
import sys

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
    b.close()
for x in bad:
    print('錯誤：' + x)
sys.exit(bool(bad))
