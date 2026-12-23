"""Builds /patch-notes/index.html from notes.json (English + Arabic in the same page).

To publish a new patch note:
  1. add it at the TOP of "app" in notes.json (v, date, title, optional lede, topics; every text in en AND ar);
  2. run:  python tools/patch-notes/build.py      (from the root of the site)
  3. open /patch-notes/ locally in both languages, then commit and push.
Never edit patch-notes/index.html by hand: it is overwritten.
If patch.css, patch.js, nav.css or nav.js changes, bump ASSETS below (and ?v= of nav.* in index.html and support/).
"""
import datetime, html, json, pathlib, re, sys

ASSETS = "20261223a"
ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = json.loads((pathlib.Path(__file__).parent / "notes.json").read_text(encoding="utf-8"))
MONTHS = {
    "en": "January February March April May June July August September October November December".split(),
    "ar": "يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split(),
}
LABELS = {"Hotfix": "إصلاح سريع", "Patch": "تحديث"}   # updates that had no version number
STORES = [("App Store", "https://apps.apple.com/app/id6811609069"),
          ("Google Play", "https://play.google.com/store/apps/details?id=com.highnoon.reborn")]


def esc(s):
    return html.escape(s, quote=False).replace("'", "’")


def two(t, tag="span", cls="", raw=False):
    """The same text in both languages; patch.css shows the one of <html lang>."""
    if not (t.get("en") and t.get("ar")):
        sys.exit(f"Missing language: {t}")
    c = f' class="{cls}"' if cls else ""
    f = (lambda s: s) if raw else esc
    return f'<{tag}{c} data-l="en" lang="en">{f(t["en"])}</{tag}><{tag}{c} data-l="ar" lang="ar">{f(t["ar"])}</{tag}>'


def date(iso, year=True):
    d = datetime.date.fromisoformat(iso)
    en, ar = f'{MONTHS["en"][d.month - 1]} {d.day}', f'{d.day} {MONTHS["ar"][d.month - 1]}'
    return f'<time datetime="{iso}">' + two({"en": f"{en}, {d.year}" if year else en, "ar": f"{ar} {d.year}" if year else ar}) + "</time>"


def body(n):
    out = two(n["lede"], "p", "note-lede") if n.get("lede") else ""
    for t in n.get("topics", []):
        lis = ""
        for it in t["items"]:
            if len(it["en"]) != 2 or len(it["ar"]) != 2:
                sys.exit(f"An item needs [title, text] in both languages: {it}")
            lis += "<li>" + two({k: f"<b>{esc(it[k][0])}</b> {esc(it[k][1])}" for k in ("en", "ar")}, raw=True) + "</li>"
        out += f'<div class="topic"><h3>{two(t)}</h3><ul>{lis}</ul></div>\n'
    return out


def version(v):
    return two({"en": v, "ar": LABELS[v]}) if v in LABELS else v


NAILS = "".join(f'<span class="nail {c}"></span>' for c in ("tl", "tr", "bl", "br"))
belt, notes, arch, ids = "", "", "", set()


def uid(n):
    i = f'v{n["v"]}' if n["v"] not in LABELS else f'{n["v"].lower()}-{n["date"]}'
    if i in ids:
        sys.exit(f"Two notes share the id {i}")
    ids.add(i)
    return i


for k, n in enumerate(DATA["app"]):
    i = uid(n)
    belt += f'<li><a class="round" href="#{i}"><span dir="ltr">{n["v"]}</span></a></li>'
    get = ""
    if k == 0:
        links = "".join(f'<a class="store" href="{u}" target="_blank" rel="noopener noreferrer"><span class="store-k">{two({"en": "Update on", "ar": "حدّث من"})}</span><span class="store-n" lang="en">{s}</span></a>' for s, u in STORES)
        ask = {"en": f'Not on {n["v"]} yet?', "ar": f'لم تحدّث إلى <bdi>{n["v"]}</bdi> بعد؟'}
        get = f'<div class="get">{two(ask, "p", raw=True)}{links}</div>'
    notes += (f'<article class="sheet note" id="{i}">{NAILS}<header class="note-head"><div class="note-v">{n["v"]}</div>'
              f'<div><h2 class="note-t">{two(n["title"])}</h2><p class="note-d">{date(n["date"])}</p></div></header>\n{body(n)}{get}</article>\n')
belt += '<li class="gap" aria-hidden="true"></li>'
for s in DATA["seasons"]:
    belt += f'<li><a class="round" href="#season-{s["id"]}">{two(s["title"])}</a></li>'
    rows = "".join(f'<details class="old" id="{uid(n)}"><summary><span class="v">{version(n["v"])}</span><span class="t">{two(n["title"])}</span>'
                   f'<span class="d">{date(n["date"], False)}</span></summary><div class="sheet">{body(n)}</div></details>\n' for n in s["notes"])
    arch += f'<section class="season" id="season-{s["id"]}"><h3>{two(s["title"])}<small>{two(s["when"])}</small></h3>\n{rows}</section>\n'

page = (pathlib.Path(__file__).parent / "template.html").read_text(encoding="utf-8")
for key, val in {"BELT": belt, "NOTES": notes, "ARCHIVE": arch, "V": ASSETS}.items():
    page = page.replace("{{" + key + "}}", val)
if re.search(r"\{\{\w+\}\}", page) or re.search(r"my\s?lubie|\sstyle=", page, re.I):
    sys.exit("Unfilled placeholder, forbidden name or inline style in the page")
out = ROOT / "patch-notes" / "index.html"
out.parent.mkdir(exist_ok=True)
out.write_text(page, encoding="utf-8", newline="\n")
print(f"{len(ids)} notes -> {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")
