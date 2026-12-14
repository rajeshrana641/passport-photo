# One-off generator for the exam pages' content/<slug>.html (rules checked 14 Dec 2026).
# Each exam: rows = (upload, pixels, KB, how-to html); notes; faqs; sources line.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHK = 'Checked 14 December 2026.'


def sig(w, h, a, b, label='Signature at {w}×{h} px →'):
    return f'<a href="transparent-signature/?fw={w}&amp;fh={h}&amp;kmin={a}&amp;kmax={b}">{label.format(w=w, h=h)}</a>'


EXAMS = {
 'neet-photo-size': dict(
  name='NEET UG', intro='NEET UG (NTA) asks for a passport-size photo, a postcard-size photo, your signature and thumb/finger impressions, all as JPG files. These are the ranges in the NEET UG Information Bulletin; the photo maker above is already set for the passport-size photo.',
  rows=[('Passport-size photo (colour, white background, about 80% face incl. ears, no mask)', '350 × 450 px set here', '10–200 KB', 'The photo maker above (already set)'),
        ('Postcard-size photo (4 × 6 inch)', '4 × 6 inch', '10–200 KB', 'Use the same photo; see the note below'),
        ('Signature (black ink, white paper, not in capitals)', '—', '4–30 KB (we make 10–30 KB)', sig(280, 120, 10, 30)),
        ('Left/right thumb and finger impressions (blue ink, white paper)', '—', '10–200 KB', sig(480, 480, 20, 150, 'Thumb impression →'))],
  notes='<p>Guides disagree on the NEET signature range (4–30 KB in most, 10–50 KB in some), so the signature link makes a file between 10 and 30 KB – inside every published range. If your bulletin asks for your name and the date on the photo, tick <b>Add name &amp; date</b> in the photo maker.</p>',
  faqs=[('What is the NEET photo size in KB?', 'The passport-size and postcard-size photos must each be a JPG between 10 KB and 200 KB.'),
        ('What is the NEET signature size?', 'Most NEET guides give 4 KB to 30 KB in JPG. Our signature link makes a 10–30 KB file, which fits every range that has been published.'),
        ('Which background does NEET want?', 'A white background, with about 80% of the face visible including the ears, and no mask.')],
  src='Sources: NTA NEET (UG) Information Bulletin, as summarised by Careers360 and Physics Wallah. Always check the bulletin for your year – it is the final word.'),
 'jee-main-photo-size': dict(
  name='JEE Main', intro='JEE Main (NTA) asks for a recent colour passport-size photo and a scanned signature, both as JPG. Since the 2026 bulletin the photo limit is 200 KB (it used to be 300 KB) and the signature limit is 100 KB (it used to be 50 KB). The portal also captures a live photo while you apply.',
  rows=[('Photograph (colour, white background, about 80% face incl. ears, no mask) – name the file "Photograph"', '3.5 × 4.5 cm – 350 × 450 px set here', '10–200 KB', 'The photo maker above (already set)'),
        ('Signature (white paper) – name the file "Signature"', '3.5 × 1.5 cm', '10–100 KB (we make 10–50 KB)', sig(350, 150, 10, 50))],
  notes='<p>The signature link keeps the file between 10 and 50 KB so it passes under both the old (10–50 KB) and new (10–100 KB) limits. Rename the downloaded files to "Photograph" and "Signature" before uploading if the portal asks for those names.</p>',
  faqs=[('What is the JEE Main photo size?', 'A JPG between 10 KB and 200 KB, 3.5 × 4.5 cm, with a white background and about 80% of the face visible.'),
        ('What is the JEE Main signature size?', 'A JPG between 10 KB and 100 KB on a white background. Older bulletins said 10–50 KB, so a file of 10–50 KB is safe for both.'),
        ('Is a selfie allowed for JEE Main?', 'No. Upload a proper passport-style photo; the live photo is captured separately by the portal.')],
  src='Sources: NTA JEE (Main) Information Bulletin 2026 and 2027 Session 1, as summarised by Careers360 and Physics Wallah.'),
 'cuet-photo-size': dict(
  name='CUET UG', intro='CUET UG (NTA) asks for a passport-size photo and a signature, both as JPG. The photo maker above is set to the CUET photo range.',
  rows=[('Photograph (colour or black & white, white background, about 80% face incl. ears, no mask) – name it "Photo"', '350 × 450 px set here', '10–200 KB', 'The photo maker above (already set)'),
        ('Signature (white paper)', '—', '10–50 KB', sig(350, 150, 10, 50))],
  notes='<p>CUET PG uses a different signature range (4–30 KB) – check your own bulletin.</p>',
  faqs=[('What is the CUET photo size in KB?', 'A JPG between 10 KB and 200 KB, with a white background and about 80% of the face visible.'),
        ('What is the CUET signature size?', 'A JPG between 10 KB and 50 KB.')],
  src='Sources: NTA CUET (UG) Information Bulletin, as summarised by Physics Wallah and Careers360.'),
 'upsc-photo-signature-size': dict(
  name='UPSC', intro='UPSC (Civil Services and other exams on upsconline) asks for a recent passport-size photo and an image with your signature written three times. It also takes a live photo during the application and checks that it matches the photo you upload – so use a photo that looks like you today.',
  rows=[('Photograph (colour, plain white/light background, face about 75% of the photo) – name the file "photo"', '350–1000 px – 400 × 500 px set here', '20–200 KB', 'The photo maker above (already set)'),
        ('Signature – sign three times, one below the other, on one white sheet, in black ink – name the file "signature"', '350–500 px', '20–100 KB', sig(450, 450, 20, 100, 'Three signatures in one image →'))],
  notes='<p>For the signature, sign three times on one sheet, take one photo of all three, and use the link above: it cleans the paper to white and saves a 450 × 450 px JPG between 20 and 100 KB.</p>',
  faqs=[('What is the UPSC photo size?', 'A JPG between 20 KB and 200 KB on a plain light background, with the face covering about three-quarters of the photo.'),
        ('What is the UPSC signature size?', 'One JPG between 20 KB and 100 KB showing your signature three times, about 350–500 pixels.'),
        ('Why was my UPSC photo rejected?', 'Usually the file size or format is wrong, or the photo does not match the live photo taken during the application. Use a recent photo that looks like you now.')],
  src='Sources: UPSC online application instructions (upsconline), as summarised by VisionIAS, Vajiram &amp; Ravi and CollegeDekho.'),
 'ctet-photo-signature-size': dict(
  name='CTET', intro='CTET (CBSE) asks for a scanned photo and signature, both as JPG. The photo maker above is set to the CTET size.',
  rows=[('Photograph (recent, colour, plain light background)', '3.5 × 4.5 cm – 350 × 450 px set here', '10–100 KB', 'The photo maker above (already set)'),
        ('Signature (black or blue ink, white paper)', '3.5 × 1.5 cm', '4–30 KB', sig(350, 150, 4, 30))],
  notes='<p>Recent CTET bulletins give 10–100 KB for the photo and 3–30 KB for the signature; a few older summaries say 10–200 KB and 4–30 KB. The settings here (photo up to 100 KB, signature 4–30 KB) pass under both.</p>',
  faqs=[('What is the CTET photo size?', 'A JPG of 3.5 × 4.5 cm between 10 KB and 100 KB.'),
        ('What is the CTET signature size?', 'A JPG of 3.5 × 1.5 cm between 3 KB and 30 KB.')],
  src='Sources: CTET Information Bulletins (February and September 2026), as summarised by Careers360 and CBSE Guidance.'),
 'gate-photo-signature-size': dict(
  name='GATE / JAM', intro='GATE and IIT JAM use the same photo and signature rules, published by the organising IIT. Both files have a high minimum size, so phone-compressed images are often rejected as too small – the tools here keep them above the minimum.',
  rows=[('Photograph (colour, recent, white or very light background, face at least 50% of the photo)', '240 × 320 to 480 × 640 px – 360 × 480 px set here', '50–200 KB', 'The photo maker above (already set)'),
        ('Signature (black or dark blue ink, in a 7 × 2 cm box on white paper)', '280 × 80 to 560 × 160 px', '50–150 KB', sig(420, 120, 50, 150))],
  notes='<p>A 420 × 120 px signature is naturally only a few KB; the tool tops the file up to reach the 50 KB minimum without changing the picture.</p>',
  faqs=[('What is the GATE photo size?', 'A JPG between 240 × 320 and 480 × 640 pixels, 50 KB to 200 KB, on a white or very light background.'),
        ('What is the GATE signature size?', 'A JPG between 280 × 80 and 560 × 160 pixels, 50 KB to 150 KB, signed in black or dark blue ink.')],
  src='Source: IIT Kanpur, <a href="https://iitk.ac.in/gate/photograph-and-signature.php" rel="noopener" target="_blank">photograph and signature specifications</a> (GATE 2026 / JAM 2026).'),
 'ssc-signature-size': dict(
  name='SSC', intro='On the new SSC portal (ssc.gov.in), exams such as CGL and CHSL take your photograph live with your webcam or phone camera during the application – you do not upload a photo file. The one image you upload is your signature.',
  rows=[('Signature (black or blue ink, white paper, not in capitals)', '140 × 60 px preferred (shown as about 4 × 2 cm in some notices)', '10–20 KB', 'The signature tool above (already set)'),
        ('Live photograph', 'Taken by the portal', '—', 'Light plain background, no cap, mask or glasses')],
  notes='<p>Some summaries of the same notice give the signature as 4 × 2 cm or 6 × 2 cm. The KB range (10–20 KB, JPG) is the same everywhere; if the portal shows other dimensions, type them into the width and height boxes.</p><p>Tips for the live photo: sit facing a light, plain wall, take off glasses and caps, and use even light from the front.</p>',
  faqs=[('What is the SSC CGL signature size?', 'A JPG between 10 KB and 20 KB, preferably 140 × 60 pixels, signed in running handwriting (not capitals).'),
        ('Do I upload a photo for SSC CGL or CHSL?', 'No. The photograph is captured live by the application portal. Only the signature is uploaded.')],
  src='Sources: SSC CGL and CHSL 2026 notices, as summarised by PracticeMock, Physics Wallah and Guidely.'),
 'rrb-ntpc-signature-size': dict(
  name='RRB NTPC', intro='For RRB NTPC (and other recent railway recruitments), the application portal takes your photograph live with your camera. The file you upload is your signature – and it has an unusually high minimum of 30 KB, which small scans often miss.',
  rows=[('Signature (black ink, white paper, running handwriting)', 'at least 140 × 60 px – 420 × 180 px set here', '30–49 KB', 'The signature tool above (already set)'),
        ('Live photograph', 'Taken by the portal', '—', 'Plain white or off-white background; don\'t show an old photo to the camera')],
  notes='<p>Older railway notices asked for an uploaded photo of 20–50 KB and a signature of 10–40 KB. Those sizes no longer apply to the live-photo process – go by your own CEN notice.</p>',
  faqs=[('What is the RRB NTPC signature size?', 'A JPG between 30 KB and 49 KB, at least 140 × 60 pixels, in black ink on white paper.'),
        ('Do I upload a photo for RRB NTPC?', 'No. Recent notices capture a live photograph through the portal instead.')],
  src='Sources: RRB NTPC CEN notices, as summarised by Oliveboard, Physics Wallah and Adda247.'),
 'sbi-clerk-photo-signature-size': dict(
  name='SBI Clerk &amp; PO', intro='SBI Clerk (Junior Associate) and SBI PO ask for four uploads – photograph, signature, left thumb impression and a handwritten declaration – all as JPG files. The portal also takes a live photo with your webcam or phone, so upload a recent photo that looks like you now.',
  rows=[('Photograph (recent, colour, light/white background)', '200 × 230 px – set here', '20–50 KB', 'The photo maker above (already set)'),
        ('Signature (black ink, white paper, not in capitals)', '140 × 60 px', '10–20 KB', sig(140, 60, 10, 20)),
        ('Left thumb impression (black or blue ink, white paper)', '240 × 240 px', '20–50 KB', sig(240, 240, 20, 50, 'Thumb impression →')),
        ('Handwritten declaration (English, black ink, not in capitals)', '800 × 400 px', '50–100 KB', sig(800, 400, 50, 100, 'Declaration →'))],
  notes='<p>Copy the declaration wording exactly as printed in your SBI notification, write it in your normal running handwriting (not capitals), photograph it from straight above and use the Declaration link – it cleans the paper to white and saves 800 × 400 px inside 50–100 KB. If you cannot use your left thumb, the notice allows the right thumb.</p>',
  faqs=[('What is the SBI Clerk photo size?', 'A JPG of 200 × 230 pixels (preferred) between 20 KB and 50 KB, on a light background.'),
        ('What is the SBI Clerk signature size?', 'A JPG of 140 × 60 pixels (preferred) between 10 KB and 20 KB, in black ink. Signatures in capital letters are not accepted.'),
        ('Are SBI PO sizes the same as SBI Clerk?', 'Yes. Recent SBI PO and Clerk notices use the same four sizes – check your own notice in case they change.')],
  src='Sources: SBI Junior Associate and Probationary Officer recruitment notices (2026), as summarised by Testbook, Adda247 and Oliveboard; the same sizes appear in the RBI and IBPS notices.'),
 'ibps-rrb-photo-signature-size': dict(
  name='IBPS RRB', intro='IBPS RRB (Officer Scale I and Office Assistant) uses the standard IBPS upload sizes: photograph, signature, left thumb impression and handwritten declaration, all as JPG. A live photo is also captured during the application.',
  rows=[('Photograph (recent, colour, light/white background)', '200 × 230 px – set here', '20–50 KB', 'The photo maker above (already set)'),
        ('Signature (black ink, white paper, not in capitals)', '140 × 60 px', '10–20 KB', sig(140, 60, 10, 20)),
        ('Left thumb impression (black or blue ink, white paper)', '240 × 240 px', '20–50 KB', sig(240, 240, 20, 50, 'Thumb impression →')),
        ('Handwritten declaration (English, black ink, not in capitals)', '800 × 400 px', '50–100 KB', sig(800, 400, 50, 100, 'Declaration →'))],
  notes='<p>Write the declaration in English, in your own running handwriting, using the exact text given in the IBPS RRB notification. Religious headgear is allowed in the photo; caps and dark glasses are not.</p>',
  faqs=[('What is the IBPS RRB photo size?', 'A JPG of 200 × 230 pixels (preferred) between 20 KB and 50 KB.'),
        ('What is the IBPS RRB signature size?', 'A JPG of 140 × 60 pixels (preferred) between 10 KB and 20 KB, signed in black ink on white paper.'),
        ('What is the IBPS RRB handwritten declaration size?', 'A JPG of 800 × 400 pixels (preferred) between 50 KB and 100 KB.')],
  src='Sources: IBPS CRP-RRB notification, as summarised by PracticeMock, Adda247 and Career Power.'),
 'rbi-assistant-photo-signature-size': dict(
  name='RBI Assistant &amp; Grade B', intro='RBI Assistant and RBI Grade B applications use the same four uploads as bank exams – photograph, signature, left thumb impression and handwritten declaration – plus a live photo taken during the application.',
  rows=[('Photograph (recent, colour, light/white background)', '200 × 230 px – set here', '20–50 KB', 'The photo maker above (already set)'),
        ('Signature (black ink, white paper, not in capitals)', '140 × 60 px', '10–20 KB', sig(140, 60, 10, 20)),
        ('Left thumb impression (black or blue ink, white paper)', '240 × 240 px', '20–50 KB', sig(240, 240, 20, 50, 'Thumb impression →')),
        ('Handwritten declaration (English, black ink, not in capitals)', '800 × 400 px', '50–100 KB', sig(800, 400, 50, 100, 'Declaration →'))],
  notes='<p>RBI\'s own scanning guidelines give the photo (200 × 230 px, 20–50 KB), signature (140 × 60 px, 10–20 KB) and thumb (20–50 KB) sizes; the 800 × 400 px declaration size comes from the same notices as summarised by exam sites. If the signature on your answer sheet does not match the uploaded one, RBI may disqualify the application – sign the way you will sign at the exam.</p>',
  faqs=[('What is the RBI Assistant photo size?', 'A JPG of 200 × 230 pixels (preferred) between 20 KB and 50 KB.'),
        ('What is the RBI Grade B signature size?', 'A JPG of 140 × 60 pixels (preferred) between 10 KB and 20 KB, in black ink on white paper.'),
        ('What is the RBI left thumb impression size?', 'A JPG between 20 KB and 50 KB; 240 × 240 pixels is the usual preferred size.')],
  src='Sources: Reserve Bank of India, <a href="https://rbidocs.rbi.org.in/rdocs/content/pdfs/NONCSG1107202025_A1.pdf" rel="nofollow noopener" target="_blank">guidelines for scanning and upload</a>, and summaries by Physics Wallah and PracticeMock.'),
}

