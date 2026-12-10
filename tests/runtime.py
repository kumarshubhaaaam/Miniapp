"""Loopback-only integration harness, always backed by a fresh temporary database."""

import os
import secrets
import socket
import subprocess
import sys
import tempfile
import time
import httpx
from backend.auth import provision
from backend.db import migrate


class Runtime:
    def __enter__(self):
        self.temp = tempfile.TemporaryDirectory(prefix="nx-tests-")
        self.previous = os.environ.get("NX_DATA")
        os.environ["NX_DATA"] = self.temp.name
        self.env = os.environ | {"NX_COOKIE_SECURE": "0", "TMDB_TOKEN": ""}
        self.password = secrets.token_urlsafe(24)
        migrate()
        provision("tester", self.password)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            self.port = sock.getsockname()[1]
        self.url = f"http://127.0.0.1:{self.port}"
        self.http = httpx.Client(base_url=self.url, timeout=20, trust_env=False)
        self.start_web()
        self.worker = self.spawn("backend.imports")
        return self

    def spawn(self, module, *args):
        return subprocess.Popen(
            [sys.executable, "-m", module, *args],
            env=self.env,
            stdout=subprocess.DEVNULL,
        )

    def start_web(self):
        self.web = self.spawn(
            "uvicorn",
            "backend.main:app",
            "--host",
            "127.0.0.1",
            "--port",
            str(self.port),
            "--log-level",
            "warning",
        )
        for _ in range(120):
            try:
                if self.http.get("/api/titles").is_success:
                    return
            except httpx.ConnectError:
                pass
            if self.web.poll() is not None:
                raise RuntimeError("Test server exited")
            time.sleep(0.05)
        raise RuntimeError("Test server startup timed out")

    def login(self):
        res = self.http.post(
            "/api/admin/login", json={"username": "tester", "password": self.password}
        )
        res.raise_for_status()
        self.http.headers["X-CSRF-Token"] = res.json()["csrf"]

    def stop(self, proc):
        proc.terminate()
        proc.wait(8)

    def __exit__(self, *exc):
        self.stop(self.worker)
        self.stop(self.web)
        self.http.close()
        if self.previous is None:
            del os.environ["NX_DATA"]
        else:
            os.environ["NX_DATA"] = self.previous
        self.temp.cleanup()
