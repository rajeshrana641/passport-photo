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
