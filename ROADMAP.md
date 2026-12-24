# VisaPhotoBooth roadmap – one-stop shop for visa applicants

Goal (owner: the owner, 8 Dec 2026): every step of a visitor-visa application in one free, private site.
The Monday-morning task builds the **first unchecked item** each week (one tool, or 2–3 pages), then ticks it here
with the date and URLs. Research new gaps once a month and add them below, with the evidence.

Rules for every item: facts and numbers only from official government / EU sources (two sources where possible,
never Wikipedia); third-party sites are hints only. Never imitate official sites or sell "official" services.
No fake bookings, no fake documents. Everything runs in the browser; nothing is uploaded.

## CURRENT FOCUS (owner, 23 Dec 2026) – overrides everything below until 31 Mar 2027
The homepage is for US passport and visa photos only. Do not add other tools, menus or promotions to it; link them from /all-tools/.
No new tools or pages. Allowed: fixes, official photo rule changes, and work for a visa agency that pays.

## PRODUCT DIRECTION (owner, 14 Dec 2026, later the same day) – read this first, it overrides the exam-page queue below
The owner does not want "another exam site". Exam/visa pages are entry doors only; the product is the **application pack** (/application-pack/).
Stop building new exam pages each week (batch 2 was the last) unless an exam is added to the pack at the same time. Build, in order:
- [x] 14 Dec 2026: Application pack – pick what you apply for → make every file in pack mode → checked → ZIP; stored on device only.
- [x] 15 Dec 2026 (photo downloads; pack completion still to do): "Was it accepted?" – after a pack is completed or a photo downloaded, ask Yes / No / Not yet (anonymous GoatCounter events per pack/doc); show real acceptance numbers on pages only once there are enough answers. Never invent numbers.
- [ ] Saved files reused across packs: a photo/signature already in one pack offered for the next form ("Use my saved signature – resized to 140×60") so returning visitors finish in seconds.
- [ ] Embeddable pack/checker for cyber cafés, coaching centres and travel agents (extend /add-to-your-site/).
- [ ] Pack quality: per-item tips from real rejection reasons; Hindi UI for the pack page.

## REVIEW FOLLOW-UP (owner approved 15 Dec 2026) – weekly task: build these before the IDEAS PIPELINE items, one per run
From an outside AI review (Gemini-style score 7.8/10). Rejected: 250+ programmatic country pages (Google "scaled content abuse" / doorway risk,
and the owner only wants pages with a money path); ads now (monetise rule below stands). "No automated checks" was wrong – app.js/checker.js
already check tilt/yaw, glare, shadow, blur, eyes open, expression – but visitors can't see them, hence item 1.
- [ ] 1. Visible "✓ Checks passed" list under the photo result (face centred, head size, tilt, glare, shadows, eyes open, background, size/KB),
      each line pass/warn from the existing checks; same list in /passport-photo-checker/. No new claims beyond what the code actually checks.
- [ ] 2. Rejection-fix pages for the global (money) photos, DS-160 page as the template: UK online passport photo rejected (GOV.UK photo
      check messages) and Canada IRCC photo/upload errors. Error wording only from official pages or clearly marked "as reported by applicants";
      rules from gov.uk / canada.ca, two sources where possible, dated. Link from /passport-photo-rejected/.
- [ ] 3. 3–4 new country presets + pages chosen by demand (Search Console queries + search volume), candidates UAE, Japan, Saudi visa,
      plus the already-approved DV lottery photo (DV + New Zealand built 17 Dec 2026 by the Coverage queue task; UAE, Japan, Saudi need checks – see Coverage queue). Each must be a real tool preset with rules verified on the official government/embassy site.

