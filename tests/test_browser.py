import base64
import os
import re
import unittest
from bs4 import BeautifulSoup
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright, expect

from tests.runtime import Runtime
from backend.db import ROOT

WIDTHS = [
    240,
    280,
    320,
    360,
    375,
    390,
    430,
    540,
    600,
    768,
    820,
    1024,
    1280,
    1440,
    1920,
    2560,
    3840,
]
OUT = ROOT / "test-results"


class BrowserAcceptance(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        OUT.mkdir(exist_ok=True)
        cls.rt = Runtime().__enter__()
        cls.rt.login()
        if (ROOT / ".browsers").exists():
            os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(ROOT / ".browsers"))
        if (ROOT / ".browser-libs").exists():
            if (ROOT / ".browser-libs/fonts.conf").exists():
                os.environ["FONTCONFIG_FILE"] = str(ROOT / ".browser-libs/fonts.conf")
            os.environ["LD_LIBRARY_PATH"] = (
                str(ROOT / ".browser-libs/usr/lib/aarch64-linux-gnu")
                + ":"
                + os.getenv("LD_LIBRARY_PATH", "")
            )
        cls.p = sync_playwright().start()
        cls.browser = cls.p.chromium.launch()
        cls.context = cls.browser.new_context(viewport={"width": 1280, "height": 800})
        cls.page = cls.context.new_page()
        cls.page.set_default_timeout(6500)
        cls.errors = []
        cls.page.on("pageerror", lambda err: cls.errors.append(str(err)))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.p.stop()
        cls.rt.__exit__(None, None, None)

    def go(self, path):
        self.page.goto(self.rt.url + path)

    def test_01_empty_loading_and_login(self):
        page = self.page
        # Gate an actual API request in the browser while asserting its loading layout.
        page.add_init_script(
            """if(location.search==='?hold'){const original=window.fetch; window.fetch=(url,opts)=>String(url).endsWith('/api/home')?new Promise(resolve=>window.release=()=>resolve(original(url,opts))):original(url,opts)}"""
        )
        self.go("/?hold")
        expect(page.locator(".hero-loading")).to_be_visible()
        page.evaluate("window.release()")
        node = page.get_by_text("No titles available")
        node.wait_for(state="attached")
        expect(node).to_be_visible()
        expect(page.locator("[aria-busy=true]")).to_have_count(0)
        self.go("/admin")
        page.get_by_label("Username").fill("tester")
        page.get_by_label("Password").fill(self.rt.password)
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page.locator(".stat strong").first).to_have_text("0")
        self.assertFalse(self.errors, self.errors)

    def test_02_admin_to_public(self):
        page = self.page
        self.go("/admin/movies")
        page.get_by_role("button", name="Add title", exact=True).click()
        d = page.get_by_role("dialog")
        d.get_by_label("Title", exact=True).fill("Browser premiere")
        d.get_by_label("Publication", exact=True).select_option("published")
        d.get_by_label("Featured", exact=True).check()
        d.get_by_label("Description").fill("A catalog integration fixture.")
        d.get_by_role("button", name="Save", exact=True).click()
        expect(d).to_have_count(0)
        page.get_by_role("button", name="Browser premiere").click()
        d = page.get_by_role("dialog")
        d.get_by_label("Title", exact=True).fill("Browser release")
        d.get_by_role("button", name="Save", exact=True).click()
        expect(d).to_have_count(0)
        self.go("/")
        expect(page.get_by_role("heading", level=1)).to_have_text("Browser release")
        card = page.locator("[data-testid=media-card]").first
        expect(card.locator("h4")).to_have_text("Browser release")
        card.click()
        expect(page.locator(".nx-title-text")).to_have_text("Browser release")
        page.locator("[data-testid=detail-watchlist-btn]").click()
        self.go("/my-list")
        expect(page.locator("[data-testid=media-card]").first).to_have_text(
            re.compile("Browser release")
        )
        self.go("/movies")
        page.get_by_role("radio", name="Grid").click()
        page.get_by_role("searchbox").fill("unmatched")
        expect(page.get_by_text("No titles found")).to_be_visible()
        page.keyboard.press("Control+k")
        d = page.get_by_role("dialog")
        d.get_by_role("searchbox").fill("release")
        expect(d.locator("h4")).to_have_text("Browser release")
        d.get_by_role("button", name="Close").click()
        self.assertFalse(self.errors, self.errors)

    def test_03_viewports(self):
        page = self.page
        for path, selector in [
            ("/", "main h1"),
            ("/movies", "[data-testid=media-card]"),
            ("/admin/movies", ".title-edit"),
            ("/admin/homepage", ".cms-table"),
        ]:
            self.go(path)
            expect(page.locator(selector).first).to_be_visible()
            for w in WIDTHS:
                page.set_viewport_size({"width": w, "height": 600 if w < 1000 else 900})
                overflow = page.evaluate(
                    "document.documentElement.scrollWidth-innerWidth"
                )
                self.assertLessEqual(overflow, 1, (path, w, overflow))
                for ctrl in page.locator(
                    "header button:visible, .admin-head button:visible"
                ).all():
                    b = ctrl.bounding_box()
                    self.assertTrue(
                        b["x"] >= -1 and b["x"] + b["width"] <= w + 1, (path, w, b)
                    )
        page.set_viewport_size({"width": 540, "height": 280})
        self.go("/")
        expect(page.locator("main h1")).to_be_visible()
        page.emulate_media(reduced_motion="reduce")
        self.assertLess(
            float(
                page.locator("main h1").evaluate(
                    "e=>parseFloat(getComputedStyle(e).animationDuration)"
                )
            ),
            0.02,
        )
        page.emulate_media(reduced_motion="no-preference")
        print(
            f"\nResponsive tests passed at {len(WIDTHS)} viewport widths on four pages",
            flush=True,
        )

    def test_04_reference_regression(self):
        raw = (ROOT / "reference/index.html").read_text()
        soup = BeautifulSoup(raw, "html.parser")
        original = soup.select_one("[data-testid=media-card]")
        poster = base64.b64decode(original.img["src"].split(",", 1)[1])
        title = original.h4.get_text(strip=True)
        stars = float(
            original.img.find_next_sibling("span").get_text(strip=True).replace("★", "")
        )
        year = int(original.h4.find_next_sibling("div").span.text)
        self.rt.http.post(
            "/api/admin/titles",
            json={
                "title": title,
                "poster_url": "https://art.example.org/poster.webp",
                "media_type": "movie",
                "rating": stars,
                "year": year,
                "status": "published",
                "display_order": 0,
            },
        ).raise_for_status()
        hero = soup.select_one("section[aria-roledescription=carousel]")
        hero_title = hero.h1.get_text(strip=True)
        cover = hero.select_one("[aria-hidden=false] img")
        images = {
            "poster.webp": poster,
            "logo.webp": base64.b64decode(hero.h1.img["src"].split(",", 1)[1]),
            "backdrop.webp": base64.b64decode(cover["src"].split(",", 1)[1]),
        }
        data = {
            "title": hero_title,
            "year": int(hero.h1.find_next_sibling("div").span.text),
            "rating": float(hero.select_one(".text-star").text.replace("★", "")),
            "description": str(hero.p.find(string=True)).strip(),
            "status": "published",
            "featured": True,
            "backdrop_url": "https://art.example.org/backdrop.webp",
            "logo_url": "https://art.example.org/logo.webp",
        }
        self.rt.http.post("/api/admin/titles", json=data).raise_for_status()
        self.page.route(
            "https://art.example.org/**",
            lambda r: r.fulfill(
                body=images[r.request.url.rsplit("/", 1)[1]], content_type="image/webp"
            ),
        )
        # JavaScript is disabled before opening any reference markup. Block all network.
        refctx = self.browser.new_context(
            java_script_enabled=False, viewport={"width": 390, "height": 844}
        )
        ref = refctx.new_page()
        ref.route(
            "**/*",
            lambda route: (
                route.fulfill(body=raw, content_type="text/html")
                if route.request.url == "https://reference.invalid/"
                else route.abort()
            ),
        )
        ref.goto("https://reference.invalid/")
        page = self.page
        page.set_viewport_size({"width": 390, "height": 844})
        self.go("/")
        actual = (
            page.locator("[data-testid=media-card]")
            .filter(has=page.get_by_role("heading", name=title, exact=True))
            .first
        )
        reference = ref.locator("[data-testid=media-card]").first
        expect(actual).to_be_visible()
        for tab in (ref, page):
            tab.evaluate("document.fonts.ready")
        page.get_by_role("tab", name="Show " + hero_title, exact=True).click()
        for tab, name in ((ref, "reference"), (page, "dynamic")):
            banner = tab.locator("section[aria-roledescription=carousel]").first
            banner.locator("h1 img").evaluate("img=>img.decode()")
            tab.evaluate("window.scrollTo(0,0)")
            banner.screenshot(path=OUT / (name + "-hero.png"), animations="disabled")
        original_hero = Image.open(OUT / "reference-hero.png").convert("RGB")
        dynamic_hero = Image.open(OUT / "dynamic-hero.png").convert("RGB")
        self.assertEqual(original_hero.size, dynamic_hero.size)
        hero_diff = ImageChops.difference(original_hero, dynamic_hero)
        hero_diff.save(OUT / "hero-diff.png")
        hero_mean = sum(ImageStat.Stat(hero_diff).mean) / 3
        print(
            f"Matched-artwork hero mean pixel-channel difference {hero_mean:.3f}/255",
            flush=True,
        )
        self.assertLess(hero_mean, 15)
        # The poster frame includes artwork, border, rating, mask, radius and aspect ratio.
        # Match the neutral pointer state and place the whole card between the
        # sticky header and dock before measuring the component itself.
        for tab, loc, dest in [
            (ref, reference, "reference-card"),
            (page, actual, "dynamic-card"),
        ]:
            tab.mouse.move(0, 0)
            loc.evaluate(
                "node => node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})"
            )
            tab.wait_for_timeout(550)
            loc.locator("img").evaluate("img=>img.decode()")
            loc.screenshot(path=OUT / (dest + ".png"), animations="disabled")
        a = Image.open(OUT / "reference-card.png").convert("RGB")
        b = Image.open(OUT / "dynamic-card.png").convert("RGB")
        self.assertEqual(a.width, b.width)
        self.assertLessEqual(
            abs(a.height - b.height), 1
        )  # fractional page coordinates round to device pixels
        bounds = (0, 0, a.width, min(a.height, b.height))
        a, b = a.crop(bounds), b.crop(bounds)
        diff = ImageChops.difference(a, b)
        mean = sum(ImageStat.Stat(diff).mean) / 3
        diff.save(OUT / "card-diff.png")
        print(
            f"\nReference card size {a.size}, mean pixel-channel difference {mean:.3f}/255",
            flush=True,
        )
        self.assertLess(mean, 4.0)
        for selector in [
            "header>div",
            'nav[aria-label="Mobile navigation"]',
            "section[aria-roledescription=carousel]",
            "footer .glass",
        ]:
            before = ref.locator(selector).first
            after = page.locator(selector).first
            for prop in ["borderRadius", "fontFamily", "color"]:
                self.assertEqual(
                    before.evaluate("(e,p)=>getComputedStyle(e)[p]", prop),
                    after.evaluate("(e,p)=>getComputedStyle(e)[p]", prop),
                    (selector, prop),
                )
            for dim in (
                ["width"] if selector == "footer .glass" else ["height", "width"]
            ):
                self.assertAlmostEqual(
                    before.bounding_box()[dim],
                    after.bounding_box()[dim],
                    delta=1.1,
                    msg=(selector, dim),
                )
        page.set_viewport_size({"width": 1440, "height": 900})
        actual.hover()
        page.wait_for_timeout(380)
        self.assertEqual(
            actual.locator("div").first.evaluate("e=>getComputedStyle(e).translate"),
            "0px -4px",
        )
        self.assertNotEqual(
            page.locator(
                "section[aria-roledescription=carousel] .fx-wrap > div"
            ).first.evaluate("e=>getComputedStyle(e).animationName"),
            "none",
        )
        refctx.close()

    def test_05_settings_import_delete(self):
        page = self.page
        page.set_viewport_size({"width": 1280, "height": 800})
        self.go("/admin/import")
        page.get_by_label("Input", exact=True).select_option("paste")
        page.get_by_label("Records", exact=True).fill(
            '[{"title":"Browser import","status":"draft"}]'
        )
        page.get_by_role("button", name="Validate import").click()
        page.get_by_role("button", name="Start import").click()
        expect(page.locator("span.status")).to_have_text("complete")
        self.go("/admin/homepage")
        row = page.get_by_role("row").filter(
            has=page.get_by_role("cell", name="Hero carousel", exact=True)
        )
        row.get_by_role("button", name="Edit").click()
        d = page.get_by_role("dialog")
        d.get_by_label("Visible", exact=True).uncheck()
        d.get_by_role("button", name="Save").click()
        expect(d).to_have_count(0)
        self.go("/")
        expect(page.locator("[data-testid=media-card]").first).to_be_visible()
        expect(page.locator("[aria-roledescription=carousel]")).to_have_count(0)
        self.go("/admin/movies")
        page.get_by_label("Select Browser release", exact=True).check()
        page.get_by_label("Bulk action").select_option("delete")
        page.get_by_role("button", name="Apply").click()
        page.get_by_role("dialog").get_by_role("button", name="Confirm").click()
        expect(
            page.get_by_role("button", name="Browser release", exact=True)
        ).to_have_count(0)
        for path in [
            "collections",
            "categories",
            "sources",
            "settings",
            "audit",
            "imports",
            "anime",
            "series",
        ]:
            self.go("/admin/" + path)
            expect(page.locator(".admin-head")).to_be_visible()
            expect(page.locator("[aria-busy=true]")).to_have_count(0)
        self.assertFalse(self.errors, self.errors)

    def test_06_player_and_resource_editors(self):
        import io
        import wave

        audio = io.BytesIO()
        with wave.open(audio, "wb") as wav:
            wav.setparams((1, 2, 8000, 0, "NONE", ""))
            wav.writeframes(bytes(32000))
        source = "https://media.example.org/fixture.wav"
        model = {
            "media_type": "series",
            "title": "Playback fixture",
            "status": "published",
            "playback_url": source,
            "trailer_url": "https://youtu.be/abcdefghijk",
            "cast": ["Test performer"],
            "seasons": [
                {
                    "number": 1,
                    "episodes": [
                        {"number": 1, "title": "Pilot", "playback_url": source}
                    ],
                }
            ],
        }
        response = self.rt.http.post("/api/admin/titles", json=model)
        response.raise_for_status()
        page = self.page
        page.route(
            source, lambda r: r.fulfill(body=audio.getvalue(), content_type="audio/wav")
        )
        page.route(
            "https://www.youtube-nocookie.com/**",
            lambda r: r.fulfill(
                body="<title>Test trailer</title>", content_type="text/html"
            ),
        )
        self.go("/title/" + str(response.json()["id"]))
        page.get_by_role("tab", name="Cast").click()
        expect(page.get_by_text("Test performer")).to_be_visible()
        page.get_by_role("button", name="Trailer", exact=True).click()
        expect(page.locator("dialog iframe")).to_have_attribute(
            "src", "https://www.youtube-nocookie.com/embed/abcdefghijk"
        )
        page.get_by_role("dialog").get_by_role("button", name="Close").click()
        page.get_by_text("Season 1", exact=True).click()
        page.get_by_role("button", name="1 · Pilot").click()
        page.locator("dialog video").evaluate("v=>v.play()")
        elapsed = page.locator("dialog video").evaluate("""video => new Promise((resolve,reject)=>{
          if(video.currentTime>0){resolve(video.currentTime);return}
          const timer=setTimeout(()=>reject(Error('Media clock did not advance')),5000);
          video.addEventListener('timeupdate',()=>{clearTimeout(timer);resolve(video.currentTime)}, {once:true});
        })""")
        self.assertGreater(elapsed, 0)
        page.get_by_role("dialog").get_by_role("button", name="Close").click()
        self.go("/history")
        expect(page.locator("h4").first).to_have_text("Playback fixture")
        for path, label in [
            ("categories", "category"),
            ("collections", "collection"),
            ("sources", "source"),
        ]:
            self.go("/admin/" + path)
            page.get_by_role("button", name="Add " + label, exact=True).click()
            d = page.get_by_role("dialog")
            d.get_by_label("Name", exact=True).fill("Browser " + label)
            if path == "sources":
                d.get_by_label("Authorized playback URL").fill(source)
            d.get_by_role("button", name="Save").click()
            row = page.get_by_role("row").filter(
                has=page.get_by_role("cell", name="Browser " + label, exact=True)
            )
            row.get_by_role("button", name="Edit").click()
            d.get_by_label("Name", exact=True).fill("Edited " + label)
            d.get_by_role("button", name="Save").click()
            page.get_by_role("row").filter(
                has=page.get_by_role("cell", name="Edited " + label, exact=True)
            ).get_by_role("button", name="Delete").click()
            d.get_by_role("button", name="Confirm").click()
            expect(
                page.get_by_role("cell", name="Edited " + label, exact=True)
            ).to_have_count(0)
        self.assertFalse(self.errors, self.errors)

    def test_07_file_upload_virtualization_and_error_recovery(self):
        page = self.page
        self.go("/admin/import")
        csv = "title,tmdb_id,status\n" + "".join(
            f"Windowed title {i:03d},{90000 + i},draft\n" for i in range(225)
        )
        page.get_by_label("JSON or CSV file").set_input_files(
            {"name": "isolated.csv", "mimeType": "text/csv", "buffer": csv.encode()}
        )
        page.get_by_role("button", name="Validate import").click()
        page.get_by_role("button", name="Start import").click()
        expect(page.locator("span.status")).to_have_text("complete")
        self.go("/admin/movies")
        page.get_by_role("searchbox").fill("Windowed title")
        expect(
            page.get_by_role("button", name="Windowed title 224", exact=True)
        ).to_be_visible()
        self.assertLess(page.locator(".virtual-list .title-row").count(), 25)
        page.locator(".virtual-list").evaluate("e=>e.scrollTop=e.scrollHeight")
        expect(
            page.get_by_role("button", name="Windowed title 125", exact=True)
        ).to_be_visible()
        page.get_by_role("button", name="Next", exact=True).click()
        expect(
            page.get_by_role("button", name="Windowed title 124", exact=True)
        ).to_be_visible()
        self.assertLess(page.locator(".virtual-list .title-row").count(), 25)
        page.route(
            "**/api/home",
            lambda route: route.fulfill(
                status=503, json={"detail": "Temporary test outage"}
            ),
            times=1,
        )
        self.go("/")
        expect(page.get_by_role("alert")).to_contain_text("Temporary test outage")
        expect(page.locator("[aria-busy=true]")).to_have_count(0)
        page.get_by_role("button", name="Try again").click()
        expect(page.locator("[data-testid=media-card]").first).to_be_visible()
        self.assertFalse(self.errors, self.errors)
