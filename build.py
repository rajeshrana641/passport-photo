#!/usr/bin/env python3
"""Builds every page of the site from one template.

Edit the shared app in assets/app.js and assets/app.css, page text in content/<slug>.html,
and the page list below. Then run:  python3 build.py
It rewrites each <slug>/index.html, the home page, sitemap.xml and robots.txt.

Moving to your own domain later? Change SITE and BASE below and run it again.
"""
import hashlib, html, json, os, re, datetime
from i18n import LANGS, UI, HUB, LANG_BAR

SITE = 'https://visaphotobooth.com'          # domain only, no trailing slash
BASE = '/'                                 # path the site lives under ('/' on your own domain)
URL = SITE + BASE
TODAY = datetime.date.today().isoformat()
RULES_CHECKED = '2026-12-06'   # change only after re-checking every document's rules against its official source
ROOT = os.path.dirname(os.path.abspath(__file__))

# slug, document preset, <title>, meta description, h1, lede, link text for the hub/footer
PAGES = [
 ('', None, 'US Passport & Visa Photo Maker – Free 2×2 Photo Online | VisaPhotoBooth',
  'Make a 2×2 inch US passport or visa photo at home, free. Get a digital photo and a 4×6 print sheet. Checked for size and head height. Your photo never leaves your device.',
  'US passport &amp; visa photo maker',
  'Correct 2×2 size and head height, plus a print sheet you can take to any pharmacy. Takes about a minute.',
  'Passport & visa photo maker'),
 ('us-passport-photo', 'us', 'US Passport Photo 2×2 Inch – Make It Free at Home',
  'Make a US passport photo (2×2 in, head 1–1 3/8 in, white background) at home. Get a digital photo and a 4×6 print sheet for any pharmacy. Free, in your browser.',
  'US passport photo maker (2×2 inch)',
  'Right size and correct head height, with no edits to your face or background (US rules forbid them), plus a 4×6 print sheet you can print at any pharmacy or photo kiosk.',
  'US passport photo (2×2 in)'),
 ('us-visa-photo', 'us', 'US Visa Photo Online Free – DS-160 Picture 600×600 px (2×2 in)',
  'Make your US visa photo or picture online free for the DS-160: square 600×600 px JPEG under 240 KB, white background, plus a 2×2 inch print. Works on phone, never uploaded.',
  'US visa photo online – free DS-160 picture maker',
  'A square JPEG under 240 KB with a white background, sized the way the DS-160 checker expects.',
  'US visa photo (DS-160)'),
 ('ds-160-photo-upload-error', 'us', 'DS-160 Photo Upload Error? Fix "Head Size" & "Illumination" Fails, Free',
  'DS-160 photo rejected or showing an X? What each error means (head size, illumination, imperfections) and a free fix: square 600×600 px JPEG under 240 KB.',
  'Fix a DS-160 photo upload error',
  'Find out why the DS-160 rejected your photo and make one that passes: square, 600×600 px, under 240 KB, head centred on white.',
  'DS-160 photo upload error fix'),
 ('uk-passport-photo', 'ukd', 'UK Passport Photo Free – Online (600×750 px) or Print 35×45 mm at Home',
  'Make a free UK passport photo: digital 600×750 px for the online application, or print passport size photos (35×45 mm) at home on a 4×6 sheet. In your browser.',
  'UK passport photo maker',
  'For the online application or a paper form. Checks your framing and background against HM Passport Office rules.',
  'UK passport photo'),
 ('ireland-passport-photo-online', 'ied', 'Irish Passport Photo Online – Free Checker & Maker (715×951 px)',
  'Irish passport photo rules and free checker: colour JPEG, at least 715×951 px, unedited, plain light background. Take it at home on your phone. Never uploaded.',
  'Irish passport photo checker &amp; maker',
  'A digital JPEG of at least 715×951 pixels for the online application, with your real background kept unedited.',
  'Irish passport photo (online)'),
 ('schengen-visa-photo', 'sch', 'Schengen Visa Photo Size 35×45 mm – Free Online Photo Maker',
  'Schengen visa photo size is 35×45 mm, face 70–80%, light background. Make yours free online for Germany, France, Italy, Switzerland and all Schengen countries.',
  'Schengen visa photo size (35×45 mm) – free online maker',
  'For Germany, France, Switzerland, Italy, Spain and every Schengen country. Right size and framing, plus a print sheet for the visa centre.',
  'Schengen visa photo (35×45 mm)'),
 ('baby-passport-photo', 'us', 'Baby Passport Photo at Home – Newborn & Infant Photo Maker, Free',
  'Take a baby or newborn passport photo at home: lay them on a white sheet, shoot from above, and get the right size for the US, UK, Schengen or India. Free.',
  'Baby &amp; newborn passport photo',
  'Lay your baby on a plain sheet, take the photo from above, and let the tool do the sizing and background.',
  'Baby passport photo'),
 ('canada-passport-photo', 'ca', 'Canadian Passport Photo Template 50×70 mm – Free Maker & Print Sheet',
  'Free Canadian passport photo template: 50×70 mm, head 31–36 mm, plain light background, laid out on a 4×6 print sheet. Your photo stays on your device.',
  'Canadian passport photo maker (50×70 mm)',
  'The larger Canadian passport size, framed correctly, with a print sheet for your photo shop.',
  'Canadian passport photo (50×70 mm)'),
 ('canada-visa-photo', 'cav', 'Canada Visitor Visa Photo (IRCC) 35×45 mm – Free Photo Maker',
  'Canada visitor visa photo size: 35×45 mm minimum, head 31–36 mm. Free print layout, original-photo guidance, and separate IRCC PR and citizenship requirements.',
  'Canada visitor visa photo (IRCC)',
  'Prepare a 35×45 mm temporary visa print layout. Keep digital photos original and check the separate PR and citizenship rules below.',
  'Canada visitor visa photo (IRCC)'),
 ('australia-passport-photo', 'au', 'Australian Passport Photo 35×45 mm – Make It Free at Home',
  'Make an Australian passport photo: 35×45 mm, head 32–36 mm, plain white or light grey background, plus a 4×6 print sheet. Free, in your browser.',
  'Australian passport photo maker',
  'Right size and head height on a plain light background, with a print sheet for any photo kiosk.',
  'Australian passport photo'),
 ('dv-lottery-photo', 'dv', 'DV Lottery Photo 600×600 px, Max 240 KB – Free Green Card Photo',
  'Make a DV lottery (green card lottery) photo free: square 600×600 px JPEG under 240 KB, head 50–69%, white background, no glasses, not edited. Never uploaded.',
  'DV lottery photo maker (green card lottery)',
  'A square 600×600 pixel JPEG under 240 KB for the Diversity Visa entry form – for you, your spouse and each child. Made on your phone, nothing uploaded.',
  'DV lottery / green card photo'),
 ('new-zealand-passport-photo', 'nz', 'New Zealand Passport Photo Online – Free 3:4 JPEG, 250 KB–5 MB',
  'Make a New Zealand passport photo for the online application: 3:4 colour JPEG, at least 900×1200 px, 250 KB–5 MB, plain light background, not edited. Free.',
  'New Zealand passport photo maker (online)',
  'A 3:4 colour JPEG between 250 KB and 5 MB, framed with space around your head, for the online passport application. Your photo stays on your device.',
  'New Zealand passport photo'),
 ('photo-with-name-and-date', 'ex', 'Photo With Name and Date Online – Free, Exact px & KB for Forms',
  'Add your name and the date of the photo below your picture for exam and job forms: white strip, black text, exact pixels and KB. Free, on your phone, nothing uploaded.',
  'Photo with name and date – free online maker',
  'Type your name and the date, set the size and KB from your notice, and get a form-ready photo with the name and date printed at the bottom.',
  'Photo with name & date'),
 ('bank-exam-photo-signature-size', 'ex', 'IBPS & Bank Exam Photo, Signature & Thumb Size – Free Resizer',
  'Bank exam uploads in one place: photo 200×230 px (20–50 KB), signature 140×60 px (10–20 KB), left thumb 240×240 px, handwritten declaration 800×400 px. Free, no upload.',
  'Bank exam photo, signature, thumb &amp; declaration size',
  'The four uploads IBPS-style bank exams ask for – photo, signature, left thumb impression and handwritten declaration – each at the right pixels and KB.',
  'Bank exam (IBPS) photo & signature'),
 ('sbi-clerk-photo-signature-size', 'ex', 'SBI Clerk & PO Photo, Signature Size 2026 – Free Resizer (KB)',
  'SBI Clerk and PO uploads: photo 200×230 px 20–50 KB, signature 140×60 px 10–20 KB, left thumb 240×240 px, declaration 800×400 px. Free, on your phone, no upload.',
  'SBI Clerk &amp; PO photo, signature, thumb &amp; declaration size',
  'All four SBI uploads at the right pixels and KB – photo, signature, left thumb impression and handwritten declaration.',
  'SBI Clerk & PO photo & signature'),
 ('ibps-rrb-photo-signature-size', 'ex', 'IBPS RRB Photo & Signature Size 2026 – 20–50 KB Photo Resizer',
  'IBPS RRB PO and Clerk uploads: photo 200×230 px 20–50 KB, signature 140×60 px 10–20 KB, thumb 240×240 px, declaration 800×400 px. Make all four free.',
  'IBPS RRB photo, signature, thumb &amp; declaration size',
  'Officer Scale I and Office Assistant uploads at the IBPS RRB sizes, as JPGs inside the KB limits.',
  'IBPS RRB photo & signature'),
 ('rbi-assistant-photo-signature-size', 'ex', 'RBI Assistant & Grade B Photo, Signature Size – Free Resizer',
  'RBI Assistant and Grade B uploads: photo 200×230 px 20–50 KB, signature 140×60 px 10–20 KB, thumb 20–50 KB, declaration 800×400 px. Free, nothing uploaded.',
  'RBI Assistant &amp; Grade B photo and signature size',
  'Photo, signature, left thumb and handwritten declaration at the sizes in RBI\'s scanning guidelines.',
  'RBI Assistant & Grade B photo & signature'),
 ('neet-photo-size', 'ex', 'NEET Photo Size 2026 – Passport, Postcard, Signature & Thumb (KB)',
  'NEET UG photo and signature size: passport and postcard photo 10–200 KB, signature 4–30 KB, thumb 10–200 KB, white background. Make each file free, nothing uploaded.',
  'NEET photo &amp; signature size – make them free',
  'Passport-size photo, signature and thumb impression at the NEET UG sizes, as JPGs inside the KB limits. Checked against the NTA bulletin.',
  'NEET photo & signature'),
 ('jee-main-photo-size', 'ex', 'JEE Main Photo Size 2026 – 10–200 KB Photo & Signature Resizer',
  'JEE Main photo size: 10–200 KB JPG, 3.5×4.5 cm, white background, 80% face. Signature 10–100 KB. Make both free in your browser, nothing uploaded.',
  'JEE Main photo &amp; signature size',
  'A white-background photo between 10 and 200 KB and a signature that passes the NTA limits – ready to upload. Free, on your phone.',
  'JEE Main photo & signature'),
 ('cuet-photo-size', 'ex', 'CUET Photo Size 2026 – Photo 10–200 KB, Signature 10–50 KB',
  'CUET UG photo and signature size: photo 10–200 KB JPG, white background, signature 10–50 KB. Resize both free, on your phone, nothing uploaded.',
  'CUET photo &amp; signature size',
  'Your CUET UG photo and signature at the NTA sizes, as JPGs inside the KB limits.',
  'CUET photo & signature'),
 ('upsc-photo-signature-size', 'ex', 'UPSC Photo & Signature Size 2026 – Photo 20–200 KB, Triple Signature',
  'UPSC photo size 20–200 KB JPG with face 75% of the photo; signature written three times in one image, 20–100 KB. Make both free, nothing uploaded.',
  'UPSC photo &amp; signature size',
  'The upsconline photo (20–200 KB) and the triple signature image (20–100 KB), made on your phone. Use a recent photo – UPSC matches it with a live photo.',
  'UPSC photo & signature'),
 ('ctet-photo-signature-size', 'ex', 'CTET Photo & Signature Size 2026 – 10–100 KB Photo, 3–30 KB Signature',
  'CTET photo size 3.5×4.5 cm, 10–100 KB JPG; signature 3.5×1.5 cm, 3–30 KB. Make both free in your browser, nothing uploaded.',
  'CTET photo &amp; signature size',
  'Your CTET photo and signature at the CBSE sizes, as JPGs inside the KB limits.',
  'CTET photo & signature'),
 ('gate-photo-signature-size', 'ex', 'GATE Photo & Signature Size – 50–200 KB Photo, 50–150 KB Signature',
  'GATE and JAM photo 240×320 to 480×640 px, 50–200 KB; signature 280×80 to 560×160 px, 50–150 KB. Make both free – the tool keeps files above the minimum.',
  'GATE &amp; JAM photo and signature size',
  'GATE and JAM reject files that are too small. These tools make the photo and signature at the right pixels and above the 50 KB minimum.',
  'GATE photo & signature'),
 ('passport-size-photo', 'in', 'Passport Size Photo Maker Online Free – 3.5×4.5 cm, 4×6 & A4 Sheet',
  'Make a passport size photo online free: 3.5×4.5 cm (35×45 mm), white background, right KB for forms. Print 6+ copies on a 4×6 photo or a full A4 sheet at home. No upload.',
  'Passport size photo maker – 3.5×4.5 cm, free',
  'White background, the standard 3.5×4.5 cm size, and a sheet of copies to print on 4×6 photo paper or A4. Takes about a minute on your phone.',
  'Passport size photo (3.5×4.5 cm)'),
 ('india-passport-photo', 'in', 'Indian Passport Photo Size 2026 – 630×810 px Under 250 KB, Free',
  'New Indian passport photo rules: 35×45 mm, exactly 630×810 px JPEG under 250 KB, white background, face 80–85%. Make yours free – it never leaves your phone.',
  'Indian passport photo maker (2026 rules)',
  'Exactly 630×810 pixels, under 250 KB, white background – the format the Passport Seva portal checks. Plus a 35×45 mm print sheet.',
  'Indian passport photo'),
 ('passport-seva-photo-upload', 'in', 'Passport Seva Photo Upload Not Working? Make a 630×810 px Photo',
  'Passport Seva photo upload not working or rejected? Make a JPEG of exactly 630×810 px, under 250 KB, white background, free. Only 12 upload tries.',
  'Fix a Passport Seva photo upload error',
  'Make the exact 630×810 px, under-250 KB photo the portal checks for – in a minute, before you use up your upload attempts.',
  'Passport Seva photo upload fix'),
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
  'Resize your photo for SSC, UPSC, bank, railway and other exam or job forms. Enter the pixels and KB limit from the notice and upload first time. Free.',
  'Exam &amp; job form photo resizer',
  'Enter the size and KB limit from your form notice. Get a photo that uploads first time – free, and it never leaves your phone.',
  'Exam / job form photo resizer'),
 ('dl-pan-photo-resize', 'ex', 'Driving Licence & PAN Card Photo Resize – Fix Upload Errors',
  "Resize your photo for the Sarathi driving licence or PAN card (Protean / UTIITSL) upload. Enter the size and KB the portal asks for and fix 'file size' errors.",
  'Driving licence &amp; PAN photo resize',
  'Fix “file size should be between…” and “invalid dimensions” errors on the Sarathi (DL) and PAN portals. Free, and your photo stays on your phone.',
  'DL & PAN photo resize'),
]

# ---- Monetisation switches (owner fills these in; empty = nothing is shown) ----
# Google AdSense publisher ID, e.g. 'ca-pub-1234567890123456'. When set: the AdSense script (Auto ads) loads on guide,
# info and everyday-tool pages (never on photo-maker pages), ads.txt is written, and the privacy page gains an ads section.
ADSENSE_CLIENT = ''
# Affiliate links (full tracking URLs from the partner's dashboard). Shown only when set, always labelled.
AFF = {
    'esim': '',     # e.g. Airalo via Impact – shown on the visa application kit
}
AD_PRIVACY = ('<h2>Advertising</h2>\n<p>Some pages show ads from Google AdSense. Google and its partners may use cookies to show ads '
              'based on your visits to this and other websites. You can turn off personalised ads in '
              '<a href="https://adssettings.google.com/" rel="nofollow">Google Ads Settings</a>, and read '
              '<a href="https://policies.google.com/technologies/partner-sites" rel="nofollow">how Google uses information from sites that use its services</a>. '
              'Ads never see your photos or documents – those stay on your device.</p>')


def adsense_tag():
    if not ADSENSE_CLIENT:
        return ''
    return (f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADSENSE_CLIENT}" '
            'crossorigin="anonymous"></script>\n')


def aff_kit():
    if not AFF.get('esim'):
        return ''
    return ('<aside class="herolink" aria-label="Recommended for your trip"><b>Got your visa?</b> Avoid roaming charges with a travel eSIM – '
            f'<a href="{AFF["esim"]}" rel="sponsored nofollow noopener" target="_blank">see eSIM data plans for your destination →</a>'
            ' <span class="note">(affiliate link – we may earn a small commission at no cost to you)</span></aside>\n')


INFO = [  # simple text pages: slug, title, description
 ('passport-photo-template', 'Passport Photo Template – Printable 4×6 for UK, Australia, Canada, US',
  'Free printable passport photo template from your own photo: 4×6 inch sheet with cut lines at the exact size for UK, Australian, Canadian, US, Schengen and Indian photos.'),
 ('passport-photo-size-by-country', 'Passport & Visa Photo Size by Country (2026)',
  'Every passport and visa photo size in one table: print size in mm, digital pixels, file size in KB, face size and background, each linked to the official source.'),
 ('visa-document-checklist', 'Visa Document Checklist – Schengen & US Visitor Visa',
  'Tick-box document checklist for a Schengen tourist visa from India and a US B1/B2 visitor visa, from the official lists, with tools for the photo and scans.'),
 ('passport-photo-rejected', 'Passport or Visa Photo Rejected? Find the Reason and Fix It',
  'Paste your photo upload error and get the reason and fix: file size, dimensions, head size, lighting, background or format. DS-160, Passport Seva, UK, OCI and more.'),
 ('visa-application-kit', 'Visa Application Kit – Every Step for Schengen, UK, US & Canada Visas',
  'Your visitor visa application step by step: photo, insurance, cover letter, itinerary, bank statements and checklist for Schengen, UK, US and Canada – with a free tool for each step.'),
 ('all-tools', 'All Photo, PDF & Visa Tools',
  'Every free tool on VisaPhotoBooth in one list: passport and visa photos by country, PDF and image tools, visa letters and checklists. Files stay on your device.'),
 ('about', 'About VisaPhotoBooth', 'Who runs VisaPhotoBooth, where our photo and visa rules come from, why your files are never uploaded, and how the free site is paid for.'),
 ('add-to-your-site', 'Add a Free Passport Photo Tool to Your Website',
  'Copy-paste button or card that sends your visitors to a free passport photo maker and file tools. For visa agents, travel blogs, schools and cyber cafés.'),
 ('for-visa-agents', 'Your Own Visa Photo & Document Page for Clients',
  'For visa and travel agents in India: a client page with your agency name, logo and WhatsApp button. Visa photo tools and checklists. ₹4,999 a year or ₹2,999 for 3 months.'),
 ('privacy', 'Privacy Policy', 'How the passport photo maker handles your photo and data: photos are processed on your device and never uploaded.'),
 ('terms', 'Terms of Use', 'Terms of use for the free passport and visa photo maker.'),
 ('contact', 'Contact Us', 'Contact VisaPhotoBooth: email us about a photo that was rejected, a size that has changed, a bug, or an idea for a new free tool.'),
 ('us-visa-wait-times', None, None),  # title/description filled from data/us-visa-wait-times.json (see WAIT below)
 ('why-no-upload', 'Why Your Files Never Leave Your Device',
  'How VisaPhotoBooth processes photos and documents inside your browser, why uploading ID documents to online converters is risky, and how to check it yourself.'),
]

# ---------- US visa wait times (data/us-visa-wait-times*.json, made by tools_dev/wait_times.py) ----------
def _load_wait():
    try:
        d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'us-visa-wait-times.json'), encoding='utf-8'))
        h = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'us-visa-wait-times-history.json'), encoding='utf-8'))
        return d, h
    except Exception:
        return None, {}
WAIT, WAIT_HIST = _load_wait()
if WAIT:
    _wd = datetime.date.fromisoformat(WAIT['updated'])
    WAIT_MONTH = _wd.strftime('%B %Y')
    _wn = {r['post'].split(' (')[0]: r['b1b2_next'] for r in WAIT['posts'] if r['country'] == 'India' and r['b1b2_next'] is not None}
    _wlo, _whi = (min(_wn, key=_wn.get), max(_wn, key=_wn.get)) if _wn else ('', '')
    _wtop = f'{_whi.replace("New ", "")} {_wn[_whi]:g}, {_wlo.replace("New ", "")} {_wn[_wlo]:g}' if _wn and _wn[_wlo] >= 0.5 and _wn[_whi] > _wn[_wlo] else ''
    INFO = [(sl, f'US Visa Wait Time India ({_wd.strftime("%b %Y")})' + (f': {_wtop} Months' if _wtop else ' & Every US Embassy'),
             f'B1/B2, F1 and H-1B interview waits in Delhi, Mumbai, Chennai, Hyderabad, Kolkata and every US embassy, from the {_wd.day} {_wd.strftime("%b %Y")} official table.')
            if sl == 'us-visa-wait-times' else (sl, t, d) for sl, t, d in INFO]
else:
    INFO = [x for x in INFO if x[0] != 'us-visa-wait-times']
WAIT_COLS = [('b1b2_next', 'Visitor (B1/B2) next appointment'), ('b1b2_avg', 'Visitor (B1/B2) average wait'),
             ('fmj', 'Student (F, M, J)'), ('hlopq', 'Work (H, L, O, P, Q)'), ('cd', 'Crew & transit (C, D)')]


def wait_fmt(v):
    if v is None:
        return '<span class="meta">not reported</span>'
    if v < 0.5:
        return 'under 2 weeks'
    return f'{v:g} month' + ('' if v == 1 else 's')


def wait_prev():
    """The snapshot before the newest one, if any, as {post: [values in tools_dev COLS order]}."""
    keys = sorted(WAIT_HIST)
    return WAIT_HIST[keys[-2]] if len(keys) > 1 else None


def wait_change(post):
    prev = wait_prev()
    if not prev or post not in prev:
        return ''
    old, new = prev[post][1], next(r['b1b2_next'] for r in WAIT['posts'] if r['post'] == post)
    if old is None or new is None or old == new:
        return 'no change' if old == new and old is not None else ''
    return ('▼ ' if new < old else '▲ ') + f'{abs(new - old):g} mo'


def wait_story():
    """What moved since the previous State Department table: India in words, then the largest moves worldwide."""
    prev = wait_prev()
    if not prev:
        return ''
    keys = sorted(WAIT_HIST)
    d0 = datetime.date.fromisoformat(keys[-2]); d1 = datetime.date.fromisoformat(keys[-1])
    day = lambda d: f'{d.day} {d.strftime("%B %Y")}'
    short = lambda p: p.split(' (')[0]
    t = lambda v: 'under 2 weeks' if v < 0.5 else f'{v:g} month' + ('' if v == 1 else 's')
    mv = [(r['post'], r['country'], prev[r['post']][1], r['b1b2_next']) for r in WAIT['posts']
          if r['post'] in prev and prev[r['post']][1] is not None and r['b1b2_next'] is not None]
    items = ''
    for r in sorted((x for x in mv if x[1] == 'India'), key=lambda x: x[3] - x[2]):
        word = 'shorter' if r[3] < r[2] else 'longer' if r[3] > r[2] else 'no change'
        items += f'<li><b>{e(short(r[0]))}:</b> ' + (f'{t(r[2])} → {t(r[3])} ({word})' if r[2] != r[3] else f'{t(r[3])} (no change)') + '</li>'
    row = lambda r: f'<li>{e(short(r[0]))}{', ' + e(r[1]) if r[1] and r[1] != short(r[0]) else ''}: {t(r[2])} → {t(r[3])}</li>'
    down = [r for r in sorted(mv, key=lambda x: (x[3] - x[2], x[0])) if r[3] - r[2] <= -1][:5]
    up = [r for r in sorted(mv, key=lambda x: (x[2] - x[3], x[0])) if r[3] - r[2] >= 1][:5]
    out = f'<h2 id="changes">What changed between {day(d0)} and {day(d1)}</h2><p>Next available visitor (B1/B2) interview in India:</p><ul>{items}</ul>'
    ind = sorted((x for x in mv if x[1] == 'India'), key=lambda x: x[3])
    if ind:
        import urllib.parse
        msg = (f'US visitor visa (B1/B2) interview wait in India, official figures of {day(d1)}: ' +
               ', '.join(f'{short(r[0])} {t(r[3])}' for r in ind) + f'. All cities and visa types: {URL}us-visa-wait-times/')
        out += f'<p><a class="btn sec" href="https://wa.me/?text={urllib.parse.quote(msg)}" target="_blank" rel="noopener">Share these on WhatsApp</a></p>'
    if down:
        out += f'<h3>Among the largest falls worldwide</h3><ul>{"".join(map(row, down))}</ul>'
    if up:
        out += f'<h3>Among the largest rises worldwide</h3><ul>{"".join(map(row, up))}</ul>'
    return out + ('<p class="note">Worked out by VisaPhotoBooth from the two State Department tables. Journalists and bloggers are welcome to reuse '
                  'these figures with a link to this page. An estimate can move a lot in a month when an embassy opens or fills interview slots.</p>')


