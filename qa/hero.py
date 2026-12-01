"""Test optional playback with a temporary technical slate, not a production film."""
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

base = os.getenv('APP_URL', 'http://localhost:4200')
with TemporaryDirectory(prefix='em-hero-qa-') as temp, sync_playwright() as p:
    fixture = Path(temp) / 'slate.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=0x543825:s=320x180:r=24:d=2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(fixture)], check=True)
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

    def open_demo(width=1440, reduced='no-preference', save_data=False, broken=False):
        context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion=reduced)
        context.add_init_script(f"Object.defineProperty(navigator, 'connection', {{value: {{ saveData: {str(save_data).lower()}, effectiveType: '4g' }} }}); Object.defineProperty(navigator, 'hardwareConcurrency', {{value: 8}});")
        page = context.new_page()
        def config(route):
            response = route.fetch()
            body = response.text().replace('video: import.meta.env.VITE_HERO_VIDEO_URL', 'video: "/__qa_hero.mp4"')
            assert 'video: "/__qa_hero.mp4"' in body
            route.fulfill(response=response, body=body)
        page.route('**/config/content.ts*', config)
        page.route('**/__qa_hero.mp4', lambda r: r.fulfill(status=404) if broken else r.fulfill(path=fixture, content_type='video/mp4'))
        page.goto(base, wait_until='networkidle')
        expect(page.locator('.hero-media img')).to_be_visible()
        return context, page

    context, page = open_demo()
    video = page.locator('video')
    expect(video).to_be_visible()
    page.wait_for_function('''() => { const v=document.querySelector('video'); return v?.currentTime > 0 && v.muted && v.loop && v.autoplay && v.playsInline; }''')
    page.get_by_role('button', name='Pausar vídeo').click()
    expect(video).to_have_count(0)
    page.get_by_role('button', name='Reproduzir vídeo').click()
    expect(video).to_be_visible()
    context.close()
    for options in ({'width': 390}, {'reduced': 'reduce'}, {'save_data': True}, {'broken': True}):
        context, page = open_demo(**options)
        expect(page.locator('video')).to_have_count(0)
        context.close()
    print('PASS: autoplay/muted/loop/playsInline, comando e fallback mobile, dados reduzidos, movimento reduzido e erro de ficheiro (MP4 técnico temporário).')