## Coverage queue (Phase 2, owner approved 13 Dec 2026 – weekly Thursday task: next 3 items; every rule from the official government/embassy site + a second source; skip "needs check" items until a later run)
Do NOT build: US driver's licence photos, generic "national ID card"/"ID card maker" pages, India driving licence (covered by /dl-pan-photo-resize/). Documents whose photos must come from a certified photographer or be taken at the office are logged "not self-made" and skipped.
- [x] 17 Dec 2026: DV lottery / green card lottery photo – https://visaphotobooth.com/dv-lottery-photo/ (preset 'dv': 600×600, ≤240 KB, head 50–69%, noEdit; travel.state.gov photos page DV section + DV-2026 instructions PDF)
- [ ] UK driving licence photo – NEEDS CHECK (17 Dec): GOV.UK renewal page only says "use your passport photo or upload a new one" / "recent printed passport type photo"; no DVLA size, head-size or file rules found on gov.uk (INF1D only via unofficial copies). Retry with the official INF1D/D1 guidance or the online service's upload page.
- [x] 17 Dec 2026: New Zealand passport (online) – https://visaphotobooth.com/new-zealand-passport-photo/ (preset 'nz': 3:4, 1200×1600, 250 KB–5 MB, noEdit; passports.govt.nz photo page + online photo checker technical help). Printed size and head size are not stated officially – page says so.
- [ ] UAE visa / Emirates ID – NEEDS CHECK (17 Dec): no ICP (icp.gov.ae) page with sizes found; third-party sources disagree (35×45 mm vs 43×55 mm, 300×369 px).
- [ ] Saudi Arabia visa – NEEDS CHECK (17 Dec): no official (MOFA / visa.mofa.gov.sa / ksavisa.sa) photo spec found; only photo-app sites.
- [ ] Japan visa – NEEDS CHECK (17 Dec): Embassy of Japan pages disagree – Mumbai 45×45 mm white background vs Nigeria PDF 45×35 mm, head 34±2 mm, light background; 2022 change notice points to mofa.go.jp/j_info/visit/visa/ (confirm there). No eVISA digital rules found yet.
- [ ] South Korea visa / K-ETA
- [ ] Singapore visa / ICA
- [ ] Malaysia visa
- [ ] Philippines passport
- [ ] Pakistan passport
- [ ] Bangladesh passport/visa
- [ ] Nigeria passport
- [ ] Mexico passport/visa
- [ ] Brazil visa/passport
- [ ] Thailand e-visa
- [ ] Vietnam e-visa
- [ ] Indonesia e-visa
- [ ] Russia visa
- [ ] Netherlands/Belgium/Spain/Italy passport (only where self-made photos are accepted)
- [ ] US green card / USCIS forms (2×2)
- [ ] Canada PR card
- [ ] Nepal passport
- [ ] Sri Lanka passport
- [ ] Kenya eTA

