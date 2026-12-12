"""Monetag ads for the Telegram Mini App.

Everything is controlled from Admin > Settings (ads_enabled, ads_zone_id, ads_site_hours, ads_every_files).
The browser code (public/assets/monetag-ads.js and backend/tgapp/app.js) only shows an ad inside Telegram.
This module only widens the Content-Security-Policy while ads are switched ON, so that Monetag's script can load.
Extra script hosts Monetag may need can be added without a code change: NX_AD_HOSTS="https://a.example https://b.example".
"""
import os
import re

from .db import database

SDK_HOSTS = ("https://libtl.com", "https://*.libtl.com")
HOST = re.compile(r"https://(?:\*\.)?[a-z0-9.-]+\.[a-z]{2,}")


def allowed() -> bool:
    """Master switch. Ads (and their CSP relaxation) stay OFF unless NX_ADS_ALLOWED=1, whatever the admin settings say."""
    return os.getenv("NX_ADS_ALLOWED", "0").lower() in ("1", "true", "yes", "on")


def enabled() -> bool:
    if not allowed():
        return False
    try:
        with database() as db:
            rows = dict(db.execute("SELECT key,value FROM settings WHERE key IN ('ads_enabled','ads_zone_id')"))
    except Exception:
        return False
    on = str(rows.get("ads_enabled", "")).lower() in ("1", "true")
    return on and bool(re.fullmatch(r"[0-9]{3,12}", str(rows.get("ads_zone_id", ""))))


def extra_hosts():
    return [h for h in os.getenv("NX_AD_HOSTS", "").split() if HOST.fullmatch(h)]


def relax_csp(csp: str) -> str:
    """Allow the Monetag SDK script, its network calls and ad frames. Only used while ads are ON."""
    scripts = " ".join((*SDK_HOSTS, *extra_hosts()))
    csp = csp.replace("script-src 'self'", "script-src 'self' " + scripts, 1)
    csp = csp.replace("connect-src 'self'", "connect-src 'self' https:", 1)
    csp = re.sub(r"frame-src ", "frame-src https: ", csp, count=1)
    return csp