def wait_html(body):
    india = sorted([r for r in WAIT['posts'] if r['country'] == 'India'], key=lambda r: (r['b1b2_next'] is None, r['b1b2_next'] or 0))
    short = lambda p: p.split(' (')[0]
    prev = wait_prev()
    head = ''.join(f'<th>{e(n)}</th>' for _, n in WAIT_COLS) + ('<th>Visitor change since last month</th>' if prev else '')
    rows = ''.join(f'<tr><td><b>{e(short(r["post"]))}</b></td>' + ''.join(f'<td style="white-space:nowrap">{wait_fmt(r[k])}</td>' for k, _ in WAIT_COLS) +
                   (f'<td>{wait_change(r["post"])}</td>' if prev else '') + '</tr>' for r in india)
    t_in = f'<div class="tablewrap" tabindex="0" role="region" aria-label="US visa wait times in India"><table class="ref"><thead><tr><th>City</th>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
    vis = [r for r in india if r['b1b2_next'] is not None]
    if vis:
        best, worst = vis[0], vis[-1]
        lead = (f'For a visitor (B1/B2) visa, <b>{e(short(best["post"]))}</b> had the shortest wait for the next interview ({wait_fmt(best["b1b2_next"])}) '
                f'and <b>{e(short(worst["post"]))}</b> the longest ({wait_fmt(worst["b1b2_next"])}). Student visa (F-1) interviews were much sooner at every Indian post.')
        if not all(r['fmj'] is not None and r['fmj'] < min(x['b1b2_next'] for x in vis) for r in india):
            lead = lead.rsplit(' Student', 1)[0]
    else:
        lead = 'The State Department did not report visitor visa wait times for India this month.'
    allrows = ''.join(
        f'<tr data-q="{e((r["post"] + " " + r["country"]).lower())}"><td>{e(r["post"])}</td><td>{e(r["country"])}</td>' +
        ''.join(f'<td style="white-space:nowrap">{wait_fmt(r[k])}</td>' for k, _ in WAIT_COLS) + '</tr>' for r in sorted(WAIT['posts'], key=lambda r: r['post']))
    t_all = (f'<div class="tablewrap" tabindex="0" role="region" aria-label="US visa wait times at every embassy"><table class="ref" id="wtall"><thead><tr><th>City</th><th>Country</th>' +
             ''.join(f'<th>{e(n)}</th>' for _, n in WAIT_COLS) + f'</tr></thead><tbody>{allrows}</tbody></table></div>')
    upd = datetime.date.fromisoformat(WAIT['updated'])
    return (body.replace('{WAIT_UPDATED}', f'{upd.day} {upd.strftime("%B %Y")}').replace('{WAIT_INDIA_LEAD}', lead)
                .replace('{WAIT_STORY}', wait_story()).replace('{WAIT_INDIA}', t_in).replace('{WAIT_ALL}', t_all))


# Everyday tools: slug, tool, preset, <title>, meta description, h1, lede, link text, related slugs
TOOLS = [
 ('compress-image', 'compress', {}, 'Compress Image to Exact KB – Free, Private, No Upload',
  'Shrink JPG, PNG, WebP or HEIC photos to an exact size in KB: 20, 50, 100, 200 KB or your own. Batch and ZIP download. Files never leave your device.',
  'Compress images to an exact size in KB',
  'Pick a target like 50 KB or 200 KB and get a file that is just under it – one photo or a whole batch. Nothing is uploaded.',
  'Compress image (any KB)', ['compress-image-to-50kb', 'photos-to-pdf', 'heic-to-jpg', 'watermark-id-copy']),
 ('compress-image-to-20kb', 'compress', {'kb': 20}, 'Compress Image to 20 KB – JPG Under 20 KB, Free & Private',
  'Make a JPG under 20 KB for signature uploads, exam and government forms. Keeps it as sharp as 20 KB allows. Free, works offline, files never leave your device.',
  'Compress an image to 20 KB',
  'For signatures, thumbnails and forms with a tight 10–20 KB limit. The result is always under 20 KB.',
  'Compress to 20 KB', ['compress-image-to-50kb', 'exam-form-photo-resizer', 'compress-image']),
 ('compress-image-to-50kb', 'compress', {'kb': 50}, 'Compress Photo to 50 KB for Exam Forms – JPG, Free & Private',
  'Compress a passport-size photo to under 50 KB for job or exam forms. Set maximum pixels, choose JPG, and check the result. Free; no uploads.',
  'Compress a JPG photo to 50 KB',
  'Choose a photo for an exam or job application. The 50 KB limit is preset. Check the final size before submitting.',
  'Compress to 50 KB', ['compress-image-to-100kb', 'compress-image-to-20kb', 'us-visa-photo']),
 ('compress-image-to-100kb', 'compress', {'kb': 100}, 'Compress Image to 100 KB – JPG Under 100 KB, Free & Private',
  'Get a JPG under 100 KB for visa, school, rental and benefits portals. Batch several photos and download a ZIP. Runs in your browser, nothing is uploaded.',
  'Compress an image to 100 KB',
  'Enough for a clear photo or a readable scan of a card. Drop several files and download them together.',
  'Compress to 100 KB', ['compress-image-to-200kb', 'compress-image-to-50kb', 'photos-to-pdf']),
 ('compress-image-to-200kb', 'compress', {'kb': 200}, 'Compress Image to 200 KB – Shrink Photos for Email & Forms',
  'Shrink large phone photos to under 200 KB for email attachments, insurance claims, landlord and HR forms. Sharp results, batch ZIP. Files never leave your device.',
  'Compress a photo to 200 KB',
  'Turns 3–10 MB phone photos into sharp 200 KB files that any email or upload form accepts.',
  'Compress to 200 KB', ['jpg-to-pdf-under-200kb', 'compress-image-to-100kb', 'compress-image']),
 ('heic-to-jpg', 'compress', {'kb': 0, 'fmt': 'image/jpeg'}, 'HEIC to JPG Converter – Free, Batch, No Upload',
  'Convert iPhone HEIC photos to JPG in your browser. Batch convert, download a ZIP, and remove GPS location data. Free, private, files never leave your device.',
  'HEIC to JPG converter',
  'Turn iPhone HEIC photos into JPGs that every website and PC opens. Location data is removed as a bonus.',
  'HEIC to JPG', ['compress-image', 'photos-to-pdf', 'watermark-id-copy']),
 ('jpg-to-pdf', 'pdf', {}, 'JPG to PDF Converter – Free, Any Number of Photos, No Upload',
  'Convert JPG, PNG or phone photos to one PDF free: reorder pages, A4 or Letter, optional size limit in KB. No sign-up, no watermark, works on phone. Nothing is uploaded.',
  'JPG to PDF converter',
  'Add your photos or scans, put them in order and download one PDF. Free, with no watermark – and the files never leave your device.',
  'JPG to PDF', ['jpg-to-pdf-under-200kb', 'compress-pdf', 'merge-pdf', 'pdf-to-jpg']),
 ('pdf-to-jpg', 'pdfjpg', {}, 'PDF to JPG Converter – Free, Every Page as an Image, No Upload',
  'Convert PDF pages to JPG or PNG images free: choose quality (dpi), pages and an optional KB limit; download one image or a ZIP. Works on phone, nothing is uploaded.',
  'PDF to JPG converter',
  'Turn each page of a PDF into a sharp JPG – for WhatsApp, forms that want an image, or slides. Your PDF stays on your device.',
  'PDF to JPG', ['jpg-to-pdf', 'compress-image', 'pdf-to-word', 'split-pdf']),
 ('resize-image', 'compress', {'kb': 0}, 'Resize Image – Change Photo Size in Pixels & KB, Free, No Upload',
  'Resize an image to a maximum width and height in pixels, and to a file size in KB if you need one. JPG, PNG, WebP, HEIC. Batch and ZIP. Free, private, nothing uploaded.',
  'Resize an image (pixels and KB)',
  'Type the width or height you need – and a KB limit if the form has one. The picture keeps its shape, and nothing is uploaded.',
  'Resize image', ['compress-image', 'exam-form-photo-resizer', 'image-upscaler', 'compress-image-to-50kb']),
 ('png-to-jpg', 'compress', {'kb': 0, 'fmt': 'image/jpeg'}, 'PNG to JPG Converter – Free, Batch, No Upload',
  'Convert PNG images to JPG free: smaller files that every form accepts, transparent areas turned white. Batch convert and download a ZIP. Nothing is uploaded.',
  'PNG to JPG converter',
  'Turn PNG screenshots and images into JPGs – smaller, and accepted by every upload form. Transparent parts become white.',
  'PNG to JPG', ['jpg-to-png', 'webp-to-jpg', 'compress-image']),
 ('webp-to-jpg', 'compress', {'kb': 0, 'fmt': 'image/jpeg'}, 'WebP to JPG Converter – Free, Batch, No Upload',
  'Convert WebP images saved from websites into JPG files that open everywhere and upload to any form. Batch and ZIP download. Free, nothing is uploaded.',
  'WebP to JPG converter',
  'Saved an image from a website and it came out as .webp? Turn it into a normal JPG in a second.',
  'WebP to JPG', ['webp-to-png', 'png-to-jpg', 'compress-image']),
 ('jpg-to-png', 'compress', {'kb': 0, 'fmt': 'image/png'}, 'JPG to PNG Converter – Free, Batch, No Upload',
  'Convert JPG photos to PNG free – lossless files for editing, design tools and forms that ask for PNG. Batch convert, ZIP download, nothing uploaded.',
  'JPG to PNG converter',
  'Get a PNG copy of any JPG or phone photo – for forms, editing apps or design tools that ask for PNG.',
  'JPG to PNG', ['png-to-jpg', 'remove-background', 'webp-to-png']),
 ('webp-to-png', 'compress', {'kb': 0, 'fmt': 'image/png'}, 'WebP to PNG Converter – Free, Keeps Transparency, No Upload',
  'Convert WebP images to PNG free and keep transparent backgrounds. Batch convert and download a ZIP. Works on phone; nothing is uploaded.',
  'WebP to PNG converter',
  'Turn .webp images into PNGs that keep their transparent background and open in every app.',
  'WebP to PNG', ['webp-to-jpg', 'jpg-to-png', 'remove-background']),
 ('photos-to-pdf', 'pdf', {}, 'Photos to PDF – Combine JPGs & Scans Into One PDF, Free',
  'Turn photos of documents into one PDF: reorder pages, rotate, A4 or US Letter, black-and-white scan look, and an optional size limit like 500 KB. No upload.',
  'Photos &amp; scans to one PDF',
  'Snap your pages with the phone camera, put them in order and get a clean PDF – under a size limit if the form has one.',
  'Photos to PDF', ['jpg-to-pdf-under-200kb', 'watermark-id-copy', 'compress-image']),
 ('jpg-to-pdf-under-200kb', 'pdf', {'kb': 200}, 'JPG to PDF Under 200 KB – Image & Photo to PDF Less Than 200KB',
  'Convert JPG, image or photo to PDF less than 200 KB (or 150–200 KB) for upload forms. Free, no sign-up, no watermark, works on your phone. Nothing is uploaded.',
  'JPG to PDF under 200 KB',
  'For upload forms that reject anything over 200 KB. Add your pages and the PDF is squeezed to fit.',
  'JPG to PDF under 200 KB', ['photos-to-pdf', 'compress-image-to-200kb', 'watermark-id-copy']),
 ('watermark-id-copy', 'watermark', {}, 'Watermark Your ID Copy – "For KYC Only" Stamp, Free & Private',
  'Add a repeated "For XYZ only – date" watermark across a copy of your passport, licence or ID before you send it, so it cannot be reused. Image or PDF. No upload.',
  'Watermark a copy of your ID',
  'Stamp who the copy is for and the date across the whole image, so it is useless to anyone else. Takes 30 seconds.',
  'Watermark ID copy', ['photos-to-pdf', 'compress-image', 'why-no-upload']),
]
TOOLS += [
 ('redact-document', 'redact', {}, 'Redact or Blur a Document – Black Out ID Numbers, Free & Private',
  'Black out or pixelate ID numbers, addresses, signatures and faces on a photo or scan before you send it. Nothing stays hidden underneath. No upload.',
  'Redact a document or photo',
  'Drag across what should stay private – account numbers, your address, a face. The saved copy has those parts truly removed.',
  'Redact / blur document', ['watermark-id-copy', 'photos-to-pdf', 'why-no-upload']),
 ('transparent-signature', 'signature', {}, 'Transparent Signature – Remove Background & Resize for Forms, Free',
  'Turn a photo of your signature into a transparent PNG, or a white JPG at the exact pixels and KB a form asks for (e.g. 140×60 px, 10–20 KB). No upload.',
  'Make your signature transparent',
  'Sign on white paper, take a photo, and get a clean signature to paste into documents – or resized for an upload form.',
  'Transparent signature', ['photos-to-pdf', 'compress-image-to-20kb', 'exam-form-photo-resizer']),
 ('ssc-signature-size', 'signature', {'fw': 140, 'fh': 60, 'kmin': 10, 'kmax': 20}, 'SSC Signature Size 2026 – 10–20 KB, 140×60 px (CGL, CHSL) – Free Resizer',
  'SSC CGL and CHSL signature size: 10–20 KB JPG, 140×60 px, black or blue ink. The photo is taken live on the portal. Make your signature free, nothing uploaded.',
  'SSC signature size – 10 to 20 KB',
  'SSC takes your photo live with the camera – the file you upload is your signature. Sign on white paper, take a photo, and get a clean 10–20 KB JPG.',
  'SSC signature (CGL, CHSL)', ['upsc-photo-signature-size', 'rrb-ntpc-signature-size', 'bank-exam-photo-signature-size', 'age-calculator']),
 ('rrb-ntpc-signature-size', 'signature', {'fw': 420, 'fh': 180, 'kmin': 30, 'kmax': 49}, 'RRB NTPC Signature Size 2026 – 30–49 KB Signature Resizer, Free',
  'RRB NTPC signature size: 30–49 KB JPG, at least 140×60 px, black ink. The photo is captured live. Make a signature that meets the 30 KB minimum, free, nothing uploaded.',
  'RRB NTPC signature size – 30 to 49 KB',
  'Railway forms now capture your photo live, and want a signature of at least 30 KB – more than most scans. This makes a clean signature JPG between 30 and 49 KB.',
  'RRB NTPC signature', ['ssc-signature-size', 'upsc-photo-signature-size', 'age-calculator', 'jpg-to-pdf-under-200kb']),
]
TOOLS += [
 ('passport-photo-checker', 'checker', {}, 'Passport Photo Checker – Free Online Check (US, UK, Irish, Baby)',
  'Check your passport photo online free: size, KB, head size and background, before you upload. US, UK, Irish, Indian, Canada and baby photos. Never uploaded.',
  'Free passport photo checker – check your photo online',
  'Upload the photo you already have and see what would get it rejected – before the portal or the officer does.',
  'Photo checker', ['passport-photo-size-by-country', 'passport-seva-photo-upload', 'us-visa-photo']),
]
TOOLS += [
 ('compress-pdf', 'compresspdf', {}, 'Compress PDF to 100 KB, 200 KB or Any Size – Free Online, No Upload',
  'Compress PDF to 100 KB, 200 KB, 1 MB or a custom limit. Check file size and readability. Free browser-based PDF compressor with no uploads.',
  'Compress a PDF to an exact size in KB',
  'Pick the limit from your form, drop the PDF, and check the result before uploading. Nothing is uploaded.',
  'Compress PDF (any KB)', ['compress-pdf-to-200kb', 'jpg-to-pdf-under-200kb', 'photos-to-pdf', 'passport-seva-document-upload']),
 ('compress-pdf-to-100kb', 'compresspdf', {'kb': 100}, 'Compress PDF to 100 KB – Free, Private, No Upload',
  'Get a PDF under 100 KB for exam, scholarship and government portals with a strict limit. Greyscale option for scans. Your file never leaves your device.',
  'Compress a PDF to 100 KB',
  'For portals that reject anything over 100 KB – certificates, caste and income proofs, ID scans.',
  'Compress PDF to 100 KB', ['compress-pdf-to-200kb', 'compress-pdf', 'jpg-to-pdf-under-200kb']),
 ('compress-pdf-to-200kb', 'compresspdf', {'kb': 200}, 'Compress PDF to 200 KB – Free, Private, No Upload',
  'Reduce a PDF to under 200 KB for job, exam and visa portals. Choose greyscale for text scans to keep them readable. Runs in your browser, nothing is uploaded.',
  'Compress a PDF to 200 KB',
  'The most common upload limit on application portals. Drop the PDF and get a file just under 200 KB.',
  'Compress PDF to 200 KB', ['compress-pdf-to-100kb', 'compress-pdf-to-1mb', 'compress-pdf']),
 ('compress-pdf-to-1mb', 'compresspdf', {'kb': 1000}, 'Compress PDF to 1 MB – Free, Private, No Upload',
  'Compress a PDF to under 1 MB (1000 KB) for online forms. Check the final size before downloading. Free, with no upload or sign-up.',
  'Compress a PDF to 1 MB',
  'Select your PDF. The limit is set to 1000 KB. Check that small text is still readable.',
  'Compress PDF to 1 MB', ['compress-pdf-to-200kb', 'passport-seva-document-upload', 'compress-pdf']),
]
TOOLS += [
 ('sign-pdf', 'signpdf', {}, 'Sign a PDF Free – Draw Your Signature, No Upload, No Account',
  'Sign a PDF in your browser: draw your signature or use a photo of it, add the date and place it on any page. Text stays intact, and nothing is uploaded.',
  'Sign a PDF',
  'Draw your signature or use a photo of it, put it on the page, add the date – and download the signed PDF. No account, no upload.',
  'Sign a PDF', ['transparent-signature', 'photos-to-pdf', 'watermark-id-copy']),
 ('passport-seva-document-upload', 'pdf', {'kb': 1000}, 'Passport Documents to PDF Under 1 MB – For Passport Seva Upload, Free',
  'Combine photos or scans of your old passport, address proof and other papers into one PDF under 1 MB for the Passport Seva upload. Free, and nothing is uploaded.',
  'Passport documents to one PDF under 1 MB',
  'For Indian passport applications from abroad: put each document into one PDF that fits the 1 MB upload limit.',
  'Passport documents PDF (under 1 MB)', ['passport-seva-photo-upload', 'india-passport-photo', 'watermark-id-copy']),
]
TOOLS += [
 ('visa-cover-letter', 'letters', {'doc': 'cover', 'dest': 'sch'}, 'Visa Cover Letter Generator – Free PDF for Schengen & UK',
  'Make a visa cover letter in 2 minutes: trip, dates, job and who pays, worded for the embassy. Checks which Schengen embassy to apply to. PDF or Word, free.',
  'Visa cover letter generator',
  'Answer a few questions and get a clear, signed-ready cover letter for your Schengen, UK or other visitor visa. Free, and nothing is uploaded.',
  'Visa cover letter', ['schengen-travel-itinerary', 'leave-letter-for-visa', 'visa-document-checklist']),
 ('schengen-travel-itinerary', 'letters', {'doc': 'itin', 'dest': 'sch'}, 'Travel Itinerary for Schengen Visa – Samples & Free PDF',
  'See two sample Schengen visa itineraries, then make your own day-by-day PDF. Checks for missing nights, the 90/180-day limit and which embassy to use. Free.',
  'Travel itinerary for a Schengen visa',
  'Add your stops and get a clean day-by-day itinerary the embassy can read in a minute – matched to your dates and hotels.',
  'Schengen travel itinerary', ['visa-cover-letter', 'schengen-visa-photo', 'visa-document-checklist']),
 ('leave-letter-for-visa', 'letters', {'doc': 'leave', 'dest': 'sch'}, 'Leave Approval Letter for Visa – Sanction Letter in Word & PDF',
  'Free leave approval / leave sanction letter and NOC from employer for your visa: fill in dates and designation, download in Word (.docx) for letterhead, or PDF.',
  'Leave letter / NOC for a visa – in Word &amp; PDF',
  'Prepare the leave sanction letter for your HR to print on the company letterhead, sign and stamp. Takes two minutes.',
  'Leave letter / NOC for visa', ['visa-cover-letter', 'sign-pdf', 'compress-pdf-to-1mb']),
 ('sponsorship-letter-for-visa', 'letters', {'doc': 'sponsor', 'dest': 'sch'}, 'Sponsorship Letter for Schengen & Tourist Visa – Samples, PDF',
  'Sponsorship letter samples for a parent, spouse or host, plus a free generator (Word or PDF). See which Schengen countries want an official form instead.',
  'Sponsorship letter for a visa',
  'When a parent, relative or friend pays for your trip, they sign this letter and add their bank statements.',
  'Sponsorship letter for visa', ['visa-cover-letter', 'schengen-travel-itinerary', 'photos-to-pdf']),
]
TOOLS += [
 ('schengen-travel-insurance', 'inscheck', {}, 'Schengen Travel Insurance Checker – €30,000 Rule & Approved Indian Insurers',
  'Check your Schengen visa travel insurance before you apply: €30,000 medical cover, all Schengen countries, every day of your trip, and – from India – the approved insurer list and age bands. Free.',
  'Schengen travel insurance checker',
  'Type in your trip and policy details and see if your insurance meets the Schengen visa rules – including, for India, whether your insurer and plan are on the consulates\' approved list for your age.',
  'Schengen insurance checker', ['visa-document-checklist', 'visa-cover-letter', 'schengen-travel-itinerary', 'schengen-visa-photo']),
 ('scam-message-checker', 'scam', {}, 'Is This Message a Scam? Free Scam Checker – SMS, WhatsApp (Hindi & English)',
  'Upload a screenshot or paste a suspicious SMS, WhatsApp message or email to see the warning signs: fake KYC, digital arrest, task jobs, UPI PIN tricks, fake links. Free.',
  'Is this message a scam?',
  'Upload a screenshot or paste the SMS, WhatsApp message or email you got. See the warning signs in plain words, check its links, and warn your family in one tap. Nothing is uploaded.',
  'Scam message checker', ['redact-document', 'watermark-id-copy', 'why-no-upload']),
]
TOOLS += [
 ('image-upscaler', 'upscale', {}, 'AI Image Upscaler Free – Enhance & Unblur Photos 2× or 4×, No Upload',
  'Make small or blurry photos bigger and sharper with AI: upscale 2× or 4× up to 4096 px. Free, no sign-up, no watermark, works on phone. Your photo never leaves your device.',
  'AI image upscaler – make photos bigger and sharper',
  'Turn a small, blurry or old photo into a larger, sharper one – 2× or 4×, free and without a watermark. The AI runs on your device; nothing is uploaded.',
  'Image upscaler (2×/4×)', ['remove-background', 'compress-image', 'heic-to-jpg', 'passport-photo-checker']),
 ('pdf-to-word', 'pdfword', {}, 'PDF to Word Converter Free – Editable DOCX, No Upload, No Email',
  'Convert PDF to an editable Word file (.docx) free: headings, paragraphs, bold text and scanned pages (English & Hindi). No sign-up, no email, and your PDF never leaves your device.',
  'PDF to Word converter – free, editable DOCX',
  'Turn a PDF into a Word document you can edit – in Word, Google Docs or WPS. Scanned pages are read too. Your file stays on your device.',
  'PDF to Word', ['compress-pdf', 'merge-pdf', 'image-to-text', 'sign-pdf']),
 ('qr-code-generator', 'qr', {}, 'Free QR Code Generator – Never Expires: Link, UPI, Wi-Fi, WhatsApp',
  'Make a free QR code that never expires: website link, UPI payment, Wi-Fi password, WhatsApp, contact card. Add your logo and colours, download PNG or SVG. No sign-up.',
  'Free QR code generator – codes that never expire',
  'A QR code for a link, UPI payments, your Wi-Fi, WhatsApp or a contact card. Static codes that keep working forever – no account, no subscription, no tracking.',
  'QR code generator', ['remove-background', 'image-upscaler', 'compress-image']),
 ('remove-background', 'bgremove', {}, 'Remove Background From Image Free – remove.bg Alternative, No Upload',
  'Remove the background from any photo free: people, products, pets, logos. Transparent PNG or a white or colour background. No sign-up, no watermark, and nothing is uploaded.',
  'Remove background from an image – free',
  'Drop a photo and get a clean cut-out in seconds – transparent PNG, or a white or coloured background. Full size, no watermark, no account. Your photo never leaves your device.',
  'Remove background', ['transparent-signature', 'compress-image', 'passport-photo-checker', 'heic-to-jpg']),
 ('merge-pdf', 'merge', {'mode': 'merge'}, 'Merge PDF Free – Combine PDFs & Photos Into One, No Upload',
  'Combine several PDFs and photos into one PDF in the order you choose. Free, no sign-up, no watermark, and your files never leave your device.',
  'Merge PDF files',
  'Add your PDFs and photos, put them in order and download one PDF. Nothing is uploaded.',
  'Merge PDF', ['split-pdf', 'compress-pdf', 'photos-to-pdf', 'sign-pdf']),
 ('split-pdf', 'split', {'mode': 'split'}, 'Split PDF Free – Extract or Remove Pages, No Upload',
  'Pick the pages you need from a PDF, delete pages, or save every page as its own PDF. Free, no sign-up, and your file never leaves your device.',
  'Split a PDF – extract or remove pages',
  'Keep only the pages a form asks for, drop blank or extra pages, or split a PDF into single pages. Nothing is uploaded.',
  'Split PDF / extract pages', ['merge-pdf', 'compress-pdf', 'sign-pdf']),
 ('unlock-pdf', 'unlock', {}, 'Unlock PDF – Remove Password From PDF Free, No Upload',
  'Remove the password from a PDF you can open: bank statements, e-Aadhaar, e-PAN, salary slips. Type the password once, get a PDF that opens without it. Free, nothing is uploaded.',
  'Unlock PDF – remove the password',
  'Portals often reject password-protected PDFs. Type the password you already use to open the file and download a copy without it. Pages and text stay exactly the same, and nothing is uploaded.',
  'Unlock PDF (remove password)', ['compress-pdf', 'merge-pdf', 'passport-seva-document-upload', 'pdf-to-jpg']),
 ('image-to-text', 'ocr', {}, 'Image to Text – Copy Text From Photo or PDF Free (English & Hindi)',
  'Copy the text from a photo, screenshot or scanned PDF – English or Hindi. Edit it, copy it or save it as a .txt file. Free, and the file never leaves your device.',
  'Image to text (OCR)',
  'Get the words out of a photo of a document, a screenshot or a scanned PDF, ready to copy and edit. English and Hindi. Nothing is uploaded.',
  'Image to text', ['photos-to-pdf', 'redact-document', 'scam-message-checker']),
 ('application-pack', 'pack', {}, 'Application Pack – Every Photo & Signature File for Your Form, Checked',
  'Pick your exam, job or visa and make every file it asks for – photo, signature, thumb, declaration – at the exact px and KB, checked, in one ZIP. Free, nothing uploaded.',
  'Your application pack – every file, checked',
  'Choose what you are applying for. We list every file it needs, make each one at the right size, check it, and keep them together on your phone.',
  'Application pack', ['exam-form-photo-resizer', 'visa-application-kit', 'jpg-to-pdf-under-200kb']),
 ('request-a-photo', 'request', {}, 'Request a Photo From Someone – Right Size, by WhatsApp Link or QR, Free',
  'Ask clients, new staff, students or family for a photo or signature at an exact size. Send one link or QR code; they make it on their phone and send it back. Free, no sign-up.',
  'Request a photo from someone',
  'Choose the photo or signature you need and send one link. They make it at the right size on their phone and send it back to you.',
  'Request a photo', ['application-pack', 'exam-form-photo-resizer', 'transparent-signature']),
 ('us-passport-renewal', 'renew', {}, 'US Passport Renewal 2026 – Online or By Mail? Free Checker, Fees & Checklist',
  'Find out in 1 minute if you can renew your US passport online or by mail (DS-82), what it costs ($130 book, +$60 expedite), where to mail it and what to send. Plus a free renewal photo.',
  'US passport renewal – online or by mail?',
  'Enter your passport dates and get your route, the exact fee, the right mailing address and a printable checklist. Then make your renewal photo free.',
  'US passport renewal kit', ['us-passport-photo', 'passport-photo-print-sheet', 'passport-expiry-reminder']),
 ('passport-photo-print-sheet', 'sheet', {}, 'Passport Photo Print Sheet – Mix Sizes & People on One 4×6, Free',
  'Put the whole family\'s passport and visa photos on one 4×6, 5×7, A4 or Letter print – even different sizes (2×2 in, 35×45 mm, 50×70 mm). Exact size at 300 dpi with cut lines. No upload.',
  'Passport photo print sheet – mix sizes on one print',
  'Already have your photos? Put everyone on one sheet – US 2×2 for one person, 35×45 mm for another – and pay for a single print.',
  'Mixed photo print sheet', ['passport-size-photo', 'passport-photo-size-by-country', 'passport-expiry-reminder']),
 ('passport-expiry-reminder', 'expiry', {}, 'Passport Expiry Reminder & Validity Checker – Free, No Sign-up',
  'Track passport, visa and OCI expiry dates for the whole family, get calendar reminders 9 or 6 months ahead, and check if a passport is valid for your trip (Schengen 3-month and 10-year rules). Nothing uploaded.',
  'Passport expiry reminder &amp; validity checker',
  'Add the family\'s passports and visas once. See how long each one has left, check it against your trip dates, and put renewal reminders in your phone\'s calendar.',
  'Passport expiry reminder', ['passport-photo-size-by-country', 'visa-document-checklist', 'visa-application-kit']),
 ('age-calculator', 'age', {}, 'Age Calculator – Exact Age on Any Date for Exam & Job Forms',
  'Find your exact age in years, months and days on any date – the "age as on" date in exam and job notices – and check it against the age limit. Free.',
  'Age calculator – age on any date',
  'Enter your date of birth and the date from the notice. See your exact age and whether you are within the age limit.',
  'Age calculator', ['exam-form-photo-resizer', 'transparent-signature', 'compress-pdf-to-200kb']),
]
SHARE_PAGE = ('share', 'Open shared files – VisaPhotoBooth', 'Choose what to do with the files you shared.')

