"""Makes 1000x1500 Pinterest pins for the file tools (same look as make_pins.py).
Run: python3 promo/make_tool_pins.py  -> writes pins/tool-<id>.png
Every claim on these pins matches what the linked tool page says (content/<slug>.html)."""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_pins import font, wrap, NAVY, TEAL, INK, MUT, SOFT, LINE, W, H, S, ROOT

PINS = [
    {'id': 'pdf200', 'kind': 'pdf', 'badge': '≤ 200 KB',
     'title': 'Compress a PDF under 200 KB for visa & job forms',
     'rows': [('Limits', '100 KB · 200 KB · 1 MB or your own'),
              ('Good for', 'Visa, passport, exam and job portals'),
              ('Privacy', 'Opened in your browser – never uploaded')],
     'cta': 'Compress your PDF free'},
    {'id': 'jpg2pdf', 'kind': 'stack', 'badge': '1 PDF',
     'title': 'Turn phone photos into one PDF under 200 KB',
     'rows': [('Input', 'JPG photos or scans, one per page'),
              ('Output', 'One PDF that fits the upload limit'),
              ('Privacy', 'Made on your device – nothing uploaded')],
     'cta': 'Make your PDF free'},
    {'id': 'sign', 'kind': 'sign', 'badge': '10–20 KB',
     'title': 'Signature for online forms: exact pixels & KB',
     'rows': [('Example', '140×60 px, 10–20 KB'),
              ('Formats', 'Transparent PNG or white JPG'),
              ('Privacy', 'Resized in your browser – no upload')],
     'cta': 'Resize your signature free'},
    {'id': 'toolbox', 'kind': 'list', 'badge': 'FREE',
     'title': 'Free file tools that never upload your files',
     'rows': [('PDF', 'PDF to Word · merge · split · compress'),
              ('Images', 'Remove background · compress to KB · upscale'),
              ('More', 'QR codes · photo to PDF · sign PDF')],
     'cta': 'Try them free – no sign-up'},
]

def icon(d, s0, kind, badge, cx, y0, k=1.45):
    """Simple flat illustration: document(s) or signature with a KB badge, scaled by k around cx."""
    import math
    X = lambda v: cx + (v - cx) * k
    Y = lambda v: y0 + (v - y0) * k
    s = s0
    if kind == 'sign':
        x0, x1, y1 = cx - 230, cx + 230, y0 + 250
        d.rounded_rectangle([s(X(x0)), s(Y(y0)), s(X(x1)), s(Y(y1))], radius=s(18), fill=SOFT, outline=NAVY, width=s(5))
        pts = []
        for i in range(400):
            t = i / 399
            x = x0 + 60 + t * 330 + 28 * math.sin(t * 6 * math.pi)
            y = y0 + 140 - 55 * math.sin(t * 6 * math.pi + 0.6) * (1 - 0.5 * t) - 20 * t
            pts.append((s(X(x)), s(Y(y))))
        d.line(pts, fill=NAVY, width=s(6), joint='curve')
        d.line([s(X(x0 + 50)), s(Y(y0 + 205)), s(X(x1 - 50)), s(Y(y0 + 205))], fill=LINE, width=s(4))
        by = Y(y0 - 30)
    else:
        n = 3 if kind in ('stack', 'list') else 1
        for j in range(n - 1, -1, -1):
            ox = (j - (n - 1) / 2) * 70; oy = j * -18
            x0, yy = cx - 140 + ox, y0 + 20 + oy
            d.rounded_rectangle([s(X(x0)), s(Y(yy)), s(X(x0 + 280)), s(Y(yy + 250))], radius=s(16), fill='white', outline=NAVY, width=s(5))
            for r in range(4):
                d.line([s(X(x0 + 40)), s(Y(yy + 60 + r * 40)), s(X(x0 + 240 - (60 if r == 3 else 0))), s(Y(yy + 60 + r * 40))], fill=LINE, width=s(12))
        if kind == 'pdf':
            d.rounded_rectangle([s(X(cx - 160)), s(Y(y0 + 190)), s(X(cx - 50)), s(Y(y0 + 245))], radius=s(10), fill='#c0392b')
            d.text((s(X(cx - 105)), s(Y(y0 + 218))), 'PDF', font=font('k', s(40)), fill='white', anchor='mm')
        by = Y(y0 - 30)
    bw, bx = 260, X(cx + 150)
    bx = min(bx, W - 60 - bw)
    d.rounded_rectangle([s(bx), s(by), s(bx + bw), s(by + 90)], radius=s(45), fill=TEAL)
    d.text((s(bx + bw / 2), s(by + 45)), badge, font=font('k', s(42)), fill='white', anchor='mm')

def pin(p):
    im = Image.new('RGB', (W * S, H * S), 'white'); d = ImageDraw.Draw(im)
    s = lambda v: int(v * S)
    d.rectangle([0, 0, s(W), s(110)], fill=NAVY)
    d.text((s(60), s(55)), 'VisaPhotoBooth', font=font('k', s(40)), fill='white', anchor='lm')
    d.text((s(W - 60), s(55)), 'free · no upload', font=font('s', s(28)), fill='#cfe6e6', anchor='rm')
    y = 160
    for line in wrap(d, p['title'], font('k', s(66)), s(880)):
        d.text((s(60), s(y)), line, font=font('k', s(66)), fill=INK); y += 80
    y += 50
    icon(d, s, p['kind'], p['badge'], W / 2, y + 30)
    y += 470
    for k, v in p['rows']:
        d.line([s(60), s(y), s(W - 60), s(y)], fill=LINE, width=s(2)); y += 18
        d.text((s(60), s(y)), k, font=font('s', s(30)), fill=MUT)
        vl = wrap(d, v, font('b', s(32)), s(600))
        for i, l in enumerate(vl):
            d.text((s(320), s(y + i * 40)), l, font=font('b', s(32)), fill=INK)
        y += 40 * len(vl) + 14
    assert y < H - 265, (p['id'], y)
    d.rounded_rectangle([s(60), s(H - 250), s(W - 60), s(H - 110)], radius=s(22), fill=TEAL)
    d.text((s(W / 2), s(H - 200)), p['cta'], font=font('k', s(44)), fill='white', anchor='mm')
    d.text((s(W / 2), s(H - 145)), 'Works on your phone · files stay on your device', font=font('s', s(24)), fill='#dff3f3', anchor='mm')
    d.text((s(W / 2), s(H - 55)), 'visaphotobooth.com', font=font('k', s(40)), fill=NAVY, anchor='mm')
    return im.resize((W, H), Image.LANCZOS)

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'pins'), exist_ok=True)
    for p in PINS:
        pin(p).save(os.path.join(ROOT, 'pins', 'tool-' + p['id'] + '.png'))
        print('pins/tool-' + p['id'] + '.png')
