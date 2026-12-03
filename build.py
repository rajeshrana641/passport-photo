#!/usr/bin/env python3
"""Builds every page of the site from one template.

Edit the shared app in assets/app.js and assets/app.css, page text in content/<slug>.html,
and the page list below. Then run:  python3 build.py
It rewrites each <slug>/index.html, the home page, sitemap.xml and robots.txt.

Moving to your own domain later? Change SITE and BASE below and run it again.
"""
import html, json, os, re, datetime

SITE = 'https://visaphotobooth.com'          # domain only, no trailing slash
BASE = '/'                                 # path the site lives under ('/' on your own domain)
URL = SITE + BASE
TODAY = datetime.date.today().isoformat()
ROOT = os.path.dirname(os.path.abspath(__file__))

# slug, document preset, <title>, meta description, h1, lede, link text for the hub/footer
PAGES = [
 ('', None, 'VisaPhotoBooth – Free Passport & Visa Photo Maker, Correct Size & KB',
  'Make a passport, visa or exam-form photo at home in 1 minute. Correct size, correct KB, plus a print sheet for any photo shop. Your photo never leaves your device.',
  'Passport &amp; visa photo maker',
  'Correct size, correct KB, and a print sheet you can take to any photo shop. Takes about a minute.',
  'Passport & visa photo maker'),
 ('us-passport-photo', 'us', 'US Passport Photo 2×2 Inch – Make It Free at Home',
  'Make a US passport photo (2×2 in, head 1–1 3/8 in, white background) at home. Get a digital photo and a 4×6 print sheet for any pharmacy. Free, in your browser.',
  'US passport photo maker (2×2 inch)',
  'Right size, white background and correct head height, plus a 4×6 print sheet you can print at any pharmacy or photo kiosk.',
  'US passport photo (2×2 in)'),
 ('us-visa-photo', 'us', 'US Visa Photo for DS-160 – 600×600 px Under 240 KB, Free',
  'Make a US visa photo that passes the DS-160 upload: square 600×600 px JPEG under 240 KB with a white background. Free, and your photo never leaves your device.',
  'US visa photo for the DS-160',
  'A square JPEG under 240 KB with a white background, sized the way the DS-160 checker expects.',
  'US visa photo (DS-160)'),
 ('uk-passport-photo', 'ukd', 'UK Passport Photo – Online (600×750 px) or 35×45 mm Print, Free',
  'Make a UK passport photo for the online application (600×750 px) or a 35×45 mm printed photo. Checks your background and framing. Free, in your browser.',
  'UK passport photo maker',
  'For the online application or a paper form. Checks your framing and background against HM Passport Office rules.',
  'UK passport photo'),
 ('ireland-passport-photo-online', 'ied', 'Irish Passport Photo for Passport Online – 715×951 px, Free',
  'Make a digital photo for an Irish Passport Online application at home: colour JPEG at least 715×951 pixels, unedited, plain light background. Free, in your browser.',
  'Irish passport photo for Passport Online',
  'A digital JPEG of at least 715×951 pixels for the online application, with your real background kept unedited.',
  'Irish passport photo (online)'),
 ('schengen-visa-photo', 'sch', 'Schengen Visa Photo 35×45 mm – Make It Free at Home',
  'Make a Schengen visa photo (35×45 mm, face 70–80% of the photo, light background) for Germany, France, Switzerland, Italy and all Schengen countries. Free, in your browser.',
  'Schengen visa photo maker (35×45 mm)',
  'For Germany, France, Switzerland, Italy, Spain and every Schengen country. Right size and framing, plus a print sheet for the visa centre.',
  'Schengen visa photo (35×45 mm)'),
 ('canada-passport-photo', 'ca', 'Canadian Passport Photo 50×70 mm – Free Photo Maker',
  'Make a Canadian passport photo at 50×70 mm with the head 31–36 mm and a plain light background, plus a 4×6 print sheet. Free, and your photo stays on your device.',
  'Canadian passport photo maker (50×70 mm)',
  'The larger Canadian passport size, framed correctly, with a print sheet for your photo shop.',
  'Canadian passport photo (50×70 mm)'),
 ('canada-visa-photo', 'cav', 'Canada Visa & PR Photo (IRCC) 35×45 mm – Free Photo Maker',
  'Make an IRCC photo for a Canadian visitor visa, study or work permit, PR or citizenship: 35×45 mm, head 31–36 mm, light background. Digital and print. Free.',
  'Canada visa, PR &amp; citizenship photo (IRCC)',
  'One photo format for visitor visas, permits, permanent residence and citizenship – digital upload and print sheet.',
  'Canada visa / PR photo (IRCC)'),
 ('australia-passport-photo', 'au', 'Australian Passport Photo 35×45 mm – Make It Free at Home',
  'Make an Australian passport photo: 35×45 mm, head 32–36 mm, plain white or light grey background, plus a 4×6 print sheet. Free, in your browser.',
  'Australian passport photo maker',
  'Right size and head height on a plain light background, with a print sheet for any photo kiosk.',
  'Australian passport photo'),
 ('india-passport-photo', 'in', 'Indian Passport Photo 35×45 mm – Free Photo Maker',
  'Make an Indian passport photo (35×45 mm, white background, face about 80% of the photo) for applications through embassies, consulates and VFS. Free.',
  'Indian passport photo maker',
  'For Indian passport applications from abroad and other forms that ask for a 35×45 mm photo with a white background.',
  'Indian passport photo'),
 ('indian-visa-photo', 'inv', 'Indian e-Visa Photo – Square JPEG That Uploads, Free',
  'Make a photo for the Indian e-Visa: square JPEG, 350–1000 px, plain white background, no borders. Fix upload errors in a minute. Free, in your browser.',
  'Indian e-Visa photo maker',
  'A square JPEG with a plain background, sized for the e-Visa upload.',
  'Indian e-Visa photo'),
 ('oci-photo', 'oci', 'OCI Card Photo – Square Photo for the OCI Application, Free',
  'Make a square photo for the OCI (Overseas Citizen of India) application with a plain light background and the right file size. Free, in your browser.',
  'OCI photo maker',
  'A square photo for the OCI application, with a plain background and a file size the form accepts.',
  'OCI photo'),
 ('china-visa-photo', 'cnd', 'China Visa Photo 33×48 mm & Online 354×472 px – Free',
  'Make a Chinese visa photo: 33×48 mm print or 354×472 to 420×560 px digital at 40–120 KB, white background. Free, and your photo never leaves your device.',
  'China visa photo maker',
  'Printed 33×48 mm photos or a digital photo for the online form, with a white background and the right head size.',
  'China visa photo'),
 ('exam-form-photo-resizer', 'ex', 'Exam & Job Form Photo Resizer – Exact Pixels and KB, Free',
  'Resize your photo for SSC, UPSC, bank, railway and other exam or job forms. Enter the pixels and KB limit from the notice and get a photo that uploads first time. Free.',
  'Exam &amp; job form photo resizer',
  'Enter the size and KB limit from your form notice. Get a photo that uploads first time – free, and it never leaves your phone.',
  'Exam / job form photo resizer'),
 ('dl-pan-photo-resize', 'ex', 'Driving Licence & PAN Card Photo Resize – Fix Upload Errors',
  "Resize your photo for the Sarathi Parivahan driving licence or PAN card (Protean / UTIITSL) upload. Enter the size and KB the portal asks for and fix 'file size' errors. Free.",
  'Driving licence &amp; PAN photo resize',
  'Fix “file size should be between…” and “invalid dimensions” errors on the Sarathi (DL) and PAN portals. Free, and your photo stays on your phone.',
  'DL & PAN photo resize'),
]