COUNTER = """<script>
// ---- visitor counter (GoatCounter: no cookies, no personal data, photos are never sent) ----
window.GC_CODE='passportphotorr'; // your GoatCounter site code
(function(){
  if(!/github\\.io$|\\.[a-z]+$/.test(location.hostname)||/claude|localhost|127\\./.test(location.hostname))return;
  var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter','https://'+window.GC_CODE+'.goatcounter.com/count');document.head.appendChild(s);
})();
</script>"""

APP = """<main class="band" id="content">
  <div class="app">
    <section class="booth" aria-label="Photo window">
      <div class="step1">
        <label for="doc" class="stepl"><span class="num" aria-hidden="true">1</span>Which photo do you need?</label>
        <select id="doc"></select>
        <div class="spec" id="spec"></div>
        <p class="note docpick hide" id="docpick" aria-live="polite"></p>
        <div id="custom" class="hide">
          <div class="row">
            <div><label for="cw">Width (px)</label><input id="cw" type="number" value="200" min="50" max="3000"></div>
            <div><label for="ch">Height (px)</label><input id="ch" type="number" value="230" min="50" max="3000"></div>
          </div>
          <div class="row">
            <div><label for="kmin">Min size (KB)</label><input id="kmin" type="number" value="20" min="0"></div>
            <div><label for="kmax">Max size (KB)</label><input id="kmax" type="number" value="50" min="5"></div>
          </div>
          <label class="chk"><input type="checkbox" id="stamp"> Print my name and the date on the photo</label>
          <div id="stampbox" class="hide">
            <div class="row">
              <div><label for="sname">Name (as in the form)</label><input id="sname" type="text" maxlength="40" autocomplete="name" placeholder="e.g. RAHUL KUMAR"></div>
              <div><label for="sdate">Date photo was taken</label><input id="sdate" type="date"></div>
            </div>
            <div class="row">
              <div><label for="sfmt">Date format</label><select id="sfmt"><option value="dmy/">DD/MM/YYYY</option><option value="dmy-">DD-MM-YYYY</option><option value="dmy.">DD.MM.YYYY</option></select></div>
              <div><label class="chk"><input type="checkbox" id="sdlab"> Write "Date:" before it</label></div>
            </div>
            <p class="note">Printed in black on a white strip at the bottom of the photo, inside the size above. Use the date the photo was really taken.</p>
          </div>
        <p class="note"><a href="passport-photo-size-by-country/">Compare photo sizes for every country →</a></p>
      </div>
      <label id="empty" class="empty" for="file"><span class="stepl"><span class="num" aria-hidden="true">2</span>Upload or take a photo</span><span class="tapup">📷 Tap here to choose a photo</span><span>Front-facing, against a plain light wall. Then drag to move and pinch or use the slider to zoom.</span></label>
      <canvas id="stage" class="hide" width="420" height="540" aria-label="Drag to position your face inside the oval"></canvas>
      <p class="howto"><b>Best results:</b> ask someone to take the photo from about 1–1.5 m away at eye level, facing a plain light wall, in even light. No selfies.</p>
      <div class="boothacts">
        <button class="btn pri hide" id="make" disabled>Make my photo</button>
        <label class="btn pri hide" id="upl" for="file"><span id="upltxt">Upload or take a photo</span><input id="file" type="file" accept="image/*,.heic,.heif"></label>
        <button class="btn sec hide" id="camgo" type="button">📸 Use the camera with a live guide</button>
      </div>
      <p class="note" id="hint">Fit the top of your head and your chin inside the shaded bands.</p>
    </section>

    <section aria-label="Settings">
      <p class="stepl"><span class="num" aria-hidden="true">3</span>Adjust if needed</p>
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
      <div class="priv"><span aria-hidden="true">🔒</span><span>Your photo is processed in your own browser. It is never uploaded or stored. We only count visits and button clicks anonymously, with no cookies. <a href="why-no-upload/">How to check</a> · <a href="privacy/">Privacy policy</a></span></div>
    </section>
  </div>

  <p class="lockmsg hide" id="lockmsg"></p>
  <div class="out hide" id="outs">
    <div class="card">
      <h2>Digital photo</h2>
      <div class="meta" id="dmeta"></div>
      <ul class="checks dchk" id="dchk" aria-label="Checks on this photo"></ul>
      <img id="dimg" alt="Your digital photo">
      <div class="acts"><button class="btn pri" id="dlink">Download photo</button><button class="btn gold hide" id="ulk1"></button></div>
      <p class="note">For online forms. Saved to your Downloads folder. On iPhone, you can also press and hold the photo and tap <b>Save to Photos</b>.</p>
    </div>
    <div class="card">
      <h2>Print sheet (4×6 in)</h2>
      <div class="meta" id="pmeta"></div>
      <img id="pimg" alt="Print sheet with several copies of your photo">
      <div class="acts"><button class="btn pri" id="plink">Download print sheet</button><button class="btn sec" id="a4link">A4 sheet PDF (home printer)</button><button class="btn gold hide" id="ulk2"></button></div>
      <p class="note">Print it as a normal 4×6 photo at any shop or kiosk, then cut along the lines.</p>
      <div class="fam" id="fam"><button class="btn sec" id="famadd">+ Add another person to this sheet</button><button class="btn sec hide" id="famclr">Remove the others</button><p class="note" id="famst">Family applying together? Put everyone on one print and pay for one 4×6 photo.</p></div>
      <p class="note"><strong>Run a photo studio?</strong> <a href="mailto:contact@visaphotobooth.com?subject=Studio%20batch%20printing%20pilot" data-next="studio-pilot">Ask about pricing for a batch printing pilot</a>. Include your usual weekly volume and paper size. Please leave out customer photos and IDs.</p>
    </div>
  </div>
</main>"""

CONTACT = ('contact', 'visaphotobooth.com')  # contact@visaphotobooth.com, forwarded to the owner's Gmail by Cloudflare Email Routing
def email_link(cls=''):
    """Address built in the browser so simple spam bots can't read it from the HTML."""
    u, d = CONTACT
    return (f'<a class="mail {cls}" data-u="{u}" data-d="{d}" href="contact/">{u} [at] {d.replace(".", " [dot] ")}</a>')

BADGE = ('<a class="badge" href="why-no-upload/"><span aria-hidden="true">🔒</span>'
         '<span><b>Files never leave this device.</b> Processed in your browser, nothing is uploaded. <u>How to check</u></span></a>')

DROP = """<div class="drop" id="drop">
        <p><b>Drop {what} here</b><span class="nomob">, or paste with Ctrl+V</span></p>
        <label class="btn pri" for="files">{btn}<input id="files" type="file" accept="image/*,.heic,.heif" multiple></label>
        <p class="note">JPG, PNG, WebP or HEIC · one or many</p>
      </div>"""

# rules for the photo checker (official limits; head = chin-to-crown share of photo height, only where official)
CHECK_SPECS = {
 'us': {'name': 'US visa – DS-160 digital photo', 'square': True, 'min': [600, 600], 'max': [1200, 1200], 'kb': [0, 240], 'jpeg': True, 'head': [0.50, 0.69], 'page': 'us-visa-photo/'},
 'usr': {'name': 'US passport – online renewal upload', 'kb': [54, 10000], 'types': ['jpg', 'jpeg', 'png', 'heic', 'heif'], 'cropLater': True, 'page': 'us-passport-renewal/'},
 'usp': {'name': 'US passport – printed 2×2 inch photo', 'square': True, 'min': [600, 600], 'head': [0.50, 0.69], 'page': 'us-passport-photo/'},
 'in': {'name': 'Indian passport – Passport Seva upload', 'exact': [630, 810], 'kb': [0, 250], 'jpeg': True, 'head': [0.80, 0.85], 'white': True, 'page': 'passport-seva-photo-upload/'},
 'oci': {'name': 'OCI card – online upload', 'square': True, 'min': [200, 200], 'max': [900, 900], 'kb': [0, 200], 'jpeg': True, 'page': 'oci-photo/'},
 'inv': {'name': 'Indian e-Visa – online upload', 'square': True, 'kb': [10, 1000], 'jpeg': True, 'page': 'indian-visa-photo/'},
 'cnd': {'name': 'China visa – online form', 'min': [354, 472], 'max': [420, 560], 'ratio': [3, 4], 'shapeName': '354×472 px', 'kb': [40, 120], 'jpeg': True, 'white': True, 'page': 'china-visa-photo/'},
 'ukd': {'name': 'UK passport – online application', 'min': [600, 750], 'kb': [50, 10000], 'page': 'uk-passport-photo/'},
 'ied': {'name': 'Irish passport – Passport Online', 'min': [715, 951], 'kb': [0, 9000], 'jpeg': True, 'page': 'ireland-passport-photo-online/'},
 'uk': {'name': 'UK passport – printed 35×45 mm', 'ratio': [7, 9], 'shapeName': '35×45 mm', 'min': [413, 531], 'head': [0.64, 0.76], 'page': 'uk-passport-photo/'},
 'sch': {'name': 'Schengen visa – printed 35×45 mm', 'ratio': [7, 9], 'shapeName': '35×45 mm', 'min': [413, 531], 'head': [0.70, 0.80], 'page': 'schengen-visa-photo/'},
 'au': {'name': 'Australian passport – printed 35×45 mm', 'ratio': [7, 9], 'shapeName': '35×45 mm', 'min': [413, 531], 'head': [0.71, 0.80], 'page': 'australia-passport-photo/'},
 'cav': {'name': 'Canada temporary visa – 35×45 mm', 'ratio': [7, 9], 'shapeName': '35×45 mm', 'min': [413, 531], 'head': [0.69, 0.80], 'page': 'canada-visa-photo/'},
 'dv': {'name': 'US DV lottery (green card lottery) entry photo', 'square': True, 'exact': [600, 600], 'kb': [0, 240], 'jpeg': True, 'head': [0.50, 0.69], 'page': 'dv-lottery-photo/'},
 'nz': {'name': 'New Zealand passport – online application', 'min': [900, 1200], 'max': [4500, 6000], 'ratio': [3, 4], 'shapeName': '3:4 portrait', 'kb': [250, 5000], 'jpeg': True, 'page': 'new-zealand-passport-photo/'},
 'ca': {'name': 'Canadian passport – printed 50×70 mm', 'ratio': [5, 7], 'shapeName': '50×70 mm', 'min': [591, 827], 'head': [0.44, 0.51], 'page': 'canada-passport-photo/'},
}

TOOL_APPS = {
 'compress': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='images', btn='Choose images')}
      {BADGE}
    </section>
    <section aria-label="Settings">
      <span class="lab" id="tlab">Target size</span>
      <div class="chips" id="chips" role="group" aria-labelledby="tlab">
        <button type="button" data-kb="20">20 KB</button><button type="button" data-kb="50">50 KB</button><button type="button" data-kb="100">100 KB</button><button type="button" data-kb="200">200 KB</button><button type="button" data-kb="500">500 KB</button><button type="button" data-kb="1000">1 MB</button><button type="button" data-kb="0">No limit</button>
      </div>
      <div class="row">
        <div><label for="kb">Max file size (KB)</label><input id="kb" type="number" min="3" max="50000" step="1" inputmode="numeric"></div>
        <div><label for="fmt">Format</label><select id="fmt"><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div>
      </div>
      <div class="row">
        <div><label for="mw">Max width (px)</label><input id="mw" type="number" min="16" max="10000" placeholder="Any" inputmode="numeric"></div>
        <div><label for="mh">Max height (px)</label><input id="mh" type="number" min="16" max="10000" placeholder="Any" inputmode="numeric"></div>
      </div>
      <p class="spec" id="st" aria-live="polite">1 KB = 1000 bytes, so the file also passes forms that count 1 KB as 1024 bytes.</p>
    </section>
  </div>
  <div id="res" class="results hide">
    <div class="acts"><button class="btn pri" id="all">Download</button><button class="btn sec hide" id="shr">Share…</button><button class="btn sec" id="clr">Clear</button></div>
    <p class="note" id="sum" aria-live="polite"></p>
    <ul class="flist" id="list"></ul>
  </div>
</main>""",
 'pdf': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='photos or scans', btn='Add pages')}
      {BADGE}
    </section>
    <section aria-label="Settings">
      <div class="row">
        <div><label for="page">Page size</label><select id="page"><option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Same as photo</option></select></div>
        <div><label for="mar">Margins</label><select id="mar"><option value="1">With margins</option><option value="0">No margins</option></select></div>
      </div>
      <div class="row">
        <div><label for="look">Look</label><select id="look"><option value="color">Colour</option><option value="gray">Greyscale</option><option value="scan">Black &amp; white scan</option></select></div>
        <div><label for="kb">Max PDF size</label><select id="kb"><option value="0">No limit</option><option value="200">200 KB</option><option value="500">500 KB</option><option value="1000">1 MB</option><option value="2000">2 MB</option><option value="5000">5 MB</option></select></div>
      </div>
      <p class="spec">The <b>scan</b> look evens out shadows and makes paper white – best for text pages, and the smallest files.</p>
    </section>
  </div>
  <div id="res" class="results hide">
    <h2 class="sub">Pages <span id="cnt"></span></h2>
    <p class="note">Drag <span aria-hidden="true">⠿</span> or use the arrows to change the order.</p>
    <ol class="pages" id="list"></ol>
    <div class="acts"><button class="btn pri" id="go">Make PDF</button><button class="btn sec" id="clr">Clear</button></div>
    <div class="card hide" id="outc">
      <h2>Your PDF</h2>
      <p class="meta" id="meta" aria-live="polite"></p>
      <div class="acts"><button class="btn pri" id="dl">Download PDF</button><button class="btn sec hide" id="shr">Share…</button></div>
    </div>
  </div>
</main>""",
 'checker': f"""<main class="band" id="content">
  <script>window.CHECK_SPECS={json.dumps(CHECK_SPECS, ensure_ascii=False)};</script>
  <div class="tool">
    <section class="pane">
      <label for="cdoc">1. Check it for</label>
      <select id="cdoc"></select>
      <div class="drop top" id="drop">
        <p><b>2. Drop your photo here</b><span class="nomob">, or paste with Ctrl+V</span></p>
        <label class="btn pri" for="files">Choose photo to check<input id="files" type="file" accept="image/*,.heic,.heif"></label>
        <p class="note">Use the exact file you plan to upload or print</p>
      </div>
      <img id="pv" class="pv cpv hide" alt="The photo being checked">
      {BADGE}
    </section>
    <section aria-label="Results">
      <p class="spec">Checks pixels, shape, file size, format, one face, head size, tilt, centring and background. Head size is an estimate.</p>
      <div id="res" class="hide" aria-live="polite">
        <p class="meta" id="st"></p>
        <ul class="checks" id="list"></ul>
        <a class="btn pri hide" id="fix" href="">Fix it automatically</a>
        <div id="allw" class="allw hide">
          <h2>Can I use this photo for other documents?</h2>
          <table class="alltab"><tbody id="all"></tbody></table>
          <p class="note">Technical checks only (size, file, face, background). The issuing office makes the final decision.</p>
        </div>
      </div>
    </section>
  </div>
</main>""",
 'compresspdf': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <div class="drop" id="drop">
        <p><b>Drop a PDF here</b></p>
        <label class="btn pri" for="files">Choose PDF<input id="files" type="file" accept="application/pdf,.pdf"></label>
        <p class="note">The PDF is compressed on this device – it is not uploaded</p>
      </div>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <span class="lab" id="tlab">Target size</span>
      <div class="chips" id="chips" role="group" aria-labelledby="tlab">
        <button type="button" data-kb="100">100 KB</button><button type="button" data-kb="200">200 KB</button><button type="button" data-kb="300">300 KB</button><button type="button" data-kb="500">500 KB</button><button type="button" data-kb="1000">1 MB</button><button type="button" data-kb="2000">2 MB</button>
      </div>
      <div class="row">
        <div><label for="kb">Max PDF size (KB)</label><input id="kb" type="number" min="20" max="100000" step="1" inputmode="numeric"></div>
        <div><label for="look">Look</label><select id="look"><option value="color">Colour</option><option value="gray">Greyscale – smaller</option></select></div>
      </div>
      <label for="dpi">Sharpness</label>
      <select id="dpi"><option value="110">Small – fine for most forms</option><option value="150">Standard</option><option value="200">Sharp – small text</option></select>
      <p class="spec">1 KB = 1000 bytes, so the file also passes forms that count 1 KB as 1024 bytes. If the PDF already fits, you get the original back unchanged.</p>
    </section>
  </div>
  <div id="res" class="results hide">
    <p class="note" id="st" aria-live="polite"></p>
    <div class="card hide" id="outc">
      <h2>Your compressed PDF</h2>
      <p class="meta" id="meta" aria-live="polite"></p>
      <div class="acts"><button class="btn pri" id="dl">Download PDF</button><button class="btn sec hide" id="shr">Share…</button><button class="btn sec" id="clr">Clear</button></div>
    </div>
  </div>
