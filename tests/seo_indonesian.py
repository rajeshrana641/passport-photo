"""Regression guard for priority search landing pages."""
import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://visaphotobooth.com/"
PAGES = ("compress-image/", "photos-to-pdf/", "id/jpg-ke-pdf/", "compress-pdf-to-1mb/", "id/", "id/ubah-ukuran-foto/", "id/kompres-foto/", "id/kompres-pdf/", "compress-pdf/", "compress-image-to-50kb/", "canada-visa-photo/")

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0
        self.canonical = []
        self.jsonld = []
        self.ld = None
        self.noindex = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "h1":
            self.h1 += 1
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name", "").lower() == "robots":
            self.noindex |= "noindex" in a.get("content", "").lower()
        if tag == "script" and a.get("type") == "application/ld+json":
            self.ld = []

    def handle_data(self, data):
        if self.ld is not None:
            self.ld.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.ld is not None:
            self.jsonld.append(json.loads("".join(self.ld)))
            self.ld = None

def main():
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    urls = {u.findtext("s:loc", namespaces=ns): u.findtext("s:lastmod", namespaces=ns)
            for u in ElementTree.parse(ROOT / "sitemap.xml").getroot().findall("s:url", ns)}
    records = json.loads((ROOT / "data/lastmod.json").read_text(encoding="utf-8"))
    canada = (ROOT / "canada-visa-photo/index.html").read_text(encoding="utf-8")
    assert "permanent-residents/card/photos.html" in canada
    assert "not a universal IRCC upload requirement" in canada
    data = json.loads((ROOT / "data/photo-specs.json").read_text(encoding="utf-8"))
    preset = next(x for x in data["documents"] if x["id"] == "cav")
    assert preset["edited_background_allowed"] is False
    payment = (ROOT / "paid/index.html").read_text(encoding="utf-8")
    assert "let ok=false;" in payment
    assert "v.plan===pend.plan&&v.key===pend.key" in payment
    assert "window.VPB_PAY.mode==='live'&&VERIFY&&id" in payment
    for slug in PAGES:
        url = ORIGIN + slug
        raw = (ROOT / slug / "index.html").read_text(encoding="utf-8")
        page = Page()
        page.feed(raw)
        assert page.h1 == 1, f"{slug}: expected one H1"
        assert page.canonical == [url], f"{slug}: wrong canonical"
        assert page.jsonld and page.ld is None, f"{slug}: missing or incomplete JSON-LD"
        assert not page.noindex, f"{slug}: unexpected noindex"
        assert url in urls and urls[url] == records[url]["date"], f"{slug}: sitemap date mismatch"
        digest = hashlib.sha1(re.sub(r"\?v=[0-9a-f]{8}", "", raw).encode("utf-8")).hexdigest()[:12]
        assert digest == records[url]["hash"], f"{slug}: stale content hash"
        if slug != "id/":
            source = (ROOT / "content" / (slug.rstrip("/") + ".html")).read_text(encoding="utf-8")
            assert source.strip() in raw, f"{slug}: generated guide differs from source"
        print("PASS", slug)

def test_application_workflow():
    for slug, prefix, destinations in [
        ("application-pack/", "pack-workflow-", ("visa-application-kit/", "photos-to-pdf/", "compress-pdf/", "passport-photo-checker/", "passport-expiry-reminder/")),
    ]:
        raw = (ROOT / slug / "index.html").read_text(encoding="utf-8")
        page = Page()
        page.feed(raw)
        assert page.h1 == 1 and page.canonical == [ORIGIN + slug]
        for destination in destinations:
            assert re.search(r'href="' + re.escape(destination) + r'" data-next="' + prefix + r'[^"]+"', raw), destination
            assert (ROOT / destination / "index.html").is_file(), destination
        print("PASS workflow", slug or "/")
    # Homepage covers US photos only (23 Dec 2026); every other page must stay reachable from /all-tools/.
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'href="all-tools/"' in home
    hub = (ROOT / "all-tools/index.html").read_text(encoding="utf-8")
    body = hub[hub.index("<article"):hub.index("</article>")]
    skip = {"", "all-tools/", "about/", "privacy/", "terms/", "contact/", "for-visa-agents/", "add-to-your-site/"}
    for path in re.findall(r"<loc>" + re.escape(ORIGIN) + r"([^<]*)</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8")):
        assert path in skip or f'href="{path}"' in body, "missing from all-tools: " + path
    print("PASS all-tools lists every page")
    assert (ROOT / "content/application-pack.html").read_text(encoding="utf-8").strip() in (ROOT / "application-pack/index.html").read_text(encoding="utf-8")

if __name__ == "__main__":
    main()
    test_application_workflow()