HUB = ['bank-exam-photo-signature-size', 'sbi-clerk-photo-signature-size', 'ibps-rrb-photo-signature-size', 'rbi-assistant-photo-signature-size', 'ssc-signature-size', 'upsc-photo-signature-size', 'rrb-ntpc-signature-size',
       'neet-photo-size', 'jee-main-photo-size', 'cuet-photo-size', 'ctet-photo-signature-size', 'gate-photo-signature-size']


def page(slug, x):
    rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in x['rows'])
    faqs = ''.join(f'<h3>{q}</h3>\n<p>{a}</p>\n' for q, a in x['faqs'])
    others = ' · '.join(f'<a href="{s}/">{EXAMS[s]["name"] if s in EXAMS else "IBPS &amp; bank exams"}</a>' for s in HUB if s != slug)
    return (f'<h2>{x["name"]} upload sizes</h2>\n<p>{x["intro"]}</p>\n'
            '<table class="spec-table">\n<thead><tr><th>Upload</th><th>Size</th><th>File size</th><th>How to make it</th></tr></thead>\n'
            f'<tbody>\n{rows}\n</tbody>\n</table>\n{x["notes"]}\n'
            '<h2>Step by step</h2>\n<ol>\n<li>Take a photo in daylight facing a plain light wall, or use a recent passport photo.</li>\n'
            '<li>Sign on plain white paper and photograph it from straight above.</li>\n'
            '<li>Use the links in the table. Each file comes out as a JPG inside the KB range.</li>\n'
            '<li>Got certificates to upload too? <a href="jpg-to-pdf-under-200kb/">Make a PDF under 200 KB</a> or <a href="compress-pdf/">compress a PDF</a>. Locked PDF? <a href="unlock-pdf/">Remove its password</a>.</li>\n</ol>\n'
            f'<h2>Questions</h2>\n{faqs}<h3>Is my photo or signature uploaded anywhere?</h3>\n<p>No. Everything is made on your own phone or computer. <a href="why-no-upload/">How to check this yourself</a>.</p>\n'
            f'<h2>Other exams</h2>\n<p>{others} · <a href="exam-form-photo-resizer/">Any other form</a></p>\n'
            f'<p class="note">{x["src"]} {CHK}</p>\n')


