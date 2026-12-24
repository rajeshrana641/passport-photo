# Changelog

## 2026-12-24 — No more page jump on phones; US passport checks corrected
- Photo pages (32) hold the finished layout's space until app.js and flow.js have run (`html.flw`, FLOW_WAIT_JS in build.py, end of app.css). Removed at DOMContentLoaded, so a failed script still leaves the plain layout. Sitemap dates kept, because the content did not change.
- Layout shift, slow connection: homepage 0.18 (360px) and 0.74 (412px) to 0.02 or less. Google's "good" limit is 0.1.
- Fix: the checker sent "US passport" visitors to the DS-160 visa check, which fails a good renewal photo over 240 KB. Added "US passport – printed 2×2 inch photo", split the links and rewrote the US answer.
- Fix: online renewal no longer fails a photo for a small head (the State Department gives no percentage and offers a crop step) and now rejects file types it doesn't accept.
- Tested in Chromium: five image files on the US passport checks, unknown ?doc= value, photo made at 360 and 1366px, scripts blocked, JavaScript off.
- Baseline (28 days to 22 Dec): 5 clicks, 831 impressions, position 39.5; checker page 108 impressions, position 39.2.

## 2026-12-23 — Homepage focused on US passport and visa photos
- Owner decision: the homepage now covers US photos only (cards, rules table, steps, questions). First visits start on the US photo; a visitor's last choice and ?doc= links still win. Phone tab bar and PDF, image, exam and safety menus removed from the homepage only.
- New /all-tools/ lists every page, built from the menu lists in build.py. No page was removed and no address changed. The Indonesian PDF link stays in the homepage footer because that page gets Google visits.
- Removed the before/after slider from the homepage: it showed a replaced background, which US rules do not allow.
- Fix: the result showed a green "Background" tick beside a warning that the background was likely to be rejected. The tick now turns into a warning.
- Built only the homepage and /all-tools/, then refreshed the app.js version on the other pages.
- Tested in Chromium at 320 to 1366px: upload, make, both downloads, saved choice, bad saved value, ?doc= links, India and UK time zones, search, menu, dark mode.
- Baseline (7 days to 18 Dec): 4 Google clicks, 226 impressions, position 46.8. Review on 31 Mar 2027.

## 2026-12-23 — Sponsorship letter and itinerary: fixes and fuller guides
- Fix: the sponsor letter called the applicant "my father" when the sponsor was the father. It now says "am the father of". Add sponsor phone and email.
- Fix: itinerary dropped places on one-night stops and hid day stops. New checks: nights no stop covers, stops with no address, countries where a host needs an official form.
- Fix: PDF printed ₹ and letters such as ł or ř as "?". Unprintable scripts now give a warning.
- Both guides rewritten with more samples and official sources. Rebuilt only the four letter pages, keeping the live menu and footer.
- Baseline (Search Console, 2–21 Dec): letter pages 76 impressions, position 64.8; itinerary page 26 impressions, position 87.4; 0 clicks.

## 2026-12-23 — Request a photo by link or QR
- New /request-a-photo/ (assets/request.js) and assets/request-tool.js on the form photo and signature pages, which only acts on ?pack=rq-… links. Application pack unchanged.
- Linked from the homepage guide, /for-visa-agents/ and /add-to-your-site/. Built only the new page; source and output of the others edited together.
- Tested in Chromium at 320, 412 and 1366px: create, answer (custom, Schengen, US, UK online, New Zealand, Canada), signature, save, delete, reload, 13 damaged or unsafe links refused, QR read back.

## 2026-12-23 — Photo button on the first phone screen
- Merge the "add photo" screen into the first screen (assets/flow.js), with a privacy line, a loading state and visible file-open errors. Desktop unchanged. New events: flow-choose, flow-open-error.
- Fix stale versions: 34 references to flow.js and one to pack.js still named an older file, so returning visitors could keep outdated code. Add tools_dev/refresh_asset_versions.py (--check reports stale references); run it after editing assets/ without a full build.
- Add the missing "license" field to the US visa wait times dataset (Search Console notice, 19 Dec).
- Link the 1 MB PDF and 50 KB photo tools from the homepage.
- Tested in Chromium at 320, 390, 412 and 1366px: upload, unreadable file, back, change document, make, download; five other photo pages.

## 2026-12-22 — Yearly plan for agency pages
- /for-visa-agents/: add ₹4,999 for a full year beside ₹2,999 for 3 months. One payment, no automatic renewal, payment only after approval. Events: agent-plan-y, agent-plan-q.

## 2026-12-22 — Upload checker referrals
- Offer a fixed public link after a corrected download request. Track fix-link-copied only after clipboard success.

## 2026-12-22 — Paid agency page offer (revenue sprint 1)
- New /for-visa-agents/: live preview (name and visas kept in the URL hash), fixed price ₹2,999 for 3 months then ₹999 a month, email request. Payment only after the agency approves its page; no payment code added.
- Linked from the homepage and /add-to-your-site/. Paid service disclosed on /about/ and /terms/. Public tools unchanged and still free.
- Built only the new page and hand-applied source and output edits together; no full rebuild, because that rewrites 127 files.
- Events: agent-preview, agent-preview-link, agent-share, agent-request, agent-request-copy, next-click-agent-page. Tested in Chromium at 320, 390 and 1366px.

## 2026-12-22 — Lower-priority offline installation and faster repeat navigation
- Keep the full offline resource list; cap background cache requests at six, mark them low priority and reuse exact versioned assets from prior caches or the HTTP cache.
- Enable navigation preload where supported and fall back to ordinary network requests. Preserve offline fallback and share handling.
- Add a direct Indonesian PDF-compression link from the homepage, based on Search Console landing-page activity.
- Add service-worker regression tests for preloading, offline installation and cached asset reuse.

