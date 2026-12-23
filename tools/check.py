#!/usr/bin/env python3
"""檢查 prototype。只用 Python 標準函式庫，另外需要 node 解析 JS。

用法：python3 tools/check.py             檢查目前的 src/ 與 index.html
      python3 tools/check.py --base REV  另外和 REV 的 index.html 比：畫面有變，就必須有新的更新紀錄
"""
import json
import pathlib
import re
import subprocess
import sys
from collections import Counter
from html.parser import HTMLParser

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build import ROOT, SRC, build, read  # noqa: E402

VOID = set('area base br col embed hr img input link meta source track wbr'.split())
bad, warn = [], []


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.screens, self.links, self.res, self.scripts = [], [], [], [], [], []
        self.cur = None

    def handle_starttag(self, tag, attrs, closed=False):
        a = dict(attrs)
        if a.get('id'):
            self.ids.append(a['id'])
        if tag == 'section' and 'screen' in (a.get('class') or '').split():
            self.screens.append(a.get('id') or '')
        if tag == 'a' and (a.get('href') or '').startswith('#s-'):
            self.links.append(a['href'][1:])
        if tag in ('script', 'img', 'iframe', 'link', 'source') and (a.get('src') or a.get('href')):
            self.res.append(a.get('src') or a.get('href'))
        if tag == 'script':
            self.cur = [a.get('type') or '', '']
        if not closed and tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs, closed=True)

    def handle_data(self, data):
        if self.cur is not None:
            self.cur[1] += data

    def handle_endtag(self, tag):
        if tag == 'script' and self.cur is not None:
            self.scripts.append(self.cur)
            self.cur = None
        if tag in VOID:
            return
        if not self.stack or self.stack[-1][0] != tag:
            bad.append(f'第 {self.getpos()[0]} 行 </{tag}> 沒有配對，目前開著的是 {self.stack[-1:] or "無"}')
            if tag not in [t for t, _ in self.stack]:
                return
            while self.stack[-1][0] != tag:
                self.stack.pop()
        self.stack.pop()


def node(code, data):
    r = subprocess.run(['node', '-e', code], input=data, capture_output=True, text=True)
    return r.returncode, r.stdout, r.stderr


def sections(html):
    return {m.group(1): m.group(0) for m in re.finditer(
        r'<section[^>]*\bid="(s-[\w-]+)"[^>]*>.*?</section>', html, re.S)}


html = build()
target = ROOT / 'index.html'
if not target.exists() or read(target) != html:
    bad.append('index.html 與 src/ 不一致：請改 src/，再執行 python3 tools/build.py')

p = Page()
p.feed(html)
p.close()
for t, line in p.stack:
    bad.append(f'第 {line} 行 <{t}> 沒有關閉')

# 畫面、連結與 id
for i, n in Counter(p.ids).items():
    if n > 1:
        bad.append(f'id 重複：{i}（{n} 次）')
have = set(p.screens)
for s in p.screens:
    if not s.startswith('s-'):
        bad.append(f'畫面 id 必須以 s- 開頭：{s or "（空白）"}')
for s in sorted(set(p.links) - have):
    bad.append(f'連結指向不存在的畫面：#{s}')
for f in sorted((SRC / 'screens').glob('*.html')):
    if list(sections(read(f))) != [f.stem]:
        bad.append(f'src/screens/{f.name} 應該只有一個 id="{f.stem}" 的 section')
for i in ('twsp-rail', 'twsp-head'):
    if p.ids.count(i) != 1:
        bad.append(f'共用框架 #{i} 應該只有一份')

# 外部資源與敏感內容
for u in p.res:
    if re.match(r'(https?:)?//', u) and not re.match(r'https://fonts\.(googleapis|gstatic)\.com', u):
        bad.append(f'不允許的外部資源：{u}')
SECRETS = {
    'GitHub 權杖': r'gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}',
    'AWS 金鑰': r'AKIA[0-9A-Z]{16}',
    'API 金鑰': r'\bsk-[A-Za-z0-9_-]{20,}',
    '私鑰': r'BEGIN [A-Z ]*PRIVATE KEY',
    '內部網址': r'https?://(localhost|127\.|10\.\d|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)',
    '停用的網域': r'noisebase\.com',
    '舊代號': r'\bRQO\b',
}
for name, rx in SECRETS.items():
    if re.search(rx, html):
        bad.append(f'發現{name}')  # 不印出內容，避免留在公開的紀錄裡
    for f in sorted((ROOT / 'sdk').rglob('*')):
        if f.is_file() and 'node_modules' not in f.parts and re.search(rx, f.read_text('utf-8')):
            bad.append(f'{f.relative_to(ROOT)} 發現{name}')