</main>""",
 'redact': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='documents or photos', btn='Choose files')}
      <div id="ed" class="hide">
        <canvas id="cv" class="pv draw" aria-label="Your image. Drag across an area to cover it; tap a box to remove it."></canvas>
        <div class="acts hide" id="pvnav"><button class="btn sec" id="prev" aria-label="Previous image">‹</button><span class="note" id="pvn"></span><button class="btn sec" id="next" aria-label="Next image">›</button></div>
      </div>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <p class="spec"><b>Drag</b> across anything you want to hide. <b>Tap</b> a box to remove it.</p>
      <label for="mode">Cover with</label>
      <select id="mode"><option value="black">Black box – safest for numbers and text</option><option value="pix">Pixelate – for faces and photos</option><option value="white">White box – looks blank</option></select>
      <div class="acts top"><button class="btn sec" id="undo">Undo</button><button class="btn sec" id="clear">Remove all boxes</button></div>
      <div class="row">
        <div><label for="out">Save as</label><select id="out"><option value="jpg">JPG image(s)</option><option value="pdf">One PDF</option></select></div>
        <div><label for="kb">Max size</label><select id="kb"><option value="0">No limit</option><option value="200">200 KB</option><option value="500">500 KB</option><option value="1000">1 MB</option><option value="2000">2 MB</option></select></div>
      </div>
      <div class="acts top"><button class="btn pri" id="go" disabled>Download redacted copy</button><button class="btn sec hide" id="shr">Share…</button></div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>""",
 'signature': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a photo of your signature', btn='Choose photo').replace(' multiple>', '>').replace('one or many', 'one photo')}
      <canvas id="pv" class="pv checker hide" aria-label="Your signature on a transparent background"></canvas>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <p class="spec">Sign with a dark pen on plain white paper, then take a photo from straight above in good light.</p>
      <div class="row">
        <div><label for="th">Ink pick-up</label><input id="th" type="range" min="1" max="10" step="0.5" value="5"></div>
        <div><label for="ink">Ink colour</label><select id="ink"><option value="black">Black</option><option value="blue">Dark blue</option><option value="orig">As photographed</option></select></div>
      </div>
      <h2 class="sub top">For an upload form <span class="note">(optional)</span></h2>
      <div class="row">
        <div><label for="fw">Width (px)</label><input id="fw" type="number" min="20" max="4000" placeholder="Auto" inputmode="numeric"></div>
        <div><label for="fh">Height (px)</label><input id="fh" type="number" min="20" max="4000" placeholder="Auto" inputmode="numeric"></div>
      </div>
      <div class="row">
        <div><label for="kmin">Min size (KB)</label><input id="kmin" type="number" min="0" max="5000" placeholder="None" inputmode="numeric"></div>
        <div><label for="kmax">Max size (KB)</label><input id="kmax" type="number" min="3" max="5000" placeholder="None" inputmode="numeric"></div>
      </div>
      <div id="acts" class="hide">
        <p class="meta" id="pmeta"></p>
        <div class="acts"><button class="btn pri" id="dpng">Download transparent PNG</button><button class="btn sec hide" id="shr">Share…</button></div>
        <p class="meta" id="jmeta"></p>
        <div class="acts"><button class="btn sec" id="djpg">Download JPG for forms</button></div>
      </div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>""",
 'signpdf': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <div class="drop" id="drop">
        <p><b>Drop a PDF here</b></p>
        <label class="btn pri" for="files">Choose PDF<input id="files" type="file" accept="application/pdf,.pdf"></label>
        <p class="note">The PDF opens on this device – it is not uploaded</p>
      </div>
      {BADGE}
    </section>
    <section aria-label="Your signature" id="sigbox">
      <span class="lab">Your signature</span>
      <div class="chips" role="group" aria-label="How to add your signature"><button type="button" id="tdraw">Draw it</button><button type="button" id="tphoto">Photo of signature</button></div>
      <div id="pdraw"><canvas id="pad" class="pad" aria-label="Draw your signature here with your finger or mouse"></canvas>
        <div class="acts"><button class="btn sec" id="padclr">Clear</button></div></div>
      <div id="pphoto" class="hide"><p class="note">Sign on plain white paper with a dark pen and take a photo from above.</p>
        <label class="btn sec" for="sigfile">Choose photo<input id="sigfile" type="file" accept="image/*,.heic,.heif" class="hide"></label></div>
      <canvas id="sigpv" class="pv checker hide" aria-label="Your signature"></canvas>
      <p class="note" id="sst" aria-live="polite"></p>
      <div class="row">
        <div><label for="col">Ink colour</label><select id="col"><option value="black">Black</option><option value="blue">Dark blue</option></select></div>
        <div><label for="txt">Text to add</label><input id="txt" type="text" maxlength="80"></div>
      </div>
      <label class="chk"><input type="checkbox" id="keep"> Remember my signature on this device</label>
      <p class="note">Saved only in this browser, never uploaded. Leave it off on shared computers.</p>
    </section>
  </div>
  <div id="res" class="results hide">
    <p class="note" id="st" aria-live="polite"></p>
    <div class="pdfpages" id="pages"></div>
    <div class="sbar"><button class="btn sec" id="addsig" disabled>+ Signature</button><button class="btn sec" id="addtxt" disabled>+ Text</button><button class="btn pri" id="save" disabled>Download<span class="nomob"> signed PDF</span></button><button class="btn sec hide" id="shr">Share…</button></div>
  </div>
</main>""",
 'watermark': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='ID photos or scans', btn='Choose ID copy')}
      <canvas id="pv" class="pv hide" aria-label="Preview of the watermarked copy"></canvas>
      <div class="acts hide" id="pvnav"><button class="btn sec" id="prev" aria-label="Previous image">‹</button><span class="note" id="pvn"></span><button class="btn sec" id="next" aria-label="Next image">›</button></div>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <label for="who">Who is this copy for?</label>
      <input id="who" type="text" maxlength="60" placeholder="e.g. ABC Bank KYC, Flat rental at 12 High St">
      <div class="row">
        <div><label for="date">Date</label><select id="date"><option value="1">Add today's date</option><option value="0">No date</option></select></div>
        <div><label for="col">Colour</label><select id="col"><option value="#555555">Grey</option><option value="#c0182b">Red</option><option value="#1f4fbf">Blue</option><option value="#000000">Black</option></select></div>
      </div>
      <label for="txt">Watermark text</label>
      <input id="txt" type="text" maxlength="120">
      <div class="row">
        <div><label for="op">Strength</label><input id="op" type="range" min="15" max="75" value="35"></div>
        <div><label for="sz">Text size</label><input id="sz" type="range" min="2" max="9" step="0.5" value="4.5"></div>
      </div>
      <div class="row">
        <div><label for="out">Save as</label><select id="out"><option value="jpg">JPG image(s)</option><option value="pdf">One PDF</option></select></div>
        <div><label for="kb">Max size</label><select id="kb"><option value="0">No limit</option><option value="200">200 KB</option><option value="500">500 KB</option><option value="1000">1 MB</option><option value="2000">2 MB</option></select></div>
      </div>
      <div class="acts top"><button class="btn pri" id="go" disabled>Download watermarked copy</button><button class="btn sec hide" id="shr">Share…</button></div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>""",
 'letters': f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <span class="lab" id="ltlab">What do you need?</span>
      <div class="chips" id="ltype" role="group" aria-labelledby="ltlab"><button type="button" data-t="cover">Cover letter</button><button type="button" data-t="itin">Itinerary</button><button type="button" data-t="leave">Leave letter / NOC</button><button type="button" data-t="sponsor">Sponsorship letter</button></div>
      <form id="lform" class="lform" novalidate>
        <fieldset><legend>Your trip</legend>
          <div class="row">
            <div><label for="l-dest">Visa for</label><select id="l-dest"><option value="sch">Schengen area (Europe)</option><option value="uk">United Kingdom</option><option value="us">United States</option><option value="ca">Canada</option><option value="other">Other country</option></select></div>
            <div><label for="l-purpose">Purpose</label><select id="l-purpose"><option value="tourism">Tourism</option><option value="family">Visiting family / friends</option><option value="business">Business</option></select></div>
          </div>
          <div id="l-hostw"><label for="l-host">Who you are visiting</label><input id="l-host" type="text" placeholder="my brother Amit Rana in Munich"></div>
          <div data-for="cover"><label for="l-why">In a few words, why this trip? <span class="opt">(optional)</span></label><input id="l-why" type="text" placeholder="a family holiday to see the Swiss Alps and Paris"></div>
          <div data-for="cover itin"><label for="l-with">Travelling with <span class="opt">(leave empty if alone)</span></label><input id="l-with" type="text" placeholder="my wife Priya Rana and our son Aarav (8)"></div>
          <span class="lab">Your stops, in order</span>
          <ol class="stays" id="stays"></ol>
          <datalist id="l-countries"></datalist>
          <button type="button" class="btn sec" id="addstay">+ Add a stop</button>
          <ul class="lchk" id="chk" aria-live="polite"></ul>
        </fieldset>
        <fieldset><legend>Applicant</legend>
          <div class="row">
            <div><label for="l-name">Full name (as in passport)</label><input id="l-name" type="text" autocomplete="name"></div>
            <div><label for="l-pass">Passport number</label><input id="l-pass" type="text" autocomplete="off"></div>
          </div>
          <div class="row">
            <div><label for="l-nat">Nationality</label><input id="l-nat" type="text" placeholder="India"></div>
            <div><label for="l-home">Home city you travel from</label><input id="l-home" type="text" placeholder="New Delhi"></div>
          </div>
          <div data-for="cover itin"><label for="l-pexp">Passport valid until <span class="opt">(to check it)</span></label><input id="l-pexp" type="date"></div>
          <div data-for="cover"><label for="l-addr">Your address</label><textarea id="l-addr" rows="2" autocomplete="street-address"></textarea>
          <div class="row"><div><label for="l-phone">Phone</label><input id="l-phone" type="text" inputmode="tel" autocomplete="tel"></div><div><label for="l-email">Email</label><input id="l-email" type="text" inputmode="email" autocomplete="email"></div></div></div>
        </fieldset>
        <fieldset data-for="cover leave"><legend>Work or study</legend>
          <label for="l-job">You are</label><select id="l-job"><option value="employed">Employed</option><option value="self">Self-employed / business owner</option><option value="student">Student</option><option value="retired">Retired</option><option value="home">Homemaker</option></select>
          <div class="row" data-job="employed self student retired"><div><label for="l-org">Company / school name</label><input id="l-org" type="text"></div><div data-job="employed self student"><label for="l-title">Job title / course</label><input id="l-title" type="text"></div></div>
          <div data-job="employed self"><label for="l-since">Working there since</label><input id="l-since" type="text" placeholder="March 2019"></div>
        </fieldset>
        <fieldset data-for="leave"><legend>Employer (they sign this letter)</legend>
          <div class="row"><div><label for="l-cname">Company name</label><input id="l-cname" type="text"></div><div><label for="l-salary">Salary <span class="opt">(optional)</span></label><input id="l-salary" type="text" placeholder="INR 12,00,000 a year"></div></div>
          <div class="row"><div><label for="l-sign">Name of person signing</label><input id="l-sign" type="text"></div><div><label for="l-sdesig">Their designation</label><input id="l-sdesig" type="text" placeholder="HR Manager"></div></div>
          <label for="l-caddr">Company address and phone</label><textarea id="l-caddr" rows="2"></textarea>
          <label class="chk"><input type="checkbox" id="l-letterhead" checked> Leave space at the top for the company letterhead</label>
        </fieldset>
        <fieldset data-for="cover sponsor"><legend>Who pays for the trip?</legend>
          <div data-for="cover"><select id="l-fund" aria-label="Who pays for the trip"><option value="self">I pay myself</option><option value="sponsor">A sponsor pays (family member, friend or company)</option></select></div>
          <div id="l-sp">
            <div class="row"><div><label for="l-sname">Sponsor's full name</label><input id="l-sname" type="text"></div><div><label for="l-srel">Sponsor is my…</label><input id="l-srel" type="text" placeholder="father / brother / friend"></div></div>
            <div data-for="sponsor"><div class="row"><div><label for="l-sid">Sponsor's passport / ID no.</label><input id="l-sid" type="text"></div><div><label for="l-socc">Sponsor's occupation</label><input id="l-socc" type="text"></div></div>
            <label for="l-saddr">Sponsor's address</label><textarea id="l-saddr" rows="2"></textarea>
            <div class="row"><div><label for="l-sphone">Sponsor's phone</label><input id="l-sphone" type="text" inputmode="tel"></div><div><label for="l-semail">Sponsor's email</label><input id="l-semail" type="text" inputmode="email"></div></div></div>
            <label for="l-spay">They will pay for <span class="opt">(optional)</span></label><input id="l-spay" type="text" placeholder="all costs: flights, hotels, insurance and daily expenses">
          </div>
        </fieldset>
        <fieldset data-for="cover"><legend>Why you will come back <span class="opt">(optional)</span></legend>
          <label for="l-ties">Family, home or work that you return to</label><input id="l-ties" type="text" placeholder="My parents live with me and I own our family home in Noida">
        </fieldset>
        <div class="acts top"><button class="btn pri" id="go" type="submit">Create cover letter</button><button class="btn sec" id="clr" type="button">Clear form</button></div>
        <p class="note">Your details stay in this browser so you can come back later. Nothing is uploaded.</p>
      </form>
      {BADGE}
    </section>
    <section aria-label="Result">
      <div class="card hide" id="outc">
        <h2 id="outh">Your letter</h2>
        <p class="meta" id="meta" aria-live="polite"></p>
        <label for="txt" class="sr">Letter text (you can edit it)</label>
        <textarea id="txt" class="ltxt" rows="22"></textarea>
        <div id="itw" class="itw" hidden><table id="it" class="itab"></table></div>
        <div class="acts top"><button class="btn pri" id="dl" type="button">Download PDF</button><button class="btn sec" id="rtf" type="button" data-for="cover leave sponsor">Word file (.docx)</button><button class="btn sec" id="cp" type="button">Copy text</button></div>
        <p class="note">Print it, sign it in ink and add it to your application. Check every detail against your passport and bookings.</p>
      </div>
    </section>
  </div>
</main>""",
}


def e(s):
    return html.escape(s, quote=True)


def v(path):
    """Asset URL with a content hash, so browsers and the offline cache pick up every change."""
    h = hashlib.sha1(open(os.path.join(ROOT, path), 'rb').read()).hexdigest()[:8]
    return f'{path}?v={h}'


def REQUEST_TOOL_JS():
    """Fixes the size and returns the file when the page is opened from a photo request (/request-a-photo/)."""
    return f"""<script defer src="{v('assets/request-tool.js')}"></script>\n"""


def link(slug):
    return slug + '/' if slug else ''


def short_name(slug):
    for p in PAGES:
        if p[0] == slug:
            return p[6]
    for t in TOOLS:
        if t[0] == slug:
            return t[7]
    for i in INFO:
        if i[0] == slug:
            return i[1]
    raise KeyError(slug)


# Photo/exam page → application pack (assets/pack.js PACKS ids). The pack makes every file that application needs.
PACK_OF = {'sbi-clerk-photo-signature-size': ('sbi', 'SBI Clerk &amp; PO'), 'bank-exam-photo-signature-size': ('ibps', 'IBPS'),
           'ibps-rrb-photo-signature-size': ('ibps-rrb', 'IBPS RRB'), 'rbi-assistant-photo-signature-size': ('rbi', 'RBI'),
           'neet-photo-size': ('neet', 'NEET'), 'jee-main-photo-size': ('jee', 'JEE Main'), 'cuet-photo-size': ('cuet', 'CUET'),
           'gate-photo-signature-size': ('gate', 'GATE'), 'upsc-photo-signature-size': ('upsc', 'UPSC'), 'ctet-photo-signature-size': ('ctet', 'CTET'),
           'india-passport-photo': ('in-passport', 'Indian passport'), 'passport-seva-photo-upload': ('in-passport', 'Indian passport'),
           'us-visa-photo': ('us-visa', 'US visa'), 'schengen-visa-photo': ('schengen', 'Schengen visa'), 'canada-visa-photo': ('canada-visa', 'Canada visa'),
           'uk-passport-photo': ('uk-passport', 'UK passport'), 'oci-photo': ('oci', 'OCI')}


def pack_line(slug):
    if slug in PACK_OF:
        pid, name = PACK_OF[slug]
        return (f'<p class="packline">📦 Need more than the photo? <a href="application-pack/?p={pid}" data-next="pack-{pid}">'
                f'Make your whole {name} pack – every file, checked →</a></p>')
    return ''


EVERYDAY = ['application-pack', 'jpg-to-pdf', 'pdf-to-jpg', 'resize-image', 'remove-background', 'image-upscaler', 'pdf-to-word', 'qr-code-generator', 'compress-image', 'compress-pdf', 'merge-pdf', 'split-pdf', 'unlock-pdf', 'image-to-text', 'age-calculator', 'us-passport-renewal', 'passport-expiry-reminder', 'passport-photo-print-sheet', 'photos-to-pdf', 'watermark-id-copy', 'redact-document', 'sign-pdf', 'transparent-signature', 'heic-to-jpg', 'scam-message-checker']



# ---- India-only items (exam & Indian government forms, Hindi pages): hidden for visitors outside India ----
# Region = saved choice ('vpb-region'), else the device time zone. Links stay in the HTML (Google still crawls them);
# CSS hides [data-in] when <html data-region="intl">. Exam pages themselves still open normally from search.
REGION_JS = ("try{var r=localStorage.getItem('vpb-region');if(r!=='in'&&r!=='intl')"
             "r=/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'')?'in':'intl';"
             "document.documentElement.setAttribute('data-region',r);}catch(e){}")
# Photo pages only: hold the finished phone layout until app.js and flow.js have run, so the page doesn't jump.
# Removed at DOMContentLoaded (after deferred scripts), so a failed script still leaves the plain layout.
FLOW_WAIT_JS = ("var fw=document.documentElement;fw.classList.add('flw');"
                "document.addEventListener('DOMContentLoaded',function(){fw.classList.remove('flw');});")


def india_only(slug):
    return slug in IN_ONLY or slug.startswith('hi/')


def din(slug):
    return ' data-in' if india_only(slug) else ''


def din_all(slugs):
    return ' data-in' if slugs and all(india_only(x) for x in slugs) else ''


def footer():
    links = ''.join(f'<a href="{link(p[0])}"{din(p[0])}>{e(p[6])}</a>' for p in PAGES)
    tools = ''.join(f'<a href="{link(t[0])}"{din(t[0])}>{e(t[7])}</a>' for t in TOOLS)
    return (f'<footer class="foot"><p class="fh">Photo guides</p><nav aria-label="Photo guides">{links}</nav>'
            f'<p class="fh" id="vpb-foot-tools">Everyday tools</p><nav aria-label="Everyday tools">{tools}</nav>'
            f'<p><a href="passport-photo-size-by-country/">Photo sizes by country</a><a href="add-to-your-site/">Add to your website</a><a href="why-no-upload/">Why nothing is uploaded</a><a href="visa-application-kit/">Visa application kit</a><a href="about/">About</a><a href="privacy/">Privacy</a><a href="terms/">Terms</a><a href="contact/">Contact / report a problem</a></p>'
            f'<p class="fmail">Questions or a rejected photo? Email {email_link()}</p>'
            '<p>Your files are processed on your own device and never uploaded.</p>'
            '<p class="fh" data-in>More free tools from the same maker</p><p data-in><a href="https://atkapaisa.com/" rel="noopener">AtkaPaisa – rejected insurance &amp; PF claims, failed UPI refunds, CIBIL errors</a><a href="https://rajeshrana641.github.io/compliance-shelf/" rel="noopener">Compliance Shelf – EU &amp; US rules for Indian exporters</a></p>'
            '<p class="fregion">Showing tools for: <button type="button" data-rg="intl">International</button> · <button type="button" data-rg="in">India (exam &amp; Indian forms, Hindi)</button></p>'
            '<script>(function(){var h=document.documentElement;function m(){document.querySelectorAll(".fregion [data-rg]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-rg")===h.getAttribute("data-region"));});}'
            'document.querySelectorAll(".fregion [data-rg]").forEach(function(b){b.addEventListener("click",function(){var r=b.getAttribute("data-rg");try{localStorage.setItem("vpb-region",r);}catch(e){}h.setAttribute("data-region",r);m();});});m();})();</script>'
            '</footer>')



IN_ONLY = ({p[0] for p in PAGES if p[1] == 'ex'} | {t[0] for t in TOOLS if t[0].endswith('signature-size')}
           | {'exam-form-photo-resizer', 'photo-with-name-and-date', 'bank-exam-photo-signature-size', 'dl-pan-photo-resize'})

NAV_PHOTOS = [
 ('Passport & visa', ['', 'us-passport-photo', 'us-visa-photo', 'ds-160-photo-upload-error', 'uk-passport-photo', 'schengen-visa-photo', 'canada-passport-photo',
                      'canada-visa-photo', 'australia-passport-photo', 'new-zealand-passport-photo', 'dv-lottery-photo', 'india-passport-photo', 'passport-seva-photo-upload', 'oci-photo',
                      'indian-visa-photo', 'china-visa-photo', 'ireland-passport-photo-online', 'baby-passport-photo']),
 ('Check & prepare', ['application-pack', 'visa-application-kit', 'us-passport-renewal', 'passport-expiry-reminder', 'passport-photo-print-sheet', 'schengen-travel-insurance', 'us-visa-wait-times', 'passport-photo-rejected', 'passport-photo-checker', 'visa-document-checklist', 'passport-photo-size-by-country', 'passport-photo-template']),
 ('Forms', ['exam-form-photo-resizer', 'photo-with-name-and-date', 'bank-exam-photo-signature-size', 'dl-pan-photo-resize', 'transparent-signature']),
 ('Exams', ['sbi-clerk-photo-signature-size', 'ibps-rrb-photo-signature-size', 'rbi-assistant-photo-signature-size', 'neet-photo-size', 'jee-main-photo-size', 'cuet-photo-size', 'upsc-photo-signature-size', 'ssc-signature-size', 'rrb-ntpc-signature-size', 'ctet-photo-signature-size', 'gate-photo-signature-size']),
]
NAV_FILES = [
 ('PDF', ['pdf-to-word', 'jpg-to-pdf', 'pdf-to-jpg', 'compress-pdf', 'merge-pdf', 'split-pdf', 'unlock-pdf', 'photos-to-pdf', 'sign-pdf', 'passport-seva-document-upload']),
 ('Images & ID copies', ['resize-image', 'png-to-jpg', 'remove-background', 'image-upscaler', 'qr-code-generator', 'compress-image', 'heic-to-jpg', 'image-to-text', 'watermark-id-copy', 'redact-document']),
 ('Forms', ['age-calculator']),
 ('Visa letters', ['visa-cover-letter', 'schengen-travel-itinerary', 'leave-letter-for-visa', 'sponsorship-letter-for-visa']),
 ('Visa checks', ['visa-application-kit', 'passport-expiry-reminder', 'schengen-travel-insurance']),
]
NAV_SAFE = [
 ('Scams', ['scam-message-checker', 'hi/scam-message-check']),
 ('Protect your documents', ['redact-document', 'watermark-id-copy', 'why-no-upload']),
]
NAV_LABEL = {'us-visa-wait-times': 'US visa wait times', 'scam-message-checker': 'Is this message a scam?', 'hi/scam-message-check': 'स्कैम मैसेज चेकर (हिन्दी)', 'why-no-upload': 'Why nothing is uploaded', '': 'Photo maker (all documents)', 'passport-photo-rejected': 'Photo rejected? Find the fix', 'passport-photo-size-by-country': 'Photo sizes by country', 'passport-photo-template': 'Printable photo templates', 'visa-document-checklist': 'Visa document checklist', 'visa-application-kit': 'Visa application kit (start here)', 'about': 'About us'}


def navbar():
    def menu(key, label, groups):
        cols = ''.join(f'<div{din_all(slugs)}><p class="mh">' + e(h) + '</p>' + ''.join(
            f'<a href="{link(s)}"{din(s)}>{e(NAV_LABEL.get(s) or short_name(s))}</a>' for s in slugs) + '</div>' for h, slugs in groups)
        return f'<details class="dd" data-nav="{key}"><summary>{label}</summary><div class="mm">{cols}</div></details>'
    return ('<a class="skip" href="#content">Skip to main content</a>'
            '<nav class="topnav" aria-label="Main menu"><a class="brand" href="">VisaPhotoBooth</a>'
            + menu('photos', '📷 Photos', NAV_PHOTOS)
            + menu('files', '📄 <span class="lg">PDF &amp; files</span><span class="sm">Files</span>', NAV_FILES)
            + menu('safe', '🛡️ <span class="lg">Stay safe</span><span class="sm">Safety</span>', NAV_SAFE)
            + '<button type="button" class="findbtn" data-sheet="find" aria-label="Find a tool">🔍<span class="lg"> Find a tool</span></button></nav>'
            + tabbar())


# ---- Mobile tab bar + "Find a tool" sheet (switch tools in one tap; also used on desktop for search) ----
TAB_SHEETS = [
 ('photo', '📷', 'Photo', [('Passport & visa photos', NAV_PHOTOS[0][1]), ('Check & fix', ['application-pack', 'us-passport-renewal', 'passport-size-photo', 'passport-photo-print-sheet', 'passport-expiry-reminder', 'passport-photo-checker', 'passport-photo-rejected', 'passport-photo-size-by-country']),
                           ('Forms', ['exam-form-photo-resizer', 'photo-with-name-and-date', 'bank-exam-photo-signature-size', 'dl-pan-photo-resize', 'transparent-signature', 'age-calculator']),
                           ('Exams', ['sbi-clerk-photo-signature-size', 'ibps-rrb-photo-signature-size', 'rbi-assistant-photo-signature-size', 'neet-photo-size', 'jee-main-photo-size', 'cuet-photo-size', 'upsc-photo-signature-size', 'ssc-signature-size', 'rrb-ntpc-signature-size', 'ctet-photo-signature-size', 'gate-photo-signature-size'])]),
 ('pdf', '📄', 'PDF', [('PDF tools', ['compress-pdf', 'jpg-to-pdf', 'pdf-to-jpg', 'jpg-to-pdf-under-200kb', 'photos-to-pdf', 'merge-pdf', 'split-pdf', 'unlock-pdf', 'pdf-to-word', 'sign-pdf', 'passport-seva-document-upload']),
                       ('Exact size', ['compress-pdf-to-100kb', 'compress-pdf-to-200kb', 'compress-pdf-to-1mb'])]),
 ('image', '🖼️', 'Images', [('Image tools', ['compress-image', 'resize-image', 'remove-background', 'image-upscaler', 'heic-to-jpg', 'image-to-text', 'qr-code-generator']),
                            ('Exact size', ['compress-image-to-20kb', 'compress-image-to-50kb', 'compress-image-to-100kb', 'compress-image-to-200kb']),
                            ('Convert', ['png-to-jpg', 'webp-to-jpg', 'jpg-to-png', 'webp-to-png']),
                            ('ID copies', ['watermark-id-copy', 'redact-document'])]),
 ('visa', '🛂', 'Visa', [('Start here', ['visa-application-kit', 'us-passport-renewal', 'visa-document-checklist', 'passport-expiry-reminder', 'schengen-travel-insurance']),
                         ('Letters', ['visa-cover-letter', 'schengen-travel-itinerary', 'leave-letter-for-visa', 'sponsorship-letter-for-visa']),
                         ('Stay safe', ['scam-message-checker', 'why-no-upload'])]),
]
FIND_INFO = ['visa-application-kit', 'us-visa-wait-times', 'visa-document-checklist', 'passport-photo-size-by-country', 'passport-photo-rejected', 'why-no-upload', 'about', 'contact']


def tabbar():
    def a(s):
        return f'<a href="{link(s)}"{din(s)}>{e(NAV_LABEL.get(s) or short_name(s))}</a>'
    sheets = ''
    for key, icon, label, groups in TAB_SHEETS:
        body = ''.join(f'<p class="mh"{din_all(xs)}>{e(h)}</p>' + ''.join(a(x) for x in xs) for h, xs in groups)
        sheets += (f'<div class="tsheet" id="ts-{key}" role="dialog" aria-modal="true" aria-label="{e(label)} tools" hidden>'
                   f'<div class="tsh"><b>{icon} {e(label)}</b><button type="button" class="tsx" aria-label="Close">✕</button></div>{body}</div>')
    items = [(p[0], p[6], p[2]) for p in PAGES] + [(t[0], t[7], t[3]) for t in TOOLS] + [(i[0], NAV_LABEL.get(i[0]) or i[1], i[2]) for i in INFO if i[0] in FIND_INFO]
    seen, rows = set(), ''
    for slug, name, kw in items:
        if slug in seen:
            continue
        seen.add(slug)
        rows += f'<a href="{link(slug)}"{din(slug)} data-k="{e((name + " " + kw + " " + slug.replace("-", " ")).lower())}">{e(name)}</a>'
    sheets += ('<div class="tsheet" id="ts-find" role="dialog" aria-modal="true" aria-label="Find a tool" hidden>'
               '<div class="tsh"><input type="search" id="tsq" placeholder="Find a tool… e.g. compress pdf, US visa photo" aria-label="Find a tool" autocomplete="off" enterkeyhint="go">'
               '<button type="button" class="tsx" aria-label="Close">✕</button></div>'
               '<div id="tsrec"></div><p class="mh" id="tsall">All tools</p><div id="tslist">' + rows + '</div>'
               '<p class="note" id="tsnone" hidden>No tool found. Try a shorter word, like "pdf", "photo" or "kb".</p></div>')
    tabs = ''.join(f'<button type="button" data-sheet="{k}"><span aria-hidden="true">{i}</span>{e(l)}</button>' for k, i, l, _ in TAB_SHEETS)
    return (f'<nav class="tabbar" aria-label="Tools">{tabs}<button type="button" data-sheet="find"><span aria-hidden="true">🔍</span>Find</button></nav>'
            f'<div class="tscrim" hidden></div>{sheets}')


