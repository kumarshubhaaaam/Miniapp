import io
import json
import time
import unittest
from unittest.mock import patch
import httpx
from PIL import Image
from backend.imports import enrich, apply_batch
from tests.runtime import Runtime


class CatalogIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rt = Runtime().__enter__()
        cls.c = cls.rt.http
        cls.rt.login()

    @classmethod
    def tearDownClass(cls):
        cls.rt.__exit__(None, None, None)

    def req(self, method, path, **kwargs):
        res = self.c.request(method, "/api" + path, **kwargs)
        self.assertLess(res.status_code, 300, res.text[:500])
        return res.json()

    def wait_job(self, entry, state):
        deadline = time.monotonic() + 60
        while time.monotonic() < deadline:
            j = self.req("GET", f"/admin/imports/{entry}")
            if j["state"] == state:
                return j
            self.assertNotIn(j["state"], ["failed", "cancelled"], j)
            time.sleep(0.05)
        self.fail("Worker timeout")

    def upload(self, rows, mode="skip", fmt="json"):
        payload = json.dumps(rows) if fmt == "json" else rows
        return self.req(
            "POST", f"/admin/imports?mode={mode}&fmt={fmt}", content=payload
        )["id"]

    def apply(self, entry):
        self.wait_job(entry, "preview")
        self.req("POST", f"/admin/imports/{entry}/start")
        return self.wait_job(entry, "complete")

    def test_01_empty_and_access(self):
        self.assertEqual(self.req("GET", "/titles")["total"], 0)
        self.assertTrue(
            all(not s["items"] for s in self.req("GET", "/home")["sections"])
        )
        with httpx.Client(base_url=self.rt.url, trust_env=False) as anon:
            for route in (
                "dashboard",
                "titles",
                "groups",
                "imports",
                "audit",
                "settings",
            ):
                path = "/api/admin/" + route
                res = (
                    anon.get(path)
                    if route != "groups"
                    else anon.post(path, json={"kind": "categories", "name": "New"})
                )
                self.assertEqual(res.status_code, 401)
            self.assertEqual(
                anon.post(
                    "/api/admin/login",
                    json={"username": "tester", "password": "incorrect"},
                ).status_code,
                401,
            )
        res = self.c.post(
            "/api/admin/titles",
            json={"title": "Excluded"},
            headers={"X-CSRF-Token": ""},
        )
        self.assertEqual(res.status_code, 403)
        self.assertEqual(
            self.c.post(
                "/api/admin/titles",
                json={"title": "Invalid", "poster_url": "file:///etc/hosts"},
            ).status_code,
            422,
        )

    def test_02_editorial_lifecycle(self):
        src = self.req(
            "POST",
            "/admin/sources",
            json={
                "name": "Licensed stream",
                "url": "https://media.example.org/licensed.mp4",
            },
        )["id"]
        group = self.req(
            "POST", "/admin/groups", json={"name": "Spotlight", "kind": "collections"}
        )["id"]
        section = self.req(
            "POST",
            "/admin/sections",
            json={
                "name": "Spotlight",
                "source": "group",
                "group_id": group,
                "position": 1,
                "maximum": 1,
            },
        )["id"]
        obj = {
            "title": "Editorial title",
            "media_type": "series",
            "tmdb_id": 123,
            "source_id": src,
            "collections": ["Spotlight"],
            "seasons": [{"number": 1, "episodes": [{"number": 1, "title": "Pilot"}]}],
        }
        entry = self.req("POST", "/admin/titles", json=obj)["id"]
        self.assertEqual(self.c.get(f"/api/titles/{entry}").status_code, 404)
        obj.update(title="Edited title", featured=True, status="published")
        self.req("PUT", f"/admin/titles/{entry}", json=obj)
        self.assertEqual(
            self.req("GET", f"/titles/{entry}")["playback_url"],
            "https://media.example.org/licensed.mp4",
        )
        self.assertEqual(
            self.req("GET", "/titles?q=dit&size=1")["items"][0]["id"], entry
        )
        home = self.req("GET", "/home")["sections"]
        self.assertEqual(
            next(s for s in home if s["id"] == section)["items"][0]["title"],
            "Edited title",
        )
        self.req(
            "PUT",
            f"/admin/sections/{section}",
            json={
                "name": "Hidden",
                "source": "group",
                "group_id": group,
                "visible": False,
                "position": 1,
                "maximum": 1,
            },
        )
        self.assertNotIn(
            section, [x["id"] for x in self.req("GET", "/home")["sections"]]
        )
        self.req("POST", "/admin/actions", json={"ids": [entry], "action": "duplicate"})
        self.assertEqual(self.req("GET", "/admin/titles?status=draft")["total"], 1)
        self.rt.stop(self.rt.web)
        self.rt.start_web()
        self.assertEqual(
            self.req("GET", f"/titles/{entry}")["seasons"][0]["episodes"][0]["title"],
            "Pilot",
        )
        self.req("POST", "/admin/actions", json={"ids": [entry], "action": "delete"})
        self.assertEqual(self.req("GET", "/titles")["total"], 0)
        self.assertEqual(
            self.c.delete(f"/api/admin/resources/sources/{src}").status_code, 409
        )
        duplicate = self.req("GET", "/admin/titles?status=draft")["items"][0]["id"]
        self.req(
            "POST", "/admin/actions", json={"ids": [duplicate], "action": "delete"}
        )
        self.req("DELETE", f"/admin/resources/sources/{src}")

    def test_03_ten_thousand_import(self):
        records = [
            {
                "title": f"Isolated record {i:05d}",
                "tmdb_id": 1000 + i,
                "status": "published",
            }
            for i in range(10000)
        ]
        start = time.monotonic()
        entry = self.upload(records)
        preview = self.wait_job(entry, "preview")
        self.assertEqual((preview["total"], len(preview["rows"])), (10000, 30))
        self.assertEqual(self.req("GET", "/titles")["total"], 0)
        self.req("POST", f"/admin/imports/{entry}/start")
        self.assertTrue(self.c.get("/api/titles?size=10").is_success)
        result = self.wait_job(entry, "complete")
        self.assertEqual((result["created"], result["failed"]), (10000, 0))
        print(
            f"\n10,000 rows uploaded, validated and committed in {time.monotonic() - start:.2f}s",
            flush=True,
        )
        one = self.req("GET", "/titles?size=32&page=1")
        two = self.req("GET", "/titles?size=32&page=2")
        self.assertEqual(one["total"], 10000)
        self.assertTrue(
            {r["id"] for r in one["items"]}.isdisjoint(r["id"] for r in two["items"])
        )
        self.assertEqual(self.req("GET", "/titles?q=09999")["total"], 1)
        duplicate = self.upload([records[0], records[0]])
        self.assertEqual(
            self.wait_job(duplicate, "preview")["rows"][0]["error"],
            "Existing identifier",
        )
        self.assertEqual(self.apply(duplicate)["skipped"], 2)
        upd = self.upload(
            [records[0] | {"title": "Revised"}, {"title": "", "rating": 50}], "update"
        )
        result = self.apply(upd)
        self.assertEqual((result["updated"], result["failed"]), (1, 1))
        report = self.req("GET", f"/admin/imports/{upd}/report")
        self.assertEqual(report[1]["state"], "failed")
        retry = self.req("POST", f"/admin/imports/{upd}/retry")["id"]
        self.assertEqual(self.wait_job(retry, "preview")["total"], 1)
        self.req("POST", f"/admin/imports/{retry}/cancel")
        self.assertEqual(
            self.req("GET", f"/admin/imports/{retry}")["state"], "cancelled"
        )

    def test_04_csv_and_tmdb(self):
        job = self.upload(
            'title,media_type,genres,status\n"CSV, title",anime,Fantasy|Drama,published\n',
            fmt="csv",
        )
        self.assertEqual(self.apply(job)["created"], 1)
        with (
            patch(
                "backend.tmdb.httpx.get",
                side_effect=[
                    httpx.Response(429, headers={"Retry-After": "1"}),
                    httpx.Response(200, json={"name": "Remote title", "genres": []}),
                ],
            ) as get,
            patch("backend.tmdb.time.sleep") as sleep,
        ):
            self.assertEqual(
                enrich({"media_type": "series", "tmdb_id": 3})["title"], "Remote title"
            )
            self.assertEqual(get.call_count, 2)
            sleep.assert_called_once_with(1)
            self.assertEqual(get.call_args.args[0], "https://api.themoviedb.org/3/tv/3")

    def test_05_artwork_cache_and_updates(self):
        buf = io.BytesIO()
        Image.new("RGB", (400, 600), "#224466").save(buf, "PNG")
        art = self.req("POST", "/admin/artwork?kind=poster", content=buf.getvalue())
        self.assertEqual(art["widths"], [185, 342, 400])
        response = self.c.get(art["url"].replace("/400.webp", "/185.webp"))
        self.assertIn("immutable", response.headers["cache-control"])
        self.assertEqual(Image.open(io.BytesIO(response.content)).size, (185, 278))
        data = {
            "title": "Artwork test",
            "tmdb_id": 999999,
            "status": "published",
            "poster_url": art["url"],
            "featured": True,
        }
        record = self.req("POST", "/admin/titles", json=data)
        response = self.c.get("/api/titles?q=Artwork")
        etag = response.headers["etag"]
        self.assertEqual(
            self.c.get(
                "/api/titles?q=Artwork", headers={"If-None-Match": etag}
            ).status_code,
            304,
        )
        j = self.upload([{"tmdb_id": 999999, "title": "Artwork revised"}], "update")
        self.assertEqual(self.apply(j)["updated"], 1)
        record2 = self.req("GET", "/titles/" + str(record["id"]))
        self.assertEqual(
            (record2["poster_url"], record2["featured"], record2["status"]),
            (art["url"], True, "published"),
        )
        self.assertEqual(
            self.c.get(
                "/api/titles?q=Artwork", headers={"If-None-Match": etag}
            ).status_code,
            200,
        )
        self.assertEqual(
            self.c.put(
                "/api/admin/titles/" + str(record["id"]),
                json=data,
                headers={"If-Match": record["updated_at"]},
            ).status_code,
            409,
        )

    def test_06_session_lifecycle(self):
        self.req("POST", "/admin/logout")
        self.assertEqual(self.c.get("/api/admin/session").status_code, 401)
        self.rt.login()
        self.req("PUT", "/admin/settings", json={"footer_text": "Edited footer"})
        self.assertEqual(self.req("GET", "/site")["footer_text"], "Edited footer")
        bad = self.upload([{"title": "Invalid reference", "source_id": 200000}])
        self.assertEqual(self.wait_job(bad, "preview")["failed"], 1)

    def test_07_worker_checkpoint_and_cancel(self):
        rows = [
            {"title": f"Worker checkpoint {i}", "tmdb_id": 300000 + i}
            for i in range(250)
        ]
        first = self.upload(rows)
        self.wait_job(first, "preview")
        self.rt.stop(self.rt.worker)
        try:
            self.req("POST", f"/admin/imports/{first}/start")
            apply_batch(first)
            self.assertEqual(self.req("GET", f"/admin/imports/{first}")["created"], 100)
        finally:
            self.rt.worker = self.rt.spawn("backend.imports")
        self.assertEqual(self.wait_job(first, "complete")["created"], 250)
        other = self.upload(rows)
        self.wait_job(other, "preview")
        self.rt.stop(self.rt.worker)
        try:
            self.req("POST", f"/admin/imports/{other}/start")
            apply_batch(other)
            self.req("POST", f"/admin/imports/{other}/cancel")
            apply_batch(other)
            progress = self.req("GET", f"/admin/imports/{other}")
            self.assertEqual(
                (progress["state"], progress["processed"], progress["skipped"]),
                ("cancelled", 100, 100),
            )
        finally:
            self.rt.worker = self.rt.spawn("backend.imports")


if __name__ == "__main__":
    unittest.main()