for u in re.findall(r'<(?:script|link|img|iframe)[^>]*(?:src|href)="((?:https?:)?//[^"]+)"', read(ROOT / 'sdk/index.html')):
    if not re.match(r'https://fonts\.(googleapis|gstatic)\.com', u):
        bad.append(f'sdk/index.html 有不允許的外部資源：{u}')
if (ROOT / 'CNAME').exists():
    bad.append('不應該有 CNAME 檔')

# JS 語法
js = [c for t, c in p.scripts if t in ('', 'module', 'text/javascript')]
code, _, err = node(
    "const a=JSON.parse(require('fs').readFileSync(0,'utf8'));let f=0;"
    "a.forEach((c,i)=>{try{new Function(c)}catch(e){f=1;console.error('第 '+(i+1)+' 段 script：'+e.message)}});process.exit(f)",
    json.dumps(js))
if code:
    bad.append('JS 語法錯誤：' + err.strip())

# 更新紀錄與議題目錄
def data(log, topics):
    c, out, e = node("const s=require('fs').readFileSync(0,'utf8');console.log(JSON.stringify(new Function(s+';return {LOG,TOPICS}')()))",
                     log + '\n' + topics)
    if c:
        bad.append('更新紀錄或議題目錄無法解析：' + e.strip()[-200:])
        return None
    return json.loads(out)


d = data(read(SRC / 'data/log.js'), read(SRC / 'data/topics.js'))
if d:
    log, topics = d['LOG'], d['TOPICS']
    tid = {t['id'] for t in topics}
    for v, n in Counter(x['v'] for x in log).items():
        if n > 1:  # 既有紀錄不回頭改，只擋最新一筆
            (bad if v == log[0]['v'] else warn).append(f'更新紀錄版本重複：{v}')
    for x in log:
        if not re.fullmatch(r'\d{4}-\d\d-\d\d \d\d:\d\d', x['t']):
            bad.append(f'更新紀錄時間格式錯誤：{x["v"]}')
    if log[0]['t'] != max(x['t'] for x in log):
        bad.append('更新紀錄第一筆不是最新的')
    if set(log[0].get('added', []) + log[0].get('changed', [])) - have:
        bad.append('最新一筆更新紀錄提到不存在的畫面')
    if log[0]['topic'] not in tid | {'meta', 'base'}:
        warn.append(f'最新一筆更新紀錄的議題不在議題目錄：{log[0]["topic"]}')
    for t in topics:
        for ids, _ in t['screens']:
            for s in ([ids] if isinstance(ids, str) else ids):
                if s not in have:
                    bad.append(f'議題「{t["name"]}」提到不存在的畫面：{s}')

    if '--base' in sys.argv:
        rev = sys.argv[sys.argv.index('--base') + 1]
        r = subprocess.run(['git', 'show', f'{rev}:index.html'], cwd=ROOT, capture_output=True)
        sdk = subprocess.run(['git', 'diff', '--quiet', rev, '--', 'sdk'], cwd=ROOT).returncode == 1
        if sdk and not r.returncode and f"v:'{log[0]['v']}'" in r.stdout.decode('utf-8'):
            bad.append('sdk/ 有變，但沒有新增更新紀錄（src/data/log.js 最前面加一筆）')
        if r.returncode:
            warn.append(f'讀不到 {rev} 的 index.html，略過前後比對')
        else:
            old = r.stdout.decode('utf-8')
            a, b = sections(old), sections(html)
            diff = sorted(k for k in a.keys() | b.keys() if a.get(k) != b.get(k))
            if old == html:
                print('網站內容與前一版完全相同')
            else:
                print('有變動的畫面：' + ('、'.join(diff) or '無，只有共用部分'))
                if f"v:'{log[0]['v']}'" in old:
                    bad.append('網站內容有變，但沒有新增更新紀錄（src/data/log.js 最前面加一筆）')
                miss = [k for k in diff if k not in log[0].get('added', []) + log[0].get('changed', [])]
                if miss:
                    warn.append('有變動、但最新一筆更新紀錄沒列到：' + '、'.join(miss))

for w in warn:
    print('提醒：' + w)
for b in bad:
    print('錯誤：' + b)
print(f'{len(have)} 個畫面、{len(js)} 段 script、{len(html.encode("utf-8")) // 1000} KB：' + ('未通過' if bad else '通過'))
sys.exit(bool(bad))