INFO = [  # simple text pages: slug, title, description
 ('privacy', 'Privacy Policy', 'How the passport photo maker handles your photo and data: photos are processed on your device and never uploaded.'),
 ('terms', 'Terms of Use', 'Terms of use for the free passport and visa photo maker.'),
]

COUNTER = """<script>
// ---- visitor counter (GoatCounter: no cookies, no personal data, photos are never sent) ----
window.GC_CODE='passportphotorr'; // your GoatCounter site code
(function(){
  if(!/github\\.io$|\\.[a-z]+$/.test(location.hostname)||/claude|localhost|127\\./.test(location.hostname))return;
  var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter','https://'+window.GC_CODE+'.goatcounter.com/count');document.head.appendChild(s);
})();
</script>"""

APP = """<main class="band">
  <div class="app">
    <section class="booth" aria-label="Photo window">
      <div id="empty" class="empty">Upload a front-facing photo taken against a plain, light wall.<br>Then drag to move and use the slider to zoom.</div>
      <canvas id="stage" class="hide" width="420" height="540" aria-label="Drag to position your face inside the oval"></canvas>
      <p class="howto"><b>Best results:</b> ask someone to take the photo from about 1–1.5 m away at eye level, facing a plain light wall, in even light. No selfies.</p>
      <div class="boothacts">
        <button class="btn pri hide" id="make" disabled>Make my photo</button>
        <label class="btn pri" id="upl" for="file"><span id="upltxt">Upload or take a photo</span><input id="file" type="file" accept="image/*"></label>
      </div>
      <p class="note" id="hint">Fit the top of your head and your chin inside the shaded bands.</p>
    </section>

    <section aria-label="Settings">
      <label for="doc">Document</label>
      <select id="doc"></select>
      <div class="spec" id="spec"></div>

      <div id="custom" class="hide">
        <div class="row">
          <div><label for="cw">Width (px)</label><input id="cw" type="number" value="200" min="50" max="3000"></div>
          <div><label for="ch">Height (px)</label><input id="ch" type="number" value="230" min="50" max="3000"></div>
        </div>
        <div class="row">
          <div><label for="kmin">Min size (KB)</label><input id="kmin" type="number" value="20" min="0"></div>
          <div><label for="kmax">Max size (KB)</label><input id="kmax" type="number" value="50" min="5"></div>
        </div>
      </div>

      <div class="row">
        <div><label for="rmbg">Background</label>
          <select id="rmbg"><option value="1">Remove &amp; replace</option><option value="0">Keep original</option></select></div>
        <div><label for="bgc">New colour</label>
          <select id="bgc"><option value="#ffffff">White</option><option value="#f4f1ea">Off-white / cream</option><option value="#e6e6e6">Light grey</option></select></div>
      </div>
      <div class="spec" id="segst" aria-live="polite"></div>

      <label for="zoom">Zoom</label>
      <input id="zoom" type="range" min="0.2" max="4" step="0.01" value="1">
      <div class="row">
        <div><label for="rot">Straighten</label><input id="rot" type="range" min="-10" max="10" step="0.5" value="0"></div>
        <div><label for="bri">Brightness</label><input id="bri" type="range" min="70" max="140" step="1" value="100"></div>
      </div>

      <ul class="tips" id="tips"></ul>
      <div class="priv"><span aria-hidden="true">🔒</span><span>Your photo is processed in your own browser. It is never uploaded or stored. We only count visits and button clicks anonymously, with no cookies. <a href="privacy/">Privacy policy</a></span></div>
    </section>
  </div>

  <p class="lockmsg hide" id="lockmsg">Free preview: your photo has a light watermark. Remove it once to get the clean digital photo and print sheet for this document.</p>
  <div class="out hide" id="outs">
    <div class="card">
      <h2>Digital photo</h2>
      <div class="meta" id="dmeta"></div>
      <img id="dimg" alt="Your digital photo">
      <div class="acts"><button class="btn pri" id="dlink">Download photo</button><button class="btn gold hide" id="ulk1">Remove watermark</button></div>
      <p class="note">For online forms. If the button doesn't work, long-press or right-click the photo and save it.</p>
    </div>
    <div class="card">
      <h2>Print sheet (4×6 in)</h2>
      <div class="meta" id="pmeta"></div>
      <img id="pimg" alt="Print sheet with several copies of your photo">
      <div class="acts"><button class="btn pri" id="plink">Download print sheet</button><button class="btn gold hide" id="ulk2">Remove watermark</button></div>
      <p class="note">Print it as a normal 4×6 photo at any shop or kiosk, then cut along the lines.</p>
    </div>
  </div>
</main>"""