## Trust plan (Phase 3, monthly task on the 15th – 1–2 build items per run; never fake reviews, ratings, user counts or press)
- [x] a. 15 Dec 2026: "Was your photo accepted?" prompt after a photo / print-sheet / A4 download on photo pages (assets/app.js askAccepted): Yes / No / Not yet, once per device per document (VPB.settings 'accepted'), anonymous events accepted-yes|no|notyet-<doc>; "No" links /passport-photo-rejected/. Wire REVIEW_URL in app.js once item d has a profile URL.
- [x] b. 15 Dec 2026: /about/ (existed; footer + Find a tool link it) – added "We are independent / not affiliated with any government" and the rules-checked date. Owner shown as "an independent developer in India" (no approval recorded to show the owner's name).
- [x] c. 15 Dec 2026: "How we check photo rules" section on /about/#rules – table generated in build.py (rules_table() from SOURCES/NAMES/RULES_CHECKED): every document, official source link, last-checked date.
- [ ] d. Public review profile: Trustpilot item added to promo/LAUNCH_KIT.md Queue 15 Dec 2026 – waiting for the promotion task / the owner. Once the URL is recorded there, set REVIEW_URL in assets/app.js.
- [x] e. 15 Dec 2026 (run 2): Organization + WebSite JSON-LD on the homepage (@graph in build.py page(), slug=='' only): name, url, logo assets/icon-512.png, contact email + ContactPoint → /contact/, 'not affiliated with any government'; WebApplication.publisher → #organization. No AggregateRating, no founder name.
- [ ] f. Monthly listing review (repeat every run): 15 Dec 2026 – live: Bing, Product Hunt (scheduled 15 Dec); pending: AlternativeTo; added Launching Next, Startup Stash, Tiny Startups to the LAUNCH_KIT Queue. Next review 15 Jan 2027.
- [ ] Later: show real accepted-yes/no counts per document on its page only once there are enough answers (e.g. 30+); never round up or invent.

## IDEAS PIPELINE – unique features with a money path (Claude, 15 Dec 2026)
Test on 15 Dec 2026: all 98 pages load with 0 JS errors and 0 broken internal links (headless Chrome, phone viewport); photo maker,
compress, background remover, checker, resizer and upscaler run on a real portrait. Built the same day (both free, no PAY gating yet):
- [x] 15 Dec 2026: **/passport-expiry-reminder/** – family document wallet (names + dates only, on device), days left, 9/6-month warnings,
      Schengen 3-month + 10-year check (Reg. (EU) 2016/399 Art. 6(1)(a), europa.eu Your Europe) or a rule the user picks, .ics calendar
      reminders (12/9/6/3/1 months), backup JSON. Money path: every reminder links back to the matching renewal photo page → the paid
      global photo when PAY is live. GoatCounter events: expiry-add-*, expiry-ics-*, expiry-renew-photo-*, expiry-trip-*.
- [x] 15 Dec 2026: **/passport-photo-print-sheet/** – different people AND different sizes on one 4×6 / 5×7 / A4 / Letter print at 300 dpi
      with cut lines (competitors print one person, one size per sheet). Money path: part of the Family / 1-year plans once PAY is live
      (keep free until then); later a labelled "order this print" affiliate for US users (NEEDS CHECK: Walgreens/CVS photo partner
      programmes – verify terms on their official developer/affiliate pages first). Events: sheet-add-*, sheet-paper-*, sheet-download-*.
Next ideas, in order (each must be checked against official sources and the owner rules above before building):
- [x] 15 Dec 2026: **/us-passport-renewal/** – route checker (online / DS-82 by mail / DS-11 in person), fee total, state-based mailing
      address (Irving TX for CA FL IL MN NY TX; Philadelphia otherwise; expedite box 90955), printable checklist. Facts from travel.state.gov
      renew (1 Oct 2026), renew-online (30 Sep 2026), fees (19 Mar 2026), processing times (5 Oct 2026). New photo preset 'usr' (online
      renewal: 1200×1200, saved ≥60 KB; official 54 KB–10 MB). MONTHLY RULES TASK: re-check these 4 pages and CHECKED/FEE/ADDR in assets/renew.js.
      Events: renew-route-*, renew-photo-us/usr, renew-print-*.
- [ ] **Trip readiness score** on /application-pack/: passport validity (expiry tool) + insurance checker + checklist + photo in one % score.
- [ ] **Email/WhatsApp reminder opt-in** as an alternative to .ics – needs a free mailing tool account (owner step) and a privacy-page update;
      builds an owned audience to announce paid plans (pricing rule 3).
- [ ] **Agent / cyber-café plan** (already listed): white-label print sheet + pack for counters, ₹499–999/month.
- [ ] **Photo-spec API** for developers (from data/photo-specs.json, roadmap 0f): free tier + paid key once traffic proves demand.

## SCALING FOCUS (owner approved 14 Dec 2026) – superseded in part by PRODUCT DIRECTION above
Search Console (14 Dec) shows the site's near-page-1 wins are all Indian form uploads (jpg to pdf 200kb, 50kb passport size photo,
government form photo resizer, clear signature, photo validator); India has the best average position. Broad tools (compress PDF,
remove background, QR…) compete with giants a new domain can't beat. So:
1. **Phase 1 – own the exam/form-upload niche.** One page per exam with photo + signature presets, rules from the official notice/bulletin
   (two sources where they disagree: preset inside the overlap of the published ranges), dated. Generator: `tools_dev/exam_pages.py`
   (content) + entries in build.py (PAGES 'ex' + EX_PAGES for photo exams; TOOLS 'signature' for live-photo exams like SSC/RRB). Update the
   hub table in the generator and the "Other exams" lists. The Monday-morning task builds the next 3–4 exams from the queue below each week.
2. **Phase 2 – no new broad tools** unless Search Console shows demand. Improve pages already near page 1; tight internal links between exam pages,
   signature, JPG→PDF 200 KB, age calculator, unlock PDF.
3. **Phase 3 – distribution outside Google:** exam-season WhatsApp/Telegram shares, cyber cafés and coaching centres (/add-to-your-site/),
   daily pins/listings continue.
4. **Phase 4 – monetise** per the on-hold rule below (≈300+ search visits/day for 4 weeks).

**Region view (owner request 14 Dec 2026):** visitors outside India (device time zone, or the footer switch) don't see India-only items –
exam pages, Indian government form tools (DL/PAN, name & date, bank exams), Hindi pages, the exam option in the photo maker. Automatic for
PAGES with doc 'ex', TOOLS ending 'signature-size' and 'hi/' pages; anything else India-only must be added to IN_ONLY in build.py.
Links stay in the HTML (data-in + CSS), so Google still crawls them; pages opened from search work normally for everyone.

**Effort split (owner approved 14 Dec 2026): 60% India exam/form pages = traffic engine, 40% global passport/visa photo pages = money engine.**
Why: India education ad RPM is roughly ₹165–415 per 1,000 pageviews (upGrowth estimate, 2026), while one global digital photo
sells for $5.90–16.95 at competitors (PhotoGov, Passport Photo Online) – one $4.99 sale ≈ 1,700 Indian ad pageviews.
Weekly tasks: alternate – exam pages one week, global photo pages (US/UK/Canada/Schengen/Australia specs, "photo rejected" fixes,
country size pages, checker variants) the next.

**Paid features – built 14 Dec 2026, ALL SWITCHED OFF** (one switch: `PAY` in build.py; shared logic `VPB.pay` in core.js):
- Always free: visitors in India (device time zone) and every exam / job form photo. Indian passport / OCI / e-Visa photos made
  from abroad (NRIs) are paid like other passport photos.
- Plans (one Dodo Payments product each): **This photo $4.99** (one document type, retakes 30 days) · **Family $9.99** (one document
  type + family print sheet, 30 days) · **Every document, 1 year $14.99** · **Visa File $9.99** (print-ready Visa File PDF for one visa, 90 days).
  Family sheet needs Family or 1-year when live. Purchases are remembered on the device (localStorage 'vpb-paid').
- **Accepted or your money back** guarantee on paid photos (size/framing/background rejections, email within 30 days); full text
  `PAID_TERMS` is added to /terms/ automatically only when payments are live.
- **Visa File** (free while payments are off): on /application-pack/ for Schengen and US visa packs – add scans per checklist
  section → one PDF with cover, contents with page numbers, divider per section, photo at exact print size with cut lines,
  "not added yet" markers, skips password-protected PDFs with an Unlock PDF hint. Sections follow /visa-document-checklist/ (re-check when
  that page changes). Next: Canada visitor visa once its checklist is verified.
- Checkout opens in a new tab; Dodo returns to /paid/ (noindex) with payment_id & status=succeeded, which records the plan; the
  original tab unlocks by itself. Unlock trusts that return until PAY_VERIFY (small Cloudflare Worker) is added.
- Provider: **Dodo Payments** (India-based merchant of record, handles VAT/sales tax, 4% + $0.40 per sale). Not Razorpay (overseas cards
  need a registered business) or Lemon Squeezy (India bank payouts need Stripe pre-approval).
- Owner steps to switch on: (1) Dodo account + KYC; (2) create 4 one-time digital products ($4.99, $9.99, $14.99, $9.99) named as above;
  (3) send Claude the 4 links. Claude then fills `PAY['link']`, sets mode 'live', announces prices on /about/ 2–4 weeks ahead
  (pricing rule 3) and checks /terms/ shows the guarantee section. Agent plan (₹499–999/month for travel agents & cyber cafés) comes after launch.

Exam queue (build top first; verify each against the official notice):
- [x] 14 Dec 2026: /neet-photo-size/, /jee-main-photo-size/, /cuet-photo-size/, /upsc-photo-signature-size/, /ctet-photo-signature-size/, /gate-photo-signature-size/, /ssc-signature-size/, /rrb-ntpc-signature-size/ + exam table on /exam-form-photo-resizer/
- [x] 14 Dec 2026: /sbi-clerk-photo-signature-size/ (Clerk + PO – same sizes as IBPS), /ibps-rrb-photo-signature-size/, /rbi-assistant-photo-signature-size/ (Assistant + Grade B)
- [ ] RRB Group D, RRB ALP/Technician, RPF
- [ ] India Post GDS, Agniveer (Army/Navy/Air Force), NDA/CDS (UPSC)
- [ ] State PSCs: BPSC, UPPSC, MPSC, RPSC, TNPSC, KPSC, WBPSC
- [ ] KVS/NVS teachers, state TETs (UPTET, REET, HTET), UGC NET, CSIR NET
- [ ] CAT, CLAT, NEET PG, state CETs (MHT CET, KCET), scholarships (NSP)
- [ ] Hindi versions of the top 3 exam pages once they get impressions

## Applicant journey and what covers it
1. Do I need a visa / travel authorisation? → items 4, 5
2. Photo → done (photo maker, checker, size table)
3. Documents checklist → done (/visa-document-checklist/)
4. Letters: cover letter, itinerary, leave letter, sponsor → done 8 Dec 2026 (/visa-cover-letter/ etc.)
5. Money: how much to show → item 1
6. Scans and uploads (PDF, KB limits, signing) → done
7. Refused? → item 3

## Monetisation track – TRAFFIC FIRST, nudge at thresholds (owner, 19 Dec 2026, latest)
**Owner (19 Dec 2026, final word that day):** payments could be set up any day, but charging now would hurt traffic.
Build traffic on both sites first; Claude tells him when traffic is enough, and only then nudges him to set up payments.
The dated price notice (posted and then withdrawn the same day) is off the site again; nothing was ever charged.

**Thresholds (Claude's call as CEO, checked monthly by "VisaPhotoBooth + the other site monthly revenue check"):**
- VisaPhotoBooth – paid photos: real visits **≥300/day** averaged over 2 weeks in a row **and ≥100 photo
  downloads a week** (GoatCounter 3-download-* events). Baseline 14 Dec 2026: ~11 visits/day, 0 downloads.
- the other site – ads: real visits **≥200/day** averaged over 2 weeks in a row. (AdSense approval itself needs some traffic.)
- The 2-month target (19 Feb 2027) is unlikely at the current traffic; the thresholds now decide the date, not the calendar.

**When a threshold is met (in this order):** nudge the owner → he sets up Dodo Payments (4 products: $4.99 one document,
$9.99 family, $14.99 a year, $9.99 Visa File; success URL https://visaphotobooth.com/paid/) or AdSense → Claude posts
the 2–4 week notice on /about/, /privacy/, /terms/ (pricing rule 3) → switch on after the notice period.
Free forever: India, exam/job photos, photo checker, all file tools.

**Pricing rules (owner, 13 Dec 2026) – internal, not for the public site:**
1. Keep the basic tools free (photo maker, compress image/PDF, PDF tools): they bring the Google traffic and competitors give them away free.
2. Charge only for extras, e.g. a watermark-free print sheet, a priority "expert check", bulk or family packs – at a minimum price.
3. Announce any charge 2–4 weeks ahead on /about/ ("Is it free?" section) and in the privacy and terms pages, as /about/ promises; always show the price before payment.
Plan doc: "VisaPhotoBooth – 90-day one-stop & monetisation plan" (Claude Docs). Tools stay free; money comes from ads on
non-photo pages and labelled affiliate links where they genuinely help. Switches live at the top of build.py
(`ADSENSE_CLIENT`, `AFF`) – empty means nothing is shown. Never put ads inside the photo-maker steps or next to download
buttons; never use insurance affiliate links for India-resident visitors (IRDAI web-aggregator rules; consulates accept only the approved list).
- [x] 13 Dec 2026: monetisation switches in build.py (AdSense Auto ads on guide/info/everyday pages only, ads.txt, privacy ads section, labelled eSIM slot on the kit page); /about/ page (who runs it, sources, how it is paid for).
- [x] 13 Dec 2026: /visa-application-kit/ hub (Schengen, UK, US, Canada steps → every tool) and /schengen-travel-insurance/ checker (Article 15 + approved Indian insurer list with age bands, 25 insurers, checked 13 Dec 2026 on india.diplo.de, cross-checked with the VFS Portugal-India list). The monthly rules task re-checks the insurer list.
- [ ] (at threshold) Owner: apply to Google AdSense with visaphotobooth.com (needs 18+, own domain, original content, privacy page – all in place), then send Claude the ca-pub ID.
- [ ] (later) Owner: join the Airalo affiliate program (Impact) – or Travelpayouts for Airalo + hotels – and send Claude the tracking link.
- [ ] Owner: Razorpay activation (saved plan) – only for a later optional paid extra, not needed for ads/affiliates.
- [ ] Claude, after AdSense approval: check Core Web Vitals and layout shift on 5 top pages; exclude photo-maker pages in AdSense if Auto ads place anything there.
- [ ] Monthly (1st): report impressions, clicks, visits, AdSense/affiliate earnings in GROWTH_LOG.md; drop anything that hurts tool use.

## High-volume search queue (owner, 13 Dec 2026 – goal: more traffic)
Monthly search volumes from public Semrush/Ahrefs snapshots (Dec 2026, approximate; mostly India/global).
Head terms are owned by ilovepdf/smallpdf (DR 80+), so each page also targets the **long-tail angle** a new site can win
(KB limits, form uploads, "no upload / private", cm/px sizes). One tool can serve several pages; never make thin
near-duplicate pages – each page needs its own preset, intro, how-to and FAQ. Monday task: build the top unchecked
item(s) each week (up to 2 small pages, or 1 new tool), then tick with date + URL.
- [ ] 0a. **Unlock PDF** (`/unlock-pdf/`) – owner asked 13 Dec 2026; build FIRST. "forgot pdf password" ~14.8K, "forgot pdf password online"
      ~12.1K (India). Angle: bank statements, e-Aadhaar, salary slips, ITR PDFs – "unlocked on your phone, never uploaded".
      ONLY removes a password the user types in (the document-open password they already know); never cracks, guesses or
      brute-forces passwords, and says so on the page. Owner-permission-only PDFs (no open password): allowed to remove
      print/copy restrictions only if the user confirms they own the file – otherwise skip that mode. Engine: pdf-lib cannot
      decrypt; use qpdf compiled to WebAssembly (check the npm package's licence is Apache-2.0/MIT and vendor it into vendor/qpdf/,
      loaded only on this page via VPB.bigDownload). Fallback if no reliable engine: render pages with pdf.js (password
      supported) into a new PDF and clearly label it "pages re-created as images – text not selectable". Test on PDFs
      encrypted with RC4-128, AES-128 and AES-256 (make them locally with qpdf/pikepdf), with a wrong password (clear error) and a
      large 50-page statement on a phone-sized viewport. Same page or sibling page: **Protect PDF with a password** (`/protect-pdf/`,
      "add password to pdf") using the same engine, AES-256.
- [ ] 0b. **Unblur image / increase image quality** – "unblur image" ~27.1K, "unblur image free" ~6.6K, "increase image quality" ~90.5K
      (India). Reuse the AI upscaler (no new model): page(s) `/unblur-image/` and `/increase-image-quality/` with honest copy
      (sharpens and upscales; cannot recover detail that was never captured; never use on official ID photos – link the rules).
- [ ] 0c. (part done 13 Dec 2026: name & date stamp + /photo-with-name-and-date/ + /bank-exam-photo-signature-size/; still needs per-exam pages read from each OFFICIAL notification – UPSC and NEET name/date rules conflict across coaching sites, SSC photo is captured live so only its signature applies) **Indian govt exam photo kit** – one page per big exam (SSC CGL/CHSL/MTS, UPSC, RRB, IBPS, NEET, state PSC as found):
      photo + signature presets from the exam's OFFICIAL notification (two sources; link the notification), plus a
      **name and date on photo** option (SSC and several PSCs require name and date of photograph printed below the photo – verify
      per exam). Build the name/date feature once in the exam resizer and reuse it. One exam page per weekly run at most; refresh
      each page when a new notification is published (see Seasonal calendar).
- [ ] 0d. **Signature generator** (`/signature-generator/`) – "signature generator" ~74K. Draw (finger/mouse) or type in a few
      handwriting-style open-licence fonts; transparent PNG, exact px/KB for forms; reuse transparent-signature code.
- [ ] 0e. **Travel date tools** – `/schengen-90-180-calculator/` (also Build queue item 6; test against the EU short-stay calculator's
      examples) and a "days from today" date calculator with pages for the common searches ("14 days from today" ~90.5K,
      "7 days from today" ~33.1K) plus passport-validity helpers ("6 months validity" check). Reuse age-calculator code.
- [ ] 0f. **Open photo-size dataset** – publish data/photo-specs.json + .csv as a documented open dataset (CC BY 4.0) with a
      `/data/` page: fields, official source per row, last-checked date, "how to cite VisaPhotoBooth", and a link from the
      size-by-country page and README. Purpose: AI assistants and developers cite clean sourced data → links and AI referrals.

- [x] 13 Dec 2026 (/passport-size-photo/) 1. **Passport size photo** (`/passport-size-photo/`) – "passport size photo" ~368K, "passport size photo maker" ~165K,
      "passport size photo size in cm" ~40K. Indian phrasing: 3.5×4.5 cm, px for forms, 8/16/32 copies on 4×6 and A4 sheet.
- [x] 13 Dec 2026 (/jpg-to-pdf/) 2. **JPG to PDF** (`/jpg-to-pdf/`) – ~4.8M. Reuse the photos-to-pdf tool; angles: "under 100/200/500 KB", A4 fit, reorder.
- [x] 13 Dec 2026 (/pdf-to-jpg/) 3. **PDF to JPG** (`/pdf-to-jpg/`) – ~3.4M. New small tool with pdf.js (already in vendor/pdfjs): each page → JPG (ZIP), DPI choice, optional KB limit.
- [x] 13 Dec 2026 (/resize-image/) 4. **Resize image** (`/resize-image/`) – ~1.2M ("reduce image size" ~823K). px / cm / inch + DPI + KB target, presets for forms; reuse core encoder.
- [x] 13 Dec 2026 (/png-to-jpg/ /webp-to-jpg/ /jpg-to-png/ /webp-to-png/) 5. **Image converter pages**: PNG to JPG (~301K), WebP to JPG (~301K), JPG to PNG (~110K), WebP to PNG (~110K) –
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

## Seasonal calendar (refresh and promote 6–8 weeks before each peak)
The Monday task checks this every week. When a peak is 6–8 weeks away: re-verify that page's facts, update the "checked" date,
strengthen its FAQ for the season, add 2 internal links to it from the homepage/related pages, and note it in GROWTH_LOG.md
so the daily promotion task can favour its pin.
- Jan–Mar: US passport renewals (searches for "passport" rise from ~1.8M in Oct to ~2.7M in Feb) → us-passport-photo, US renewal pages
- Mar–Jun: Schengen summer travel → schengen-visa-photo, cover letter, itinerary, document checklist, 90/180 calculator
- Apr–Jul: Indian student visas (UK, Canada, US F-1) → uk/canada/us visa photo pages
- Aug–Sep: green card lottery (DV) entry window opens ~October → DV photo page
- Year-round, per notification: Indian govt exam forms (SSC, UPSC, RRB, IBPS, NEET) → exam kit pages
- Oct–Dec: Diwali/Christmas/New Year travel → passport and visa pages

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