def hub_table():
    def r(slug, photo, sg):
        name = EXAMS[slug]['name'] if slug in EXAMS else 'IBPS, SBI &amp; bank exams'
        return f'<tr><td><a href="{slug}/">{name}</a></td><td>{photo}</td><td>{sg}</td></tr>'
    rows = ''.join([r('bank-exam-photo-signature-size', '200 × 230 px, 20–50 KB', '140 × 60 px, 10–20 KB'),
                    r('sbi-clerk-photo-signature-size', '200 × 230 px, 20–50 KB', '140 × 60 px, 10–20 KB'),
                    r('ibps-rrb-photo-signature-size', '200 × 230 px, 20–50 KB', '140 × 60 px, 10–20 KB'),
                    r('rbi-assistant-photo-signature-size', '200 × 230 px, 20–50 KB', '140 × 60 px, 10–20 KB'),
                    r('ssc-signature-size', 'Live photo on the portal', '10–20 KB'),
                    r('upsc-photo-signature-size', '20–200 KB', '3 signatures, 20–100 KB'),
                    r('rrb-ntpc-signature-size', 'Live photo on the portal', '30–49 KB'),
                    r('neet-photo-size', '10–200 KB', '4–30 KB'),
                    r('jee-main-photo-size', '10–200 KB', '10–100 KB'),
                    r('cuet-photo-size', '10–200 KB', '10–50 KB'),
                    r('ctet-photo-signature-size', '10–100 KB', '3–30 KB'),
                    r('gate-photo-signature-size', '50–200 KB', '50–150 KB')])
    return ('<h2>Photo and signature size by exam</h2>\n<p>Tap your exam for a page with the sizes already filled in. ' + CHK + '</p>\n'
            '<table class="spec-table">\n<thead><tr><th>Exam</th><th>Photo</th><th>Signature</th></tr></thead>\n<tbody>\n' + rows + '\n</tbody>\n</table>\n')


if __name__ == '__main__':
    for s, x in EXAMS.items():
        open(os.path.join(ROOT, 'content', s + '.html'), 'w', encoding='utf-8').write(page(s, x))
    hubf = os.path.join(ROOT, 'content', 'exam-form-photo-resizer.html')
    h = open(hubf, encoding='utf-8').read()
    start = '<!-- exam-table -->'
    if start in h:
        h = h[:h.index(start)] + h[h.index('<!-- /exam-table -->') + len('<!-- /exam-table -->') + 1:]
    open(hubf, 'w', encoding='utf-8').write(start + '\n' + hub_table() + '<!-- /exam-table -->\n' + h)
    print('wrote', len(EXAMS), 'pages + hub table')
