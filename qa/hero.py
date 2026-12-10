"""Focused Playwright checks for the actual local Hero film (no fixture video)."""
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

base = os.getenv('APP_URL', 'http://localhost:4173')
output = Path(os.getenv('QA_OUTPUT', '/home/user/kaxinde-qa'))
output.mkdir(parents=True, exist_ok=True)
film = '/videos/hero-cinematic.mp4'
poster = '/media/hero-video-poster.webp'
ready = """() => {
  const v = document.querySelector('.hero-video');
  return v && !v.paused && v.currentTime > .12 && v.getVideoPlaybackQuality().totalVideoFrames > 2 &&
    getComputedStyle(v).opacity === '1' && getComputedStyle(document.querySelector('.hero-poster')).visibility === 'hidden';
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])

    def setup(width=1440, reduced='no-preference', data=False, effective=None, fail=False, mobile=False, autoplay_blocked=False):
        c = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion=reduced,
                                is_mobile=mobile, has_touch=mobile,
                                service_workers='block' if fail else 'allow')
        if effective or data:
            c.add_init_script(f"""const connection = new EventTarget();
            Object.assign(connection, {{saveData:{str(data).lower()},effectiveType:{effective or '4g'!r}}});
            Object.defineProperty(navigator, 'connection', {{value:connection}});""")
        if autoplay_blocked:
            c.add_init_script("""HTMLMediaElement.prototype.play = function () {
              this.autoplay = false;
              return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'));
            };""")
        page = c.new_page()
        seen = []
        page.on('request', lambda request: seen.append(request.url))
        if fail:
            page.route('**' + film, lambda r: r.fulfill(status=404))
        return c, page, seen

    range_response = browser.new_context().request.get(base + film, headers={'Range': 'bytes=0-255'})
    assert range_response.status == 206, range_response.status
    assert range_response.headers['content-type'].startswith('video/mp4')
    film_bytes = int(range_response.headers['content-range'].split('/')[-1])
    assert len(range_response.body()) == 256 and film_bytes < 1_800_000
    assert b'moov' in range_response.body() and b'mdat' not in range_response.body()
    metrics = []
    for width, mobile in [(390, True), (820, True), (1440, False)]:
        c, page, seen = setup(width, mobile=mobile)
        page.goto(base, wait_until='domcontentloaded')
        expect(page.get_by_role('heading', level=1)).to_be_visible()
        page.wait_for_function(ready)
        expect(page.locator('.hero button')).to_have_count(0)
        v = page.locator('.hero-video')
        assert v.evaluate("v => v.muted && v.defaultMuted && v.autoplay && v.loop && v.playsInline && v.poster.endsWith(%r)" % poster)
        assert page.locator('video').count() == 1
        assert seen.index(base + poster) < seen.index(base + film)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        vbox = v.bounding_box()
        assert vbox == page.locator('.hero').bounding_box()
        assert v.evaluate("v => getComputedStyle(v).objectFit === 'cover'")
        assert v.evaluate("v => getComputedStyle(v).objectPosition") == page.locator('img.hero-media').evaluate("img => getComputedStyle(img).objectPosition")
        page.evaluate('document.fonts.ready')
        page.locator('.hero').screenshot(path=str(output / f'hero-final-{width}.jpg'), type='jpeg', quality=85)
        # Natural loop on desktop; seek close to the boundary on touch layouts.
        at = -1 if width == 1440 else .28
        metrics.append(page.evaluate("""async ({at, film, poster, width}) => {
          const v = document.querySelector('video');
          const filmEntry = performance.getEntriesByName(new URL(film, location.href).href)[0];
          const posterEntry = performance.getEntriesByName(new URL(poster, location.href).href)[0];
          const data = {width, posterResponseMs: Math.round(posterEntry.responseEnd),
                        filmRequestMs: Math.round(filmEntry.startTime)};
          if (at > 0) v.currentTime = v.duration - at;
          data.loop = await new Promise((resolve, reject) => {
            const guard = setTimeout(() => reject(Error('Loop stalled')), 12000);
            let prev;
            const check = (_, meta) => {
              const time = meta.mediaTime;
              if (prev && prev.time > v.duration - .15 && time < .15) {
                clearTimeout(guard);
                resolve({lastFrame: prev.time, firstFrame: time,
                         intervalMs: Math.round(meta.expectedDisplayTime - prev.display)});
              } else {
                prev = {time, display:meta.expectedDisplayTime};
                v.requestVideoFrameCallback(check);
              }
            };
            v.requestVideoFrameCallback(check);
          });
          return data;
        }""", {'at': at, 'film': film, 'poster': poster, 'width': width}))
        assert metrics[-1]['loop']['intervalMs'] < 350, metrics[-1]
        if width == 390:
            page.emulate_media(reduced_motion='reduce')
            expect(v).to_have_count(0)
            expect(page.locator('img.hero-media')).to_be_visible()
        c.close()

    for options in ({'reduced': 'reduce'}, {'data': True}, {'effective': '2g'}, {'fail': True}):
        c, page, seen = setup(**options)
        page.goto(base, wait_until='networkidle')
        expect(page.locator('img.hero-media')).to_be_visible()
        page.wait_for_function("document.querySelector('img.hero-media').naturalWidth > 0")
        expect(page.locator('video')).to_have_count(0)
        assert (base + film in seen) == bool(options.get('fail')), (options, seen)
        expect(page.locator('.hero button')).to_have_count(0)
        c.close()

    # Reproduce the reported regression: an effective 3g classification is not a data-saving preference.
    for width, mobile in [(390, True), (820, True), (1440, False)]:
        c, page, seen = setup(width, effective='3g', mobile=mobile)
        page.goto(base, wait_until='domcontentloaded')
        page.wait_for_function(ready)
        assert base + film in seen
        c.close()

    c, page, _ = setup(390, mobile=True, autoplay_blocked=True)
    page.goto(base)
    expect(page.locator('img.hero-media')).to_be_visible()
    page.wait_for_function("document.querySelector('img.hero-media').naturalWidth > 0")
    expect(page.locator('video')).to_have_count(0)
    expect(page.locator('.hero button')).to_have_count(0)
    c.close()

    # Cold load with a controlled 4G-like profile; no Service Worker cache.
    c, page, _ = setup(390, mobile=True, effective='4g')
    session = c.new_cdp_session(page)
    request_starts = {}
    session.on('Network.requestWillBeSent', lambda e: request_starts.setdefault(e['request']['url'], e['timestamp']))
    session.send('Network.enable')
    session.send('Network.setCacheDisabled', {'cacheDisabled': True})
    session.send('Network.emulateNetworkConditions', {
        'offline': False, 'latency': 90, 'downloadThroughput': 400_000, 'uploadThroughput': 100_000,
    })
    page.goto(base, wait_until='domcontentloaded')
    page.wait_for_function(ready, timeout=20000)
    throttled = page.evaluate("""() => {
      const entries = performance.getEntriesByType('resource');
      return {posterCompleteMs: Math.round(entries.find(x => x.name.endsWith('hero-video-poster.webp')).responseEnd),
              autoplayObservedMs: Math.round(performance.now())};
    }""")
    throttled['filmRequestMs'] = round(1000 * (request_starts[base + film] - request_starts[base + '/']))
    assert throttled['posterCompleteMs'] <= throttled['filmRequestMs'], throttled
    c.close()
    browser.close()

report = {'filmBytesServed': film_bytes, 'viewports': metrics, 'throttled4G': throttled}
(output / 'hero-final.json').write_text(json.dumps(report, indent=2))
print('PASS: real MP4, autoplay without interaction on 3 layouts with native network and effective 3g, loop, no playback buttons, and static fallback for blocked autoplay, 404, reduced motion/data and 2g.')
print(json.dumps(report, indent=2))
