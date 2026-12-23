#!/usr/bin/env python3
"""Point every page and sw.js at the current version of each script and stylesheet.

Use after editing a file in assets/ without a full build. Run from anywhere; --check only reports (exit 1 if stale).
"""
import glob
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAT = re.compile(r'((?:\.\./)*/?)(assets/[\w./-]+)\?v=([0-9a-f]{8})')


def fix(text):
    def one(m):
        path = os.path.join(ROOT, m.group(2))
        if not os.path.exists(path):
            raise SystemExit('missing asset: ' + m.group(2))
        return f'{m.group(1)}{m.group(2)}?v={hashlib.sha1(open(path, "rb").read()).hexdigest()[:8]}'
    return PAT.sub(one, text)


def main():
    check, stale = '--check' in sys.argv, []
    for f in sorted(glob.glob(os.path.join(ROOT, '**', '*.html'), recursive=True)) + [os.path.join(ROOT, 'sw.js')]:
        old = open(f, encoding='utf-8', newline='').read()
        new = fix(old)
        if f.endswith('sw.js') and new != old:
            # same formula as write_pwa() in build.py
            core = json.loads(re.search(r'const CORE=(\[.*?\])', new, re.S).group(1))
            tpl = open(os.path.join(ROOT, 'assets', 'sw-template.js'), encoding='utf-8').read()
            ver = hashlib.sha1(json.dumps(core).encode() + tpl.encode()).hexdigest()[:10]
            new = re.sub(r"const VERSION='[^']*'", f"const VERSION='{ver}'", new)
        if new != old:
            stale.append(os.path.relpath(f, ROOT))
            if not check:
                open(f, 'w', encoding='utf-8', newline='').write(new)
    print(f'{len(stale)} file(s) ' + ('stale' if check else 'updated'))
    sys.exit(1 if check and stale else 0)


if __name__ == '__main__':
    main()
