"""Makes 1000x1500 Pinterest pins (one per document) from data/photo-specs.json.
Run: python3 promo/make_pins.py  -> writes pins/<id>.png
Facts come only from photo-specs.json, which build.py generates from the verified presets."""
import json, os, re
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = '/usr/share/fonts/opentype/inter/'
def font(w, s): return ImageFont.truetype(F + {'k': 'Inter-Black.otf', 'b': 'Inter-Bold.otf', 's': 'Inter-SemiBold.otf', 'r': 'Inter-Regular.otf'}[w] + '', s)

NAVY, TEAL, INK, MUT, SOFT, LINE = '#1f3a5f', '#0f7f81', '#141a21', '#56606b', '#f2f5f9', '#dde3ea'
W, H, S = 1000, 1500, 2  # draw at 2x, downscale

TITLES = {
    'us': 'US passport & visa photo size', 'in': 'Indian passport photo size',
    'oci': 'OCI card photo size', 'uk': 'UK passport photo size (printed)',
    'sch': 'Schengen visa photo size', 'ca': 'Canadian passport photo size',
    'cav': 'Canada visa & PR photo size', 'au': 'Australian passport photo size',
    'cn': 'China visa photo size', 'cnd': 'China visa photo (online form)',
    'inv': 'Indian e-Visa photo size', 'ukd': 'UK online passport photo',
    'ied': 'Irish passport photo (online)',
    'dv': 'DV lottery (green card) photo size', 'nz': 'New Zealand passport photo (online)',
}

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    lines.append(cur)
    return lines

def ratio(doc):
    m = re.match(r'(\d+)×(\d+)', doc.get('print_mm') or '')
    if m: return int(m[1]), int(m[2])
    m = re.search(r'(\d+)×(\d+)', doc.get('digital_upload_px') or '')
    if m: return int(m[1]), int(m[2])
    return 1, 1

def px(v):
    if not v or 'px' in v or '×' not in v: return v
    return v.replace(',', ' px,', 1) if ',' in v else v + ' px'

def pin(doc):
    im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im)
    s = lambda v: int(v * S)
    # header
    d.rectangle([0, 0, s(W), s(110)], fill=NAVY)
    d.text((s(60), s(55)), 'VisaPhotoBooth', font=font('k', s(40)), fill='white', anchor='lm')
    d.text((s(W - 60), s(55)), 'free · no upload', font=font('s', s(28)), fill='#cfe6e6', anchor='rm')
    # title
    y = 160
    for line in wrap(d, TITLES[doc['id']], font('k', s(70)), s(880)):
        d.text((s(60), s(y)), line, font=font('k', s(70)), fill=INK); y += 84
    y += 20
    # photo frame illustration
    rw, rh = ratio(doc)
    boxh = 410; boxw = boxh * rw / rh
    if boxw > 520: boxw = 520; boxh = boxw * rh / rw
    x0 = (W - boxw) / 2; y0 = y + 30
    d.rounded_rectangle([s(x0), s(y0), s(x0 + boxw), s(y0 + boxh)], radius=s(10), fill=SOFT, outline=NAVY, width=s(5))
    cx = x0 + boxw / 2  # simple head-and-shoulders silhouette
    hr = boxh * 0.17; hy = y0 + boxh * 0.40
    d.ellipse([s(cx - hr * 0.82), s(hy - hr), s(cx + hr * 0.82), s(hy + hr)], fill='#9fb3c8')
    d.pieslice([s(cx - boxw * 0.38), s(y0 + boxh * 0.66), s(cx + boxw * 0.38), s(y0 + boxh * 1.25)], 180, 360, fill='#9fb3c8')
    lab = doc.get('print_mm') or doc.get('digital_upload_px', '').split(',')[0]
    if doc.get('print_mm'):
        a, b = ratio(doc)
        d.text((s(cx), s(y0 + boxh + 34)), f'{a} mm', font=font('b', s(32)), fill=TEAL, anchor='mm')
        d.text((s(x0 - 24), s(y0 + boxh / 2)), f'{b} mm', font=font('b', s(32)), fill=TEAL, anchor='rm')
    y = y0 + boxh + 80
    # spec rows
    pm = re.sub(r'^(\d+×\d+)', r'\1 mm', doc.get('print_mm') or '') or None
    rows = [('Print size', pm), ('Digital size', px(doc.get('digital_upload_px'))),
            ('File size', doc.get('file_size')), ('Background', doc.get('background'))]
    for k, v in rows:
        if not v: continue
        d.line([s(60), s(y), s(W - 60), s(y)], fill=LINE, width=s(2)); y += 18
        d.text((s(60), s(y)), k, font=font('s', s(30)), fill=MUT)
        vl = wrap(d, v, font('b', s(32)), s(560))
        for i, l in enumerate(vl):
            d.text((s(380), s(y + i * 40)), l, font=font('b', s(32)), fill=INK)
        y += 40 * len(vl) + 14
    if doc.get('edited_background_allowed') is False:
        d.text((s(60), s(y + 6)), 'Background must be real – no editing allowed', font=font('s', s(28)), fill='#a3231a'); y += 50
    assert y < H - 265, (doc['id'], y)
    # CTA
    d.rounded_rectangle([s(60), s(H - 250), s(W - 60), s(H - 110)], radius=s(22), fill=TEAL)
    d.text((s(W / 2), s(H - 200)), 'Make yours free in 1 minute', font=font('k', s(44)), fill='white', anchor='mm')
    d.text((s(W / 2), s(H - 145)), 'Right size & KB · print sheet · photo stays on your phone', font=font('s', s(24)), fill='#dff3f3', anchor='mm')
    d.text((s(W / 2), s(H - 55)), 'visaphotobooth.com', font=font('k', s(40)), fill=NAVY, anchor='mm')
    return im.resize((W, H), Image.LANCZOS)

if __name__ == '__main__':
    docs = json.load(open(os.path.join(ROOT, 'data', 'photo-specs.json')))['documents']
    os.makedirs(os.path.join(ROOT, 'pins'), exist_ok=True)
    for doc in docs:
        if doc['id'] in TITLES:
            pin(doc).save(os.path.join(ROOT, 'pins', doc['id'] + '.png'))
            print('pins/' + doc['id'] + '.png')
