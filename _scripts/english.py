"""Regenerate en/index.html from the Romanian page with python3 _scripts/english.py (beautifulsoup4)."""
from pathlib import Path
import json
from bs4 import BeautifulSoup
root = Path(__file__).resolve().parents[1]
page = BeautifulSoup((root / "index.html").read_text(), "html.parser")
page.html["lang"] = "en"
for node in page.select("[data-en]"):
    assert not node.find(), node
    node.string = node["data-en"]
for data, attr in (("data-label", "aria-label"), ("data-alt", "alt")):
    for node in page.select("[" + data + "]"):
        node[attr] = node[data]
switch = page.select_one(".lang")
switch.string = "RO"
switch.attrs.update({"href": "/", "hreflang": "ro", "aria-label": "Română"})
page.select_one('a[href$="-ro.pdf"]')["href"] = "/assets/Cristian-Mihailescu-CV-en.pdf"
page.select_one('.business .pill')["href"] = "mailto:contact@promptera.ro?subject=Promptera%20Hub%20project"
title = "Cristian Mihailescu — iOS Developer & Founder of Promptera Hub"
page.title.string = title
url = "https://creestee.ro/en/"
page.select_one('link[rel="canonical"]')["href"] = url
page.select_one('meta[name="description"]')["content"] = "Cristian Mihailescu, iOS developer and founder of Promptera Hub. iPhone apps for car diagnostics, offline messaging and connected devices."
for key, value in {
    "title": title, "locale": "en_GB", "url": url, "image:alt": title,
    "description": "iPhone apps for connected cars and people. Explore Hyto, Constellation and C-HR Key.",
    "image": "https://creestee.ro/assets/social-en.jpg",
}.items():
    page.select_one(f'meta[property="og:{key}"]')["content"] = value
schema = page.select_one('script[type="application/ld+json"]')
data = json.loads(schema.string)
data["@graph"][0]["jobTitle"] = "iOS Developer and Founder of Promptera Hub"
schema.string = json.dumps(data, ensure_ascii=False, indent=2)
out = root / "en"
out.mkdir(exist_ok=True)
text = str(page).replace("viewbox=", "viewBox=").replace("pathlength=", "pathLength=").replace("lineargradient", "linearGradient")
(out / "index.html").write_text(text)
