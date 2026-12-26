"""Print the CV in both languages: public/cv/cv.pdf (English) and public/cv/cv-es.pdf, from src/data/cv.json.

Usage: python3 tools/build_cv.py   (needs Chrome or Chromium)
"""

import json
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2"

CV = json.loads((ROOT / "src/data/cv.json").read_text())

STYLE = """
@page { size: letter; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; padding: 15mm 16mm; width: 216mm; font: 400 10.2pt/1.45 Outfit; color: #2a2132 }
header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 6mm; border-bottom: 1.4pt solid #c0003c }
h1 { margin: 0; font-size: 27pt; font-weight: 600; line-height: 1; letter-spacing: -.02em; color: #160a1e }
header p { margin: 2mm 0 0; font-size: 12.5pt; color: #6a2bd9 }
header img { width: 30mm }
.contact { display: flex; gap: 7mm; margin: 4mm 0 5mm }
a { color: #160a1e; text-decoration: none }
main { display: grid; grid-template-columns: 1fr 50mm; gap: 10mm; margin-top: 6mm }
h2 { margin: 0 0 2.5mm; font-size: 13.5pt; font-weight: 600; color: #6a2bd9 }
section + section { margin-top: 6mm }
article + article { margin-top: 3.6mm }
h3 { display: flex; justify-content: space-between; gap: 4mm; margin: 0; font-size: 11pt; font-weight: 600; color: #160a1e }
h3 a { font-weight: 400; font-size: 9.4pt; color: #b3003a }
p { margin: .6mm 0 0 }
.stack { color: #75677f; font-size: 9.4pt }
aside b { display: block; margin-top: 2.6mm; font-weight: 600; color: #160a1e }
"""


def entry(name, link, body, stack):
    address = f'<a href="https://{link}">{link}</a>' if link else ""
    tools = f'<p class="stack">{stack}</p>' if stack else ""
    return f"<article><h3>{name}{address}</h3><p>{body}</p>{tools}</article>"


def page(lang, cv):
    groups = "".join(
        f"<section><h2>{group['title']}</h2>{''.join(entry(**item) for item in group['items'])}</section>" for group in cv["groups"]
    )
    skills = "".join(f"<b>{group['name']}</b>{group['list']}" for group in cv["skills"]["items"])
    study, speak = cv["study"], cv["speak"]
    mark = (ROOT / "public/liquid/mark.svg").read_text().replace("#F5F0FF", "#160A1E").replace("#0A0610", "#FFFFFF")
    (WORK / "mark.svg").write_text(mark)
    return f"""<!doctype html><html lang="{lang}"><meta charset="utf-8"><title>Jesús Martínez García, CV</title>
<style>@font-face {{ font-family: Outfit; src: url("{FONT.as_uri()}"); font-weight: 100 900 }}{STYLE}</style>
<header><div><h1>Jesús Martínez García</h1><p>Software Engineer &amp; AI Developer</p></div><img src="mark.svg" alt=""></header>
<div class="contact"><a href="mailto:chuymtz919@gmail.com">chuymtz919@gmail.com</a><a href="https://{cv['site']}">{cv['site']}</a>
<a href="https://github.com/jesusdrg">github.com/jesusdrg</a></div>
<p>{cv['profile']}</p>
<main><div>{groups}</div><aside><section><h2>{cv['skills']['title']}</h2>{skills}</section>
<section><h2>{study['title']}</h2><b>{study['degree']}</b>{study['school']}</section><section><h2>{speak['title']}</h2>{'<br>'.join(speak['items'])}</section></aside></main></html>"""


chrome = next(filter(None, map(shutil.which, ("google-chrome-stable", "google-chrome", "chromium", "brave"))))
with tempfile.TemporaryDirectory() as folder:
    WORK = Path(folder)
    for lang, cv in CV.items():
        source = WORK / f"{lang}.html"
        source.write_text(page(lang, cv))
        subprocess.run(
            [chrome, "--headless", "--disable-gpu", f"--user-data-dir={folder}/profile", "--allow-file-access-from-files",
             "--no-pdf-header-footer", "--virtual-time-budget=3000", f"--print-to-pdf={ROOT / 'public/cv' / cv['file']}", source.as_uri()],
            check=True, stderr=subprocess.DEVNULL, timeout=40,
        )