# "Your next steps" card, shown under the tool once a file has been downloaded (core.js V.done reveals it)
NEXT_US = ['us-passport-renewal', 'ds-160-photo-upload-error', 'passport-photo-print-sheet', 'passport-expiry-reminder']
NEXT_SCH = ['visa-document-checklist', 'schengen-travel-insurance', 'visa-cover-letter', 'schengen-travel-itinerary']
NEXT_IN = ['passport-seva-document-upload', 'compress-pdf', 'watermark-id-copy', 'scam-message-checker']
NEXT_OTHER = ['passport-photo-checker', 'photos-to-pdf', 'compress-pdf', 'sponsorship-letter-for-visa']
NEXT_FORM = ['age-calculator', 'transparent-signature', 'jpg-to-pdf-under-200kb', 'compress-image']
NEXT_PHOTO = {'': NEXT_US,
              'us-passport-photo': NEXT_US, 'us-visa-photo': NEXT_US, 'ds-160-photo-upload-error': ['visa-document-checklist', 'compress-pdf', 'passport-photo-checker', 'scam-message-checker'],
              'schengen-visa-photo': NEXT_SCH, 'india-passport-photo': NEXT_IN, 'passport-seva-photo-upload': NEXT_IN, 'oci-photo': NEXT_IN, 'indian-visa-photo': NEXT_IN,
              'exam-form-photo-resizer': NEXT_FORM, 'dl-pan-photo-resize': NEXT_FORM, 'photo-with-name-and-date': NEXT_FORM, 'bank-exam-photo-signature-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'compress-image'],
              'sbi-clerk-photo-signature-size': ['bank-exam-photo-signature-size', 'transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb'], 'ibps-rrb-photo-signature-size': ['bank-exam-photo-signature-size', 'transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb'], 'rbi-assistant-photo-signature-size': ['bank-exam-photo-signature-size', 'transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb'], 'neet-photo-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf'], 'jee-main-photo-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf'], 'cuet-photo-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf'], 'upsc-photo-signature-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf'], 'ctet-photo-signature-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf'], 'gate-photo-signature-size': ['transparent-signature', 'age-calculator', 'jpg-to-pdf-under-200kb', 'unlock-pdf']}
NEXT_WHY = {'visa-document-checklist': 'Tick off every document you need', 'visa-cover-letter': 'Write your cover letter in 2 minutes',
            'schengen-travel-itinerary': 'Day-by-day plan the embassy asks for', 'compress-pdf': 'Get scans under the upload limit',
            'scam-message-checker': 'Got a "visa agent" or KYC message? Check it', 'ds-160-photo-upload-error': 'If the DS-160 rejects the photo',
            'passport-seva-document-upload': 'Your documents as one PDF under 1 MB', 'watermark-id-copy': 'Stamp ID copies so they can\'t be misused',
            'passport-photo-checker': 'Check a photo you already have', 'photos-to-pdf': 'Turn document photos into one PDF',
            'sponsorship-letter-for-visa': 'If someone else pays for your trip', 'transparent-signature': 'Signature at the right size and KB',
            'jpg-to-pdf-under-200kb': 'Certificates as a PDF under 200 KB', 'compress-image': 'Any image to an exact KB',
            'merge-pdf': 'Put all your documents in one PDF', 'split-pdf': 'Keep only the pages a form needs', 'unlock-pdf': 'Remove the password portals reject',
            'image-to-text': 'Copy text from a photo or scan', 'age-calculator': 'Your exact age on the notice date', 'passport-expiry-reminder': 'Get a reminder before it expires', 'us-passport-renewal': 'Renewing? Fee, address & checklist', 'passport-photo-print-sheet': 'Everyone\'s photos on one print',
            'sign-pdf': 'Sign a form without printing it', 'exam-form-photo-resizer': 'Photo at the form\'s px and KB',
            'compress-pdf-to-200kb': 'Most portals\' PDF limit', 'redact-document': 'Hide ID numbers before you share', 'remove-background': 'Cut out any photo, transparent PNG', 'pdf-to-word': 'Edit a PDF in Word', 'image-upscaler': 'Make a small photo sharper', 'qr-code-generator': 'QR for a link, UPI or Wi-Fi', 'schengen-travel-insurance': 'Check your policy meets the €30,000 rule', 'visa-application-kit': 'Every step of your application in order', 'jpg-to-pdf': 'Photos into one PDF', 'pdf-to-jpg': 'PDF pages as images', 'resize-image': 'Set width, height and KB'}


def next_steps(slugs, here):
    items = ''.join(f'<li><a href="{s}/" data-next="{s}"><b>{e(NAV_LABEL.get(s) or short_name(s))}</b>'
                    + (f'<span>{e(NEXT_WHY[s])}</span>' if s in NEXT_WHY else '') + '</a></li>'
                    for s in slugs if s != here)
    return (f'<section class="nextsteps hide" id="vpb-next" aria-labelledby="vpb-next-h" tabindex="-1">'
            f'<h2 id="vpb-next-h">✅ Done! Your next steps</h2><p class="note">Free, and your files stay on this device.</p>'
            f'<ul>{items}</ul>{claim_nudge(here)}</section>')


# Owner asked 19 Dec 2026: nudge to AtkaPaisa at the moment it's useful – right after someone finishes a PDF/document
# file, since many of these files go with a complaint. India visitors only (data-in). The link carries only the
# problem type (never anything about the file). Clicks counted as next-click-cs-<page>.
CLAIM_PAGES = {'compress-pdf': '', 'compress-pdf-to-100kb': '', 'compress-pdf-to-200kb': '', 'compress-pdf-to-1mb': '',
               'merge-pdf': '', 'photos-to-pdf': '', 'jpg-to-pdf': '', 'jpg-to-pdf-under-200kb': '', 'split-pdf': '',
               'redact-document': '?type=pay', 'watermark-id-copy': '?type=pay', 'sign-pdf': ''}


def claim_nudge(here):
    if here not in CLAIM_PAGES:
        return ''
    lead = ('Hid the numbers on a bank statement for a complaint?' if CLAIM_PAGES[here]
            else 'Sending these papers with a complaint?')
    return (f'<p class="xlink" data-in>⚖️ <b>{lead}</b> Rejected insurance claim, PF stuck, final salary (F&amp;F) unpaid, loan papers not returned, failed UPI/ATM '
            f'refund or a CIBIL error – <a href="https://atkapaisa.com/{CLAIM_PAGES[here]}#check" '
            f'target="_blank" rel="noopener" data-next="cs-{here}">check if the rules are on your side and get the letter →</a> '
            f'<span class="note">(AtkaPaisa, free, nothing uploaded)</span></p>')


def related(slugs):
    items = ''.join(f'<li><a href="{s}/">{e(short_name(s))}</a></li>' for s in slugs)
    return '<h2>Related tools</h2>\n<ul class="rel">' + items + '</ul>\n'



def faqs(guide):
    """Question/answer pairs from the 'Questions' section, for FAQ structured data."""
    m = re.search(r'<h2>(?:Questions|Pertanyaan|Preguntas|Perguntas|सवाल)</h2>(.*)', guide, re.S)
    if not m:
        return []
    strip = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
    return [(strip(q), strip(a)) for q, a in re.findall(r'<h3>(.*?)</h3>\s*<p>(.*?)</p>', m.group(1), re.S)]


# Pinterest website claim (12 Dec 2026). Keep: removing it unclaims the site. Homepage only.
PINTEREST_VERIFY = '<meta name="p:domain_verify" content="e09864159d0d1b8b3391f1eb1a52cab6"/>\n'


MOBILE_TOOLS_CSS = """<style>
@media(max-width:820px){
.strip .mobile-tools{margin-top:10px}
.mobile-tools>a,.mobile-tools summary,.mobile-tools .packline a,.mobile-tools .pdfline a{
 display:flex;align-items:center;justify-content:center;min-height:44px;padding:6px 10px;border-radius:9px;
 color:white;background:rgba(255,255,255,.1);font-size:15px;line-height:1.35;text-align:center;text-decoration:none;cursor:pointer}
.mobile-tools>a{background:#fff;color:#173353;font-weight:700}
.mobile-tools summary{margin-top:8px;font-weight:600}
.mobile-tools summary:after{content:"＋";margin-left:10px}
.mobile-tools details[open] summary:after{content:"−"}
.mobile-tools .packline,.mobile-tools .pdfline{display:grid;grid-template-columns:1fr 1fr;gap:7px;opacity:1}
.mobile-tools .group-title{grid-column:1/-1;font-size:14px;padding:6px 0 0}
.strip .checked a,.pk .note a,.pk .pkrow a{display:inline-flex;align-items:center;min-height:44px}
.strip .checked{line-height:1.35}
.strip:has(.mobile-tools){padding-block:14px}
.strip:has(.mobile-tools) .checked{margin:0;font-size:13px}
.pk summary,.pk .linkbtn{min-height:44px;cursor:pointer}
.pk input,.pk select,.pk textarea{font:inherit;font-size:16px;max-width:100%;box-sizing:border-box}
.pk input:not([type=checkbox]),.pk select{min-height:46px}
.pk textarea{min-height:90px;padding:10px;border:1px solid #91a6bc;border-radius:8px}
.pk input[type=file]::file-selector-button{min-height:44px;padding:0 12px;background:#e7f2ff;border:1px solid #a7c2de;border-radius:8px;color:#163859;font:inherit}
.pk .btn{white-space:normal;max-width:100%;min-height:46px}
.pk :is(input,textarea,select,button,summary){scroll-margin-block:80px 100px}
.pk{overflow-wrap:anywhere}
}
</style>"""
def photo_preloads():
    return f"""<link rel="preload" as="script" href="seg/selfie_segmentation.js">
<link rel="preload" as="script" href="fd/face_detection.js">
<link rel="preload" as="script" href="{v('assets/core.js')}">
<link rel="preload" as="script" href="{v('assets/app.js')}">
<link rel="preload" as="script" href="{v('assets/flow.js')}">
"""

def head(title, desc, url, ld, extra='', robots=''):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="{BASE}">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">{robots}
<meta property="og:type" content="website">
<meta property="og:site_name" content="VisaPhotoBooth">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{URL}og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f3a5f">
{PINTEREST_VERIFY if url == URL else ''}<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="preload" href="assets/fonts/archivo-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<script>{REGION_JS}window.VPB_PAY={json.dumps(PAY)};window.VPB_LANGBAR={json.dumps(LANG_BAR, ensure_ascii=False)};</script>
<link rel="stylesheet" href="{v('assets/app.css')}">
{COUNTER}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{extra}{(MOBILE_TOOLS_CSS + chr(10)) if url == URL + 'application-pack/' else ''}{photo_preloads() if url == URL else ''}</head>
"""


# ---------- homepage (23 Dec 2026: US passport and visa photos only; everything else is one tap away on /all-tools/) ----------
HOME_OTHER = ['uk-passport-photo', 'schengen-visa-photo', 'canada-passport-photo', 'canada-visa-photo', 'australia-passport-photo', 'new-zealand-passport-photo',
              'india-passport-photo', 'oci-photo', 'indian-visa-photo', 'china-visa-photo', 'ireland-passport-photo-online']

HOME_GUIDE = """<h2>Which US photo do you need?</h2>
<ul class="uscards">
<li><a href="us-passport-photo/" data-next="home-us-passport"><b>US passport</b><span>New passport or renewal by mail. A 2×2 inch print.</span></a></li>
<li><a href="us-visa-photo/" data-next="home-us-visa"><b>US visa (DS-160)</b><span>Square JPEG, 600×600 px, 240 KB or less.</span></a></li>
<li><a href="us-passport-renewal/" data-next="home-us-renewal"><b>Passport renewal</b><span>Online or by mail: which one, the fee and the photo.</span></a></li>
<li><a href="ds-160-photo-upload-error/" data-next="home-ds160-error"><b>DS-160 photo rejected</b><span>What the error means and how to fix it.</span></a></li>
<li><a href="dv-lottery-photo/" data-next="home-dv"><b>Green card lottery (DV)</b><span>One digital photo for each person.</span></a></li>
<li><a href="baby-passport-photo/" data-next="home-baby"><b>Baby passport</b><span>How to photograph a newborn at home.</span></a></li>
</ul>
<h2>US photo rules</h2>
<table>
<tr><th>Print size</th><td>2×2 inches (51×51 mm)</td></tr>
<tr><th>Digital size for a visa</th><td>Square JPEG, 600×600 to 1200×1200 px, 240 KB or less</td></tr>
<tr><th>Head height</th><td>1 to 1 3/8 inches, chin to top of head (50–69% of the photo)</td></tr>
<tr><th>Background</th><td>Plain white or off-white, no shadows</td></tr>
<tr><th>Glasses</th><td>Take them off</td></tr>
<tr><th>Editing</th><td>Not allowed, including changing the background</td></tr>
<tr><th>How recent</th><td>Taken in the last 6 months</td></tr>
</table>
<p class="note">Checked on {CHECKED} against the <a href="https://travel.state.gov/content/travel/en/passports/how-apply/photos.html" rel="nofollow">US Department of State photo rules</a>. If they differ, follow the official page.</p>
<h2>How it works</h2>
<ol>
<li><b>Take the photo.</b> Stand in front of a plain white wall, facing a window. Ask someone to take it from about 4 feet away.</li>
<li><b>Add it above.</b> Your head is sized and centered for you. Your face and background are not edited.</li>
<li><b>Download it.</b> Use the digital photo online, or print the 4×6 sheet at a pharmacy and cut out your 2×2 photos.</li>
</ol>
<h2>Questions</h2>
<h3>Is it free?</h3>
<p>Yes. You can download the digital photo and the 4×6 print sheet with no watermark and no sign-up.</p>
<h3>Is my photo uploaded anywhere?</h3>
<p>No. Everything runs in your own browser, so your photo never leaves your phone or computer. <a href="why-no-upload/">How to check this yourself</a>.</p>
<h3>Will my photo be accepted?</h3>
<p>The tool sets the size and head height from the official rules and checks your photo before you download it. The passport or visa office makes the final decision, so follow the lighting and background tips too.</p>
<h3>Why don't you replace my background with white?</h3>
<p>The State Department does not accept photos changed with software, apps, filters or AI. For US photos the tool keeps your real background and warns you if the wall is not plain and light.</p>
<h3>Can I take the photo with my phone?</h3>
<p>Yes. Have someone else take it at eye level. Selfies held at arm's length often distort the face.</p>
<h2>Need a photo for another country?</h2>
<p>Choose it in step 1 above, or open its guide: {OTHER}. <a href="passport-photo-size-by-country/">Compare all sizes</a>.</p>
<p>Visa agent or photo shop? <a href="for-visa-agents/" data-next="agent-page">See a client page with your own name on it</a>. Need a photo from someone else? <a href="request-a-photo/" data-next="request-photo">Send them a link</a>.</p>
"""

HOME_NAV_US = ['us-passport-photo', 'us-visa-photo', 'us-passport-renewal', 'ds-160-photo-upload-error', 'dv-lottery-photo', 'baby-passport-photo', 'passport-photo-checker', 'passport-photo-rejected']

# First visit starts on the US photo; a returning visitor's own last choice and ?doc= links still win.
HOME_DOC_JS = """<script>
(function(){var s=null;try{s=localStorage.getItem('vpb-doc')}catch(e){}
if(s)return;window.DEFAULT_DOC='us';
document.addEventListener('DOMContentLoaded',function(){var d=document.getElementById('doc');
if(d)d.addEventListener('change',function(){try{localStorage.setItem('vpb-doc',d.value)}catch(e){}});});})();
</script>
"""


def home_guide():
    other = ', '.join(f'<a href="{s}/">{e(short_name(s))}</a>' for s in HOME_OTHER)
    return HOME_GUIDE.replace('{CHECKED}', checked_date()).replace('{OTHER}', other)


def home_navbar():
    """Brand, US photo menu, All tools and search. No PDF/image/safety menus and no phone tab bar."""
    links = ''.join(f'<a href="{s}/">{e(NAV_LABEL.get(s) or short_name(s))}</a>' for s in HOME_NAV_US)
    bar = tabbar()
    find = '<div class="tscrim" hidden></div>' + bar[bar.index('<div class="tsheet" id="ts-find"'):]
    return ('<a class="skip" href="#content">Skip to main content</a>'
            '<nav class="topnav" aria-label="Main menu"><a class="brand" href="">VisaPhotoBooth</a>'
            f'<details class="dd" data-nav="photos"><summary>US photos</summary><div class="mm"><div>{links}</div></div></details>'
            '<a class="navall" href="all-tools/" data-next="home-all-tools">All tools</a>'
            '<button type="button" class="findbtn" data-sheet="find" aria-label="Find a tool">🔍</button></nav>' + find)


def home_footer():
    return ('<footer class="foot"><p><a href="all-tools/">All tools</a><a href="passport-photo-size-by-country/">Photo sizes by country</a>'
            '<a href="why-no-upload/">Why nothing is uploaded</a><a href="add-to-your-site/">Add to your website</a><a href="about/">About</a>'
            '<a href="privacy/">Privacy</a><a href="terms/">Terms</a><a href="contact/">Contact / report a problem</a></p>'
            # kept on purpose: this page already gets Google visits, so it keeps its homepage link
            '<p lang="id"><a href="id/kompres-pdf/" data-next="home-id-compress-pdf">Bahasa Indonesia: Kompres PDF</a></p>'
            f'<p class="fmail">Questions or a rejected photo? Email {email_link()}</p>'
            '<p>Your photo is processed on your own device and never uploaded. Not affiliated with any government.</p></footer>')


def all_tools_html():
    """Every page, grouped. Built from the same lists as the menus; anything not in a menu lands in the last group."""
    groups, seen = [], {'', 'all-tools', 'privacy', 'terms', 'contact', 'about', 'for-visa-agents', 'add-to-your-site'}
    P = NAV_PHOTOS
    order = [('US passport and visa photos', HOME_NAV_US), ('Photos for other countries', P[0][1]),
             ('Check and prepare', P[1][1] + ['passport-size-photo']), ('PDF tools', TAB_SHEETS[1][3][0][1] + TAB_SHEETS[1][3][1][1]),
             ('Image tools', TAB_SHEETS[2][3][0][1] + TAB_SHEETS[2][3][1][1] + TAB_SHEETS[2][3][2][1]),
             ('Visa letters', NAV_FILES[3][1]), ('Protect your documents', ['watermark-id-copy', 'redact-document', 'scam-message-checker', 'why-no-upload']),
             ('Exam and Indian forms', P[2][1] + P[3][1])]
    for name, slugs in order:
        new = [x for x in dict.fromkeys(slugs) if x not in seen]
        seen.update(new)
        groups.append((name, new))
    rest = [x[0] for x in PAGES + TOOLS + INFO if x[0] not in seen]
    groups.append(('More tools', rest))
    out = ''
    for name, slugs in groups:
        extra = '<li><a href="passport-photo-sheet-calculator/">Photo sheet calculator</a></li>' if name == 'More tools' else ''
        out += (f'<section{din_all(slugs)}><h2>{e(name)}</h2><ul class="rel">'
                + ''.join(f'<li{din(x)}><a href="{x}/">{e(NAV_LABEL.get(x) or short_name(x))}</a></li>' for x in slugs) + extra + '</ul></section>\n')
    for k, v_ in LANGS.items():
        out += (f'<section lang="{k}"{" data-in" if k == "hi" else ""}><h2><a href="{k}/">{e(v_["name"])}</a></h2><ul class="rel">'
                + ''.join(f'<li><a href="{t[0]}/">{e(t[6])}</a></li>' for t in v_['pages'].values()) + '</ul></section>\n')
    return out


def checked_date():
    d = datetime.date.fromisoformat(RULES_CHECKED)
    return f'{d.day} {d.strftime("%b %Y")}'


# custom-size photo pages: preset px/KB for the 'ex' document, and whether the name & date stamp starts switched on
EX_PAGES = {
 'photo-with-name-and-date': ({'w': 200, 'h': 230, 'min': 20, 'max': 50}, True),
 'bank-exam-photo-signature-size': ({'w': 200, 'h': 230, 'min': 20, 'max': 50}, False),
 'sbi-clerk-photo-signature-size': ({'w': 200, 'h': 230, 'min': 20, 'max': 50}, False),
 'ibps-rrb-photo-signature-size': ({'w': 200, 'h': 230, 'min': 20, 'max': 50}, False),
 'rbi-assistant-photo-signature-size': ({'w': 200, 'h': 230, 'min': 20, 'max': 50}, False),
 'neet-photo-size': ({'w': 350, 'h': 450, 'min': 10, 'max': 200}, False),
 'jee-main-photo-size': ({'w': 350, 'h': 450, 'min': 10, 'max': 200}, False),
 'cuet-photo-size': ({'w': 350, 'h': 450, 'min': 10, 'max': 200}, False),
 'upsc-photo-signature-size': ({'w': 400, 'h': 500, 'min': 20, 'max': 200}, False),
 'ctet-photo-signature-size': ({'w': 350, 'h': 450, 'min': 10, 'max': 100}, False),
 'gate-photo-signature-size': ({'w': 360, 'h': 480, 'min': 50, 'max': 200}, False),
}


TOOL_FOLLOWUP = {
  "compress-image-to-50kb": "<section class=\"band\" aria-label=\"Photo upload troubleshooting\"><div class=\"pane\" style=\"max-width:740px;margin:auto\"><h2>Why did the form reject a photo under 50 KB?</h2><p>Check the minimum size, pixel dimensions and format. A 16 KB photo can still fail a 20–50 KB requirement. For a form asking for 200 × 230 pixels, check both dimensions after compression.</p><a class=\"btn sec\" style=\"min-height:44px;max-width:100%;white-space:normal;box-sizing:border-box\" href=\"application-pack/#upload-check\" data-next=\"50kb-check-requirements\">Check against a portal screenshot</a><p class=\"note\">Crop out personal details first. You can also enter the limits manually.</p></div></section>",
  "passport-photo-print-sheet": "<section class=\"band\" aria-label=\"Photo studio pilot\"><div class=\"pane\" style=\"max-width:740px;margin:auto\"><h2>Printing photos for customers?</h2><p>Use the free sheet above for mixed sizes. If your studio needs to prepare multiple sheets in batches, request a quote for the proposed paid pilot.</p><a class=\"btn sec\" style=\"min-height:44px;max-width:100%;white-space:normal;box-sizing:border-box\" href=\"mailto:contact@visaphotobooth.com?subject=Studio%20batch%20printing%20pilot&amp;body=Please%20send%20pricing%20for%20the%20studio%20pilot.%0AWeekly%20photo%20volume%3A%20%0APaper%20sizes%3A%20%0AMain%20printing%20challenge%3A%20\" data-next=\"sheet-studio-pricing\">Request studio pricing</a><p class=\"note\" style=\"overflow-wrap:anywhere\">Or email contact@visaphotobooth.com with your weekly volume and paper sizes. Leave out photos and customer details.</p></div></section>"
}

def simple_photo_home(page):
    start = page.index('<header class="strip">')
    end = page.index('<main class="band"', start)
    intro = page[start:end]
    title = intro.split('<h1>')[1].split('</h1>')[0]
    header = f"""<header class="strip simple-photo">
