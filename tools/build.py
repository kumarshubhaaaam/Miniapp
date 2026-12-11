"""Build the personal template and copy the approved CMS assets byte for byte."""
import argparse
import hashlib
import html
import json
import re
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
DIST = ROOT / "dist"
ADMIN = ROOT / "stable-admin-dist"


def build(prune=False):
    for required in ("bootstrap.js", "index-GEh4lD6Z.js", "index-CkplFQQi.css", "catalog.js", "config-BJvlMDV0.js", "useApiQueries-DhJJ6VAI.js", "readiness.css"):
        if not (PUBLIC / "assets" / required).is_file():
            raise FileNotFoundError(f"Missing public bundle: {required}")
    # Reject missing relative module dependencies before packaging.
    for module in (PUBLIC / "assets").glob("*.js"):
        source = module.read_text()
        for dependency in re.findall(r'''(?:from\s*|import\(\s*)['"`]\./([^'"`]+\.js)['"`]''', source):
            if dependency != "config.js" and not (module.parent / dependency).is_file():
                raise FileNotFoundError(f"{module.name}: {dependency}")
    config = json.loads((PUBLIC / "template.json").read_text())
    brand = config["brand"]
    if len(brand) != 3 or not all(isinstance(s, str) for s in brand):
        raise ValueError("Use three strings for the brand wordmark")
    if not re.fullmatch(r"/[a-zA-Z0-9/_-]+", config["apiBase"]) or "//" in config["apiBase"]:
        raise ValueError("Use a same-origin API path")
    fingerprint = hashlib.sha256(Path(__file__).read_bytes())
    for file in sorted(p for p in PUBLIC.rglob("*") if p.is_file()):
        fingerprint.update(file.relative_to(PUBLIC).as_posix().encode() + b"\0" + file.read_bytes())
    version = fingerprint.hexdigest()[:16]
    assets = DIST / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DIST) as tmp:
        stage = Path(tmp)
        bundle = stage / "public"
        shutil.copytree(PUBLIC / "assets", bundle)
        (bundle / "config.js").write_text("export default " + json.dumps(config) + ";\n")
        manifest = json.loads((bundle / "manifest.webmanifest").read_text())
        manifest.update(name="".join(brand), short_name="".join(brand), start_url="/", scope="/")
        for icon in manifest["icons"]:
            icon["src"] = icon["src"].rsplit("/", 1)[-1]
        (bundle / "manifest.webmanifest").write_text(json.dumps(manifest))
        if not (assets / version).exists():
            bundle.rename(assets / version)
        admin_shell = (ADMIN / "index.html").read_bytes()
        admin_version = re.search(rb'/assets/([0-9a-f]{16})/app.js', admin_shell)[1].decode()
        stable = ADMIN / "assets" / admin_version
        original_admin_version = admin_version
        admin_hash = hashlib.sha256()
        for source in sorted(p for p in stable.rglob("*") if p.is_file()):
            admin_hash.update(source.relative_to(stable).as_posix().encode() + b"\0" + source.read_bytes())
        admin_version = admin_hash.hexdigest()[:16]
        admin_shell = admin_shell.replace(original_admin_version.encode(), admin_version.encode())
        admin = stage / "cms"
        admin.mkdir()
        for name in ("assets", "admin"):
            shutil.copytree(stable / name, admin / name)
        for name in ("app.js", "core.js"):
            shutil.copyfile(stable / name, admin / name)
        if not (assets / admin_version).exists():
            admin.rename(assets / admin_version)
        (stage / "admin.html").write_bytes(admin_shell)
        (stage / "admin.html").replace(DIST / "admin.html")
        shell = (PUBLIC / "index.html").read_text().replace("VERSION", version)
        for i, part in enumerate(brand):
            shell = shell.replace(f"BRAND_PART_{i}", html.escape(part))
        (stage / "index.html").write_text(shell.replace("BRAND_NAME", html.escape("".join(brand))))
        (stage / "index.html").replace(DIST / "index.html")
        if prune:
            for directory in assets.iterdir():
                if re.fullmatch("[0-9a-f]{16}", directory.name) and directory.name not in (version, admin_version):
                    shutil.rmtree(directory)
    print(f"Public {version} | CMS {admin_version}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--prune", action="store_true")
    build(parser.parse_args().prune)