ISSUES = 'https://github.com/rajeshrana641/passport-photo/issues'


def e(s):
    return html.escape(s, quote=True)


def footer():
    links = ''.join(f'<a href="{p[0] + "/" if p[0] else ""}">{e(p[6])}</a>' for p in PAGES)
    return (f'<footer class="foot"><nav aria-label="Guides">{links}</nav>'
            f'<p><a href="privacy/">Privacy</a><a href="terms/">Terms</a><a href="{ISSUES}" rel="nofollow">Contact / report a problem</a></p>'
            '<p>Your photo is processed on your own device and never uploaded.</p></footer>')


def faqs(guide):
    """Question/answer pairs from the 'Questions' section, for FAQ structured data."""
    m = re.search(r'<h2>Questions</h2>(.*)', guide, re.S)
    if not m:
        return []
    strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
    return [(strip(q), strip(a)) for q, a in re.findall(r'<h3>(.*?)</h3>\s*<p>(.*?)</p>', m.group(1), re.S)]


def head(title, desc, url, ld, extra=''):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="{BASE}">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VisaPhotoBooth">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{URL}og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#7a1f2b">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/app.css">
{COUNTER}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{extra}</head>
"""


def tool_page(slug, doc, title, desc, h1, lede, short):
    url = URL + (slug + '/' if slug else '')
    if slug:
        guide = open(os.path.join(ROOT, 'content', slug + '.html'), encoding='utf-8').read()
    else:
        items = ''.join(f'<li><a href="{p[0]}/">{e(p[6])}</a></li>' for p in PAGES[1:])
        guide = ('<h2>Which photo do you need?</h2>\n'
                 '<p>Pick your document below for its exact rules, or choose it in the <b>Document</b> list above.</p>\n'
                 f'<ul>{items}</ul>\n'
                 '<h2>Why use this photo maker?</h2>\n<ul>\n'
                 '<li><b>Private</b> – your photo is processed on your own device and is never uploaded.</li>\n'
                 '<li><b>Correct size</b> – head height, pixels and file size (KB) set for each document.</li>\n'
                 '<li><b>Print at any shop</b> – a 4×6 inch sheet with several copies at the exact size.</li>\n'
                 '<li><b>Background removal</b> – replaced with white, cream or light grey where the rules allow it.</li>\n</ul>\n')
    graph = [{
        '@type': 'WebApplication', 'name': re.sub(r' –.*', '', title), 'url': url, 'description': desc,
        'applicationCategory': 'MultimediaApplication', 'operatingSystem': 'Any (runs in the browser)',
        'browserRequirements': 'Requires JavaScript', 'isAccessibleForFree': True,
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    }]
    if slug:
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Passport & visa photo maker', 'item': URL},
            {'@type': 'ListItem', 'position': 2, 'name': short, 'item': url}]})
    qa = faqs(guide)
    if qa:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]})
    extra = f'<script>window.DEFAULT_DOC="{doc}";</script>\n' if doc else ''
    return (head(title, desc, url, {'@context': 'https://schema.org', '@graph': graph}, extra) +
            f"""<body>
