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

## Editing the site

- The photo app is in `assets/app.js` and `assets/app.css`.
- Each guide page's text is in `content/<page>.html`; the page list, titles and descriptions are in `build.py`.
- After a change, run `python3 build.py` to regenerate every page, `sitemap.xml` and `robots.txt`, then commit.