## 2026-12-21 — Connect 50 KB searches to upload checks and fix print sheet downloads
- Prevent premature and stale print downloads. Add studio quote inquiry and targeted photo troubleshooting. Tested actual JPG exports. Local Chromium at 320 and 1366px.

## 2026-12-21 — Preload homepage photo tools and label the loading selector
- Tested local Chromium with streamed HTML, delayed script responses and a delayed referral script. Verified mobile start and desktop query parameters.

## 2026-12-21 — Bring the photo selector into view and enlarge mobile upload controls
- Checked home and task pages in Chromium at 320, 360, 375, 390, 412, 768 and 1366px. Tested primary navigation, expanded states and horizontal overflow.

## 2026-12-21 — Open the upload checker directly from home
- Tested homepage navigation, upload checker and corrected image downloads. Deduplicate technical milestones per page. Local Chromium at 320px and 1366px.

## 2026-12-21 — Preview and download corrected image copies
- Fit images without stretching. Test JPG and PNG dimensions, file limits, margins, private processing and impossible minimums. Local Chromium at 320px and 1366px.

## 2026-12-21 — Read portal screenshots and check photo upload limits
- Tested local English OCR on a synthetic screenshot, editable pixel and KB limits, image decoding, mismatch and pass states. Uses existing Tesseract assets. Local Chromium at 320px and 1366px.

## 2026-12-21 — Show checklist completion and jump to the next application step
- Tested invalid JPEG, partial and complete SBI packs, and next-step keyboard focus. Local Chromium at 375px.

## 2026-12-21 — Organic growth sprint (draft)
- Target existing Indonesian KTP-resize query with clearer metadata, a localized document-preparation guide, and hub links.
- Keep generated pages and source aligned; update sitemap dates and content hashes only for touched pages.
- Static checks: Python syntax, XML, JSON-LD, one H1 and canonical per page. Full build and browser regression pending.

## 2026-12-21 — 1 MB search intent
- Add specific Indonesian 1000 KB (1 MB) instructions to the existing compression tool, and clarify that watermarking is conditional on portal requirements.
- Preserve existing tool controls and executable scripts; update source, generated page and sitemap.

## 2026-12-21 — PDF upload troubleshooting
- Add Indonesian guidance for files still above the size limit, readability checks, grayscale choices and preserving signed originals; remove blanket portal-acceptance wording.
- Keep generated guide and structured FAQ aligned; update sitemap and content hash.

## 2026-12-21 — Self-audit corrective change
- Clarify that 1900/1950 KB need a custom target, not the 2 MB preset. Remove unsupported page-count estimate and align the FAQ schema.
- Verified earlier content changes live, with unchanged executable scripts, correct hashes and sitemap entries; PDF preset interaction passed. Full file-processing/mobile tests remain pending.

- Add a zero-dependency CI regression guard for the Indonesian hub and three changed tools (canonical, sitemap, hashes, JSON-LD, H1 and generated source parity).

## 2026-12-21 — English search acquisition
- Prioritize PDF compression and 50 KB photo pages (existing impressions, no clicks). Improve search descriptions and practical upload checks; distinguish exact dimensions from maximum bounds and avoid unsupported size/quality guarantees.
- Keep source, generated HTML, FAQ schema, sitemap and content hashes aligned. Expand SEO regression coverage to six priority pages; leave executable tools unchanged.

## 2026-12-21 — Application kit activation and price discovery
- Link the free application pack from the visa kit and add optional, explicitly non-binding US$9.99 interest/free-only feedback links. No checkout enabled or charge taken.
- Existing event tracking measures link clicks, not payment or confirmed demand; sync content and generated HTML plus sitemap/hash.

## 2026-12-21 — Canada intent and payment integrity
- Correct temporary resident visa versus PR/citizenship guidance; cite IRCC, remove misleading shared-preset navigation, and disable background replacement for the temporary visa preset. Keep print-layout output separate from original digital photos.
- Align metadata, related guides and machine-readable specifications; preserve dates for navigation-only pages.
- Reject unverified payment return URLs: payment mode must be live, verifier configured, and provider-verified plan and key match the pending purchase. No payment links were enabled.

## 2026-12-21 — Indonesian referral and document workflow
- Add opt-in Indonesian WhatsApp links to four existing tools, with fixed canonical campaign links and separate existing click events. No files or form inputs included; link clicks are intent, not confirmed referrals.
- Link the relevant PDF/photo tools and explain the 200 KB PDF workflow and verification steps without promising a target can always be met.
- Preserve scripts, metadata and FAQ markup; synchronize source, generated pages and sitemap hashes.

## 2026-12-21 — Partner distribution and honest copy events
- Make the free partner resource discoverable from the homepage and provide a tagged client link, tagged embed snippets and a nonbinding feedback invitation.
- Distinguish successful clipboard copy from manual-copy fallback, preserving aggregate event taxonomy; no outreach or payment acceptance enabled.
- Clarify that embedded links contain no tracking code on partner sites, and visits to VisaPhotoBooth are counted in aggregate.

## 2026-12-21 — One-stop application workflow
- Add goal-based links on the homepage to existing file packs, visa checklists/letters, PDF preparation, photo validation, expiry checks and scam checks.
- Connect the file pack to the rest of the application journey, clearly distinguishing preparation from official submission and acceptance.
- Preserve the photo maker and application-pack code and privacy controls.
