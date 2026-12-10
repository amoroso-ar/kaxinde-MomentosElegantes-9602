import json
import os
import base64
from xml.etree import ElementTree
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

base = os.getenv('PWA_URL', 'http://localhost:4173')
output = Path(os.getenv('QA_OUTPUT', '/home/user/elegant-moments-qa'))
output.mkdir(exist_ok=True)
with TemporaryDirectory(prefix="em-pwa-") as profile, sync_playwright() as p:
    context = p.chromium.launch_persistent_context(profile, executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    page = context.pages[0]
    page.goto(base, wait_until='domcontentloaded')
    expect(page.get_by_role('heading', level=1)).to_be_visible()
    page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
    sampler = context.new_cdp_session(page)
    data = sampler.send('Page.getInstallabilityErrors')
    assert not data['installabilityErrors'], data
    response = context.request.get(base + '/manifest.webmanifest')
    assert response.ok
    manifest = response.json()
    assert manifest['lang'] == 'pt-AO' and manifest['display'] == 'standalone'
    assert manifest['name'] == manifest['short_name'] == 'KAXINDE Office & Decor'
    for icon in manifest['icons']:
        response = context.request.get(base + icon['src'])
        assert response.ok and 'image/svg+xml' in response.headers['content-type']
        canvas = ElementTree.fromstring(response.body())
        assert (canvas.attrib['width'], canvas.attrib['height']) == tuple(icon['sizes'].split('x'))
        image = canvas.find('{http://www.w3.org/2000/svg}image')
        original = context.request.get(base + '/brand/KAXINDE_logo_completo_champagne.png').body()
        assert image is not None and image.attrib['preserveAspectRatio'] == 'xMidYMid meet'
        assert base64.b64decode(image.attrib['{http://www.w3.org/1999/xlink}href'].split(',', 1)[1]) == original
    response = context.request.get(base + '/api/rpc/ping')
    assert 'application/json' not in response.headers.get('content-type', ''), 'API not expected in phase one'
    page.goto(base + '/galeria', wait_until='domcontentloaded')
    expect(page.get_by_role('heading', level=1)).to_have_text('Galeria de Cenografias')
    cached = page.evaluate('''async () => (await (await caches.open((await caches.keys()).find(k => k.startsWith('kaxinde-')))).keys()).map(r => new URL(r.url).pathname)''')
    assert all(key in cached for key in ['/offline.html', '/manifest.webmanifest', '/icons/kaxinde-install.svg', '/brand/KAXINDE_logo_completo_champagne.png', '/fonts/raleway.woff2', '/media/hero-mobile.webp']), cached
    assert not any('/api/' in key for key in cached)
    context.set_offline(True)
    page.goto(base + '/servicos', wait_until='domcontentloaded')
    expect(page.get_by_role('heading', level=1)).to_have_text('Está sem ligação à Internet.')
    page.wait_for_function('document.images[0].complete && document.images[0].naturalWidth === 1536')
    page.screenshot(path=str(output/'pwa-offline.jpg'), type='jpeg', quality=84)
    context.set_offline(False)
    page.get_by_role('link', name='Tentar novamente').click()
    expect(page.get_by_role('heading', level=1)).to_be_visible()
    assert page.url == base + '/'
    (output/'pwa.json').write_text(json.dumps({'installability': data, 'manifest': manifest, 'cached_paths': cached, 'offline_and_retry': 'pass'}, ensure_ascii=False, indent=2))
    print('PASS: manifest, ícones, service worker, cache, elegibilidade no Chromium, página offline e regresso após reconexão.')
