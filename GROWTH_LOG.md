# VisaPhotoBooth growth log

Two weekly tasks share this log:
- **Monday morning – new pages task:** builds new pages. Before choosing pages, read "Ideas from Search Console" below and the newest snapshot in `data/gsc/`; prefer those ideas (real queries the site already shows up for) and mark each one done when built. Don't rewrite existing pages' titles; the evening task does that.
- **Monday evening – Search Console tune-up:** reads Google Search Console in the owner's Chrome, saves a snapshot to `data/gsc/YYYY-MM-DD.md`, tunes existing pages, and adds new-page ideas below.

## Ideas from Search Console
- [x] 19 Dec 2026: built /passport-photo-template/. **Passport photo print template page** (added 14 Dec): "uk passport photo template" 61, "australian passport photo template" 70.5, "canadian passport photo template" 71 – several countries, same gap. A page about the printable 4×6 / A4 template sheet (the maker already makes both) could target "passport photo template" + country variants.
- [x] 19 Dec 2026: built /id/ubah-ukuran-foto/, /id/gabung-pdf/, /id/pdf-ke-jpg/, /id/hapus-background/. **More Indonesian file-tool pages** (added 14 Dec): Indonesia is the 2nd-best country (24 impressions, pos 15.8, 1 click; 23 real GoatCounter visits, 19 in Indonesian). Only kompres-foto, kompres-pdf and jpg-ke-pdf exist in /id/ – candidates: gabung PDF (merge), PDF ke JPG, ubah ukuran foto (resize), hapus background.

## Log

### 2026-12-23 – US visa wait times: 18 December table, "what changed" section
- Owner asked for traffic with full authority. The State Department updated its table on 18 Dec; the page still showed 24 Nov. Copied in Chrome (243 rows, checked by SHA-256 against the live page).
- New: what changed since the last table (India + largest moves worldwide), WhatsApp share line, month and two city figures in the title. All of it refreshes from data on each monthly update. Exception to the 23 Jan title hold: this page had 8 impressions at position 61, so nothing to disturb.
- Baseline (to 21 Dec): 0 clicks, 8 impressions, position 60.8. Check on 6 Jan.
- WARNING: build.py output no longer matches the live pages (hand edits on ~120 pages). A full build would undo them, so only this page and its llms.txt line were published. Bring those edits back into build.py before the next full build.

### 2026-12-23 – "Request a photo" link (/request-a-photo/) – sharing loop, 30-day test
- Owner approved. A sender (visa agent, HR, school, family) picks a photo and/or signature size and gets one link + QR. The person who opens it makes the files at that size and sends them back by WhatsApp (as a document) or email. The request is inside the link after "#": no server, no sign-up.
- The one exception to the "no new pages until 23 Jan" hold: it brings visitors without Google and leaves the homepage first screen alone. Homepage only got a text link in the guide.
- Safety: photos and signatures only, no free text, names with web addresses refused, "We haven't checked who sent this" on every request.
- Events: rq-create, rq-copied, rq-whatsapp, rq-qr (sender) · rq-open, rq-made-photo, rq-made-signature, rq-save, rq-chat, rq-share (receiver) · rq-own (receiver starts their own).
- Decide on 22 Jan 2027: keep if rq-create >= 20 and rq-open is at least 3 per rq-create; otherwise remove. rq-open counts opens, not people. Uploads made for a request also count in `1-upload`, so subtract rq-made-photo when judging the homepage test.

### 2026-12-23 – Phone visitors can add a photo from the first screen (one-variable test)
- Baseline (GoatCounter, to 21 Dec): homepage 122 visitors in 30 days, `1-upload` 3; last 7 days 27 homepage visitors, 0 uploads.
- Finding: on phones the first screen had only a dropdown and "Next: add your photo"; no upload button and no privacy line. Now "Choose or take a photo" and "Your photo stays on this phone" are on screen 1, and the flow is 3 screens instead of 4. File-open errors were invisible on that screen; they now show under the button.
- Measure from 24 Dec: `flow-choose` (button tapped) → `1-upload` → `2-made-*` → `3-download-*`, against homepage visitors. Don't change the first screen again until about 100 more homepage visitors, or 23 Jan 2027.
- Hold: no new pages or title changes until 23 Jan 2027. Compress PDF, 50 KB photo and 1 MB PDF titles changed on 21–22 Dec; let Google settle. Only homepage links to the last two were added.

### 2026-12-19 (late) – Owner: no payment notice yet; nudge when traffic is enough
- Owner: payments would hurt traffic, so build traffic on both sites first; Claude nudges him once traffic is enough. The price notice was removed from /about/, /privacy/ and /terms/ (restored to the text before 19 Dec); the the other site ads notice was removed too. The 18 Jan reminder was deleted.
- Thresholds (ROADMAP): VisaPhotoBooth ≥300 real visits/day for 2 weeks and ≥100 photo downloads/week; the other site ≥200 visits/day for 2 weeks. The monthly check on the 2nd measures them and sends the nudge when one is met.

### 2026-12-19 (night) – Owner: traffic first for a month, payments from 25 Jan 2027
- Owner (19 Dec): target traffic over the next month, then nudge him to set up payments. Payment start moved from 5 Jan to **25 Jan 2027** on /about/, /privacy/, /terms/ (notice still 5 weeks ahead). One-off reminder task "Payment setup nudge" fires 18 Jan 2027 with the traffic numbers and the Dodo Payments steps.
- **8 new Spanish/Portuguese tool pages** (Brazil 24 + Argentina 22 impressions in the 14 Dec snapshot – more than UK/Canada – but only 3 pages each): /es/redimensionar-imagen/, /es/unir-pdf/, /es/pdf-a-jpg/, /es/quitar-fondo/, /pt/redimensionar-imagem/ (foto 3x4), /pt/juntar-pdf/, /pt/pdf-para-jpg/, /pt/remover-fundo/. Labels translated (ES_EXTRA, PT_EXTRA in i18n.py); existing es/pt pages and the /es/ and /pt/ hubs link to them; hreflang on the English pages.
- Tested: Playwright Pixel 7 – right lang, no leftover English labels, 0 errors, no horizontal scroll, WebApplication+BreadcrumbList+FAQPage JSON-LD.

