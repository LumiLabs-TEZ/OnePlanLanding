#!/usr/bin/env python3
"""Vendor the public reference build, including its original motion timelines.

Run deliberately to refresh the snapshot: python3 scripts/mirror-reference.py
The generated reference preview is static; the custom OnePlan index is preserved.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
import hashlib
import html
import json
import re

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'reference'
SOURCE = 'https://www.see-for-yourself.com/'
ASSET_URL = re.compile(r'https://(?:framerusercontent\.com|fonts\.gstatic\.com|lottie\.host)/[^\s\"\'<>`\\)]+')
LOTTIE_WASM = 'https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.65.0/dist/dotlottie-player.wasm'
IMPORT = re.compile(r'[\"\'`](\./[^\"\'`]+\.mjs)[\"\'`]')


def fetch(url):
    request = Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urlopen(request, timeout=90) as response:
        return response.read()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    markup = fetch(SOURCE).decode()
    documents = {}
    queue = {html.unescape(u) for u in ASSET_URL.findall(markup) if urlsplit(u).path.endswith('.mjs')}
    while queue:
        batch = sorted(queue - documents.keys())
        if not batch:
            break
        with ThreadPoolExecutor(max_workers=6) as pool:
            for url, data in zip(batch, pool.map(fetch, batch)):
                documents[url] = data.decode()
        queue = {urljoin(url, relative) for url, data in documents.items() for relative in IMPORT.findall(data)}
    print(f'Downloaded {len(documents)} animation modules.', flush=True)

    # Collect responsive image variants as well as runtime-only assets.
    urls = {html.unescape(u).rstrip(';,)') for data in [markup, *documents.values()] for u in ASSET_URL.findall(data)}
    urls = {u for u in urls if urlsplit(u).path.lower().endswith(('.png', '.jpg', '.jpeg', '.webp', '.svg', '.woff2', '.woff', '.mp4', '.mjs', '.avif', '.gif', '.lottie'))}
    urls.add(LOTTIE_WASM)
    replacements = {}
    for url in sorted(urls | documents.keys()):
        name = Path(urlsplit(url).path).name
        if not url.endswith('.mjs'):
            name = f'{hashlib.sha256(url.encode()).hexdigest()[:10]}-{name}'
        replacements[url] = f'/assets/reference/{name}'

    def download(url):
        path = ROOT / replacements[url].lstrip('/')
        if not path.exists():
            path.write_bytes(fetch(url))
        return {'source': url, 'file': replacements[url], 'bytes': path.stat().st_size}

    media = sorted(urls - documents.keys())
    with ThreadPoolExecutor(max_workers=8) as pool:
        manifest = list(pool.map(download, media))
    print(f'Downloaded {len(manifest)} media and font assets.', flush=True)

    def localize(data):
        for source, target in sorted(replacements.items(), key=lambda pair: -len(pair[0])):
            data = data.replace(html.escape(source, quote=False), target).replace(source, target)
        for host in ('cdn.jsdelivr.net/npm', 'unpkg.com'):
            data = data.replace(f'https://{host}/${{lf}}@${{cf}}/dist/dotlottie-player.wasm', replacements[LOTTIE_WASM])
        return data

    for url, data in documents.items():
        data = localize(data)
        # Disable the production site's editor UI; the published motion code is unchanged.
        data = data.replace('EditorBar:a===void 0?void 0:', 'EditorBar:true?void 0:')
        data = re.sub(r'\n?//# sourceMappingURL=.*', '', data)
        target = ROOT / replacements[url].lstrip('/')
        target.write_text(data)
        manifest.append({'source': url, 'file': replacements[url], 'bytes': target.stat().st_size})

    markup = localize(markup)
    markup = re.sub(r'<script\b[^>]*src="https://events\.framer\.com/[^>]*>.*?</script>', '', markup, flags=re.S)
    markup = re.sub(r'<script>try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\).*?</script>', '', markup, flags=re.S)
    markup = re.sub(r'<link[^>]*rel="canonical"[^>]*>', '', markup)
    markup = re.sub(r'<meta[^>]*property="og:url"[^>]*>', '', markup)
    markup = re.sub(r'<meta[^>]*name="framer-search-index[^>]*>', '', markup)
    markup = markup.replace('</head>', '<!-- Local snapshot: original layout, assets, and motion timelines. -->\n</head>')
    (ROOT / 'reference-preview').mkdir(exist_ok=True)
    (ROOT / 'reference-preview' / 'index.html').write_text('\n'.join(line.rstrip() for line in markup.splitlines()) + '\n')
    (OUT / 'manifest.json').write_text(json.dumps({'reference': SOURCE, 'assets': manifest}, indent=2) + '\n')
    print(f'Ready: {len(manifest)} local files, {sum(a["bytes"] for a in manifest) / 1048576:.1f} MiB.', flush=True)


if __name__ == '__main__':
    main()