<header class="strip">
  <h1>{h1}</h1>
  <p>{lede}</p>
</header>
<div class="launch">🎉 <b>Free during launch</b> — make and download your photos at no cost.</div>

{APP}
<article class="guide">
{guide}</article>
{footer()}

<script src="seg/selfie_segmentation.js"></script>
<script src="fd/face_detection.js"></script>
<script src="assets/app.js"></script>
</body>
</html>
""")


def info_page(slug, title, desc):
    url = URL + slug + '/'
    body = open(os.path.join(ROOT, 'content', slug + '.html'), encoding='utf-8').read()
    ld = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'url': url}
    return (head(title + ' – VisaPhotoBooth', desc, url, ld) +
            f"""<body>
<header class="strip"><h1>{e(title)}</h1><p><a href="" style="color:#fff">← Back to the photo maker</a></p></header>
<article class="guide">
{body}</article>
{footer()}
</body>
</html>
""")


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(text)


def main():
    urls = []
    for p in PAGES:
        write((p[0] + '/' if p[0] else '') + 'index.html', tool_page(*p))
        urls.append(URL + (p[0] + '/' if p[0] else ''))
    for slug, title, desc in INFO:
        write(slug + '/index.html', info_page(slug, title, desc))
        urls.append(URL + slug + '/')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          ''.join(f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in urls) + '</urlset>\n')
    # Search engines only read robots.txt at the domain root. On github.io that is a separate
    # repository, so this file starts working once the site moves to its own domain.
    write('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n')
    print(f'Built {len(urls)} pages.')


if __name__ == '__main__':
    main()
