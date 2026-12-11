"""Local browser regression: never contact an external video provider."""
import os
import unittest
from playwright.sync_api import sync_playwright, expect
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from contextlib import contextmanager

@contextmanager
def fixture_server():
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*args,**kw):
            super().__init__(*args,directory=str(Path(__file__).resolve().parents[1]/"dist"),**kw)
        def do_GET(self):
            if not self.path.startswith("/assets/"): self.path="/index.html"
            return super().do_GET()
        def log_message(self,*args): pass
    server=ThreadingHTTPServer(("127.0.0.1",0),Handler)
    thread=Thread(target=server.serve_forever,daemon=True);thread.start()
    try: yield f"http://127.0.0.1:{server.server_port}"
    finally: server.shutdown();server.server_close();thread.join()
from tools.build import build

class WatchSplashTests(unittest.TestCase):
    def test_splash_and_embed(self):
        build()
        with fixture_server() as url:
            entry=1
            with sync_playwright() as pw:
                options = {'executable_path': os.environ['NX_CHROMIUM']} if os.environ.get('NX_CHROMIUM') else {}
                browser = pw.chromium.launch(**options)
                errors=[]
                for width,height in [(320,640),(390,844),(768,1024),(1440,900)]:
                    page=browser.new_page(viewport={'width':width,'height':height})
                    page.on('pageerror',lambda err:errors.append(str(err)))
                    page.route('**/api/**',lambda route: route.fulfill(content_type='text/html',body='<html><body>Fixture video player</body></html>') if '/api/embed/' in route.request.url else route.fulfill(json=({'source':{'kind':'embed','url':'/api/embed/abcdefghijklmnopqrstuvwx'}} if route.request.url.endswith('/playback') else {'id':1,'media_type':'movie','title':'Playback demo','release_date':'2024-01-01','release_status':'Released','description':'Demo description','genres':[]} if route.request.url.endswith('/titles/1') else {'sections':[],'settings':{},'items':[],'total':0,'page':1,'size':24})))
                    page.route('https://**/*',lambda route: route.fulfill(content_type='text/html',body='<html><body>Fixture video player</body></html>') if 'youtube-nocookie.com/embed/abcdefghijk' in route.request.url else route.abort())
                    page.goto(url+'/',wait_until='domcontentloaded')
                    splash=page.locator('#nx-home-splash');expect(splash).to_be_visible(timeout=2000)
                    logo=page.locator('.nx-splash-wordmark');logo.evaluate('(el)=>el.getAnimations().forEach(a=>a.finish())')
                    box=logo.bounding_box();self.assertAlmostEqual(box['x']+box['width']/2,width/2,delta=2);self.assertAlmostEqual(box['y']+box['height']/2,height/2,delta=2)
                    page.wait_for_timeout(3100);expect(splash).to_be_hidden()
                    page.reload(wait_until='domcontentloaded');expect(splash).to_be_hidden()
                    page.goto(url+f'/watch/nx{entry}',wait_until='domcontentloaded')
                    expect(splash).to_be_hidden();expect(page.locator('.nx-watch h1')).to_have_text('Playback demo')
                    frame=page.locator('.nx-watch iframe');expect(frame).to_have_attribute('src','/api/embed/abcdefghijklmnopqrstuvwx')
                    expect(page.frame_locator('.nx-watch iframe').get_by_text('Fixture video player')).to_be_visible()
                    self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'),width+2)
                    frame.evaluate('(el)=>el.dataset.previous="yes"');page.get_by_role('button',name='Reload player').click();expect(frame).not_to_have_attribute('data-previous','yes')
                    expect(page.frame_locator('.nx-watch iframe').get_by_text('Fixture video player')).to_be_visible()
                    page.close()
                page=browser.new_page();page.goto(url+f'/watch/nx{entry}',wait_until='domcontentloaded');expect(page.locator('#nx-home-splash')).to_be_hidden();page.close()
                self.assertEqual(errors,[])
                browser.close()
