#!/usr/bin/env python3
"""把 src/ 組合成單一的 index.html。

用法：python3 tools/build.py          產生 index.html
      python3 tools/build.py --check  只比對，不寫檔；index.html 與 src/ 不一致時失敗

模板裡的 @@include 路徑@@ 會換成該檔內容（去掉檔尾一個換行），可以巢狀。
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
INC = re.compile(r'@@include ([\w./-]+)@@')


def read(path):
    return path.read_bytes().decode('utf-8')


def build(src=SRC):
    used = []

    def load(rel):
        if rel in used:
            sys.exit(f'重複引用：{rel}')
        used.append(rel)
        f = src / rel
        if not f.is_file():
            sys.exit(f'找不到檔案：src/{rel}')
        text = read(f)
        if '\r' in text:
            sys.exit(f'src/{rel} 有 CRLF 換行，請改成 LF')
        return text[:-1] if text.endswith('\n') else text

    def expand(text):
        return INC.sub(lambda m: expand(load(m.group(1))), text)

    out = expand(read(src / 'index.template.html'))
    have = {p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file()} - {'index.template.html'}
    left = sorted(have - set(used))
    if left:
        sys.exit('這些檔案沒有被模板引用：' + '、'.join(left))
    return out


if __name__ == '__main__':
    html, target = build(), ROOT / 'index.html'
    if '--check' in sys.argv[1:]:
        if not target.exists() or read(target) != html:
            sys.exit('index.html 與 src/ 不一致。請改 src/，再執行 python3 tools/build.py')
        print('index.html 與 src/ 一致')
    else:
        target.write_bytes(html.encode('utf-8'))
        print(f'已產生 index.html（{len(html.encode("utf-8")):,} bytes）')
