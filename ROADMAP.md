# VisaPhotoBooth roadmap – one-stop shop for visa applicants

Goal (owner: Rajesh, 8 Dec 2026): every step of a visitor-visa application in one free, private site.
The Monday-morning task builds the **first unchecked item** each week (one tool, or 2–3 pages), then ticks it here
with the date and URLs. Research new gaps once a month and add them below, with the evidence.

Rules for every item: facts and numbers only from official government / EU sources (two sources where possible,
never Wikipedia); third-party sites are hints only. Never imitate official sites or sell "official" services.
No fake bookings, no fake documents. Everything runs in the browser; nothing is uploaded.

## Applicant journey and what covers it
1. Do I need a visa / travel authorisation? → items 4, 5
2. Photo → done (photo maker, checker, size table)
3. Documents checklist → done (/visa-document-checklist/)
4. Letters: cover letter, itinerary, leave letter, sponsor → done 8 Dec 2026 (/visa-cover-letter/ etc.)
5. Money: how much to show → item 1
6. Scans and uploads (PDF, KB limits, signing) → done
7. Refused? → item 3

## High-volume search queue (owner, 13 Dec 2026 – goal: more traffic)
Monthly search volumes from public Semrush/Ahrefs snapshots (Dec 2026, approximate; mostly India/global).
Head terms are owned by ilovepdf/smallpdf (DR 80+), so each page also targets the **long-tail angle** a new site can win
(KB limits, form uploads, "no upload / private", cm/px sizes). One tool can serve several pages; never make thin
near-duplicate pages – each page needs its own preset, intro, how-to and FAQ. Monday task: build the top unchecked
item(s) each week (up to 2 small pages, or 1 new tool), then tick with date + URL.
- [ ] 1. **Passport size photo** (`/passport-size-photo/`) – "passport size photo" ~368K, "passport size photo maker" ~165K,
      "passport size photo size in cm" ~40K. Indian phrasing: 3.5×4.5 cm, px for forms, 8/16/32 copies on 4×6 and A4 sheet.
- [ ] 2. **JPG to PDF** (`/jpg-to-pdf/`) – ~4.8M. Reuse the photos-to-pdf tool; angles: "under 100/200/500 KB", A4 fit, reorder.
- [ ] 3. **PDF to JPG** (`/pdf-to-jpg/`) – ~3.4M. New small tool with pdf.js (already in vendor/pdfjs): each page → JPG (ZIP), DPI choice, optional KB limit.
- [ ] 4. **Resize image** (`/resize-image/`) – ~1.2M ("reduce image size" ~823K). px / cm / inch + DPI + KB target, presets for forms; reuse core encoder.
- [ ] 5. **Image converter pages**: PNG to JPG (~301K), WebP to JPG (~301K), JPG to PNG (~110K), WebP to PNG (~110K) –
      one converter tool (`assets/convert.js`), separate pages with their own copy; transparency → white for JPG.
- [ ] 6. **Increase image size in KB** (`/increase-image-size-in-kb/`) – "image increase kb" ~22K, "kb increase" ~18K, "photo kb increase" ~10K.
      Forms with a MINIMUM KB (e.g. 10–20 KB): reuse the encoder's minBytes padding; explain it does not change the picture.
- [ ] 7. **Tune existing pages for synonyms (no new pages):** compress-image for "image compressor" (~347K), "photo compressor" (~164K),
      "jpg size reducer" (~87K); compress-pdf for "reduce pdf size" (~1M). Coordinate with the evening task (it owns titles):
      add sections/FAQ wording here, and leave a title suggestion under "Ideas from Search Console" in GROWTH_LOG.md.
- [ ] 8. **Translations of the top new pages** (es/pt/id/hi, via i18n.py) – Indonesia, Brazil and India are the biggest
      markets for these tools.
- [ ] 9. **"Passport photo near me" alternative page** (`/passport-photo-at-home-vs-store/`) – "passport photo near me" ~165K,
      "passport photo cvs"/"walgreens" ~110–165K. Factual, sourced price comparison (store prices from the stores' own pages,
      dated), no store logos or implied affiliation. Re-check prices monthly or remove them.
- [ ] 10. **Word to PDF** (~2.5M) – NEEDS CHECK: only build if a browser-only converter keeps layout acceptably (test on
      real .docx files with tables/images); otherwise skip and log why.

## Build queue (top = next)
- [ ] 1. **Schengen proof-of-funds calculator** (`/schengen-visa-bank-balance/`): daily reference amount per country from the
      Commission's "reference amounts for crossing external borders" list / OJ C publications (e.g. Sweden 700 SEK/day from
      15 Apr 2026, OJ C/2026/3355; Lithuania EUR 50/day, OJ C/2025/3952; Hungary EUR 40/day, OJ C/2025/4352). Verify every
      country; "case by case" countries say so. Reuse the itinerary stops (days per country) from the letters tool's saved
      form; user types their own exchange rate. Show the official amount only, no invented "recommended" multiples.
- [ ] 2. **Invitation letter from host** (add type `invite` to assets/letters.js + page `/visa-invitation-letter/`):
      host details, relationship, address, dates, who pays. Note: some countries need an official form (e.g. Germany
      Verpflichtungserklärung, Czech police-certified invitation) – say so, verified on official pages.
- [ ] 3. **Schengen visa refused – reasons and reapply letter** (`/schengen-visa-refusal/`): the standard refusal-form
      reasons (Visa Code Annex VI) explained in plain words with what to fix; letter generator for reapplying/appeal.
      Demand: ~181,000 Indian Schengen applications refused in 2025 (European Commission statistics).
- [ ] 4. **UK ETA guide + ETA photo** (`/uk-eta-photo/`): ETA enforced since 25 Feb 2026 for 85 visa-free nationalities
      (GOV.UK). Verify ETA photo rules on GOV.UK before adding a preset; warn about unofficial sites charging more.
- [ ] 5. **ETIAS explainer** (`/etias/`): not live yet; official EU site says the start date is announced months ahead;
      fee EUR 20. Only official site: europa.eu/etias. The monthly rules task must re-check status.
- [ ] 6. **Schengen 90/180-day planner** using the itinerary stops (official EU short-stay calculator is the reference;
      test against its user-manual examples).
- [ ] 7. **Visa fee table** (Schengen, UK visitor, US B1/B2, Canada visitor) from official fee pages, re-checked monthly.
- [ ] 8. Hindi / Spanish versions of the cover letter and itinerary pages.

## Not doing (already well served or risky)
- US visa appointment wait times: the State Department publishes them and sites copy them daily – link the official page.
- Flight "dummy tickets", paid "official" application services, document translation.