<h1>{title}</h1><span>2×2 inch · Free · No watermark · <a style="color:inherit;text-decoration:underline" href="passport-photo-rejected/" data-next="home-rejection">Photo rejected? Fix it</a></span>
</header>
<style>
header.simple-photo{{padding-block:14px}}
.simple-photo h1{{font-size:clamp(22px,3vw,32px);margin-bottom:4px}}
.simple-photo span{{font-size:14px}}
#content.band{{padding-top:18px}}
#content:not(.fl) .app{{max-width:620px;margin:auto;grid-template-columns:minmax(0,1fr);gap:12px}}
#content:not(.fl) label.empty{{aspect-ratio:auto!important;min-height:165px;max-width:100%;padding:16px}}
#content .priv{{margin-top:10px}}
#photo-options summary{{cursor:pointer;padding:12px 0;font-weight:700}}
.topnav .mm{{grid-template-columns:minmax(240px,1fr)}}
.navall{{color:#fff;font:600 15px Inter,sans-serif;text-decoration:none;padding:10px 14px;min-height:44px;box-sizing:border-box;display:flex;align-items:center;border-radius:999px;white-space:nowrap}}
.navall:hover{{background:rgba(255,255,255,.14)}}
.uscards{{list-style:none;padding:0;margin:14px 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}}
.uscards li{{margin:0}}
.guide .uscards a{{display:block;height:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:12px;padding:14px 16px;text-decoration:none;color:var(--ink)}}
.guide .uscards a:hover{{border-color:var(--link)}}
.uscards b{{display:block;color:var(--link)}}
.uscards span{{font-size:15px;color:var(--mut)}}
@media(max-width:600px){{body{{padding-bottom:0}}.sbar{{bottom:0}}.installbar{{bottom:12px}}.uscards{{grid-template-columns:1fr}}}}
@media(max-width:760px){{#photo-options summary{{display:none}}}}
</style>
"""
    page = page[:start] + header + page[end:]
    page = page.replace('<p class="stepl"><span class="num" aria-hidden="true">3</span>Adjust if needed</p>', '<details id="photo-options"><summary>Adjust the photo</summary>', 1)
    page = page.replace('<ul class="tips" id="tips">', '</details><ul class="tips" id="tips">', 1)
    page = page.replace('Front-facing, against a plain light wall. Then drag to move and pinch or use the slider to zoom.', 'Face the camera against a plain, light wall.')
    page = page.replace('📷 Tap here to choose a photo', '📷 Choose a photo')
    page = page.replace('>Make my photo</button>', '>3. Make my photo</button>', 1)
    page = page.replace('Your photo is processed in your own browser. It is never uploaded or stored. We only count visits and button clicks anonymously, with no cookies.', 'Your photo stays on this device.')
    below = """<script>
(function(){
 const options=document.getElementById('photo-options');
 const phone=matchMedia('(max-width:760px)');
 function sync(){options.open=phone.matches;}
 sync();
 if(phone.addEventListener) phone.addEventListener('change',sync);
 else phone.addListener(sync);
})();
</script>
"""
    return page.replace('<article class="guide"', below + '<article class="guide"', 1)


def tool_page(slug, doc, title, desc, h1, lede, short):
    url = URL + (slug + '/' if slug else '')
    if slug:
        guide = open(os.path.join(ROOT, 'content', slug + '.html'), encoding='utf-8').read()
    else:
        guide = home_guide()
    graph = [{
        '@type': 'WebApplication', 'name': re.sub(r' –.*', '', title), 'url': url, 'description': desc,
        'applicationCategory': 'MultimediaApplication', 'operatingSystem': 'Any (runs in the browser)',
        'browserRequirements': 'Requires JavaScript', 'isAccessibleForFree': True,
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    }]
    if not slug:
        # Trust plan item e (15 Dec 2026): who runs the site. Facts only – no ratings/AggregateRating
        # until real review data exists; no founder name until Rajesh approves showing it.
        org = URL + '#organization'
        graph[0]['publisher'] = {'@id': org}
        graph += [
            {'@type': 'Organization', '@id': org, 'name': 'VisaPhotoBooth', 'url': URL,
             'logo': {'@type': 'ImageObject', 'url': URL + 'assets/icon-512.png', 'width': 512, 'height': 512},
             'email': '@'.join(CONTACT),
             'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer support',
                              'email': '@'.join(CONTACT), 'url': URL + 'contact/'},
             'description': 'Independent website with free passport, visa and exam photo tools that run in the browser. Not affiliated with any government.'},
            {'@type': 'WebSite', '@id': URL + '#website', 'name': 'VisaPhotoBooth', 'url': URL,
             'inLanguage': 'en', 'publisher': {'@id': org}},
        ]
    if slug:
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Passport & visa photo maker', 'item': URL},
            {'@type': 'ListItem', 'position': 2, 'name': short, 'item': url}]})
    qa = faqs(guide)
    if qa:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]})
    extra = f'<script>window.DEFAULT_DOC="{doc}";</script>\n' if doc else ('' if slug else HOME_DOC_JS)
    if slug in EX_PAGES:
        extra += f'<script>window.EX_DEFAULT={json.dumps(EX_PAGES[slug][0])};window.STAMP_DEFAULT={"true" if EX_PAGES[slug][1] else "false"};</script>\n'
    page = (head(title, desc, url, {'@context': 'https://schema.org', '@graph': graph}, extra) +
            f"""<body>
{navbar() if slug else home_navbar()}
<header class="strip">
  <h1>{h1}</h1>
  <p>{lede}</p>
  <p class="checked">✓ Sizes checked against official government sources on {checked_date()} · <a href="passport-photo-size-by-country/">See the sources</a></p>
  {pack_line(slug)}
  
</header>
<aside class="launch" aria-label="Free to use">✅ <b>100% free</b> — no watermark, no sign-up. Make and download your photo now.</aside>
{APP if slug else APP.replace('<select id="doc"></select>', '<select id="doc"><option disabled selected>Loading photo sizes…</option></select>')}
{next_steps(NEXT_PHOTO.get(slug, NEXT_PHOTO['']), slug)}
<article class="guide" role="region" aria-label="Guide">
{guide}</article>
{footer() if slug else home_footer()}

<script defer src="seg/selfie_segmentation.js"></script>
<script defer src="fd/face_detection.js"></script>
<script defer src="{v('assets/core.js')}"></script>
{REQUEST_TOOL_JS() if slug == 'exam-form-photo-resizer' else ''}<script defer src="{v('assets/app.js')}"></script>
<script defer src="{v('assets/flow.js')}"></script>
</body>
</html>
""")
    page = page.replace(REGION_JS, REGION_JS + FLOW_WAIT_JS, 1)
    return page if slug else simple_photo_home(page)


TOOL_APPS['scam'] = """<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <div class="drop shotdrop" id="drop">
        <p><b>Upload a screenshot or photo of the message</b><span class="nomob"> – or drop / paste it here</span></p>
        <label class="btn pri" for="shot">📷 Choose screenshot<input id="shot" type="file" accept="image/*,.heic,.heif" multiple></label>
        <p class="note" id="ost" aria-live="polite">WhatsApp, SMS, email or a photo of a letter · read on this device</p>
      </div>
      <label class="lab" for="msg">Or paste the message text</label>
      <textarea id="msg" class="scamin" rows="7" placeholder="Paste or type the SMS, WhatsApp message or email here…" spellcheck="false" autocomplete="off"></textarea>
      <div class="acts top"><button class="btn pri" id="go">Check message</button><button class="btn sec" id="paste">Paste</button><button class="btn sec" id="clr">Clear</button></div>
      <p class="note">Try an example: <button type="button" class="linkbtn" data-ex="kyc">KYC block</button> · <button type="button" class="linkbtn" data-ex="arrest">Digital arrest</button> · <button type="button" class="linkbtn" data-ex="job">Part-time job</button> · <button type="button" class="linkbtn" data-ex="hi">बिजली कटेगी</button></p>
      <a class="badge" href="why-no-upload/"><span aria-hidden="true">🔒</span><span><b>Your message never leaves this device.</b> Checked in your browser, nothing is uploaded or saved. <u>How to check</u></span></a>
    </section>
    <section aria-label="Result">
      <div class="chips" role="group" aria-label="Language"><button type="button" data-lang="en">English</button><button type="button" data-lang="hi">हिन्दी</button></div>
      <div id="res" class="scamres" aria-live="polite"></div>
      <div class="acts top hide" id="acts2"><button class="btn pri" id="wa">Warn family on WhatsApp</button><button class="btn sec" id="cp">Copy warning</button></div>
      <div class="todo" id="todo"></div>
    </section>
  </div>
</main>"""


TOOL_APPS['upscale'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a photo', btn='Choose photo').replace(' multiple>', '>').replace('one or many', 'small, blurry or old photos')}
      <canvas id="pv" class="pv checker hide" aria-label="Your upscaled image"></canvas>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <span class="lab" id="slab">Make it</span>
      <div class="chips" id="sc" role="group" aria-labelledby="slab"><button type="button" data-s="2">2× bigger</button><button type="button" data-s="4">4× bigger</button></div>
      <div class="row">
        <div><label for="q">Quality</label><select id="q"><option value="medium">Standard – fast (3 MB model)</option><option value="thick">Best detail – slower (28 MB model)</option></select></div>
        <div><label for="fmt">Save as</label><select id="fmt"><option value="png">PNG – best quality</option><option value="jpg">JPG – smaller file</option></select></div>
      </div>
      <div class="acts top"><button class="btn pri" id="go" disabled>Upscale</button></div>
      <p class="spec">Works best on photos up to about 1000 px. Results are capped at 4096 px on the longest side.</p>
      <div id="acts" class="hide">
        <p class="meta" id="meta" aria-live="polite"></p>
        <div class="acts"><button class="btn pri" id="dl">Download</button><button class="btn sec" id="cmp">Compare (hold)</button><button class="btn sec hide" id="shr">Share…</button></div>
      </div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>"""

TOOL_APPS['pdfword'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <div class="drop" id="drop">
        <p><b>Drop a PDF here</b></p>
        <label class="btn pri" for="files">Choose PDF<input id="files" type="file" accept="application/pdf,.pdf"></label>
        <p class="note">The PDF is converted on this device – it is not uploaded</p>
      </div>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <label class="chk"><input type="checkbox" id="ocr" checked> Read scanned pages (photos of paper)</label>
      <label for="lang">Language of scanned pages</label>
      <select id="lang"><option value="eng">English</option><option value="hin">हिन्दी (Hindi)</option><option value="eng+hin">English + हिन्दी</option></select>
      <p class="spec">Text, headings, paragraphs, bold and italic are kept. Pictures and complex tables are not copied.</p>
    </section>
  </div>
  <div id="res" class="results hide">
    <p class="note" id="st" aria-live="polite"></p>
    <div class="card hide" id="outc">
      <h2>Your Word file</h2>
      <p class="meta" id="meta" aria-live="polite"></p>
      <div class="acts"><button class="btn pri" id="dl">Download Word (.docx)</button><button class="btn sec hide" id="shr">Share…</button><button class="btn sec" id="clr">Clear</button></div>
      <details><summary>Preview the text</summary><pre id="prev" class="prevtext"></pre></details>
    </div>
  </div>
</main>"""

TOOL_APPS['qr'] = """<main class="band" id="content">
  <div class="tool">
    <section aria-label="What the QR code opens">
      <span class="lab" id="tlab">QR code for</span>
      <div class="chips" id="types" role="group" aria-labelledby="tlab"></div>
      <div id="fields" class="qrfields"></div>
      <p class="note warn" id="warn" aria-live="polite"></p>
      <h2 class="sub top">Look</h2>
      <div class="row">
        <div><label for="fg">Code colour</label><input id="fg" type="color" value="#000000"></div>
        <div><label for="bg">Background</label><input id="bg" type="color" value="#ffffff"></div>
      </div>
      <label for="cap">Text under the code <span class="note">(optional)</span></label>
      <input id="cap" type="text" maxlength="40" placeholder="e.g. Scan to pay · Free Wi-Fi · Menu">
      <div class="row">
        <div><label for="logo">Logo in the middle <span class="note">(optional)</span></label><input id="logo" type="file" accept="image/*"> <button type="button" class="btn sec hide" id="nologo">Remove logo</button></div>
        <div><label for="ecc">Damage tolerance</label><select id="ecc"><option value="L">Low – smallest code</option><option value="M">Medium</option><option value="Q">High</option><option value="H">Highest – for print and logos</option></select></div>
      </div>
      <label for="px">PNG size</label>
      <select id="px"><option value="512">512 px – screens, WhatsApp</option><option value="1024">1024 px – print up to 10 cm</option><option value="2048">2048 px – posters, banners</option></select>
    </section>
    <section class="pane" aria-label="Your QR code">
      <canvas id="pv" class="pv hide" aria-label="Your QR code"></canvas>
      <div id="acts" class="hide"><div class="acts"><button class="btn pri" id="dpng">Download PNG</button><button class="btn sec" id="dsvg">Download SVG (print)</button><button class="btn sec hide" id="shr">Share…</button></div></div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>"""

TOOL_APPS['bgremove'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a photo', btn='Choose photo').replace(' multiple>', '>').replace('one or many', 'people, products, pets, logos')}
      <canvas id="pv" class="pv checker hide" aria-label="Your image with the background removed"></canvas>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <span class="lab" id="blab">New background</span>
      <div class="chips" id="bgs" role="group" aria-labelledby="blab">
        <button type="button" data-bg="none">Transparent</button><button type="button" data-bg="white">White</button><button type="button" data-bg="grey">Light grey</button><button type="button" data-bg="blue">Blue</button><button type="button" data-bg="red">Red</button><button type="button" data-bg="black">Black</button><button type="button" data-bg="custom">Colour…</button>
      </div>
      <div class="row">
        <div><label for="col">Your colour</label><input id="col" type="color" value="#2563eb"></div>
        <div><label for="soft">Edges</label><select id="soft"><option value="0">Softer – hair, fur</option><option value="1">Natural</option><option value="2">Clean</option><option value="3">Sharp – logos, products</option></select></div>
      </div>
      <label class="chk"><input type="checkbox" id="crop"> Crop to the subject</label>
      <p class="spec">The first time, your browser downloads the AI model once (about 60 MB). After that it works even offline.</p>
      <div id="acts" class="hide">
        <p class="meta" id="meta" aria-live="polite"></p>
        <div class="acts"><button class="btn pri" id="dpng">Download PNG</button><button class="btn sec hide" id="djpg">Download JPG</button><button class="btn sec hide" id="shr">Share…</button><button class="btn sec" id="clr">Clear</button></div>
      </div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>"""

TOOL_APPS['merge'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='PDFs or photos', btn='Choose PDFs or photos').replace('accept="image/*,.heic,.heif"', 'accept="application/pdf,.pdf,image/*,.heic,.heif"').replace('JPG, PNG, WebP or HEIC · one or many', 'PDF, JPG, PNG or HEIC · add as many as you need')}
      {BADGE}
    </section>
    <section aria-label="Files to merge">
      <div id="res" class="hide">
        <ol class="flist" id="list"></ol>
        <div class="acts top"><button class="btn pri" id="go">Merge into one PDF</button><button class="btn sec" id="clr">Clear</button></div>
      </div>
      <p class="note" id="st" aria-live="polite">Your files are put together in the order shown. Photos become A4 pages.</p>
    </section>
  </div>
</main>"""

TOOL_APPS['split'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a PDF', btn='Choose PDF').replace('accept="image/*,.heic,.heif" multiple', 'accept="application/pdf,.pdf"').replace('JPG, PNG, WebP or HEIC · one or many', 'One PDF file')}
      {BADGE}
    </section>
    <section aria-label="What to do with the pages">
      <div id="res" class="hide">
        <p class="meta" id="info"></p>
        <fieldset class="opts"><legend class="lab">What do you need?</legend>
          <label><input type="radio" name="sm" value="pick" checked> Pick pages → one new PDF</label>
          <label><input type="radio" name="sm" value="remove"> Remove pages</label>
          <label><input type="radio" name="sm" value="each"> Every page as its own PDF</label>
        </fieldset>
        <div id="rngrow"><label class="lab" for="rng" id="rngl">Pages to keep, in this order</label><input type="text" id="rng" placeholder="e.g. 1-3, 5, 8" inputmode="text" autocomplete="off"></div>
        <div class="acts top"><button class="btn pri" id="go">Extract pages &amp; download</button></div>
      </div>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
  </div>
</main>"""

TOOL_APPS['unlock'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a locked PDF', btn='Choose PDF').replace('accept="image/*,.heic,.heif" multiple', 'accept="application/pdf,.pdf"').replace('JPG, PNG, WebP or HEIC · one or many', 'One PDF file · you need its password')}
      {BADGE}
    </section>
    <section aria-label="Password">
      <div id="res" class="hide">
        <p class="meta" id="info"></p>
        <div id="pwrow" class="hide"><label class="lab" for="pw">PDF password</label><input type="password" id="pw" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="The password you use to open this PDF">
          <label class="note"><input type="checkbox" id="show"> Show password</label></div>
        <div class="acts top"><button class="btn pri hide" id="go">Unlock &amp; download</button></div>
      </div>
      <p class="note" id="st" aria-live="polite">Choose a PDF that asks for a password when you open it.</p>
    </section>
  </div>
</main>"""

TOOL_APPS['ocr'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='a photo, screenshot or scanned PDF', btn='Choose photo or PDF').replace('accept="image/*,.heic,.heif"', 'accept="image/*,.heic,.heif,application/pdf,.pdf"').replace('JPG, PNG, WebP or HEIC · one or many', 'JPG, PNG, HEIC or PDF · one or many')}
      <label class="lab" for="lang">Language of the text</label>
      <select id="lang"><option value="eng">English</option><option value="hin">हिन्दी (Hindi)</option><option value="eng+hin">English + हिन्दी</option></select>
      {BADGE}
    </section>
    <section aria-label="Text found">
      <label class="lab" for="out">Text from your file</label>
      <textarea id="out" class="scamin" rows="10" placeholder="The text appears here. You can edit it before copying." spellcheck="false"></textarea>
      <div class="acts top"><button class="btn pri" id="copy">Copy text</button><button class="btn sec" id="txt">Download .txt</button><button class="btn sec" id="clr">Clear</button></div>
      <div id="res" class="hide"></div>
      <p class="note" id="st" aria-live="polite">The first time, the text reader (about 8 MB) downloads once – after that it works offline.</p>
    </section>
  </div>
</main>"""

TOOL_APPS['pack'] = """<main class="band" id="content">
  <div class="tool pk">
    <section class="pane hide" id="pk-pick" aria-labelledby="pkql">
      <label class="lab" id="pkql" for="pkq">What are you applying for?</label>
      <input id="pkq" class="ltxt" type="search" placeholder="Type an exam, job or visa – e.g. SBI, NEET, US visa" autocomplete="off">
      <div id="pklist" class="pklist"></div>
      <p id="pknone" class="note" hidden>Not listed yet? Use the <a href="exam-form-photo-resizer/">form photo resizer</a> and the <a href="transparent-signature/">signature tool</a> with the sizes from your notice.</p>
    </section>
    <section id="pk-view" class="hide" aria-labelledby="pkname">
      <p class="pkhead"><span class="note">Your pack for</span> <button type="button" class="linkbtn" id="pkchange">Change</button></p>
      <h2 id="pkname" class="sub"></h2>
      <p id="pkprog" class="pkprog" aria-live="polite"></p>
      <p id="pkwarn" class="note warn"></p>
      <ol id="pkitems" class="pkitems"></ol>
      <div class="acts"><button class="btn pri" id="pkzip" disabled>Download all files (ZIP)</button></div>
      <p class="note">🔒 Your files are kept only on this phone or computer, in this browser – never uploaded. <button type="button" class="linkbtn" id="pkdel">Delete them</button></p>
      <p id="pkinfo" class="note"></p>
    </section>
  </div>
</main>"""


TOOL_APPS['request'] = """<main class="band" id="content">
<style>
.rq{max-width:640px;margin:auto}
.rq label.lab{font-size:16px}
.rq input:not([type=checkbox]),.rq select{display:block;width:100%;box-sizing:border-box;font:16px Inter,system-ui,sans-serif;min-height:48px;padding:10px 12px;border:1px solid #8a97a8;border-radius:10px;background:var(--bg,#fff);color:var(--ink)}
.rq .four{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;margin:4px 0 10px}
.rq .four label{font-size:14px;margin:8px 0 4px;display:block}
.rq .ck{display:flex;gap:10px;align-items:center;font-size:16px;font-weight:600;min-height:44px;margin-top:12px}.rq .ck input{width:22px;height:22px}
.rq .btn{width:100%;min-height:52px;margin-top:12px;text-align:center}
.rq .pkit .btn{margin-top:0}
.rq .err{color:light-dark(#b3261e,#ff9d94);font-weight:600;min-height:1.4em;margin:10px 0 0}
.rq .rqcard{border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:18px}
.rq .rqcard h2{margin:0 0 8px;font-size:20px}
.rq .rqsafe{border:1px solid #d08a00;border-left-width:5px;border-radius:10px;padding:12px 14px;margin:0 0 16px;font-size:15px;line-height:1.5}
.rq .rqwho{font-size:18px;margin:0 0 12px;overflow-wrap:anywhere}
.rq canvas{display:block;width:220px;max-width:100%;height:auto;margin:14px auto 0;border:1px solid var(--line)}
.rq-answer .herolink,.rq-answer .guide,.rq-answer .nextsteps,.rq-answer header.strip>p:not(.home){display:none}
</style>
  <div class="rq">
    <section id="rqmake" aria-label="Make a request">
      <form id="rqform" novalidate>
        <label class="lab" for="rqphoto">Which photo do you need?</label>
        <select id="rqphoto"></select>
        <div class="four hide" id="rqpx">
          <div><label for="pw">Width (px)</label><input id="pw" inputmode="numeric" value="200"></div><div><label for="ph">Height (px)</label><input id="ph" inputmode="numeric" value="230"></div>
          <div><label for="pa">Minimum KB</label><input id="pa" inputmode="numeric" value="20"></div><div><label for="pb">Maximum KB</label><input id="pb" inputmode="numeric" value="50"></div>
        </div>
        <label class="ck"><input type="checkbox" id="rqsig"> I also need their signature</label>
        <div class="four hide" id="rqsx">
          <div><label for="sw">Width (px)</label><input id="sw" inputmode="numeric" value="140"></div><div><label for="sh">Height (px)</label><input id="sh" inputmode="numeric" value="60"></div>
          <div><label for="sa">Minimum KB</label><input id="sa" inputmode="numeric" value="10"></div><div><label for="sb">Maximum KB</label><input id="sb" inputmode="numeric" value="20"></div>
        </div>
        <label class="lab" for="rqname">Your name or organisation</label>
        <input id="rqname" type="text" maxlength="60" autocomplete="organization" placeholder="e.g. Asha Travels, Noida">
        <label class="lab" for="rqwa">Your WhatsApp number (optional)</label>
        <input id="rqwa" type="tel" autocomplete="tel" placeholder="With country code, e.g. 91 98765 43210">
        <label class="lab" for="rqby">Needed by (optional)</label>
        <input id="rqby" type="date">
        <p class="err" id="rqerr" role="alert"></p>
        <button class="btn pri" type="submit">Make my request link</button>
        <p class="note">🔒 No sign-up. Your details are only inside the link. Anyone with the link can see them.</p>
      </form>
      <div class="rqcard hide" id="rqout">
        <h2 id="rqouth" tabindex="-1">✅ Your link is ready</h2>
        <a class="btn pri" id="rqsend" target="_blank" rel="noopener">Send on WhatsApp</a>
        <label class="lab" for="rqlink">Link</label>
        <input id="rqlink" type="text" readonly>
        <button class="btn sec" type="button" id="rqcopy">Copy link</button>
        <p class="note" id="rqcopied" role="status"></p>
        <p><a id="rqopen" target="_blank" rel="noopener">See what they will see →</a></p>
        <div id="rqqrbox"><canvas id="rqqr" role="img" aria-label="QR code for your request link"></canvas>
        <button class="btn sec" type="button" id="rqqrdl">Download QR code</button></div>
      </div>
    </section>
    <section id="rqgot" class="hide" aria-label="Answer a request">
      <p class="rqwho">Request from <b id="rqfrom"></b><br><span class="note" id="rqwhen"></span></p>
      <p class="rqsafe"><b>We haven't checked who sent this.</b> Anyone can type any name. Only continue if you know them. This never needs an OTP, a password, an ID document or a payment.</p>
      <p class="note warn" id="rqwarn"></p>
      <ol class="pkitems" id="rqitems"></ol>
      <div class="rqcard hide" id="rqready">
        <h2>✅ Ready to send</h2>
        <label class="lab" for="rqme">Your name (goes in the file name)</label>
        <input id="rqme" type="text" maxlength="60" autocomplete="name" placeholder="e.g. Rahul Kumar">
        <button class="btn pri" type="button" id="rqsave"></button>
        <p class="note" id="rqsaved" role="status"></p>
        <a class="btn sec" id="rqchat" target="_blank" rel="noopener"></a>
        <p id="rqhow"></p>
        <button class="btn sec hide" type="button" id="rqshare">Or share by email or another app</button>
        <p class="note">🔒 Your files stay on this phone until you send them. <button type="button" class="linkbtn" id="rqdel">Delete them from this page</button></p>
        <p class="hide" id="rqown"><b>Need a photo from someone else?</b> <a href="request-a-photo/" id="rqnew">Make your own free request link →</a></p>
      </div>
    </section>
    <section id="rqbad" class="hide"><p>Part of the link is missing or changed. Ask the sender for the full link, or <a href="request-a-photo/">make your own request</a>.</p></section>
  </div>
</main>"""


TOOL_APPS['age'] = """<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <label class="lab" for="dob">Date of birth</label>
      <input type="date" id="dob" class="ltxt" autocomplete="bday">
      <label class="lab" for="asof">Age on this date</label>
      <input type="date" id="asof" class="ltxt">
      <p class="note">Quick pick: <button type="button" class="linkbtn" data-asof="today">Today</button> · <button type="button" class="linkbtn" data-asof="01-01">1 January</button> · <button type="button" class="linkbtn" data-asof="08-01">1 August</button> (this year)</p>
      <h2 class="sub top">Age limit in your notice <span class="note">(optional)</span></h2>
      <div class="row">
        <div><label for="amin">Minimum age</label><input id="amin" type="number" min="0" max="100" placeholder="e.g. 18" inputmode="numeric"></div>
        <div><label for="amax">Maximum age</label><input id="amax" type="number" min="0" max="100" placeholder="e.g. 30" inputmode="numeric"></div>
      </div>
    </section>
    <section aria-label="Your age">
      <div id="out" class="ageout" aria-live="polite"></div>
    </section>
  </div>
</main>"""


TOOL_APPS['expiry'] = """<main class="band" id="content">
  <div class="tool">
    <section class="pane lform" aria-label="Add a document">
      <h2 class="sub">Add a passport, visa or ID</h2>
      <label class="lab" for="xwho">Whose document?</label>
      <input id="xwho" class="ltxt" maxlength="40" placeholder="e.g. Me, Riya, Dad" autocomplete="off">
      <div class="row">
        <div><label for="xtype">Document</label><select id="xtype"><option value="passport">Passport</option><option value="visa">Visa</option><option value="oci">OCI card</option><option value="rp">Residence permit / BRP</option><option value="dl">Driving licence</option><option value="id">National ID card</option><option value="other">Other document</option></select></div>
        <div id="xcrow"><label for="xc">Passport from</label><select id="xc"><option value="us">USA</option><option value="uk">UK</option><option value="ca">Canada</option><option value="au">Australia</option><option value="in">India</option><option value="ie">Ireland</option><option value="other">Other country</option></select></div>
      </div>
      <div class="row">
        <div><label for="xiss">Date of issue <span class="opt">(optional)</span></label><input type="date" id="xiss" class="ltxt"></div>
        <div><label for="xexp">Date of expiry</label><input type="date" id="xexp" class="ltxt"></div>
      </div>
      <div class="acts"><button type="button" class="btn pri" id="xadd">Add document</button><button type="button" class="btn sec hide" id="xcancel">Cancel</button></div>
      <p class="note" id="xmsg" aria-live="polite">Only names and dates are kept, on this device. Never type your passport number here – it is not needed.</p>
      <h2 class="sub top">Remind me</h2>
      <div class="chips" id="xal" role="group" aria-label="Reminder times">
        <label class="chk"><input type="checkbox" value="12"> 12 months before</label>
        <label class="chk"><input type="checkbox" value="9"> 9 months</label>
        <label class="chk"><input type="checkbox" value="6"> 6 months</label>
        <label class="chk"><input type="checkbox" value="3"> 3 months</label>
        <label class="chk"><input type="checkbox" value="1"> 1 month</label>
      </div>
    </section>
    <section aria-label="Your documents">
      <h2 class="sub">Your documents</h2>
      <p class="note" id="xempty">Nothing added yet. Add each family member's passport and visas once – the dates stay on this device.</p>
      <ul class="xlist" id="xlist"></ul>
      <div id="xtools" class="hide">
        <div class="acts"><button type="button" class="btn pri" id="xicsall">📅 Add all reminders to my calendar</button></div>
        <p class="note">Backup: <button type="button" class="linkbtn" id="xexport">save my list</button> · <label class="linkbtn" for="ximport">load a saved list<input type="file" id="ximport" accept=".json,application/json" hidden></label> (to move it to a new phone)</p>
        <h2 class="sub top">Is my passport valid for this trip?</h2>
        <label class="lab" for="xrule">Entry rule of the country you visit</label>
        <select id="xrule" class="ltxt"></select>
        <div class="row">
          <div><label for="xa">Arrive</label><input type="date" id="xa" class="ltxt"></div>
          <div><label for="xb">Leave</label><input type="date" id="xb" class="ltxt"></div>
        </div>
        <div id="xtrip" aria-live="polite"></div>
      </div>
    </section>
  </div>
</main>"""


TOOL_APPS['sheet'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      {DROP.format(what='your photos', btn='Choose photos').replace('one or many', 'already-made passport or visa photos, one per person')}
      {BADGE}
      <ul class="slist" id="slist"></ul>
      <p class="note" id="st" aria-live="polite"></p>
    </section>
    <section aria-label="Sheet settings">
      <div class="row">
        <div><label for="spaper">Print on</label><select id="spaper"><option value="4x6">4×6 in photo print</option><option value="5x7">5×7 in photo print</option><option value="a4">A4 paper</option><option value="letter">US Letter paper</option></select></div>
      </div>
      <label class="chk"><input type="checkbox" id="sfill" checked> Fill the empty space with extra copies</label>
      <p class="spec">Copies left on "auto" share the free space. Type a number to fix how many of one photo you want.</p>
      <div id="sres" class="hide">
        <div class="acts"><button class="btn pri" id="sdl">Download print sheet</button><button class="btn sec" id="sclr">Clear</button></div>
        <p class="meta" id="smeta" aria-live="polite"></p>
        <div id="sprev" class="sprev"></div>
        <p class="note">Print at 100% / "actual size" – not "fit to page" – so each photo comes out at its exact size. Cut along the thin grey lines.</p>
      </div>
    </section>
  </div>
</main>"""


TOOL_APPS['renew'] = """<main class="band" id="content">
  <div class="tool">
    <section class="pane lform" aria-label="Your passport">
      <h2 class="sub">Your current passport</h2>
      <div class="row">
        <div><label for="rdob">Your date of birth</label><input type="date" id="rdob" class="ltxt" autocomplete="bday"></div>
        <div><label for="riss">Date of issue</label><input type="date" id="riss" class="ltxt"></div>
      </div>
      <div class="row">
        <div><label for="rexp">Date of expiration</label><input type="date" id="rexp" class="ltxt"></div>
        <div><label for="rstate">Where you live</label><select id="rstate"></select></div>
      </div>
      <div class="row">
        <div><label for="rhave">Can you send in your most recent passport?</label><select id="rhave"><option value="yes">Yes, I have it</option><option value="no">No – lost, stolen or I don't have it</option></select></div>
        <div><label for="rdmg">Is it damaged (beyond normal wear)?</label><select id="rdmg"><option value="no">No</option><option value="yes">Yes, or reported lost/stolen</option></select></div>
      </div>
      <label for="rname">Your name now</label>
      <select id="rname" class="ltxt"><option value="same">Same as on the passport</option><option value="doc">Changed – I have a marriage certificate, divorce decree or court order</option><option value="nodoc">Changed – no document</option></select>
      <div class="row">
        <div><label for="rhas">You have now</label><select id="rhas"><option value="book">Passport book</option><option value="card">Passport card</option><option value="both">Book and card</option></select></div>
        <div><label for="rwant">You want</label><select id="rwant"><option value="book">Passport book</option><option value="card">Passport card</option><option value="both">Book and card</option></select></div>
      </div>
      <div class="row">
        <div><label for="rtrip">Next international trip</label><select id="rtrip"><option value="later">More than 6 weeks away, or none</option><option value="soon">Within 6 weeks</option></select></div>
        <div><label for="rspeed">Service</label><select id="rspeed"><option value="routine">Routine (4–6 weeks)</option><option value="expedite">Expedited (+$60, 2–3 weeks)</option></select></div>
      </div>
      <label class="chk"><input type="checkbox" id="rdelc"> Add 1–3 day delivery after it is issued (+$26.87)</label>
      <p class="note">Nothing you enter leaves this device. No passport number is needed.</p>
    </section>
    <section aria-label="How to renew">
      <div id="rout" aria-live="polite"></div>
    </section>
  </div>
</main>"""


TOOL_APPS['inscheck'] = """<main class="band" id="content">
  <div class="tool">
    <section class="pane lform" aria-label="Your trip and policy">
      <label class="lab" for="ic_from">Where do you apply from?</label>
      <select id="ic_from" class="ltxt"><option value="in">India</option><option value="other">Another country</option></select>
      <div class="row">
        <div><label for="ic_t1">Arrive in Schengen</label><input type="date" id="ic_t1" class="ltxt"></div>
        <div><label for="ic_t2">Leave Schengen</label><input type="date" id="ic_t2" class="ltxt"></div>
      </div>
      <label class="chk"><input type="checkbox" id="ic_multi"> I am applying for a multiple-entry visa</label>
      <h2 class="sub top">Your policy</h2>
      <div class="row">
        <div><label for="ic_p1">Policy starts</label><input type="date" id="ic_p1" class="ltxt"></div>
        <div><label for="ic_p2">Policy ends</label><input type="date" id="ic_p2" class="ltxt"></div>
      </div>
      <div class="row">
        <div><label for="ic_amt">Medical cover (sum insured)</label><input id="ic_amt" type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 50000" class="ltxt"></div>
        <div><label for="ic_cur">Currency</label><select id="ic_cur" class="ltxt"><option>EUR</option><option>USD</option><option>INR</option><option>GBP</option><option>AED</option><option>CHF</option><option>Other</option></select></div>
      </div>
      <div id="ic_ratebox" class="hide"><label for="ic_rate">1 unit of that currency = how many euros today?</label><input id="ic_rate" type="number" min="0" step="any" inputmode="decimal" placeholder="e.g. 0.92 for USD" class="ltxt"><p class="note">Use today's rate from your bank or a currency converter.</p></div>
      <label class="lab" for="ic_area">Countries covered</label>
      <select id="ic_area" class="ltxt"><option value="">Choose…</option><option value="sch">All Schengen countries</option><option value="europe">All of Europe</option><option value="world">Worldwide</option><option value="some">Only the countries I visit</option></select>
      <p class="lab">The policy pays for</p>
      <label class="chk"><input type="checkbox" id="ic_c_urg"> Urgent medical treatment</label>
      <label class="chk"><input type="checkbox" id="ic_c_hosp"> Emergency hospital treatment</label>
      <label class="chk"><input type="checkbox" id="ic_c_rep"> Return home for medical reasons (medical evacuation / repatriation)</label>
      <label class="chk"><input type="checkbox" id="ic_c_death"> Repatriation of remains in case of death</label>
      <label class="chk"><input type="checkbox" id="ic_agecap"> The policy lowers the medical cover because of my age</label>
      <div id="ic_inbox">
        <h2 class="sub top">Applying from India</h2>
        <label class="lab" for="ic_ins">Insurance company</label>
        <select id="ic_ins" class="ltxt"></select>
        <label class="lab" for="ic_plan">Plan</label>
        <select id="ic_plan" class="ltxt"></select>
        <label class="lab" for="ic_dob">Date of birth of the traveller</label>
        <input type="date" id="ic_dob" class="ltxt">
        <label class="chk"><input type="checkbox" id="ic_corp"> It is a corporate (company) travel policy</label>
        <label class="chk"><input type="checkbox" id="ic_group"> It is a group or tour-group policy</label>
      </div>
    </section>
    <section aria-label="Result">
      <div id="ic_out" aria-live="polite"></div>
      <div class="acts"><button type="button" class="btn sec" id="ic_copy">Copy questions to ask your insurer</button></div>
      <p class="note">Nothing you type leaves your device. Your answers are remembered on this device only.</p>
    </section>
  </div>
</main>"""


TOOL_APPS['pdfjpg'] = f"""<main class="band" id="content">
  <div class="tool">
    <section class="pane">
      <div class="drop" id="drop">
        <p><b>Drop a PDF here</b></p>
        <label class="btn pri" for="files">Choose PDF<input id="files" type="file" accept="application/pdf,.pdf"></label>
        <p class="note">The PDF is converted on this device – it is not uploaded</p>
      </div>
      {BADGE}
    </section>
    <section aria-label="Settings">
      <div class="row">
        <div><label for="dpi">Quality</label><select id="dpi"><option value="100">Small (100 dpi)</option><option value="150">Standard (150 dpi)</option><option value="200">High (200 dpi)</option><option value="300">Print (300 dpi)</option></select></div>
        <div><label for="pfmt">Format</label><select id="pfmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div>
      </div>
      <div class="row">
        <div><label for="kbl">Max KB per image <span class="note">(optional)</span></label><input id="kbl" type="number" min="5" max="50000" placeholder="No limit" inputmode="numeric"></div>
        <div><label for="prange">Pages <span class="note">(e.g. 1-3, 5)</span></label><input id="prange" type="text" placeholder="All pages" inputmode="text"></div>
      </div>
      <div id="pwbox" class="hide"><label for="ppw">PDF password</label><input id="ppw" type="password" autocomplete="off" placeholder="Only if the PDF asks for one"></div>
      <p class="spec" id="pinfo"></p>
    </section>
  </div>
  <div id="res" class="results hide">
    <p class="note" id="st" aria-live="polite"></p>
    <div class="acts hide" id="acts"><button class="btn pri" id="all">Download all</button><button class="btn sec" id="clr">Clear</button></div>
    <ul class="flist" id="list"></ul>
  </div>
</main>"""


TOOL_JS = {'compress': ['assets/compress.js'], 'pdf': ['assets/jpgpdf.js', 'assets/topdf.js'],
           'watermark': ['assets/jpgpdf.js', 'assets/watermark.js'], 'share': ['assets/share.js'],
           'redact': ['assets/jpgpdf.js', 'assets/redact.js'], 'signature': ['assets/request-tool.js', 'assets/signature.js'],
           'signpdf': ['assets/signpdf.js'],
           'compresspdf': ['assets/jpgpdf.js', 'assets/compresspdf.js'],
           'checker': ['fd/face_detection.js', 'assets/checker.js'], 'letters': ['assets/letters.js'],
           'scam': ['assets/scamcheck.js'], 'merge': ['assets/pdftools.js'], 'split': ['assets/pdftools.js'],
           'ocr': ['assets/ocr.js'], 'age': ['assets/age.js'], 'bgremove': ['assets/bgremove.js'], 'upscale': ['assets/upscale.js'], 'pdfword': ['assets/pdfword.js'], 'qr': ['vendor/qrcode/qrcode.js', 'assets/qr.js'], 'inscheck': ['assets/inscheck.js'], 'pdfjpg': ['assets/pdfjpg.js'], 'unlock': ['assets/unlockpdf.js'], 'pack': ['assets/pack.js'], 'request': ['vendor/qrcode/qrcode.js', 'assets/request.js'], 'expiry': ['assets/expiry.js'], 'sheet': ['assets/printsheet.js'], 'renew': ['assets/renew.js']}  # vendor/tesseract loads only when a screenshot is chosen


LANG_NAMES = {'en': 'English', **{k: v['name'] for k, v in LANGS.items()}}


def lang_group(en_slug):
    """[(lang, slug)] for an English tool page that has translations, else []."""
    g = [('en', en_slug)] + [(k, v['pages'][en_slug][0]) for k, v in LANGS.items() if en_slug in v['pages']]
    return g if len(g) > 1 else []


def group_of(slug):
    for k, v in LANGS.items():
        for en, t in v['pages'].items():
            if t[0] == slug:
                return lang_group(en)
    return lang_group(slug)


def hreflang(slug):
    g = group_of(slug)
    if not g:
        return ''
    tags = ''.join(f'<link rel="alternate" hreflang="{l}" href="{URL}{s}/">\n' for l, s in g)
    return tags + f'<link rel="alternate" hreflang="x-default" href="{URL}{g[0][1]}/">\n'


def lang_switch(slug):
    g = group_of(slug)
    if not g:
        return ''
    items = ' · '.join(f'<b>{LANG_NAMES[l]}</b>' if s == slug else f'<a href="{s}/" lang="{l}" hreflang="{l}">{LANG_NAMES[l]}</a>' for l, s in g)
    return f'<p class="langs">{items}</p>'


def everyday_page(slug, tool, preset, title, desc, h1, lede, short, rel):
    url = URL + slug + '/'
    guide = open(os.path.join(ROOT, 'content', slug + '.html'), encoding='utf-8').read() + related(rel)
    graph = [{
        '@type': 'WebApplication', 'name': re.sub(r' –.*', '', title), 'url': url, 'description': desc,
        'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any (runs in the browser)',
        'browserRequirements': 'Requires JavaScript', 'isAccessibleForFree': True,
        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
    }, {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'VisaPhotoBooth', 'item': URL},
        {'@type': 'ListItem', 'position': 2, 'name': short, 'item': url}]}]
    qa = faqs(guide)
    if qa:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]})
    extra = f'<script>window.TOOL_PRESET={json.dumps(preset)};</script>\n'
    extra += hreflang(slug) + adsense_tag()
    scripts = ''.join(f'<script defer src="{v(j)}"></script>\n' for j in ['assets/core.js'] + TOOL_JS[tool])
    return (head(title, desc, url, {'@context': 'https://schema.org', '@graph': graph}, extra) +
            f"""<body>
{navbar()}
<header class="strip">
  <p class="home"><a href="">VisaPhotoBooth</a> · Everyday tools</p>
  <h1>{h1}</h1>
  <p>{lede}</p>
  {lang_switch(slug)}
</header>

{TOOL_APPS[tool]}{(chr(10) + TOOL_FOLLOWUP[slug]) if slug in TOOL_FOLLOWUP else ''}
{next_steps(rel, slug) if rel else ''}
<aside class="herolink" aria-label="Photo maker">📷 Applying for a passport or visa? <a href="">Make your photo free – right size and KB →</a></aside>
<article class="guide" role="region" aria-label="Guide">
{guide}</article>
{footer()}

{scripts}</body>
</html>
""")


def share_page():
    slug, title, desc = SHARE_PAGE
    url = URL + slug + '/'
    ld = {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'url': url}
    return (head(title, desc, url, ld, robots='\n<meta name="robots" content="noindex">') +
            f"""<body>
{navbar()}
<header class="strip"><p class="home"><a href="">VisaPhotoBooth</a></p><h1>What would you like to do?</h1><p id="got">Choose a tool for your files.</p></header>
<main class="band" id="content">
  <div class="choose">
    <a class="pick" href="compress-image/?from=share"><b>Compress</b><span>Make the files smaller, to an exact KB</span></a>
    <a class="pick" href="compress-pdf/?from=share"><b>Compress a PDF</b><span>Shrink a PDF to an exact KB limit</span></a>
    <a class="pick" href="photos-to-pdf/?from=share"><b>Make a PDF</b><span>Combine photos or scans into one PDF</span></a>
    <a class="pick" href="watermark-id-copy/?from=share"><b>Watermark an ID copy</b><span>Stamp who the copy is for, and the date</span></a>
    <a class="pick" href="remove-background/?from=share"><b>Remove background</b><span>Cut out the photo – transparent PNG</span></a>
    <a class="pick" href="pdf-to-word/?from=share"><b>PDF to Word</b><span>Make the PDF editable</span></a>
    <a class="pick" href="image-upscaler/?from=share"><b>Make photo sharper</b><span>Upscale 2× or 4×</span></a>
    <a class="pick" href="sign-pdf/?from=share"><b>Sign a PDF</b><span>Add your signature and the date</span></a>
    <a class="pick" href="merge-pdf/?from=share"><b>Merge into one PDF</b><span>Combine PDFs and photos in your order</span></a>
    <a class="pick" href="image-to-text/?from=share"><b>Copy the text</b><span>Read the words in a photo or scan</span></a>
    <a class="pick" href="scam-message-checker/?from=share"><b>Is it a scam?</b><span>Read a screenshot and check it for scam warning signs</span></a>
    <a class="pick" href="redact-document/?from=share"><b>Hide details</b><span>Black out ID numbers, addresses or faces</span></a>
    <a class="pick" href="?from=share" id="pp"><b>Passport or visa photo</b><span>Correct size, background and print sheet</span></a>
  </div>
  {BADGE}
</main>
{footer()}
<script src="{v('assets/core.js')}"></script>
<script src="{v('assets/share.js')}"></script>
</body>
</html>
""")


# ---- Paid features: ONE switch for the whole site (owner decision; OFF until ~300+ search visits/day for 4 weeks) ----
# Links: Dodo Payments static product links (https://checkout.dodopayments.com/buy/pdt_…), one product per plan.
PAY = {
    'mode': 'off',  # 'off' = everything free · 'live' = plans below for visitors outside India
    'price': {'single': '$4.99', 'family': '$9.99', 'year': '$14.99', 'visafile': '$9.99'},
    'link': {'single': '', 'family': '', 'year': '', 'visafile': ''},
    'days': {'single': 30, 'family': 30, 'year': 365, 'visafile': 90},
    'guarantee': True,  # "Accepted or your money back" on paid photos (terms text below is published only when live)
}
PAY_LIVE = PAY['mode'] == 'live' and any(PAY['link'].values())
PAID_TERMS = '''<h2 id="guarantee">Paid photos and the acceptance guarantee</h2>
<p>Visitors in India and all exam and job form photos stay free. For other passport and visa photos made outside India, the clean photo and print sheet need a one-time payment
(one document {single} · family sheet {family} · every document for a year {year}); the print-ready Visa File costs {visafile}. Prices are shown before you pay. Payments are processed by
Dodo Payments, our merchant of record, which may add local sales tax or VAT.</p>
<p><b>Accepted or your money back.</b> If a passport office, embassy, consulate or visa portal rejects a paid photo from us because of its size, framing or background, email us the
rejection message within 30 days of buying it and we will refund the payment in full. The guarantee doesn't cover rejections for reasons a tool cannot control, such as an old or
edited photo you uploaded, a photo used for a different document than the one you chose, or glasses, shadows or expression the checker warned you about.</p>
<p>Because the files are delivered instantly to your device, other payments are not refundable, except where the law of your country says otherwise.</p>'''.format(**PAY['price'])

PAY_VERIFY = ''  # required for live mode; verifier must validate provider payment, plan and purchase key
if PAY['mode'] == 'live' and (not PAY_VERIFY or not any(PAY['link'].values())):
    raise RuntimeError('Live payments require verified checkout configuration')


def paid_page():
    url = URL + 'paid/'
    return (head('Payment received – VisaPhotoBooth', 'Your photo unlock.', url,
                 {'@context': 'https://schema.org', '@type': 'WebPage', 'name': 'Payment received', 'url': url},
                 robots='\n<meta name="robots" content="noindex">') +
            f"""<body>
{navbar()}
<header class="strip"><p class="home"><a href="">VisaPhotoBooth</a></p><h1 id="h">Checking your payment…</h1><p id="msg">One moment.</p></header>
<main class="band" id="content">
  <p><a class="btn pri hide" id="back" href="">Back to my photo</a></p>
  <p class="note">Questions about a payment? Write to us from the <a href="contact/">contact page</a> with the email you paid with.</p>
</main>
{footer()}
<script>
(async function(){{
  const q=new URLSearchParams(location.search),id=q.get('payment_id')||q.get('order_id')||'',st=(q.get('status')||'').toLowerCase();
  const VERIFY={json.dumps(PAY_VERIFY)};
  const h=document.getElementById('h'),m=document.getElementById('msg'),b=document.getElementById('back');
  // A return URL is not proof of payment. Require a configured verifier and matching purchase.
  let pend=null;try{{pend=JSON.parse(localStorage.getItem('vpb-pay-pending')||'null');}}catch(e){{}}
  let ok=false;
  if(window.VPB_PAY&&window.VPB_PAY.mode==='live'&&VERIFY&&id&&pend&&pend.plan&&pend.key){{
    try{{const r=await fetch(VERIFY+'?payment_id='+encodeURIComponent(id));const v=await r.json();ok=r.ok&&v.paid===true&&v.plan===pend.plan&&v.key===pend.key;}}catch(e){{ok=false;}}
  }}
  if(ok){{
    try{{const p=JSON.parse(localStorage.getItem('vpb-paid')||'{{}}');p[pend.key||'*']={{t:Date.now(),plan:pend.plan||'single'}};localStorage.setItem('vpb-paid',JSON.stringify(p));localStorage.removeItem('vpb-pay-pending');}}catch(e){{}}
    try{{window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({{path:'event-5-paid-page',title:'paid',event:true}});}}catch(e){{}}
    h.textContent='Thank you – payment received';
    m.textContent=/^visa:/.test(pend.key||'')?'Go back to the tab with your application pack: tap Make my Visa File again and the watermark is gone. If you closed it, open the application pack again on this device.':'Go back to the tab with your photo: the watermark is gone and the clean photo and print sheet are ready. If you closed it, open the photo maker again on this device – your purchase stays on this device.';
  }}else{{
    h.textContent='Payment not completed';
    m.textContent='We could not confirm a payment. Nothing was charged if checkout was cancelled. If money left your account, contact us with the email you used and we will sort it out.';
  }}
  b.classList.remove('hide');
}})();
</script>
</body>
</html>
""")


def info_page(slug, title, desc):
    url = URL + slug + '/'
    body = open(os.path.join(ROOT, 'content', slug + '.html'), encoding='utf-8').read()
    if slug == 'terms' and PAY_LIVE:
        body += PAID_TERMS
    body = body.replace('{EMAIL}', email_link('big')).replace('{AFF_KIT}', aff_kit()).replace('{ADS_PRIVACY}', AD_PRIVACY if ADSENSE_CLIENT else '')
    if '{WAIT_ALL}' in body and WAIT:
        body = wait_html(body)
    body = body.replace('{ALL_TOOLS}', all_tools_html())
    if '{RULES_TABLE}' in body:
        body = body.replace('{RULES_TABLE}', rules_table()).replace('{RULES_CHECKED}', checked_date())
    ld = {'@context': 'https://schema.org', '@type': 'ContactPage' if slug == 'contact' else 'WebPage', 'name': title, 'url': url}
    qa = faqs(body)
    if qa:
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'WebPage', 'name': title, 'url': url},
            {'@type': 'FAQPage', 'mainEntity': [
                {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in qa]}]}
    if slug == 'us-visa-wait-times' and WAIT:
        ds = {'@type': 'Dataset', 'name': 'US visa interview wait times by embassy and consulate', 'description': desc, 'url': url,
              'creator': {'@type': 'Organization', 'name': 'VisaPhotoBooth', 'url': URL}, 'dateModified': WAIT['updated'],
              'license': 'https://www.usa.gov/government-works',
              'isBasedOn': WAIT['source'], 'distribution': [
                  {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': URL + 'data/us-visa-wait-times.json'},
                  {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': URL + 'data/us-visa-wait-times-history.json'}]}
        ld = {'@context': 'https://schema.org', '@graph': (ld['@graph'] if '@graph' in ld else [{k: v for k, v in ld.items() if k != '@context'}]) + [ds]}
    if slug == REF:
        ds = {'@type': 'Dataset', 'name': 'Passport and visa photo specifications by country', 'description': desc, 'url': url,
              'license': 'https://creativecommons.org/licenses/by/4.0/', 'creator': {'@type': 'Organization', 'name': 'VisaPhotoBooth', 'url': URL},
              'dateModified': RULES_CHECKED, 'distribution': [
                  {'@type': 'DataDownload', 'encodingFormat': 'application/json', 'contentUrl': URL + 'data/photo-specs.json'},
                  {'@type': 'DataDownload', 'encodingFormat': 'text/csv', 'contentUrl': URL + 'data/photo-specs.csv'}]}
        ld = {'@context': 'https://schema.org', '@graph': (ld['@graph'] if '@graph' in ld else [{k: v for k, v in ld.items() if k != '@context'}]) + [ds]}
    return (head(title + ' – VisaPhotoBooth', desc, url, ld, adsense_tag()) +
            f"""<body>
{navbar()}
<header class="strip"><h1>{e(title)}</h1><p><a href="" style="color:#fff">← Back to the photo maker</a></p></header>
<main id="content">
<article class="guide" role="region" aria-label="Guide">
{body}</article>
</main>
{footer()}
<script src="{v('assets/core.js')}"></script>
</body>
</html>
""")


def translated_page(lang, en_slug):
    slug, preset, title, desc, h1, lede, short = LANGS[lang]['pages'][en_slug]
    tool = next(t for t in TOOLS if t[0] == en_slug)[1]
    page = everyday_page(slug, tool, preset, title, desc, h1, lede, short, [])
    page = page.replace('<html lang="en">', f'<html lang="{lang}">', 1)
    page = page.replace('<h2>Related tools</h2>\n<ul class="rel"></ul>\n', '')
    page = page.replace('</a> · Everyday tools</p>', f'</a> · <a href="{lang}/">{LANGS[lang]["home"]}</a></p>', 1)
    HERO = {'hi': '📷 पासपोर्ट या वीज़ा के लिए आवेदन कर रहे हैं? <a href="">अपनी फ़ोटो मुफ़्त बनाएं – सही साइज़ और KB →</a>',
            'es': '📷 ¿Solicitas pasaporte o visado? <a href="">Haz tu foto gratis, con el tamaño y los KB correctos →</a>',
            'pt': '📷 Vai pedir passaporte ou visto? <a href="">Faça sua foto grátis, no tamanho e KB certos →</a>',
            'id': '📷 Mengurus paspor atau visa? <a href="">Buat foto gratis dengan ukuran dan KB yang tepat →</a>'}
    if lang in HERO:
        page = re.sub(r'(<aside class="herolink" aria-label="Photo maker">).*?(</aside>)', lambda m: m.group(1) + HERO[lang] + m.group(2), page, count=1)
    a, b = page.index('<main class="band" id="content">'), page.index('</main>')
    body = page[a:b]
    for en, tr in UI[lang].items():
        body = body.replace(en, tr)
    return page[:a] + body + page[b:]


def lang_hub(lang):
    """Home page of one language: every translated tool, plus the photo maker."""
    title, desc, h1, intro, photo = HUB[lang]
    url = URL + lang + '/'
    items = ''.join(f'<li><a href="{t[0]}/"><b>{e(t[4])}</b><span>{e(t[5])}</span></a></li>' for t in LANGS[lang]['pages'].values())
    body = (f'<p>{e(intro)}</p>\n<ul class="hubl">{items}</ul>\n'
            f'<p class="hubp">📷 <a href="">{e(photo)}</a></p>\n')
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': title, 'url': url, 'inLanguage': lang,
          'hasPart': [{'@type': 'WebApplication', 'name': t[4], 'url': URL + t[0] + '/'} for t in LANGS[lang]['pages'].values()]}
    page = (head(title + ' – VisaPhotoBooth', desc, url, ld, adsense_tag()) +
            f"""<body>
{navbar()}
<header class="strip"><h1>{e(h1)}</h1><p>{e(LANGS[lang]['name'])} · <a href="" style="color:#fff">English</a></p></header>
<main id="content">
<article class="guide" role="region" aria-label="{e(LANGS[lang]['home'])}">
{body}</article>
</main>
{footer()}
<script src="{v('assets/core.js')}"></script>
</body>
</html>
""")
    return page.replace('<html lang="en">', f'<html lang="{lang}">', 1)


LASTMOD_FILE = os.path.join(ROOT, 'data', 'lastmod.json')
_lastmod_cache = {}


def lastmods(urls):
    """Sitemap dates that change only when a page's text changes (asset version hashes ignored),
    so search engines can trust them. Kept in data/lastmod.json."""
    if _lastmod_cache:
        return _lastmod_cache
    try:
        rec = json.load(open(LASTMOD_FILE, encoding='utf-8'))
    except (OSError, ValueError):
        rec = {}
    for u in urls:
        path = os.path.join(ROOT, u[len(URL):], 'index.html')
        text = re.sub(r'\?v=[0-9a-f]{8}', '', open(path, encoding='utf-8').read())
        h = hashlib.sha1(text.encode('utf-8')).hexdigest()[:12]
        if rec.get(u, {}).get('hash') != h:
            rec[u] = {'hash': h, 'date': TODAY}
        _lastmod_cache[u] = rec[u]['date']
    with open(LASTMOD_FILE, 'w', encoding='utf-8') as f:
        json.dump(rec, f, indent=1, sort_keys=True)
        f.write('\n')
    return _lastmod_cache


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8') as f:
        f.write(text)


# ---------- photo size reference (generated from the presets in assets/app.js) ----------
REF = 'passport-photo-size-by-country'
SOURCES = {
 'us': ('travel.state.gov', 'https://travel.state.gov/content/travel/en/passports/how-apply/photos.html'),
 'usr': ('travel.state.gov (online renewal photo)', 'https://travel.state.gov/content/travel/en/passports/how-apply/online-renewal-photo.html'),
 'in': ('Indian mission checklist (Passport Seva)', 'https://cgimunich.gov.in/public_files/assets/pdf/Surrender_Certificate_30_3_26.pdf'),
 'oci': ('OCI services portal', 'https://ociservices.gov.in/'),
 'uk': ('GOV.UK', 'https://www.gov.uk/photos-for-passports'),
 'ukd': ('GOV.UK', 'https://www.gov.uk/photos-for-passports'),
 'sch': ('Czech MFA (Schengen)', 'https://mzv.gov.cz/jnp/en/information_for_aliens/supporting_documents_overview/photo.html'),
 'ca': ('Canada.ca', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html'),
 'cav': ('Canada.ca (IRCC)', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/temporary-resident-visa-application-photograph-specifications.html'),
 'au': ('passports.gov.au', 'https://www.passports.gov.au/passport-photos'),
 'cn': ('visaforchina.cn', 'https://www.visaforchina.cn/'),
 'cnd': ('visaforchina.cn', 'https://www.visaforchina.cn/'),
 'inv': ('indianvisaonline.gov.in', 'https://indianvisaonline.gov.in/evisa/tvoa.html'),
 'ied': ('Ireland DFA', 'https://dfa.ie/passports/photo-guidelines/'),
 'dv': ('travel.state.gov (Diversity Visa)', 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html'),
 'nz': ('passports.govt.nz', 'https://www.passports.govt.nz/passport-photos'),
}
EXTRA_KB = {'us': 'max 240 KB (visa upload)'}
# official digital-upload rules (from each document page's checked rules table); print-only documents get none
OFFICIAL = {
 'us': ('600×600 to 1200×1200, square (visa)', 'max 240 KB (visa)'),
 'usr': ('no fixed size; you can crop it in the application', 'JPG, PNG, HEIC or HEIF, 54 KB–10 MB'),
 'in': ('exactly 630×810', 'under 250 KB'),
 'oci': ('200×200 to 900×900, square', 'max 200 KB'),
 'uk': (None, None), 'sch': (None, None), 'ca': (None, None), 'au': (None, None), 'cn': (None, None),
 'cav': (None, None),
 'cnd': ('354×472 to 420×560', '40–120 KB'),
 'inv': ('square, no fixed size', '10 KB–1 MB'),
 'ukd': ('at least 600×750 px, original photo (no cropping)', '50 KB–10 MB'),
 'ied': ('at least 715×951 px, original photo (no cropping)', 'max 9 MB'),
 'dv': ('exactly 600×600, square', 'max 240 KB'),
 'nz': ('900×1200 to 4500×6000, 3:4', '250 KB–5 MB'),
}
NAMES = {'us': 'US passport & visa', 'usr': 'US passport (online renewal)', 'in': 'Indian passport', 'oci': 'OCI card (India)', 'uk': 'UK passport (printed)',
         'ukd': 'UK passport (online)', 'sch': 'Schengen visa (all countries)', 'ca': 'Canadian passport',
         'cav': 'Canada temporary visa', 'au': 'Australian passport', 'cn': 'China visa (printed)',
         'cnd': 'China visa (online form)', 'inv': 'Indian e-Visa', 'ied': 'Irish passport (online)',
         'dv': 'US DV lottery (green card lottery)', 'nz': 'New Zealand passport (online)'}


def checked_date():
    d = datetime.date.fromisoformat(RULES_CHECKED)
    return f'{d.day} {d.strftime("%B %Y")}'


def rules_table():
    """'How we check photo rules' table on /about/: every document, its official source and last-checked date (from SOURCES/NAMES/RULES_CHECKED)."""
    rows = ''.join(f'<tr><td>{html.escape(NAMES[k])}</td><td><a href="{html.escape(u)}" rel="noopener" target="_blank">{html.escape(n)}</a></td>'
                   f'<td><time datetime="{RULES_CHECKED}">{datetime.date.fromisoformat(RULES_CHECKED).strftime("%d %b %Y").lstrip("0")}</time></td></tr>\n' for k, (n, u) in SOURCES.items())
    return ('<div class="tablewrap" tabindex="0" role="region" aria-label="Official sources table"><table><caption>Official source for each photo format</caption>'
            '<thead><tr><th scope="col">Document</th><th scope="col">Official source</th><th scope="col">Last checked</th></tr></thead>'
            f'<tbody>\n{rows}</tbody></table></div>')


def read_docs():
    src = open(os.path.join(ROOT, 'assets', 'app.js'), encoding='utf-8').read()
    a = src.index('const DOCS=[') + len('const DOCS=')
    t = src[a:src.index('];', a) + 1]
    t = re.sub(r"'((?:[^'\\]|\\.)*)'", lambda m: json.dumps(m.group(1).replace("\\'", "'")), t)
    t = re.sub(r'([{,]\s*)([A-Za-z_]\w*)\s*:', r'\1"\2":', t)
    t = re.sub(r'(?<=[\[:,])\s*\.(\d)', r'0.\1', t)
    return [d for d in json.loads(t) if d['id'] in SOURCES]


def ref_rows():
    pages = {}
    for p in PAGES:
        if p[1] and p[0] and p[1] not in pages:
            pages[p[1]] = p[0]
    pages.setdefault('ukd', 'uk-passport-photo')
    pages.setdefault('usr', 'us-passport-renewal')
    pages.setdefault('cnd', 'china-visa-photo')
    pages.setdefault('uk', 'uk-passport-photo')
    pages.setdefault('cn', 'china-visa-photo')
    rows = []
    for d in read_docs():
        mn, mx = d.get('minKB'), d.get('maxKB')
        kb = EXTRA_KB.get(d['id']) or (f'{mn}–{mx} KB' if mn and mx and mx < 9000 else f'max {mx} KB' if mx and mx < 9000 else '–')
        rows.append({
            'id': d['id'], 'document': NAMES[d['id']],
            'print_mm': None if d.get('noPrint') else ('51×51 (2×2 in)' if d['mmW'] == 50.8 else f"{d['mmW']:g}×{d['mmH']:g}"),
            'digital_upload_px': OFFICIAL[d['id']][0],
            'file_size': OFFICIAL[d['id']][1],
            'background': d['bg'], 'edited_background_allowed': not d.get('noEdit'),
            'official_source': SOURCES[d['id']][1], 'tool_url': URL + pages.get(d['id'], '') + ('/' if pages.get(d['id']) else ''),
        })
    return rows


def write_ref():
    rows = ref_rows()
    meta = {'name': 'Passport and visa photo specifications', 'publisher': 'VisaPhotoBooth', 'url': URL + REF + '/',
            'license': 'CC BY 4.0 – free to reuse with a link to ' + URL + REF + '/', 'updated': RULES_CHECKED,
            'note': 'Always check the official source before applying.'}
    write('data/photo-specs.json', json.dumps({'meta': meta, 'documents': rows}, ensure_ascii=False, indent=1) + '\n')
    cols = list(rows[0].keys())
    q = lambda v: '"' + ('' if v is None else str(v).lower() if isinstance(v, bool) else str(v)).replace('"', '""') + '"'
    write('data/photo-specs.csv', ','.join(cols) + '\n' + ''.join(','.join(q(r[c]) for c in cols) + '\n' for r in rows))
    tr = ''.join(
        f'<tr><th><a href="{e(r["tool_url"].replace(URL, ""))}">{e(r["document"])}</a></th><td>{e((r["print_mm"].replace(" (", " mm (") if "(" in r["print_mm"] else r["print_mm"] + " mm") if r["print_mm"] else "digital only")}</td>'
        f'<td>{e(r["digital_upload_px"] or "–")}</td><td>{e(r["file_size"] or "–")}</td><td>{e(r["background"])}</td>'
        f'<td><a href="{e(r["official_source"])}" rel="nofollow">{e(SOURCES[r["id"]][0])}</a></td></tr>' for r in rows)
    body = f"""<p>Every passport and visa photo format this site supports, in one table. Each row links to the official source and to a free tool already set to that size. Rules last checked: {RULES_CHECKED}.</p>
<div class="tablewrap"><table class="ref">
<tr><th>Document</th><th>Print size</th><th>Digital upload (px)</th><th>File size</th><th>Background</th><th>Official source</th></tr>
{tr}</table></div>
<p class="note">“Digital only” means the photo is uploaded, not printed. A dash means the official rules set no limit, or the document is printed only. Open a document's page for its full rules, including face size.</p>

<h2>Most common photo sizes</h2>
<ul>
<li><b>35×45 mm</b> (3.5×4.5 cm): UK, Schengen countries, Australia, India, Canadian visas and most of the world.</li>
<li><b>2×2 inch</b> (51×51 mm): US passports and visas, OCI cards and Indian visas.</li>
<li><b>50×70 mm</b>: Canadian passports and many permanent-resident paper photo specifications (check the official PR instructions).</li>
<li><b>33×48 mm</b>: Chinese visas.</li>
</ul>

<h2>Free data for your site or app</h2>
<p>This table is free to reuse under CC BY 4.0. Please link to this page. Download it as <a href="data/photo-specs.json">JSON</a> or <a href="data/photo-specs.csv">CSV</a>. Want a button for your visitors instead? See <a href="add-to-your-site/">add the tool to your website</a>.</p>

<h2>Questions</h2>
<h3>What is the most common passport photo size?</h3>
<p>35×45 mm. It is used by the UK, every Schengen country, Australia, India and many others. The US uses 2×2 inch instead.</p>
<h3>How many pixels is a 35×45 mm photo?</h3>
<p>413×531 pixels at 300 dpi. Some portals ask for a different exact size, such as 630×810 px for the Indian passport upload.</p>
<h3>Is 2×2 inch the same as 51×51 mm?</h3>
<p>Yes. 2 inches is 50.8 mm, usually rounded to 51 mm.</p>
"""
    write('content/' + REF + '.html', body)
    return rows


def write_poster(rows):
    """A4 poster of photo sizes with a QR code, for shops to print (needs reportlab; skipped if missing)."""
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas as rl
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont
        from reportlab.graphics.barcode.qr import QrCodeWidget
        from reportlab.graphics.shapes import Drawing
        from reportlab.graphics import renderPDF
    except ImportError:
        print('poster skipped: pip install reportlab')
        return
    fdir = '/usr/share/fonts/truetype/dejavu/'
    try:
        pdfmetrics.registerFont(TTFont('V', fdir + 'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('VB', fdir + 'DejaVuSans-Bold.ttf'))
        R, B = 'V', 'VB'
    except Exception:
        R, B = 'Helvetica', 'Helvetica-Bold'
    path = os.path.join(ROOT, 'downloads', 'photo-size-poster-a4.pdf')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    W, H = A4
    c = rl.Canvas(path, pagesize=A4, invariant=1)
    c.setTitle('Passport & visa photo sizes – VisaPhotoBooth')
    c.setFillColorRGB(0.122, 0.227, 0.373); c.rect(0, H - 120, W, 120, fill=1, stroke=0)
    c.setFillColorRGB(1, 1, 1); c.setFont(B, 26); c.drawString(40, H - 62, 'Passport & visa photo sizes')
    c.setFont(R, 13); c.drawString(40, H - 88, 'Print size, upload pixels and file size for the most common documents')
    y = H - 160
    c.setFillColorRGB(0, 0, 0); c.setFont(B, 11)
    cols = [36, 202, 302, 458]
    for x, t in zip(cols, ['Document', 'Print size', 'Upload (px)', 'File size']):
        c.drawString(x, y, t)
    y -= 8; c.setLineWidth(0.6); c.line(40, y, W - 40, y); y -= 18
    def fit(s, font, width):
        if pdfmetrics.stringWidth(s, font, 9) <= width: return s
        while s and pdfmetrics.stringWidth(s + '…', font, 9) > width: s = s[:-1]
        return s.rstrip() + '…'
    for r in rows:
        c.setFont(B, 9); c.drawString(cols[0], y, fit(r['document'], B, cols[1]-cols[0]-5))
        c.setFont(R, 9)
        c.drawString(cols[1], y, (r['print_mm'] + ' mm').replace(' (2×2 in) mm', ' mm (2×2 in)') if r['print_mm'] else 'digital only')
        up = (r['digital_upload_px'] or '–').replace(' to ', '–').replace(', square (visa)', ' square').replace(', square', ' square')
        c.drawString(cols[2], y, fit(up, R, cols[3]-cols[2]-5))
        c.drawString(cols[3], y, fit(r['file_size'] or '–', R, W-cols[3]-36))
        y -= 8; c.setStrokeColorRGB(0.85, 0.85, 0.85); c.line(40, y, W - 40, y); y -= 18
    c.setFillColorRGB(0, 0, 0); c.setFont(R, 9)
    c.drawString(40, y, 'Always check the official rules for your document. Canada PR/citizenship: separate rules.')
    q = QrCodeWidget(URL + '?ref=poster'); b = q.getBounds(); size = 130
    d = Drawing(size, size, transform=[size / (b[2] - b[0]), 0, 0, size / (b[3] - b[1]), 0, 0]); d.add(q)
    renderPDF.draw(d, c, W - 40 - size, 40)
    c.setFont(B, 20); c.drawString(40, 120, 'Make your photo free at home')
    c.setFont(R, 13); c.drawString(40, 98, 'Correct size and KB, plus a 4×6 print sheet.')
    c.drawString(40, 80, 'Photos never leave your phone.')
    c.setFont(B, 16); c.setFillColorRGB(0.059, 0.498, 0.506); c.drawString(40, 50, 'visaphotobooth.com')
    c.showPage(); c.save()


def main():
    write_poster(write_ref())
    urls = []
    for p in PAGES:
        write((p[0] + '/' if p[0] else '') + 'index.html', tool_page(*p))
        urls.append(URL + (p[0] + '/' if p[0] else ''))
    for t in TOOLS:
        write(t[0] + '/index.html', everyday_page(*t))
        urls.append(URL + t[0] + '/')
    for lang, v in LANGS.items():
        for en_slug, t in v['pages'].items():
            write(t[0] + '/index.html', translated_page(lang, en_slug))
            urls.append(URL + t[0] + '/')
        write(lang + '/index.html', lang_hub(lang))
        urls.append(URL + lang + '/')
    for slug, title, desc in INFO:
        write(slug + '/index.html', info_page(slug, title, desc))
        urls.append(URL + slug + '/')
    write('share/index.html', share_page())
    write('paid/index.html', paid_page())
    write_llms()
    write_pwa()
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          ''.join(f'  <url><loc>{u}</loc><lastmod>{lastmods(urls)[u]}</lastmod></url>\n' for u in urls) + '</urlset>\n')
    # Search engines only read robots.txt at the domain root. On github.io that is a separate
    # repository, so this file starts working once the site moves to its own domain.
    if ADSENSE_CLIENT:
        write('ads.txt', f'google.com, {ADSENSE_CLIENT.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n')
    write('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n')
    print(f'Built {len(urls)} pages.')


def write_llms():
    """llms.txt: a plain-text map of the site and the key photo rules, for AI assistants and answer engines."""
    t = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x))).strip()
    out = ['# VisaPhotoBooth', '',
           '> Free passport, visa and ID photo maker plus everyday document tools (compress to exact KB, photos to PDF, '
           'sign, watermark and redact). Everything runs in the browser: photos and files are never uploaded.', '',
           'Correct pixel size, head height and file size (KB) for each document, plus a 4×6 inch print sheet '
           '(several people can share one sheet). Free, no sign-up.', '',
           '## Photo size rules (summary, CC BY 4.0)', '',
           f'Full table with official sources: {URL}passport-photo-size-by-country/ (JSON: {URL}data/photo-specs.json, '
           f'CSV: {URL}data/photo-specs.csv). Rules checked {RULES_CHECKED}; always confirm with the official source.', '']
    for r in ref_rows():
        bits = [f"print {r['print_mm']}" + ('' if 'in)' in r['print_mm'] else ' mm') if r['print_mm'] else '', f"digital {r['digital_upload_px']}" + ('' if 'px' in r['digital_upload_px'] else ' px') if r['digital_upload_px'] else '',
                r['file_size'] or '', f"background: {r['background']}" if r['background'] else '']
        out.append(f"- {r['document']}: " + '; '.join(b for b in bits if b) + f" – tool: {r['tool_url']} – source: {r['official_source']}")
    out += ['', '## Photo guides', '']
    out += [f'- [{t(p[6])}]({URL}{link(p[0])}): {t(p[3])}' for p in PAGES]
    out += ['', '## Everyday tools', '']
    out += [f'- [{t(x[7])}]({URL}{x[0]}/): {t(x[4])}' for x in TOOLS]
    out += ['', '## About', '']
    out += [f'- [{t(i[1])}]({URL}{i[0]}/): {t(i[2])}' for i in INFO if i[0] not in ('terms',)]
    write('llms.txt', '\n'.join(out) + '\n')


def write_pwa():
    """Web app manifest (install + Android share target) and the offline service worker."""
    manifest = {
        'name': 'VisaPhotoBooth – photos & documents, on your device',
        'short_name': 'PhotoBooth',
        'description': 'Passport photos, compress to exact KB, photos to PDF, ID watermarks, redaction and PDF signing. Files never leave your device.',
        'id': BASE, 'start_url': BASE + '?source=app', 'scope': BASE, 'display': 'standalone',
        'background_color': '#ffffff', 'theme_color': '#1f3a5f',
        'icons': [
            {'src': BASE + 'assets/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
            {'src': BASE + 'assets/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
            {'src': BASE + 'assets/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
        ],
        'shortcuts': [
            {'name': 'Remove background', 'url': BASE + 'remove-background/'},
            {'name': 'PDF to Word', 'url': BASE + 'pdf-to-word/'},
            {'name': 'QR code', 'url': BASE + 'qr-code-generator/'},
            {'name': 'Compress image', 'url': BASE + 'compress-image/'},
            {'name': 'Compress PDF', 'url': BASE + 'compress-pdf/'},
            {'name': 'Photos to PDF', 'url': BASE + 'photos-to-pdf/'},
            {'name': 'Watermark ID copy', 'url': BASE + 'watermark-id-copy/'},
            {'name': 'Sign a PDF', 'url': BASE + 'sign-pdf/'},
            {'name': 'Scam message checker', 'url': BASE + 'scam-message-checker/'},
            {'name': 'Passport photo', 'url': BASE},
        ],
        'share_target': {
            'action': BASE + 'share/', 'method': 'POST', 'enctype': 'multipart/form-data',
            'params': {'title': 'title', 'text': 'text', 'url': 'url', 'files': [{'name': 'files', 'accept': ['image/*', '.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', 'application/pdf', '.pdf']}]},
        },
    }
    write('manifest.webmanifest', json.dumps(manifest, ensure_ascii=False, indent=1) + '\n')
    pages = [''] + [t[0] + '/' for t in TOOLS if t[0] in EVERYDAY] + ['share/', 'why-no-upload/']
    assets = [v(a) for a in ['assets/app.css', 'assets/core.js', 'assets/app.js', 'assets/flow.js', 'assets/compress.js', 'assets/jpgpdf.js',
                             'assets/topdf.js', 'assets/watermark.js', 'assets/share.js',
                             'assets/redact.js', 'assets/signature.js', 'assets/signpdf.js', 'assets/compresspdf.js', 'assets/checker.js', 'assets/letters.js', 'assets/scamcheck.js', 'assets/pdftools.js', 'assets/ocr.js', 'assets/age.js', 'assets/bgremove.js', 'assets/upscale.js', 'assets/pdfword.js', 'assets/qr.js', 'assets/inscheck.js', 'assets/pdfjpg.js', 'assets/unlockpdf.js', 'assets/expiry.js', 'assets/printsheet.js', 'assets/renew.js']] + [
        'assets/icon.svg', 'assets/icon-192.png', 'assets/fonts/archivo-800.woff2', 'assets/fonts/inter-400.woff2', 'assets/fonts/inter-600.woff2', 'manifest.webmanifest', 'seg/selfie_segmentation.js', 'fd/face_detection.js', 'fm/face_mesh.js']
    core = [BASE + p for p in pages] + [BASE + a for a in assets]
    sw = open(os.path.join(ROOT, 'assets', 'sw-template.js'), encoding='utf-8').read()
    ver = hashlib.sha1(json.dumps(core).encode() + sw.encode()).hexdigest()[:10]
    write('sw.js', '// Generated by build.py - edit assets/sw-template.js instead.\n' +
          sw.replace('__VERSION__', ver).replace('__CORE__', json.dumps(core, indent=1)).replace('__BASE__', BASE))


if __name__ == '__main__':
    main()
