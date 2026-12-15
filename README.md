# VisaPhotoBooth – free passport & visa photo maker

**[visaphotobooth.com](https://visaphotobooth.com)** makes passport, visa and ID photos at home in about a minute: the correct size, head height and file size (KB), plus a 4×6 inch print sheet you can print at any photo shop.

Your photo never leaves your device: background removal and face detection run entirely in the browser.

## Photo guides and tools

- [US passport photo (2×2 inch)](https://visaphotobooth.com/us-passport-photo/)
- [US visa photo for the DS-160](https://visaphotobooth.com/us-visa-photo/)
- [UK passport photo](https://visaphotobooth.com/uk-passport-photo/)
- [Schengen visa photo (35×45 mm)](https://visaphotobooth.com/schengen-visa-photo/)
- [Canadian passport photo (50×70 mm)](https://visaphotobooth.com/canada-passport-photo/)
- [Canada visa, PR and citizenship photo (IRCC)](https://visaphotobooth.com/canada-visa-photo/)
- [Australian passport photo](https://visaphotobooth.com/australia-passport-photo/)
- [Indian passport photo](https://visaphotobooth.com/india-passport-photo/)
- [Indian e-Visa photo](https://visaphotobooth.com/indian-visa-photo/)
- [OCI card photo](https://visaphotobooth.com/oci-photo/)
- [China visa photo](https://visaphotobooth.com/china-visa-photo/)
- [Exam and job form photo resizer](https://visaphotobooth.com/exam-form-photo-resizer/)
- [Driving licence and PAN photo resize](https://visaphotobooth.com/dl-pan-photo-resize/)

## Everyday tools

- [AI image upscaler 2×/4×](https://visaphotobooth.com/image-upscaler/) (`assets/upscale.js`; UpscalerJS ESRGAN medium/thick models (MIT) in `vendor/upscale/`, TensorFlow.js 4.22 in `vendor/tfjs/`; load on first use, tiled 96 px)
- [PDF to Word](https://visaphotobooth.com/pdf-to-word/) (`assets/pdfword.js`; pdf.js text layer → lines/paragraphs/headings/bold → .docx via `V.zip`; scanned pages via Tesseract)
- [QR code generator – static, never expires](https://visaphotobooth.com/qr-code-generator/) (`assets/qr.js` + `vendor/qrcode/qrcode.js`, qrcode-generator 2.0.4 MIT): link, text, UPI, Wi-Fi, WhatsApp, phone, SMS, email, vCard; logo, caption, PNG/SVG
- [Remove background from an image](https://visaphotobooth.com/remove-background/) – free remove.bg alternative (`assets/bgremove.js`; IS-Net general, 8-bit, run by onnxruntime-web in `vendor/ort/`, model in `vendor/bg/`; both load only when a photo is chosen)
- [Compress image to exact KB](https://visaphotobooth.com/compress-image/) – also [20 KB](https://visaphotobooth.com/compress-image-to-20kb/), [50 KB](https://visaphotobooth.com/compress-image-to-50kb/), [100 KB](https://visaphotobooth.com/compress-image-to-100kb/), [200 KB](https://visaphotobooth.com/compress-image-to-200kb/)
- [HEIC to JPG](https://visaphotobooth.com/heic-to-jpg/)
- [Photos & scans to one PDF](https://visaphotobooth.com/photos-to-pdf/) – also [JPG to PDF under 200 KB](https://visaphotobooth.com/jpg-to-pdf-under-200kb/)
- [Watermark an ID copy](https://visaphotobooth.com/watermark-id-copy/)
- [Merge PDF](https://visaphotobooth.com/merge-pdf/) and [split PDF / extract pages](https://visaphotobooth.com/split-pdf/) (`assets/pdftools.js`)
- [Unlock PDF – remove a password the user knows](https://visaphotobooth.com/unlock-pdf/) (`assets/unlockpdf.js`; qpdf WebAssembly in `vendor/qpdf/` (Apache-2.0 / ISC), loads only when a locked PDF is chosen; never guesses passwords and leaves PDFs that open without a password alone)
- [Image to text (OCR, English & Hindi)](https://visaphotobooth.com/image-to-text/) (`assets/ocr.js`)
- [Age calculator – age on any date](https://visaphotobooth.com/age-calculator/) (`assets/age.js`)
- [US passport renewal kit – online or by mail](https://visaphotobooth.com/us-passport-renewal/) (`assets/renew.js`; fees, addresses and rules from travel.state.gov – re-check monthly)
- [Passport expiry reminder & validity checker](https://visaphotobooth.com/passport-expiry-reminder/) (`assets/expiry.js`; names + dates in localStorage `vpb.wallet`, .ics reminders, Schengen 3-month/10-year rule)
- [Mixed passport photo print sheet](https://visaphotobooth.com/passport-photo-print-sheet/) (`assets/printsheet.js`; several people and sizes on one 4×6/5×7/A4/Letter at 300 dpi, shelf packing)
- [Sign a PDF](https://visaphotobooth.com/sign-pdf/)
- [Redact or blur a document](https://visaphotobooth.com/redact-document/)
- [Transparent signature / signature for forms](https://visaphotobooth.com/transparent-signature/)
- Visa letters: [cover letter](https://visaphotobooth.com/visa-cover-letter/), [Schengen travel itinerary](https://visaphotobooth.com/schengen-travel-itinerary/), [leave letter / NOC](https://visaphotobooth.com/leave-letter-for-visa/), [sponsorship letter](https://visaphotobooth.com/sponsorship-letter-for-visa/) (`assets/letters.js`; pdf-lib loads only when a PDF is made)
- [Is this message a scam?](https://visaphotobooth.com/scam-message-checker/) – SMS/WhatsApp scam checker, English & Hindi ([हिन्दी](https://visaphotobooth.com/hi/scam-message-check/)); rules in `assets/scamcheck.js`, test messages in the log
- [Why your files never leave your device](https://visaphotobooth.com/why-no-upload/)

The site installs as an app (works offline; on Android it appears in the Share menu).

## Editing the site

- The photo app is in `assets/app.js` and `assets/app.css`.
- Shared helpers (exact-KB encoder, image loading incl. HEIC, ZIP, share, settings, install prompt) are in `assets/core.js`.
- Everyday tools: `assets/compress.js`, `assets/topdf.js` + `assets/jpgpdf.js` (tiny PDF writer), `assets/watermark.js`, `assets/redact.js`, `assets/signature.js`, `assets/signpdf.js`, `assets/share.js`.
- Offline/service worker: edit `assets/sw-template.js`; `build.py` writes `sw.js` and `manifest.webmanifest`.
- `vendor/tesseract/` (tesseract.js 7.0.0 + core + eng/hin data, Apache-2.0) reads screenshots on the scam checker page; loads only when a picture is chosen.
- `vendor/heic2any.min.js` (MIT) is loaded only when a browser cannot open a HEIC photo itself.
- `vendor/pdfjs/` (pdf.js 4.10.38 legacy build, Apache-2.0) shows PDF pages and `vendor/pdf-lib.min.js` (pdf-lib 1.17.1, MIT) writes the signed PDF; both load only on the Sign a PDF page, when needed.
- Everyday tool pages are listed in `TOOLS` in `build.py`; their text is in `content/<page>.html`.
- Each guide page's text is in `content/<page>.html`; the page list, titles and descriptions are in `build.py`.
- Fonts are self-hosted in `assets/fonts/` (SIL Open Font License): Archivo 800 at 112% width and Inter 400/600, Latin only.
- Contact address: `CONTACT` in `build.py` (contact@visaphotobooth.com, forwarded by Cloudflare Email Routing); write `{EMAIL}` in a content page to insert it.
- "Your next steps" after a download: `NEXT_PHOTO` / `NEXT_WHY` in `build.py`.
- After a change, run `python3 build.py` to regenerate every page, `sitemap.xml` and `robots.txt`, then commit.

- `fm/` – MediaPipe Face Mesh 0.4 (Apache-2.0, `fm/LICENSE-Apache-2.0.txt`), used only for the eyes-open / mouth-closed check after a photo is made; loaded on demand (~10 MB, asks first on mobile data).
