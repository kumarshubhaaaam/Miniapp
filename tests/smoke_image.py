"""Run inside a disposable runtime container with a private, empty data mount."""

import os
import secrets
import subprocess
import sys
import time
from pathlib import Path

import httpx
from backend.auth import provision
from backend.db import migrate


def main():
    root = Path("/app")
    data = Path(os.environ["NX_DATA"])
    if any(data.iterdir()):
        raise RuntimeError("Image smoke test requires an empty test data directory")
    assert os.getuid() != 0
    for name in ("reference", "tests", "node_modules", ".env", ".git"):
        assert not (root / name).exists(), name
    password = secrets.token_urlsafe(24)
    migrate()
    provision("image-test", password)
    web = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "backend.main:app",
            "--port",
            "8251",
            "--log-level",
            "warning",
        ]
    )
    worker = subprocess.Popen([sys.executable, "-m", "backend.imports"])
    try:
        with httpx.Client(base_url="http://127.0.0.1:8251", trust_env=False) as client:
            for _ in range(100):
                try:
                    response = client.get("/api/titles")
                    response.raise_for_status()
                    assert response.json()["total"] == 0
                    break
                except httpx.ConnectError:
                    time.sleep(0.07)
            else:
                raise RuntimeError("Image server did not start")
            shell = client.get("/")
            shell.raise_for_status()
            assert "NetXStream" in shell.text and len(shell.content) < 2048
            auth = client.post(
                "/api/admin/login",
                json={"username": "image-test", "password": password},
            )
            auth.raise_for_status()
            client.headers["X-CSRF-Token"] = auth.json()["csrf"]
            upload = client.post(
                "/api/admin/imports", json=[{"title": "Image smoke test"}]
            )
            upload.raise_for_status()
            path = "/api/admin/imports/" + str(upload.json()["id"])
            for state in ("preview", "complete"):
                for _ in range(100):
                    result = client.get(path).json()
                    if result["state"] == state:
                        break
                    time.sleep(0.08)
                else:
                    raise RuntimeError("Worker did not reach " + state)
                if state == "preview":
                    client.post(path + "/start").raise_for_status()
            assert (
                result["created"] == 1
                and client.get("/api/titles").json()["total"] == 0
            )
            print(
                "Non-root image passed. Empty catalog, shell, authentication, draft import and worker verified."
            )
    finally:
        for child in (worker, web):
            child.terminate()
            child.wait(10)


if __name__ == "__main__":
    main()
