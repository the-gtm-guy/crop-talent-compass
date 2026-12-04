# Talent Compass
[![Live Demo](https://img.shields.io/badge/Live_Demo-Launch_Talent_Compass-059669?style=for-the-badge&logo=vercel)](https://crop-talent-compass.vercel.app)

**Live App:** [https://crop-talent-compass.vercel.app](https://crop-talent-compass.vercel.app)  
*100% local in-browser prototype (zero backend, zero external PII stored). Built by Johnny Scott, a 2024–2025 CROP Sales alumnus now working in B2B software sales.*

An independent alumni portfolio prototype inspired by Creating Restorative Opportunities & Programs (CROP). It is not an official CROP tool or an eligibility, hiring, or job-clearance decision maker. Use only fictional profiles and contact details. The app separates Sales and Customer Success into practice areas; this does not imply separate official CROP offerings. Counseling is a staff rehearsal in the prototype, not a live exercise with fellows.

## Run and verify

Use Node 24.x (`.nvmrc` is included), npm, and a current browser.

```sh
npm ci
npm test
npm run build
npm run preview
```

`dist/` is the static site. `Talent-Compass-offline.html` is a self-contained demo generated from that same build; open it directly, or run `npm run dev` to work on source. Chromium verification: `npm run test:browser` and `OFFLINE=1 npm run test:browser` after building. Set `CHROME_BIN` if Chrome is not at its default location. See `DEPLOY.md` for the GitHub and Vercel walkthrough.

## Demo in four minutes

1. Open **Track-fit scorer → Load demo persona**. Try Marcus for Software Sales, Elena for Customer Success and a Sales practice plan, and Tasha for a Digital Agility Bridge before Sales. Devon and Carlos illustrate the peer-support and trades practice areas. Fit scores express coaching priorities, not hiring probabilities.
2. Open **Live audition** to inspect a fictional work sample. The timer does not mark work complete. Current, synced practice evidence drives readiness checks; editing evidence invalidates its old result. No six-dimension scores are changed by sync.
3. Choose **Print 1-Page Coaching Summary** in the scorer, or **Print 1-Page Partner Fact Sheet** under **Sourcing hub → Outreach & Partner Fact Sheet Studio**. Fill the six studio fields with fictional details. For both, select Letter, portrait, 100% scale, and turn headers/footers off. The partner sheet is not outreach approved by CROP.
4. Select **New Assessment** to clear the local draft, the tab’s notes and nickname, and unsent outreach fields. This does not remove existing PDFs or clipboard copies.

## What stays on the device

A single allowlisted draft (scores, stage, interest, source id, selected tags and practice evidence) lives in browser storage when available. The made-up nickname, typed notes and partner contact fields are not stored. The coaching PDF excludes nickname, typed notes and source. No app backend, accounts, analytics or remote fonts. Do not enter real names, case histories or private details. CROP Admissions owns fellowship eligibility. Any staff pilot requires program review and any live peer exercise requires separate clinical and site review.
