#!/usr/bin/env python3
"""Загрузка файлов темы в НЕОПУБЛИКОВАННУЮ тему InSales.
Использование: python3 tools/upload.py <theme_id> [файлы...]  (без файлов — вся папка theme/)
Ключ API подставляет прокси окружения; в репозитории ключей нет.
Скрипт откажется работать с опубликованной (живой) темой,
если не передан флаг --live (только с явного согласия владельца магазина)."""
import sys, os, json, base64, urllib.request, urllib.error
BASE = 'https://myshop-yn570.myinsales.ru/admin'
ROOT = os.path.join(os.path.dirname(__file__), '..', 'theme')
TYPES = {'templates': 'Asset::Template', 'snippets': 'Asset::Snippet', 'media': 'Asset::Media', 'config': 'Asset::Configuration'}
TEXT = ('.html', '.liquid', '.css', '.js', '.json', '.svg', '.txt')

def req(method, path, data=None):
    r = urllib.request.Request(BASE + path, method=method, data=json.dumps(data).encode() if data else None,
                               headers={'Content-Type': 'application/json', 'Accept': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=60) as f: return f.status, json.loads(f.read() or b'null')
    except urllib.error.HTTPError as e: return e.code, e.read().decode('utf-8', 'replace')[:300]

def main():
    live = '--live' in sys.argv
    if live: sys.argv.remove('--live')
    tid = int(sys.argv[1])
    st, themes = req('GET', '/themes.json')
    t = next((x for x in themes if x['id'] == tid), None)
    if not t: sys.exit('theme not found')
    if t['is_published'] and not live: sys.exit('STOP: тема %s опубликована — не трогаю живой сайт' % tid)
    st, assets = req('GET', f'/themes/{tid}/assets.json')
    have = {(a['type'], a['inner_file_name']): a['id'] for a in assets}
    files = sys.argv[2:] or [os.path.join(d, f) for d in TYPES for f in sorted(os.listdir(os.path.join(ROOT, d))) if os.path.isdir(os.path.join(ROOT, d))]
    ok = 0
    for rel in files:
        rel = os.path.relpath(os.path.join(ROOT, rel) if not os.path.isabs(rel) else rel, ROOT)
        d, name = rel.split(os.sep)[0], os.path.basename(rel)
        typ = TYPES[d]; raw = open(os.path.join(ROOT, rel), 'rb').read()
        body = {'content': raw.decode()} if name.endswith(TEXT) else {'attachment': base64.b64encode(raw).decode()}
        aid = have.get((typ, name))
        if aid and 'attachment' in body:  # бинарник: пересоздаём
            req('DELETE', f'/themes/{tid}/assets/{aid}.json'); aid = None
        if aid: st, r = req('PUT', f'/themes/{tid}/assets/{aid}.json', {'asset': body})
        else: st, r = req('POST', f'/themes/{tid}/assets.json', {'asset': dict(body, name=name, type=typ)})
        print(st, 'update' if aid else 'create', rel, '' if st < 300 else r)
        ok += st < 300
    print(f'{ok}/{len(files)} ok')

main()