### 2026-12-19 (evening) – Owner: monetise both sites in 2 months (deadline 19 Feb 2027)
- Owner directive replaces the 13 Dec "on hold until traffic" rule (ROADMAP "Monetisation track – ACTIVE").
- Price notice posted (pricing rule 3, 17 days' notice): /about/ "Notice of a planned change", /privacy/ section on Dodo Payments as merchant of record, /terms/ changes paragraph. From 5 Jan 2027, visitors outside India: $4.99 one document, $9.99 family, $14.99 a year, $9.99 Visa File, accepted-or-refund. India, exam/job photos, photo checker and all file tools stay free. Ads only on guide pages, never inside the photo maker.
- Waiting on owner: Dodo Payments product links; AdSense ca-pub ID (one account for visaphotobooth.com + the other site).

### 2026-12-19 (later) – Language home pages + language bar (Indonesian pages were hard to find)
- The /id/ pages were linked only from the small language switcher on 4 English tool pages; Indonesian visitors landed on the English homepage. Added **/id/, /es/, /pt/, /hi/** home pages (lang_hub() in build.py, text in HUB in i18n.py; CollectionPage JSON-LD; in the sitemap) and linked each translated page's "Alat gratis / Herramientas gratis…" label to its home page.
- **Language bar** (core.js, text in LANG_BAR): on English pages, a visitor whose browser language is id/es/pt (hi only for India time zone) sees one line linking to their language home; × hides it on that device. GoatCounter event langbar-<lang> on click. Never shown to English browsers.
- Tested: Playwright Pixel 7 with id-ID/Jakarta, es-ES, pt-BR, hi-IN/Kolkata (bar shown, stays hidden after ×), en-US and hi-IN/London (no bar), Indonesian page (no bar); 4 hubs load, no errors, no horizontal scroll.

### 2026-12-19 – Traffic: 4 Indonesian pages, passport photo template page, FAQ data on translated pages, older-Apple fixes
- **Indonesian (Indonesia = best CTR, only click so far from /id/):** /id/ubah-ukuran-foto/ (resize, 2x3/3x4/4x6 cm in px at 300 dpi), /id/gabung-pdf/ (merge), /id/pdf-ke-jpg/, /id/hapus-background/ (targets "ganti background foto merah/biru"). Tool labels translated (ID_EXTRA in i18n.py); JS status messages stay English as before. Existing /id/ pages link to the new ones.
- **Red background** option added to the background remover (all languages; #d71920) – Indonesian pas foto commonly use red or blue.
- **/passport-photo-template/** (INFO page, in the "Check & prepare" menu): targets "uk / australian / canadian passport photo template" queries from the 14 Dec snapshot (pos 61–71). Sizes copied from the verified size table; Canada wording matches /canada-passport-photo/ (studio stamp and date).
- **Fix:** faqs() only read a section headed "Questions", so all 13 es/pt/id/hi pages had no FAQPage data. Now also Pertanyaan, Preguntas, Perguntas, सवाल.
- **Fix (older Apple devices):** CSS fallback for light-dark() (Safari/iOS < 17.5 lost all colours and dark mode) and a brightness fallback for Safari < 18 (no canvas filter).
- Tested: Playwright Pixel 7 + desktop – all new pages load with 0 errors, no horizontal scroll, no leftover English labels, JSON-LD valid with FAQPage; background remover on /id/hapus-background/ with Merah gives #d71920. Request indexing for the 5 new URLs in Search Console.

### 2026-12-17 – New page: US visa wait times (traffic engine)
- **/us-visa-wait-times/** – the State Department's monthly interview wait times for all 241 US embassies and consulates, India first (New Delhi, Mumbai, Chennai, Hyderabad, Kolkata), with search by city or country, a "change since last month" column once a second month exists, Dataset JSON-LD and free JSON downloads (data/us-visa-wait-times.json + history). Owner picked this (17 Dec) as a daily-search traffic page that feeds the US visa photo / DS-160 tools; the spec-data API idea waits for traffic.
- Data: table of 24 Nov 2026, copied in Chrome (travel.state.gov shows a bot check, so plain scripts can't fetch it). **Refresh:** the fortnightly laptop Search Console read copies the table into section 4 "US VISA WAIT TIMES" of the Google Doc "VisaPhotoBooth Chrome log"; the cloud tune-up task (same evening) writes it to data/us-visa-wait-times-raw.txt when its updated date is newer, runs `python3 tools_dev/wait_times.py` and `python3 build.py`, and commits.
- Linked from the nav (Check & prepare), Find a tool, us-visa-photo, visa-application-kit and visa-document-checklist. Targets: "us visa wait time india", "us visa appointment wait time delhi/mumbai/chennai/hyderabad/kolkata", "us visa wait time <country>".

### 2026-12-17 – Schedule change, indexing, shop-use counter
- Owner moved all VisaPhotoBooth tasks from daily/weekly to **fortnightly** (Search Console read + tune-up 1st & 15th, SEO pages 2nd & 16th, promotion + listing 3rd & 17th, coverage 8th & 22nd). Monthly tasks unchanged.
- Search Console: 26 of the 33 sitemap URLs missing from the Pages report were already indexed (report lag). Indexing requested for the 7 that were not: /application-pack/, /heic-to-jpg/, /compress-image-to-20kb/, /photos-to-pdf/, /pdf-to-word/, /sbi-clerk-photo-signature-size/, /passport-photo-print-sheet/.
- **Shop-use counter** (core.js `V.done`): counts files made per day on the device only and sends anonymous GoatCounter events `shop-10-files-a-day`, `shop-25-files-a-day` (once per day each) and `shop-3-busy-days` (third day with 10+ files). Purpose: measure how many visitors make photos/forms for customers before any paid business plan is built (plan parked until the traffic trigger). Traffic and monetisation checks should report these counts.

### 2026-12-17 – Coverage queue run 1 (weekly Thursday task, Phase 2: more documents)
- Built: **/dv-lottery-photo/** – preset `dv` (600×600 px JPEG, ≤240 KB, head 50–69%, white/off-white, no glasses, noEdit, digital only), checker `?doc=dv`, written for an international reader (each family member needs a photo, no reuse of last year's photo, free entry only on dvprogram.state.gov, ineligibility warning). Sources: travel.state.gov photo requirements (DV section) + DV-2026 plain-language instructions PDF. Built now so it can rank before the next autumn entry window.
- Built: **/new-zealand-passport-photo/** – preset `nz` (3:4, 1200×1600 px, 260 KB–4.9 MB inside the official 250 KB–5 MB, colour JPEG, noEdit, digital only), checker `?doc=nz`. Sources: passports.govt.nz/passport-photos + online photo checker technical help. Official pages give no head size or printed size; the page says so and the tool frames the head at 50–65% with shoulders in shot.
- Both added to DOCS, PAGES, CHECK_SPECS, SOURCES, OFFICIAL, NAMES, Photos menu, size table/JSON/CSV, sitemap; pins/dv.png + pins/nz.png and promo/pins.json entries for the daily pin rotation (make_pins.py run only for these two – a full run currently stops on an old layout assert for 'us').
- Needs check (not built): UK driving licence (no DVLA photo spec on gov.uk), UAE visa/Emirates ID (no ICP page; third-party sizes disagree), Saudi visa (no official spec found), Japan visa (embassy pages disagree: 45×45 vs 45×35 mm). Queue + reasons in ROADMAP "Coverage queue".
- Tested: Playwright 390/1280 px – one h1, right preset selected, generated portrait → DV 600×600 15 KB, NZ 1200×1600 2580 KB (padded above the 250 KB minimum); checker preselects dv/nz; no page errors; axe WCAG 2.1 AA 0 violations light/dark.
- Now 16 passport/visa photo formats (plus the custom exam/job size). Request indexing for both URLs in Search Console.

### 2026-12-15 (evening) – Trust plan, run 2 (manual run of the monthly Phase 3 task)
- Built: **Organization + WebSite JSON-LD** on the homepage (name, url, 512 px logo, contact@ email + ContactPoint → /contact/, "not affiliated with any government"; WebApplication.publisher points to it). No ratings or AggregateRating (no real reviews yet), no founder name (no approval recorded).
- Listing review (item f): live – Bing Webmaster, Product Hunt (scheduled launch 15 Dec, result not recorded yet); pending – AlternativeTo; waiting on the owner – SaaSHub, Fazier, Peerlist, Trustpilot. Added 3 free directories to the LAUNCH_KIT Queue: Launching Next, Startup Stash, Tiny Startups (re-check they are still free before submitting).
- Tested: homepage at 390/1280 px, light/dark – one h1, JSON-LD parses (WebApplication, Organization, WebSite, FAQPage), no page errors, no horizontal scroll, axe WCAG 2.1 AA 0 violations.
- **Trust & score (evidence: data/gsc/2026-12-14.md – no newer snapshot; same data as run 1):** 2 clicks, 450 impressions, avg position 35.2; 78 real visits 7–14 Dec; no checks-pass/warn, cam-* or accepted-* events yet. Estimates unchanged: price 9 · privacy 9 · coverage 7 · acceptance safeguards 7 · ease of use 7 · trust & visibility 3 (structured data helps search engines understand the site but is not a trust signal users see) · extra tools 9 · **overall 7.3**. Moving trust needs a live review profile (Trustpilot – the owner) and real accepted-yes answers.
- Next run (15 Jan): item f again; wire REVIEW_URL if a Trustpilot URL is recorded; report the first accepted-* counts.

### 2026-12-15 – Trust plan, run 1 (monthly Phase 3 task)
- Built: **"Was this photo accepted?"** on every photo page after a photo / 4×6 sheet / A4 PDF download – Yes / No / Not yet, once per device per document, inline in the card (not a popup), only anonymous events `accepted-yes|no|notyet-<doc>`; "No" and "Not yet" link /passport-photo-rejected/. `REVIEW_URL` in assets/app.js is empty until a real review profile exists.
- Built: **/about/#rules "How we check photo rules"** – table generated from SOURCES/NAMES/RULES_CHECKED (14 formats, official link, last checked 6 Dec 2026) + "We are independent – not affiliated with any government". Owner still shown as "an independent developer in India" (no approval to show the owner's name).
- Queued: Trustpilot free business profile in promo/LAUNCH_KIT.md. Fixed 2 old contrast failures found by axe on photo pages (dark-mode check note, active tab-bar label).
- Tested: Playwright 390/1280 px, light/dark – one h1, JSON-LD valid, no page errors, axe WCAG 2.1 AA 0 violations on /about/ and /us-passport-photo/ (with the prompt open); "No" sends `event-accepted-no-us`, prompt not shown again for the same document.
- **Trust & score (evidence: data/gsc/2026-12-14.md, data to 12 Dec; GoatCounter 7–14 Dec):** 2 clicks, 450 impressions, avg position 35.2; 78 real visits; photo funnel 0 events, no checks-pass/warn, cam-* or accepted-* yet. Estimates (first baseline): price 9 · privacy 9 · coverage 7 (15 presets in DOCS + exam/job sizes) · acceptance safeguards 7 (checks, checker, rejected page; no outcome data yet) · ease of use 7 (unmeasured – no one finished a photo last week) · trust & visibility 3 (no reviews, pos ~35, 2 clicks) · extra tools 9 · **overall 7.3**. Biggest gap is still visibility, not features.
- Next run: item e (Organization + WebSite JSON-LD), item f (listing review); wire REVIEW_URL if a Trustpilot URL is recorded.

### 2026-12-14 (evening) – Weekly Search Console tune-up
- Data (read from chat in the owner's Chrome ~20:00 IST; Nitro task couldn't run): data to 12 Dec, 2 clicks, 450 impressions, avg pos 35.2 (12 Dec: 1 / 374 / 34.1). Second click came from Indonesia on /id/kompres-pdf/ ("kompres 1000 kb", pos 4). GoatCounter 7–14 Dec (owner excluded): 78 visits, Google 28; India 28, Indonesia 23, US 18; photo funnel 0 events, ~15 compress-PDF runs. Snapshot: data/gsc/2026-12-14.md.
- Only ~2 days newer than this morning's read, so pages changed 11–14 Dec (checker, JPG to PDF 200 KB, Irish, leave letter, compress PDF, US visa, Schengen) were left alone. "free passport photo checker" fell 8.5 → 23.3 on 3 impressions – too little data to react; watch.
- /id/kompres-pdf/: title "Kompres PDF ke 1000 KB, 500 KB, 200 KB – Gratis, Tanpa Upload", description leads with "dari MB ke KB", h1 "Kompres PDF dari MB ke KB yang tepat"; new section "Kompres PDF jadi 1000 KB (1 MB)" (1 MB chip = ≤1,000,000 bytes, passes 1000- and 1024-byte portals; 2 MB / 1950 / 1900 KB) + FAQs "dari MB ke KB", "1000 KB = 1 MB?". Queries: kompres 1000 kb 4, kompres pdf menjadi 1000 kb gratis 7, ubah ukuran 1000 kb pdf 7, kompres pdf jadi 1000kb 10, kompres pdf dari mb ke kb 12.
- /id/kompres-foto/: description names KTP/ijazah/pas foto and "aman"; section "Kompres foto KTP dengan aman" (processed in the browser, watermark link). Query: kompres foto ktp yang aman 11.
- /passport-seva-photo-upload/: title "Passport Seva Photo Upload Not Working? Make a 630×810 px Photo", description says "not working or rejected"; new section "Photo upload not working?" (file checks via checker ?doc=in, don't upload a WhatsApp/gallery copy, try a computer browser, 12-attempt limit). Query: passport seva photo upload not working 14. No new official facts added (630×810, 250 KB, JPEG, 12 attempts were already on the page).
- Watch next week: /id/kompres-pdf/ position and CTR for the 1000 KB queries; passport seva "not working"; "free passport photo checker" (fell); whether "us visa photo" moves off 20.

### 2026-12-14 – Earnings features (all paid parts switched off)
- Plans built: This photo $4.99 · Family $9.99 · 1 year $14.99 · Visa File $9.99; NRI rule (Indian passport/OCI paid abroad); 'Accepted or your money back' guarantee + terms text (published only when live); plan chooser in the photo maker; family sheet needs Family/1-year when live.
- New free feature now: **Visa File PDF** on the application pack (Schengen, US) – cover, contents, dividers, photo at print size, missing-document markers.
- Fixed: application pack page lost its address on refresh (history.replaceState resolved against <base>), so refreshing went to the home page.
- Tested London/Kolkata × off/live for photo pages, NEET stays free, Visa File preview watermark on/off, password-protected PDF skipped with a hint.

### 2026-12-14 – Region view
- Visitors outside India no longer see exam pages, Indian form tools or Hindi pages in menus, mobile tabs, Find a tool, footer or the photo maker list; home pack line says 'visa or passport' abroad. Footer switch: International / India (remembered). Tested New York, London, Kolkata.

### 2026-12-14 – Monetisation direction (owner approved)
- 60/40 split: exam pages for traffic, global passport/visa photos for money (see ROADMAP).
- Paid global photo flow built and switched OFF: PAY block in assets/app.js, /paid/ return page (noindex), India docs and India visitors always free. Tested: off = no watermark; live from London = watermark + $4.99 button on UK photos; India docs and Indian time zone stay free; /paid/ success unlocks the photo tab; failed status shows 'Payment not completed'.

### 2026-12-14 – Application pack (owner: "not another exam site – value, a moat, experience")
- Product direction changed (owner approved in chat): exam/visa pages are doors; the product is the **application pack**. Weekly exam-page building stops after batch 2. Next moats, in order: (1) this pack flow, (2) "Was it accepted?" outcome data after downloads, (3) saved files reused across forms + embeddable checker for cyber cafés/coaching centres/travel agents.
- New /application-pack/ (tool `pack`, assets/pack.js): pick what you're applying for (18 packs: SBI, IBPS, IBPS RRB, RBI, NEET, JEE Main, CUET, GATE, UPSC, SSC, RRB NTPC, CTET, Indian passport, US visa, Schengen, Canada visa, UK passport online, OCI) → list of every file + steps → "Make it" opens the photo maker / signature tool already set, in pack mode (?pack=&item=&lab=), button becomes "✓ Add to my pack" and returns → each file checked (px, KB, JPG) → download one or all as ZIP with the names some portals want (Photograph.jpg / Signature.jpg for JEE). Files kept in IndexedDB (vpb-pack) on the device; never uploaded; "Delete them" button. Non-file steps (live photo, PDFs, age, letters, insurance) have a Done tick.
- core.js: VPB.pack / VPB.packStore / VPB.packPut + pack banner; hooks in app.js (#dlink) and signature.js (#djpg) only in pack mode – normal use unchanged.
- Entry points: homepage line "Applying for an exam, job or visa? Make every file it needs in one place", "Make your whole … pack" line on 17 exam/visa photo pages (PACK_OF in build.py), Photos menu "Check & prepare", tab bar Photo sheet, offline cache.
- Tested (Playwright, 390 px): SBI pack → photo made → back ✓ 200×230 31 KB → signature ✓ 140×60 15 KB → tick → ZIP contains photo.jpg + signature.jpg; state survives reload. axe WCAG 2.1 AA: 0 violations light/dark on pack page, home, pack-mode photo page.
- Events: pack-choose-<id>, pack-make-<id>-<item>, pack-add-<id>-<item>, pack-zip-<id>, pack-complete-<id>, pack-download-one. Watch: choose → first add → complete rate.

### 2026-12-14 – Exam batch 2: SBI, IBPS RRB, RBI (in chat, owner: "drive traffic")
- New pages /sbi-clerk-photo-signature-size/, /ibps-rrb-photo-signature-size/, /rbi-assistant-photo-signature-size/: photo maker preset 200×230 px 20–50 KB, plus links for signature 140×60 10–20 KB, left thumb 240×240 20–50 KB, declaration 800×400 50–100 KB. Sizes from RBI's own scanning guidelines PDF (rbidocs NONCSG1107202025_A1) and matching SBI/IBPS summaries (Testbook, Adda247, Oliveboard, PracticeMock). Declaration wording deliberately not reproduced – pages tell users to copy it from their notice.
- Added to the exam hub table, Exams nav lists, the bank exam page and every exam page's "Other exams" row. Checked with Playwright at 390/1280 px: one h1, preset set, JSON-LD valid, no errors.
- Why: these are separate, high-volume searches ("sbi clerk photo size", "ibps rrb photo size", "rbi assistant photo size") in the India form-upload niche where the site already ranks best; bank exam applications cluster in Jan–Aug.
- Chrome was not reachable, so no directory listing or indexing request today – the Search Console tune-up/Nitro tasks tonight should request indexing for these 3 URLs.

### 2026-12-14 – Scaling plan started (owner approved phases 1–4)
- Focus switched to the Indian exam/form-upload niche (see ROADMAP "SCALING FOCUS"). Built 8 exam pages: NEET, JEE Main, CUET, UPSC, CTET, GATE/JAM (photo + signature presets), SSC and RRB NTPC (signature only – live photo on the portal). Exam size table added to /exam-form-photo-resizer/; cross-links from the bank exam and signature pages.
- Where sources disagree (NEET/JEE signature, CTET), presets sit inside the overlap of the published ranges. GATE from IIT Kanpur's official page.
- 14 Dec: indexing requested in Search Console (owner's Chrome) for /unlock-pdf/, all 8 exam pages and /exam-form-photo-resizer/ (all "Indexing requested"; new pages were "URL is unknown to Google" before).
- Next: Monday-morning task takes the next exams from the ROADMAP queue.

### 2026-12-14 – New tool: Unlock PDF (owner request)
- Added /unlock-pdf/ (remove a PDF's open password the user types; qpdf WebAssembly in vendor/qpdf/, nothing uploaded). Never guesses passwords; declines PDFs that already open without one (owner restrictions left alone). Tips for e-Aadhaar (UIDAI) and e-PAN (Protean) passwords.
- In PDF menus, Find a tool, sitemap, offline cache; Merge/Compress/Sign PDF and PDF to Word/JPG now point locked files to it.
- Target searches: "unlock pdf", "remove password from pdf", "aadhaar pdf password remove", "bank statement pdf password remove".

### 2026-12-14 – Search Console tune-up (in chat, owner asked "do now")
- Snapshot saved to data/gsc/2026-12-14.md (data to 11 Dec: 1 click, 415 impressions, avg pos 33.6, 49 indexed / 5 crawled-not-indexed).
- Titles/descriptions rewritten for near-page-1 and high-impression pages: /jpg-to-pdf-under-200kb/ (pos 4–10 for "jpg/image/photo to pdf less than 200kb"), /passport-photo-checker/ (68 impressions, ~20 checker variants incl. US, UK, Irish, baby), /ireland-passport-photo-online/ (8 Irish queries), /leave-letter-for-visa/ ("leave approval letter for visa pdf" pos 10).
- Checker page: per-country checker links (?doc=us/ukd/ied/ca/in/sch) and FAQs for US passport photo check, baby photos, "validator/analyzer". Ireland page: requirements + baby FAQs.
- Watch next snapshot: CTR on those four pages; whether checker moves from ~24 toward page 1.

### 2026-12-13 – Eyes-open and mouth-closed checks (product plan item 1)
- After "Make my photo", MediaPipe Face Mesh (vendored in fm/, Apache-2.0, ~10 MB, loaded only then) measures eye openness (lid gap ÷ eye width, both eyes; warn <0.14) and mouth (inner-lip gap ÷ mouth width; warn >0.12). Mouth check skipped for documents that allow a natural smile (us, oci, inv) and custom form photos. On phones/mobile data it shows "Check now (10 MB, once)" instead of downloading by itself. Warn-only, never blocks.
- Tested: NASA astronaut portrait (scikit-image sample) – eyes 0.36 (open ✓), smile with teeth 0.18 → "mouth open/teeth" warning on Schengen; synthetic open mouth 0.29. Real closed-eye photos not available offline – watch events eyes-closed vs eyes-ok and accepted-* answers, and loosen/tighten EM thresholds if warnings look wrong.
- Glasses are NOT detected (no reliable free on-device model) – still covered by the "Check yourself" tips.
- Events: eyes-ok, eyes-closed(-mouth-open), eyes-noface, eyes-fail, eyes-ask-yes.

### 2026-12-13 – Exam kit part 1: name & date stamp, bank exam page
- Photo maker (custom "ex" document only): "Print my name and the date on the photo" – white strip (18% of height) inside the chosen px size, black bold text auto-shrunk to fit, DD/MM/YYYY | DD-MM-YYYY | DD.MM.YYYY, optional "Date:" label; face framing, guides and head-size check use the area above the strip. Name/format remembered on device; switched on by ?stamp=1 or the page. Event stamp-on.
- New /photo-with-name-and-date/ ("photo with name and date", "name and date on photo online") and /bank-exam-photo-signature-size/ (IBPS PO/Clerk/RRB/SO, SBI-style: photo 200×230 20–50 KB, signature 140×60 10–20 KB, left thumb 240×240 20–50 KB, declaration 800×400 50–100 KB – IPPB official guidelines Nov 2025 + IBPS CRP annexure). Signature tool now accepts ?fw=&fh=&kmin=&kmax= so the bank page links straight to thumb/declaration/signature at the right size.
- NOT built (rules conflict between sources, official PDFs not reachable): UPSC and NEET name/date requirements, SSC signature cm size. SSC now captures the photo live (no photo upload). Left in ROADMAP item 0c as "needs official check" – build per exam only when the notification itself is read.

### 2026-12-13 – Mobile speed check + monetisation-readiness task
- Phone test (390 px, slow 4G 1.6 Mbps/150 ms, 4× CPU slowdown): LCP home 0.85 s, passport-size-photo 0.80 s, compress-pdf 0.80 s, visa kit 0.88 s; CLS ≤0.03; 118–273 KB, 5–8 requests. Speed is NOT the cause of the mobile ranking gap (pos ~48 mobile vs ~25 desktop) – it is authority/competition on mobile results, so links and near-page-1 work stay the levers.
- New monthly scheduled task (2nd, 10:17 IST): reads data/gsc snapshots, reports real visits/day vs the 300/day-for-4-weeks trigger and recommends when to switch monetisation on. It never switches anything on itself.

### 2026-12-13 – High-volume pages batch (owner: "do every autonomous task, traffic first")
- New pages: /passport-size-photo/ (photo maker, India 35×45 preset; "passport size photo" ~368K, "…size in cm" ~40K), /jpg-to-pdf/ (~4.8M), /pdf-to-jpg/ (~3.4M, new tool `pdfjpg`: pdf.js, 100–300 dpi, JPG/PNG, page range, KB limit per image, ZIP, password prompt), /resize-image/ (~1.2M, compress tool with px limits), converters /png-to-jpg/, /webp-to-jpg/, /jpg-to-png/, /webp-to-png/ (compress tool, PNG output added). Each has its own intro, how-to and FAQ.
- Photo maker: new "A4 sheet PDF (home printer)" button – ~30 copies of 35×45 mm on A4 as a PDF so "actual size" prints exactly (event 3-download-a4-<doc>).
- Homepage: hero link lines cut to one ("Popular: US visa · Schengen · Passport size · Visa kit") so the tool starts higher on phones.
- Roadmap search queue items 1–5 done; items 6 (increase KB), 7 (synonym tuning), 9, 10 still open.
- Watch: passport size photo, passport size photo maker, jpg to pdf, pdf to jpg, resize image, png to jpg, webp to jpg.

### 2026-12-13 – Easier switching between tools, mobile tab bar (owner asked; monetisation on hold until real traffic)
- Phones (≤600 px): fixed bottom tab bar 📷 Photo · 📄 PDF · 🖼️ Images · 🛂 Visa · 🔍 Find. Each opens a bottom sheet with that section's tools (current page marked "you are here", its tab highlighted); Back button / tap outside / ✕ closes. Top dropdowns hidden on phones (the tab bar replaces them); sticky action bar and install bar moved above the tab bar.
- All screens: "🔍 Find a tool" search (top bar button, or press "/") over every page – ranked by name match, Enter opens the top result, "Recently used" shown first.
- Events: sheet-<photo|pdf|image|visa|find>, sheet-go-<slug>, find-enter. Watch: share of visits using the tab bar vs the old menus (nav-open-*), and pages per visit.

### 2026-12-13 – One-stop visa kit, insurance checker, monetisation switches (owner asked: one-stop + monetise in 3 months)
- New /visa-application-kit/ (INFO page): step-by-step Schengen, UK Standard Visitor, US B1/B2 and Canada visitor routes, each step linking our tool + official site. Facts: Visa Code (apply 6 months–15 days before; main destination rule), GOV.UK (apply up to 3 months before, decision usually within 3 weeks, biometrics at the centre), travel.state.gov visitor page (DS-160 → photo upload → interview). Linked from homepage, Photos menu (Check & prepare), PDF menu ("Visa checks") and footer.
- New tool `inscheck` /schengen-travel-insurance/: checks €30,000 (with user's FX rate), whole stay, all Schengen states, the four Article 15(1) covers, age-reduced cover, multiple-entry declaration; India mode checks the consulates' approved insurer list (25 insurers, age bands per plan, corporate ≤70, group-policy verification). Source india.diplo.de/in-en/service/-/1984578 (+ VFS Portugal-India PDF). Events: inscheck-ok/warn/bad, inscheck-copy. Linked from the Schengen checklist insurance item and Schengen next steps.
- /about/ page + monetisation switches (ADSENSE_CLIENT, AFF in build.py) – all off until the owner sends IDs.
- Watch: "schengen travel insurance", "schengen visa insurance 30000 euro", "approved insurance companies for schengen visa from india", "visa application checklist", "how to apply for schengen visa from india".

### 2026-12-13 – Phase 1 of the "score 9" plan (owner asked)
- **US photos no longer edited.** travel.state.gov: "Do not change your photo using computer software, phone apps or filters"; edited photos put applications on hold. The `us` preset is now `noEdit` (background kept as taken, brightness locked), with a plain white/off-white wall check (mean ≥165). US page text updated (us-passport-photo, us-visa-photo, ds-160-photo-upload-error).
- **Live camera guide** on every photo page (`#camgo`, in `assets/app.js`): oval over the camera, live hints (closer/back, centre, level, look straight, too dark/bright, side shadow), optional 3-2-1 auto-capture, full-resolution still via ImageCapture where available. Frames are never stored. Events: `cam-open-<doc>`, `cam-capture-ready|not-ready`, `cam-flip`, `cam-error`.
- **Stronger checks** (`VPB.faceQuality` in `assets/core.js`, used by the maker and the photo checker): blur (Laplacian variance; bad <8, warn <15), head turned (yaw >0.13), glare on face (>6% blown pixels), enough detail for the output size, and background plainness whenever the background is kept. Thresholds tested on sharp/blurred/turned portraits.
- Watch: `cam-*` and `checks-warn-*` vs `checks-pass-*` events in GoatCounter.

### 2026-12-12 – Strengthen near-page-1 pages (manual, owner asked)
- Data: see data/gsc/2026-12-12.md. 374 impressions, 1 click, avg pos 34.1; impressions/day 17 → 106 in a week. File tools rank best (compress-pdf 7.4, compress-image-to-50kb 7.8, jpg-to-pdf-under-200kb 8.1, exam-form 3); ~20 "passport photo checker" query variants (8.5–67); country photo pages 44–61. Mobile pos 47.8 vs desktop 24.6.
- /passport-photo-checker/: new "Check a photo for your country" table (US visa, UK online, Irish online, Indian passport, 35×45 mm countries, babies) with links to each maker; FAQs "Is this a free passport photo checker?" and "Does it check the ICAO photo standard?". Numbers taken from CHECK_SPECS / OFFICIAL (verified on official sources, monthly task).
- /compress-pdf/: "Common PDF size limits" table (100 KB, 200 KB, 1 MB, under 2 MB e.g. 1950 KB) linking the fixed-size pages; FAQ "How do I reduce a PDF from MB to KB?".
- /jpg-to-pdf-under-200kb/: replaced the outdated "Can I combine an existing PDF? Not yet" FAQ with links to compress PDF to 200 KB and merge PDF; FAQ for 150–200 KB forms; links to 100 KB / 1 MB / any-size PDF pages.
- /compress-image-to-50kb/: section "50 KB passport size photo for a form" → exam-form resizer, 20 KB signature.
- /exam-form-photo-resizer/: section "Works for any government or job form" (query "government form photo resizer", pos 3) with links to DL/PAN, signature, compress PDF, JPG to PDF.
- Visa letters: Word download is now a real .docx (was .rtf) built with V.zip – checked in python-docx and LibreOffice. /leave-letter-for-visa/ title/h1/description now say "leave sanction", "Word & PDF" (queries "leave sanction letter for visa in word" 10.5, "leave approval letter for visa pdf" 10.0) + 2 FAQs. GoatCounter event renamed letters-rtf-* → letters-docx-*.
- Homepage "Other free tools" row: Photos to PDF → JPG to PDF under 200 KB (page-1 page).
- Watch next week: checker queries (free/online/US/Irish/baby checker), leave letter queries, compress-pdf / jpg-to-pdf positions and first clicks. Still to try: translate top file tools (id/pt/hi already rank 8–18); look into the mobile ranking gap.

### 2026-12-12 – Off-site promotion starts (manual)
- Owner asked for free, end-to-end promotion. Search work is already covered by the two Monday tasks; the gap is links and listings from other sites.
- Added promo/LAUNCH_KIT.md (listing copy, Show HN / Product Hunt text, directory queue) and 13 Pinterest pins (pins/<id>.png, 1000×1500, made by promo/make_pins.py from data/photo-specs.json; captions in promo/pins.json). Re-run make_pins.py after any rule change.
- New weekly task (Monday night): 2–3 directory listings per week via Chrome, plus up to 5 Pinterest pins scheduled through Metricool once the owner connects Pinterest.

### 2026-12-12 – Homepage cleanup + big-download warning (manual)
- Home: Popular row cut to 5 photo pages (US visa, Schengen, Indian passport, Canada visa, Photo checker); "Other free tools" row cut from 12 links to 6 + "All tools ↓" (jumps to the footer list); the list of all 17 photo guides folded under "See all 17 photo guides" (still in the page for Google). Visible body links ~45 → ~12.
- Photo maker: the second "Upload or take a photo" button is hidden until a photo is chosen (then it shows as "Change photo") – the dashed box is the one upload target. Family sheet button "Only this person" → "Remove the others".
- New V.bigDownload in core.js: on mobile data / data saver / phones with unknown connection, asks before a large first download ("One-time download: about 60 MB … Download now / Later, on Wi-Fi"); skipped if the files are already cached or were downloaded before. Used by Remove background (60 MB) and the upscaler's Best detail (30 MB). Events: bigdl-<key>-yes / -later.
- Page weight checked: home and photo pages 0.28 MB / 9 requests, tool pages 0.14 MB – no speed work needed.
- Watch: bigdl-bgremove-later share vs bgremove-done.

- Search Console (12 Dec): requested indexing for /remove-background/, /image-upscaler/, /pdf-to-word/, /qr-code-generator/ (all "URL is unknown to Google"); resubmitted sitemap (Google now reads 72 pages, was 66). Indexed 49, not indexed 8 = 3 redirects (old addresses, fine) + 5 "crawled – currently not indexed" (the 4 visa-letter pages + /id/kompres-pdf/; validation already started 11 Dec).
- Thin-page fix: full worked sample added to each visa-letter page (cover letter, itinerary table, employer leave letter/NOC, sponsorship letter), fictional names and [placeholders] – pages now 520–870 words. Targets "cover letter for schengen visa sample", "leave letter for visa sample", "sponsorship letter for visa sample", "travel itinerary for visa sample".
### 2026-12-11 – Image upscaler, PDF to Word, QR code generator (manual)
- /image-upscaler/ (`upscale`): 2× or 4×, Standard (UpscalerJS esrgan-medium, RDN, 3 MB) or Best detail (esrgan-thick, RRDN, 28 MB), TensorFlow.js WebGL, 96 px tiles, output capped at 4096 px, hold-to-compare, PNG/JPG. Models MIT, tfjs Apache-2.0. Tested in headless Chrome (software GL): medium 160→320 px in 23 s; thick is much slower without a GPU, so Standard is the default.
- /pdf-to-word/ (`pdfword`): pdf.js text layer → lines → paragraphs (hyphen joins, list items, short-line breaks), Heading 1/2 from font size, bold/italic from font names, tabs for column gaps, page breaks, page size from the PDF; scanned pages (<15 chars) read with Tesseract eng/hin (up to 30); 200-page cap; password-protected PDFs get a clear message. Output checked with python-docx: headings, bold and italic runs correct.
- /qr-code-generator/ (`qr`): static codes that never expire (main complaint about dynamic-QR sites). Types: link, text, UPI payment (upi://pay pa/pn/am/cu/tn), Wi-Fi (WIFI:T;S;P;H), WhatsApp (wa.me), phone, SMS, email, vCard 3.0. Colours with contrast warning, caption under the code, centre logo (forces ECC H), PNG 512/1024/2048 and SVG. Wi-Fi password never saved to the device. Generated UPI codes decode correctly with OpenCV.
- Why: biggest everyday-tool searches after background removal ("pdf to word", "qr code generator", "image upscaler"); QRCodeChimp alone ~30M visits/month (Semrush).
- Linked from homepage Popular row, Files menu, footer, other-tools rows, app shortcuts, Android share sheet (PDF to Word, Make photo sharper).
- Watch: "pdf to word", "pdf to word converter free", "qr code generator", "upi qr code generator", "wifi qr code", "image upscaler", "increase image resolution", "unblur image". Events: upscale-run-*, upscale-done/fail, pdfword-done(-ocr)/fail/locked, qr-type-*, qr-download-png/svg-*.
- Next ideas: UPI QR page in Hindi; "QR code for Google review" page; PDF to Word keeps images; upscaler WebGPU path.

### 2026-12-11 – Remove background tool (manual)
- New tool `bgremove` (assets/bgremove.js): /remove-background/ – free remove.bg alternative. Any subject (people, products, pets, logos) → transparent PNG, or white / light grey / blue / black / any colour (PNG + JPG); edge setting (soft for hair → sharp for logos); crop to subject. Full size up to 2500 px, no watermark, no sign-up, nothing uploaded.
- Model: IS-Net general-use (DIS, Apache-2.0) from rembg's ONNX export, side outputs removed, 8-bit dynamic quantization (179 MB → 46 MB; mask IoU vs full model 0.986–0.9995 on test photos). Runtime onnxruntime-web 1.31.1 (MIT) wasm build in vendor/ort (15 MB), run in a worker (proxy). Both download on first use, then cached by the service worker. ~10 s per photo on a 2-core desktop.
- Why: remove.bg's standalone site and self-serve API closed on 1 Dec 2026 (moved into Canva, which needs an account) – Canva help page "remove.bg officially migrated to Canva". remove.bg had ~74M visits/month (Semrush, Jan 2026).
- Linked from homepage Popular row, Files menu (Images), footer, "other tools" row, app shortcuts, Android share sheet.
- Watch: "remove background", "remove bg", "remove.bg alternative", "background remover free", "remove background from image". GoatCounter events: bgremove-add, bgremove-done, bgremove-fail, bgremove-download-png/jpg.
- Next ideas: brush to erase/restore, batch, Hindi/Spanish versions of the page, "white background for Amazon/Flipkart product photo" page.

### 2026-12-11 – Search Console tune-up (manual)
- Data: ~8 days, 268 impressions, 1 click (India, homepage), avg position 33.6. US most impressions (53, pos 32.7); India best position (19.2). Snapshot: data/gsc/2026-12-11.md.
- Changed titles/descriptions for click-through: /compress-pdf/ (pos 7.1) and /jpg-to-pdf-under-200kb/ (pos 10.0) now lead with "free online, no sign-up, no watermark, works on phone". /passport-photo-checker/ (49 impressions, pos 22.8) title + h1 → "Free passport photo checker – check your photo online" (queries "free passport photo checker", "check passport photo online free", "digital passport photo checker"). /us-visa-photo/ (pos 46.6) title + h1 → "US visa photo online … DS-160 picture" (queries "us visa photo", "us visa pics", "us visa picture").
- Homepage Popular row: added Passport photo checker and Compress PDF.
- Watch next week: CTR on compress-pdf and jpg-to-pdf; positions for the checker and US visa queries; the 5 "crawled – currently not indexed" pages.

### 2026-12-09 – Trust signals + photo maker as the hero (manual)
- Home page: before/after illustration (SVG, no real person) and a 6-question FAQ (free, nothing uploaded, acceptance, printing at a shop, phone photos, documents covered) → FAQPage structured data.
- Every photo page: "✓ Sizes checked against official government sources on <RULES_CHECKED>" line under the lede, linking the size table with sources. Updates automatically when the monthly rules task changes RULES_CHECKED.
- Every everyday tool page (EN + hi/es/pt/id): "📷 Applying for a passport or visa? Make your photo free" link under the tool. Home page row under the tool now titled "Other free tools for your application". Stay safe menu tab kept (owner's choice, 9 Dec).
- Still to do: plain email contact (owner to choose an address) to replace the GitHub issues link.
- Monday-evening task now also reads the GoatCounter funnel (1-upload → 2-made → 3-download, checks-pass/warn) and logs it here.

### 2026-12-09 – Usability pass on the photo maker (manual)
- Step 1 first: "Which photo do you need?" now sits above the upload area on every photo page. Home page preselects by region (India timezone → India passport, UK → UK online, Ireland → Irish online, Australia, Canada) or the visitor's last choice (saved on their device), with a note to change it; otherwise asks them to choose first.
- Step 2: the whole dashed upload box is now a tap target with a "📷 Tap here to choose a photo" button, visible in the first phone screen (was ~50 px below it). Box height capped on phones.
- Home page trimmed: Popular row cut to US visa, Canada visa, Schengen (top Search Console pages); PDF line and duplicate "Everyday tools" list removed (still in menus, footer and the row under the tool). Larger tap targets for list links on touch screens.
- Step 3 checklist: verdict line ("✅ Ready – passed all N checks" / "⚠ N things to fix"), new checks for head height %, centring, space above head, tilt, uneven light/shadow and face brightness; UK/Irish background check moved into the list; passed checks folded under "See all checks"; "Check yourself" line from the document's tips. GoatCounter events: checks-pass-<doc>, checks-warn-<doc>.
- Watch: upload → download rate (events 1-upload, 2-made, 3-download-*), and share of checks-warn vs checks-pass.

### 2026-12-09 – Scam message checker (manual)
- New tool `scam` (assets/scamcheck.js): /scam-message-checker/ and Hindi /hi/scam-message-check/. Paste an SMS/WhatsApp/email → rule-based warning signs (digital arrest, OTP/PIN, PIN-to-receive, APK/screen share, secrecy, task jobs, guaranteed returns, electricity cut, KYC/SIM block, prize, advance fee, job abroad/guaranteed visa, parcel, family new number, sent by mistake, instant loan, refund, pay to personal UPI, urgency) + link check (short links, look-alike brand domains, IP, punycode, odd TLDs, http) + foreign numbers. English/Hindi/Hinglish; result toggles EN/हिन्दी. "Warn family on WhatsApp" shares only the warning signs + link (sharing loop). Android share sheet: shared text opens the checker (#t= hash, never sent to a server). Nothing uploaded.
- Facts: I4C advisory (no arrest on video call), NPCI UPI Safety Shield (PIN never needed to receive), DoT Sanchar Saathi/Chakshu (report suspected fraud; 1930 / cybercrime.gov.in if money lost). Checked 9 Dec 2026.
- Linked from homepage Popular row, PDF & files menu ("Stay safe"), footer, app shortcuts.
- Watch: "is this message a scam", "scam message checker", "fraud message check", "digital arrest", "kyc update sms fake", Hindi "फ्रॉड मैसेज". GoatCounter events: scam-check-high/med/low/none, scam-warn-share, scam-shared-in.
- Same day: screenshot / photo reading added – Tesseract.js 7.0.0 (Apache-2.0) vendored in vendor/tesseract (LSTM cores, eng+hin best_int data, ~8 MB first download, then cached by the service worker), loaded only when a picture is chosen. Dark-mode screenshots are inverted first. Images shared via the Android share sheet → "Is it a scam?" pick on /share/. Event: scam-ocr, scam-ocr-fail.
- Next ideas: pages per scam type (digital arrest, task job, electricity bill, KYC SMS) each with the checker; Hinglish/regional examples.

### 2026-12-08 – Visa letters tool (manual)
- New tool `letters` (assets/letters.js) with 4 pages: /visa-cover-letter/, /schengen-travel-itinerary/, /leave-letter-for-visa/, /sponsorship-letter-for-visa/. One form → cover letter, day-by-day itinerary, employer leave letter/NOC, sponsor letter; PDF (pdf-lib), Word (.rtf), copy. Checks: Schengen embassy by longest stay (tie → first country), 90/180, apply 15 days–6 months before, passport 3 months after return.
- Facts from German missions in India tourism checklist, European Commission "Applying for a Schengen visa", Slovakia VFS India checklist, GOV.UK Standard Visitor apply page (checked 8 Dec 2026).
- Linked from the visa document checklist, the PDF & files menu ("Visa letters") and the homepage Popular row.
- Watch: queries "visa cover letter", "travel itinerary for schengen visa", "leave letter for visa", "sponsorship letter for visa". Future ideas: invitation letter from host, UK/Canada-specific itinerary pages, Hindi version of the cover letter page.

### 2026-12-07 – Search Console tune-up (manual, first run)
- Data: 3 days, 40 impressions, 0 clicks, avg position 37.5. India ranks best (avg 10.4); US 52.7. Snapshot: data/gsc/2026-12-07.md.
- Changed: Irish page title/h1 → "Irish passport photo checker & maker" (query "irish passport photo checker", pos 11); Schengen h1 adds "size … free online" (query pos 13); "Applying from India" sections on /us-visa-photo/ and /canada-visa-photo/ (India steps verified on travel.state.gov New Delhi page and VFS Global Canada India); homepage "Popular" link row (US visa, Canada visa, Schengen, JPG to PDF under 200 KB).
- Watch next week: positions for "irish passport photo checker", "schengen visa photo size online free", "jpg to pdf converter below 200kb", "us visa photo".

## 2026-12-19 – the other site nudges (owner request)
- India-only the other site card in the "Done! Your next steps" box on 12 PDF/document tools (clicks: next-click-cs-<page>).
- Scam checker: a bank SMS about a failed payment now says "not a scam, your bank may owe ₹100/day" and links to the other site with the problem type preselected (clicks: vpb-to-cs/scam-<reason>). No message text is passed.

## 2026-12-19 – the other site renamed the other site
- All cross-links now point to the other site (own domain).
