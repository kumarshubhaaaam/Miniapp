"""Run on the VPS with Playwright/Chromium installed; isolated temporary DB only."""
import unittest
from playwright.sync_api import sync_playwright
from backend.catalog import save
from backend.models import Title
from backend.db import database
from tests.runtime import Runtime

class PersonalBrowser(unittest.TestCase):
    def test_public_and_admin(self):
        with Runtime() as rt:
            with database(True) as db:
                ids=[save(db,Title(title=f'Template demo {i}',status='published',featured=True,release_date='2024-01-01',genres=['Adventure'])) for i in range(2)]
                save(db,Title(title='Future demo',status='published',release_date='2199-01-01'))
            with sync_playwright() as pw:
                browser=pw.chromium.launch()
                page=browser.new_page(viewport={'width':1280,'height':800})
                errors=[];missing=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('response',lambda r:missing.append(r.url) if r.status>=400 and '/assets/' in r.url else None)
                for path,text in [('/','Template demo'),('/movies','Movies'),('/tv','Series'),('/anime','Anime'),('/movie/nx'+str(ids[0]),'Template demo 0'),('/search?q=Template','Template demo'),('/player','Player'),('/my-list','My List'),('/history','History'),('/admin','')]:
                    page.goto(rt.url+path,wait_until='domcontentloaded')
                    if text:page.get_by_text(text,exact=False).first.wait_for(timeout=20000)
                    self.assertFalse(page.locator('body').inner_text().strip()=='',path)
                for width in [280,320,390,600,768,1024,1280,1920,2560]:
                    page.set_viewport_size({'width':width,'height':800});page.goto(rt.url+'/movies');page.get_by_text('Movies',exact=True).first.wait_for()
                    self.assertLessEqual(page.evaluate('document.documentElement.scrollWidth'),width+2)
                self.assertEqual(errors,[]);self.assertEqual(missing,[])
                browser.close()
