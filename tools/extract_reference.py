"""One-time offline extraction. Production builds use reviewed component files."""

import base64
import re
from pathlib import Path
from bs4 import BeautifulSoup
from tinycss2 import parse_rule_list, serialize

root = Path(__file__).resolve().parents[1]
raw = (root / "reference/index.html").read_text()
styles = re.findall(r"<style[^>]*>(.*?)</style>", raw, re.S)
out = root / "frontend"
fonts = iter(("bricolage-grotesque", "manrope"))


def font(match):
    name = next(fonts)
    (out / f"assets/{name}.woff2").write_bytes(
        base64.b64decode(match[1], validate=True)
    )
    return f"url({name}.woff2)"


css = re.sub(r"url\(data:font/woff2;base64,([A-Za-z0-9+/=]+)\)", font, styles[0])


def scoped(text):
    kept = []
    for rule in parse_rule_list(text, skip_comments=True, skip_whitespace=True):
        if rule.type == "at-rule" and rule.content:
            nested = scoped(serialize(rule.content))
            if nested:
                kept.append(
                    "@" + rule.at_keyword + serialize(rule.prelude) + "{" + nested + "}"
                )
        elif rule.type == "qualified-rule":
            selector = serialize(rule.prelude)
            if "#nx-detail " in selector or "#nx-movies " in selector:
                kept.append(serialize([rule]))
    return "".join(kept)


css += (
    styles[2]
    + scoped(styles[5])
    + styles[6][styles[6].index("/* restore utilities") :]
    + styles[9]
)
(out / "assets/theme.css").write_text(css)
safe = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", "", raw, flags=re.S | re.I)
safe = re.sub(r"data:[^\s<>\"')]+", "", safe)
s = BeautifulSoup(safe, "html.parser")


def write(name, tag):
    for el in [tag, *tag.find_all(True)]:
        for attr in list(el.attrs):
            if attr.lower().startswith("on") or attr in (
                "data-discover",
                "data-media-id",
                "data-media-type",
            ):
                del el[attr]
        if "sf-hidden" in el.get("class", []):
            el["class"].remove("sf-hidden")
    (out / f"components/{name}.html").write_text(
        str(tag).replace("viewbox=", "viewBox=") + "\n"
    )


header = s.header
header.select_one("[role=group]").decompose()
write("header", header)
write("navigation", s.select_one('[aria-label="Mobile navigation"]'))
footer = s.footer
footer.select_one("[aria-label=Developers] a")["href"] = "/api"
footer.select_one("[aria-label=Developers] a").string = "Catalog API"
footer.button.name = "a"
del footer.select_one('[title*="Crypto"]')["title"]
write("footer", footer)
rail = s.select_one('[data-testid="discovery-rail"]')
card = rail.select_one('[data-testid="media-card"]')
poster = card.img
del poster["src"]
poster["alt"] = ""
card["href"] = "/"
del card["title"]
card.h4.clear()
rating = poster.find_next_sibling("span")
rating.clear()
rating["data-slot"] = "rating"
card.select_one(".pt-2\\.5 div").clear()
card.button["aria-label"] = "Add to My List"
write("card", card)
card.parent["data-slot"] = "items"
card.parent.clear()
for span in rail.h2.select("span"):
    span.clear()
rail.p.decompose()
rail.button["aria-label"] = "Scroll right"
write("rail", rail)

hero = s.select_one("[aria-roledescription=carousel]")
bg = hero.select_one("img").parent.parent
layers = bg.find_all("div", recursive=False)
for layer in layers[:-1]:
    layer.decompose()
bg.insert(
    0,
    BeautifulSoup(
        '<img aria-hidden="true" alt="" decoding="async" fetchpriority="high" class="w-full h-full object-cover object-[center_22%] animate-[fx-kenburns_10s_ease-out_both]">',
        "html.parser",
    ),
)
hero.h1.clear()
hero.h1["class"] = s.select_one(".nx-title-text")["class"]
hero.h1.parent.select_one(".glass-chip").string = "Featured"
hero.h1.parent.select_one(".text-star").clear()
hero.h1.find_next_sibling("div").clear()
p = hero.p
actions = p.find("div")
if actions:
    p.insert_after(actions.extract())
p.clear()
for a in hero.select("a"):
    a["href"] = "/"
hero.select_one("[data-testid=hero-share-btn]")["title"] = "Share"
hero.select_one("[data-testid=hero-share-btn]")["aria-label"] = "Share"
tabs = hero.select_one("[role=tablist]")
tabs.clear()
tabs["class"] = [c for c in tabs["class"] if c != "min-[1440px]:hidden"]
write("hero", hero)
detail = s.select_one("#nx-detail")
del detail["hidden"]
detail.select_one("h1 img").decompose()
detail.select_one(".space-y-2 p").decompose()
detail.select_one("[data-testid=detail-play-btn]")["href"] = "/"
write("detail", detail)
grid = s.select_one("#nx-movies")
del grid["hidden"]
for x in grid.select("option"):
    x.decompose()
write("catalog", grid)

# Prune utility selectors absent from the reviewed templates and client modules.
# At-rules, theme variables, native element selectors and animation definitions survive.
classes = set()
for file in (out / "components").glob("*.html"):
    tree = BeautifulSoup(file.read_text(), "html.parser")
    for tag in tree.find_all(class_=True):
        classes.update(tag.get("class", []))
runtime = " ".join(p.read_text() for p in out.rglob("*.js"))


def prune(text, context=()):
    rules = parse_rule_list(text, skip_comments=True, skip_whitespace=True)
    result = []
    for rule in rules:
        if (
            rule.type == "at-rule"
            and rule.content
            and rule.at_keyword in ("media", "supports", "layer")
        ):
            nested = prune(
                serialize(rule.content),
                (*context, (rule.at_keyword, serialize(rule.prelude))),
            )
            if nested:
                result.append(
                    "@" + rule.at_keyword + serialize(rule.prelude) + "{" + nested + "}"
                )
        elif rule.type == "qualified-rule":
            tokens = rule.prelude
            names = [
                t.value
                for i, t in enumerate(tokens)
                if i
                and t.type == "ident"
                and tokens[i - 1].type == "literal"
                and tokens[i - 1].value == "."
            ]
            if names and all(
                name not in classes and name not in runtime for name in names
            ):
                continue
            key = context + (serialize([rule]),)
            if key in seen:
                continue
            seen.add(key)
            result.append(serialize([rule]))
        else:
            result.append(serialize([rule]))
    return "".join(result)


seen = set()
(out / "assets/theme.css").write_text(prune(css))
