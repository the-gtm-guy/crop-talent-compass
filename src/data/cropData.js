/** CROP Talent Compass · Phase 4 | Browser-safe ES module. Static content only.
 * No imports, network calls, candidate records or browser persistence. Treat exports as read-only.
 * Use scoringEngine.js for operations. Market research and placement notes are not scoring rules.
 * Scripts, scenarios and demo profiles are practice material, not CROP outcome data.
 */
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
};

export const ENGINE_VERSION = freeze("1.2.0");

export const LIVE_AUDITION_VERSION = freeze("1.0.0");

export const SETTINGS = freeze([
  "inPerson",
  "zoom",
  "preReleaseVisit"
]);

export const ENGINE_COMPAT = freeze("1.2.0");

export const APP_META = freeze({
  "title": "Talent Compass · independent CROP alumni prototype",
  "version": "1.0.0",
  "engineVersion": "1.2.0",
  "privacyBadge": "Local draft · use no identifying details",
  "purpose": "A fictional-data coaching demo, not an official CROP or CDCR tool. CROP Admissions alone confirms eligibility. Fellows choose their goals; staff confirm availability and timing.",
  "regions": {
    "Bay Area": "Ready 4 Life: Oakland campus, in person; first three months are 9–5. CROP offers campus housing for accepted participants. Confirm availability with Admissions.",
    "Los Angeles": "Ready 4 Life: mostly online in the evenings, with some in-person training in Los Angeles. Fellows arrange their own stable housing before starting."
  },
  "regionalRule": "Region and referral source never affect the score. Ask CROP Admissions about current dates, formats and track availability."
});

export const VIEWS = freeze([
  {
    "id": "dashboard",
    "component": "DashboardView",
    "label": "How recruiting works"
  },
  {
    "id": "playbook",
    "component": "ICPPlaybookView",
    "label": "Explore the track playbook"
  },
  {
    "id": "scorer",
    "component": "ScorerRouterView",
    "label": "Start a track-fit assessment"
  },
  {
    "id": "audition",
    "component": "LiveAuditionView",
    "label": "Run a 10-minute audition"
  },
  {
    "id": "sourcing",
    "component": "SourcingHubView",
    "label": "Find a partner or prepare outreach"
  }
]);

export const TWO_GATE_FLOW = freeze([
  {
    "id": "source",
    "label": "Find places to share program information",
    "detail": "Referral settings help staff choose how to share information, not whom to select. The same coaching process is available to every fellow.",
    "view": "sourcing"
  },
  {
    "id": "admissions",
    "label": "Gate 1 · CROP Admissions",
    "detail": "Admissions alone confirms fellowship, housing and reentry eligibility through its approved process. Never collect supporting details here.",
    "view": "dashboard"
  },
  {
    "id": "fit",
    "label": "Career exploration after Admissions",
    "detail": "After CROP Admissions confirms eligibility, a coach and fellow can try a task and agree on what to practice next.",
    "view": "scorer"
  },
  {
    "id": "tracks",
    "label": "Four prototype practice areas",
    "detail": "CROP’s Ready 4 Life page lists Sales & Customer Success, Counseling & Peer Support, and Trades (currently Bay Area only), subject to change. This prototype splits Sales and Customer Success for practice.",
    "view": "playbook",
    "tracks": [
      "sales",
      "cs",
      "counseling",
      "trades"
    ]
  },
  {
    "id": "bridge",
    "label": "Pre-track or alongside bridge",
    "detail": "A practice plan has an exit task and Day-30 review. It keeps a track open.",
    "view": "scorer"
  }
]);

export const PILOT_KPIS = freeze([
  {
    "id": "time",
    "label": "Time to a Gate 2 recommendation",
    "target": "Median <15 minutes",
    "definition": "Elapsed time from first universal probe to a route, excluding the separate audition; completed post-clearance assessments only.",
    "owner": "Recruiting lead",
    "review": "Weekly",
    "kind": "Proposed pilot target; not a measured CROP outcome"
  },
  {
    "id": "next-step",
    "label": "Completed assessments with a next step",
    "target": "100%",
    "definition": "Briefs with primary, alternate and actionable next step / completed assessments.",
    "owner": "Recruiting lead",
    "review": "Weekly",
    "kind": "Proposed pilot target; not a measured CROP outcome"
  },
  {
    "id": "review",
    "label": "Bridge checkpoint completed",
    "target": "≥80%",
    "definition": "Bridge starts with a documented re-score by day 37 / bridge starts that have reached day 37.",
    "owner": "Coaching lead",
    "review": "Monthly",
    "kind": "Proposed pilot target; not a measured CROP outcome"
  },
  {
    "id": "retention",
    "label": "Still participating at day 90",
    "target": "≥80%",
    "definition": "Track starters participating in that track or who completed it at day 90 / starters who reached day 90. Report transfers separately, not as rejections.",
    "owner": "Program lead",
    "review": "At day 90, then as cohorts mature",
    "kind": "Proposed pilot target; not a measured CROP outcome"
  }
]);

export const RESEARCH_FOUNDATION = freeze({
  "baseline": "2026 California · published project research, not newly verified or an eligibility rule",
  "use": "Coach reference only. Market ranges are not promises. Licensing, employer policies and legal interpretations require current role-specific verification; never collect a record, diagnosis or other sensitive details to compute fit. Later Gate 2 scoring/playbook rules govern if the research suggests otherwise.",
  "matrix": {
    "Target Entry Titles": {
      "sales": "Outbound SDR, Inbound BDR, Market Development Rep (SMB / Mid-Market / Vertical SaaS)",
      "cs": "Tier 1–2 Technical Support Specialist, Onboarding / Implementation Specialist, Associate CSM",
      "counseling": "Certified Medi-Cal Peer Support Specialist (CMPSS), Forensic Peer Navigator, SUD Registrant (`RADT-I`)",
      "trades": "Class A / Class B Local Driver, Yard Hostler, Period-1 Union Apprentice (MC3), Commercial HVACR Helper"
    },
    "2026 CA Entry Pay (Bay Area / LA)": {
      "sales": "**Bay Area:** $65K–$72K base / **$93K–$107.5K OTE**<br>**LA / CA Remote:** $52.5K–$65K base / **$85K–$100K OTE**",
      "cs": "**Bay Area:** **$68K–$103K** base<br>**LA / CA Remote:** **$50K–$75K** base (up to **$84K–$93K OTE** for Assoc. CSM)",
      "counseling": "**Bay Area:** **$23.00–$27.50/hr** entry → **$28–$32/hr** Day 90+/Forensic<br>**LA County:** **$23.00–$30.42/hr** (`$23/hr` SAPC DMC-ODS floor; `$30–$38+/hr` at CADC-I)",
      "trades": "**CDL W-2 Local:** **$26–$36/hr** Bay Area (`~$1,600/wk`); **$23–$32/hr** LA/IE<br>**Union Apprentice (Pd. 1):** **$24–$44.68/hr** base (`$48–$67/hr` pkg) Bay; **$21–$30/hr** LA<br>**Non-Union HVACR:** **$20–$28/hr**"
    },
    "Core Day-1 Tool Stack": {
      "sales": "Salesforce or HubSpot, Outreach/Salesloft/Apollo, Orum/Nooks parallel dialer, Gong, LinkedIn Sales Nav, Clay, Chili Piper, Slack",
      "cs": "Zendesk/Intercom (Fin Copilot)/Pylon, Salesforce/Gainsight/Vitally, Stripe Admin, Jira/Linear, Loom, Chrome DevTools (`Console`/`Network`), Slack Connect",
      "counseling": "**Alameda:** CalMHSA SmartCare, Clinician's Gateway, SHIE<br>**LA:** IBHIS (myAvatar NX), Sage (PCNX), Exym, Welligent<br>**FQHC:** OCHIN Epic + Unite Us / Findhelp + 42 CFR Part 2 ROI",
      "trades": "**CDL:** Samsara/Motive ELD, AI dashcams (Lytx/Netradyne), POD apps<br>**Trades:** 25' fat-blade tape, cordless saws/rotary hammers, Procore, ExakTime<br>**HVACR:** EPA 608 + A2L (`R-454B`/`R-32`) gauges, Fluke meter, ServiceTitan/BuildOps"
    },
    "Hard Digital / Technical Floor": {
      "sales": "**45–60 WPM** touch-typing shorthand into CRM *while speaking live* on Zoom/phone; `<0.8s` parallel-dialer pickup reflex",
      "cs": "**50–65 Net WPM at ≥97% accuracy** across 6–10 open tabs; reading HTTP `4xx`/`5xx` console errors; recording crisp 90s Looms",
      "counseling": "**35+ WPM** typing; completing 7-element CalAIM Medi-Cal notes (`BHIN 23-068`) in `<10 mins` via Collaborative Documentation",
      "trades": "**CDL:** 100+ pt pre-trip + 4-step air-brake test + 53' G.O.A.L. backing<br>**Trades:** Instant `1/16\"` tape reading + no-calculator fraction math<br>**HVACR:** `24V` vs `240V` meter safety + `<500 micron` vacuum decay"
    },
    "Daily Pacing & Output Quota": {
      "sales": "**100–120 touches/day** (44–100 dials; 5.3% connect rate = 4–5 live convos/day); `<5 min` inbound SLA; **10 held meetings/mo**; **3.0-mo ramp**",
      "cs": "**45–65 blended tickets/day** (`<30–90s` chat FRT; `<1–2 hr` email FRT; 15-min solo debug cap; ≥85% CSAT) OR **4–6 Zoom calls/day** across 15–25 onboardings",
      "counseling": "**50%–65% Medi-Cal billable productivity** (**20–26 direct-care hrs / 80–104 `15-min` units/wk**; travel/charting unbillable); notes signed in **24–72 hrs**",
      "trades": "**3:30–6:00 AM roll-call (`6:01 AM = sent home unpaid`)**; 8–12 hr physical shifts (`50–100 lb` lifts, `95°F+` heat / `130°F` attics) + **144–216 hrs/yr night/block JATC school**"
    },
    "Primary Emotional / Nervous-System Load": {
      "sales": "Absorbing **85%–95% daily rejection/hang-ups** with `<15s` vocal reset; public leaderboard visibility; live team Gong call teardowns",
      "cs": "Absorbing frustrated **post-AI residue** buyers every 8–12 mins; holding firm refund/roadmap \"no\" boundaries without snarky written micro-tone",
      "counseling": "Managing **fentanyl overdose/Narcan reversals**, 30–45% client no-shows, and secondary trauma; deploying 60s \"scars, not wounds\" self-disclosure without relapse",
      "trades": "Taking loud, clipped jobsite/yard safety corrections without ego flashpoints; enduring Weeks 2–6 repetitive physical \"grunt work\" without phone-scrolling"
    },
    "#1 Round-1 Interview Eliminator": {
      "sales": "**Two-Take Mock Cold Call:** Failing to execute manager's blunt mid-roleplay coaching note within 30 seconds on Take #2 (defensiveness or repeating Take #1)",
      "cs": "**45-Min Written Angry-Billing Test:** Defensive `\"Per policy\"` tone, ChatGPT fluff, unauthorized refund promises, or omitting the internal CRM/Stripe note",
      "counseling": "**Boundary & Trauma Screen:** Trauma-dumping (>2 mins), shaming a relapsed client on Suboxone/MAT, or agreeing to lend $20 / give personal car rides",
      "trades": "**Dual Hard Gate:** Any positive THC screen (DOT `49 CFR Pt 40` + CA `Gov. Code § 12954(c)` construction exemption) OR lacking clean 3-yr MVR + insured 5:30 AM car"
    },
    "#1 First-90-Day Washout Mode": {
      "sales": "**\"Research Paralysis\":** Spending 20 mins/lead in Clay/ChatGPT to avoid phone dialing → `<35` touches/day → zero Month-3 pipeline → Day-60 PIP",
      "cs": "**Queue Cherry-Picking & Hard-Ticket Freezing:** Grabbing easy resets while complex tickets breach SLA, or sending one combative Slack message to an account admin",
      "counseling": "**Chronic >72-Hr Delinquent Medi-Cal Notes** (freezing CalAIM billing) OR missing the **Jan 2026 AB 2473 6-month 80-hr RADT education clock**",
      "trades": "**Unreported Minor Yard Backing Strike** (permanent DAC dishonesty mark) OR **Weekend Cannabis Edible → Clearinghouse-II CA DMV CDL Downgrade**"
    },
    "Key Justice-Impacted / Licensing Minefields": {
      "sales": "**Public LinkedIn Paradox** (buyers inspect rep profile daily); statutory blocks in **GovTech (CJIS)**, **FinTech (FDIC § 19 fraud)**, & **HealthTech (OIG LEIE)**",
      "cs": "**Admin \"Impersonate User\" PII Access:** High scrutiny on recent identity theft/wire fraud/cybercrime; HR misreading SOC 2 `CC1.4` Vanta checks",
      "counseling": "**`HSC § 1522` CDSS CCL Residential Trap** (60 non-exemptible crimes unless lifer holds Cert. of Rehab); **OIG LEIE / Medi-Cal S&I** lists; **DAPO** association & jail gate lockouts",
      "trades": "**CDCR Class C lapse** + **Fam. Code § 17520** child-support holds; **DAPO 50-mile limit** (blocks 83% OTR CDL ads); **TSA TWIC** 5-yr post-release bar; **CSLB HIS `BPC § 480`** residential HVAC bar"
    },
    "Highest-Yield CROP Employer Sweet Spot": {
      "sales": "**Vertical & \"Real-Economy\" B2B SaaS** (HVAC/field service, restaurant, construction, salon, fleet, legal intake — e.g., ServiceTitan, Toast, Boulevard, BuildOps)",
      "cs": "**Fair-Chance SaaS Champions** (Checkr, Slack/Salesforce, Gusto, Asana) & **Vertical SMB Operations SaaS** (Otter, ServiceTitan, Samsara, Procore)",
      "counseling": "**DHCS Outpatient / Adult SUD Residential, FQHCs & County Forensic CBOs** (BACS, Roots, LifeLong, Bonita House, MHA-LA, HealthRIGHT 360, Shields, Amity)",
      "trades": "**Self-Insured Local W-2 Fleets / Yard Hostlers** (Sysco, US Foods, WM, Republic, Class B ready-mix) + **Commercial Union MC3 / Port MAPLA** (DC 16, Sheet Metal 104, Carpenters, ARC)"
    },
    "Gate 2 Routing & Bridge Rule": {
      "sales": "Route here if high verbal bounce-back + coachable + ≥45 WPM; if `<45 WPM`, assign **30-Day Digital Agility Bridge**; if recent FDIC-barred fraud, steer to Vertical SaaS",
      "cs": "Route here if structured writer + calm puzzle-solver + ≥50 WPM; **route AWAY** if recent identity/wire fraud (send to Track 1 Vertical SaaS or Track 4 Commercial)",
      "counseling": "Route here if grounded recovery stability + boundary clarity + ≥35 WPM; if `PC § 667.5(c)` lifer without Cert. of Rehab, **strictly block CDSS `HSC § 1522` sites**",
      "trades": "Currently Bay Area anchored (LA via ARC/local CDL); if on active DAPO parole or `<2 yrs` Class C, **block OTR & residential HVAC** → route to Yard Hostler, Class B, or Commercial MC3"
    }
  },
  "tracks": {
    "sales": {
      "title": "B2B Software Sales (SDR / BDR)",
      "overview": "**Target Titles:** Outbound Sales Development Representative (SDR), Inbound Business Development Representative (BDR), Market / Hospitality Development Representative  \n**2026 Compensation & Ramp Baseline:**\n* **SF Bay Area (Hybrid 3–5x/wk standard at AI/B2B startups):** $65,000–$72,000 base / **$93,000–$107,500 OTE** (~70/30 split).\n* **Greater Los Angeles & CA Remote/Hybrid:** $52,500–$65,000 base ($25.24–$31.25/hr non-exempt + uncapped variable) / **$85,000–$100,000 OTE**.\n* **Ramp & Tenure Reality:** Average ramp to 100% quota hit an all-time low of **3.0 months** (Month 1: 25–50%; Month 2: 50–75%; Month 3: 100%). Standard monthly quota is **10 Stage-0 Held Meetings** (requiring 13–15 booked meetings at a 70–80% show rate) and **6 Stage-1 Qualified Opportunities**, with ~60% of reps hitting quota in a given month and an average **15–24 month tenure** before Account Executive (AE) promotion.",
      "sections": [
        {
          "heading": "Actual Day-1 Employer Expectations",
          "markdown": "* **Exact 2026 Tool Workflows (<90 Seconds Per Account):**\n  * **CRM (`Salesforce Sales Cloud` or `HubSpot Sales Hub`):** Open target account → verify **Rules of Engagement (ROE)** fields (`Account Owner`, `Open Opportunity = False`, `Customer Status != Active`, `Last Activity > 30 days`) before touching a contact → log exact call dispositions (`Connected - Pitch`, `Connected - Gatekeeper`, `Left VM`, `Wrong Number`, `Not ICP`) → convert qualified leads to Stage-0 Opportunities with complete structured fields (`Current Vendor`, `Quantified Pain/Trigger`, `Headcount/Fleet Size`, `Next Step Date`).\n  * **Sequencer & Parallel Dialer (`Outreach`, `Salesloft`, or `Apollo.io` + `Orum` / `Nooks`):** Execute sequenced multi-channel steps (customize Step-1 email in `<75 words` at a 6th-grade reading level tied to a real trigger; immediately pause all contacts at an account when any buyer replies). In **Orum/Nooks virtual salesfloors**, dial 3–5 lines simultaneously alongside teammates; when AI detects a live voice and bridges audio, read the prospect card and speak naturally in **`<0.8 seconds` with zero dead air**.\n  * **Conversation Intelligence (`Gong`, `Chorus`, or `Fathom`):** Every dial and Zoom is AI-scored on **Talk-to-Listen Ratio** (`40%–50%` rep talk target), **Longest Monologue** (`<45 seconds`), and **Question Rate**. Self-tag 1–2 calls weekly for coaching and reply to manager timestamped Gong comments within 24 hours.\n  * **Enrichment & AI Research (`LinkedIn Sales Navigator` + `Clay` + `ChatGPT/Claude`):** Build Boolean Sales Nav lists (`Title: (\"VP Operations\" OR \"Owner\" NOT \"Assistant\")`, `Spotlight: Changed jobs in 90 days`). Read RevOps-built **Clay** waterfall columns (job postings, Google review complaints, contractor licenses, tech stack) in **30 seconds**, catch AI hallucinations before hitting send, and compress research into a 1-sentence phone/email opener.\n  * **Handoff & Internal Ops (`Chili Piper` + `Slack` + `Loom`):** Book prospect directly onto the AE's calendar via Chili Piper *while still live on the phone*, confirm calendar invite receipt aloud, post a 4-bullet context note in `#ae-sdr-pod` within 5 minutes, and send 45-second personalized Loom videos on high-value Step-3 touches.\n* **Daily Pacing & Speed SLAs:**\n  * **100–120 logged activities/day** (Bridge Group median: **112/day** = 44–100 phone dials, 41 emails, 19 LinkedIn touches, 8 SMS/video).\n  * **Live Connect Funnel Math:** **5.3%–5.4%** average connect rate (9.9%–13.3% on verified mobile numbers) = **90 to 95 non-answers per 100 dials**, yielding **4–5 live conversations/day** and ~1 booked meeting every 2–3 days.\n  * **Live Typing Floor:** Touch-type **45–60 WPM** shorthand into CRM fields (`8 trucks | using QuickBooks + paper | losing ~4 jobs/wk | booked Thu 10am PT`) *while maintaining natural vocal pacing on a live call*.\n  * **Hard Clocks:** Work **6:30 AM–3:30 PM PT** or **7:00 AM–4:00 PM PT** if assigned East/Central territories; hit **`<5-minute` Speed-to-Lead** on inbound demo alerts; acknowledge internal AE/manager Slack tags in **`<10–15 minutes`** (`👀` reaction + concise thread reply).\n* **Communication Register & Emotional Load:**\n  * **Peer-Level Consultant Tonality:** Calm, unhurried pace with downward inflection—never apologetic (*\"Sorry to bother you sir\"* converts at 1/5th the rate on Gong) and never loud telemarketer hype. Sell **the 20-minute meeting, never the product**.\n  * **High-Visibility Rejection:** Resetting physiologically in **`<15 seconds`** after 5–10 abrupt mid-sentence hang-ups/day, performing on public office/Slack leaderboards, and having fumbled calls dissected in front of 10 peers during weekly \"Game Film\" reviews."
        },
        {
          "heading": "Top 5 Non-Negotiable Hiring Manager Screens (Round-1 Eliminators)",
          "markdown": "1. **The Two-Take Mock Cold Call (\"Coachability Delta\") — #1 Eliminator:** Manager plays a rushed, skeptical buyer for 3 minutes, gives 1–2 blunt notes (*\"Cut your intro to 15 seconds and ask how we dispatch today before pitching\"*), and says *\"Run it again right now.\"*\n   * *FAIL:* Explains/defends Take #1 (*\"Well I wanted to give context first...\"*), freezes, or delivers Take #2 90% unchanged.\n   * *PASS:* Writes note down, says *\"Got it—15-second opener, ask about current dispatch workflow first,\"* and visibly executes both adjustments within 30 seconds on Take #2.\n2. **The Timed 60–90 Second Career Walk-Through:** *\"Walk me through your background and why B2B software sales right now.\"*\n   * *FAIL:* Rambles past 2.5–4 minutes chronologically, over-discloses personal trauma, or treats sales as a temporary stepping stone to marketing/HR.\n   * *PASS:* Crisp **75-second Present → Past → Why Sales** arc citing concrete output metrics, hunger for commission/AE progression, and clean stop (*\"Happy to dig into any piece of that\"*).\n3. **Curiosity vs. \"Pitch-Slapping\" Under Brush-Off:** Buyer interrupts at 0:10 with *\"We already use DispatchDesk, just send me an email.\"*\n   * *FAIL:* Bulldozes into a memorized 60-second feature monologue (\"pitch-slapping\") OR folds instantly (*\"Okay sorry, what's your email?\"*).\n   * *PASS:* Validates calmly (*\"Makes sense, most shops your size use DispatchDesk\"*), asks **one diagnostic question** isolating a specific workflow gap, listens without interrupting, and proposes two concrete calendar times.\n4. **Buyer-Pain & ICP Research Instinct:** *\"Who buys our product, what title do you call Monday at 8 AM, and why do they care?\"*\n   * *FAIL:* Recites homepage buzzwords (*\"AI-powered cloud synergies\"*) or confuses end consumers with the B2B economic buyer.\n   * *PASS:* Names an exact buyer persona + operational margin/time bleed (*\"You sell to 5–30 truck HVAC owners losing after-hours emergency calls to voicemail; I'd call the Owner/GM at 7:30 AM before dispatch\"*).\n5. **Internal Locus of Control on Failure:** *\"Tell me about a time you worked hard and still failed or heard 'no' repeatedly.\"*\n   * *FAIL:* Blames bad leads, bad territory, or a bad boss; asks HR-only questions at the end (*\"What's PTO?\"*).\n   * *PASS:* Owns controllable inputs (*\"My connect conversion was flat; I audited 20 recordings, shortened my opener, and lifted bookings from X to Y\"*) and asks commercial questions (*\"What % of SDRs hit quota last quarter, and what does your #1 rep do differently?\"*)."
        },
        {
          "heading": "Top 5 Hidden Failure Modes (First-90-Day Washouts)",
          "markdown": "1. **\"Research Paralysis\" (Call Reluctance Disguised as Prep):** Spending 20 minutes per account reading LinkedIn/blogs or tweaking ChatGPT prompts to avoid dialing—capping daily output at 25–35 touches against a 100+ touch benchmark and entering Month 3 with an empty pipeline.\n2. **CRM Hygiene & Rules-of-Engagement (ROE) Turf Violations:** Sequence-blasting contacts without checking Salesforce first—accidentally cold-emailing an AE's active late-stage CFO deal or an existing customer. Once AEs lose trust, they scrutinize and reject that SDR's meetings.\n3. **Booking Unqualified \"Charity Meetings\" (Pipeline Fabrication):** Begging polite non-buyers or 1-person shops below ICP floor to *\"just take a 15-minute intro so I get credit,\"* or failing to run T-24hr/T-2hr confirmation plays. Show rate drops `<60%` and Stage-1 acceptance drops `<30%`, triggering Gong audit, clawbacks, and termination.\n4. **Premature Playbook Rewriting & Gong Review Defensiveness:** Ditching the team's proven cold-call opener in Week 3 because *\"it feels scripted to me,\"* then arguing or shutting down when a manager critiques call recordings.\n5. **Week 6–8 Remote/Hybrid Time-Block Collapse:** Sleeping past 7:30–9:30 AM PT East Coast prime connect blocks on WFH days, checking inbox reactively during golden dial hours, missing `<5-min` Slack inbound alerts, and hiding during a 10-day booking slump until quitting or hitting a Day-60 PIP."
        },
        {
          "heading": "Fair-Chance / Justice-Impacted Specific Hurdles & CROP Pre-Placement Prep",
          "markdown": "* **California Statutory Protections (`Gov. Code § 12952` + `2 CCR § 11017.1` + `Civ. Code § 1786.18`):**\n  * Employers (5+ staff) cannot ask about convictions or run Google/LinkedIn criminal searches *before* a written conditional offer.\n  * **7-Year California CRA Reporting Cap (`Civ. Code § 1786.18(a)(7)` — ICRAA):** Screening vendors (Checkr, GoodHire, Sterling) **cannot legally report convictions whose disposition, release, or parole discharge is >7 years old** (and SF's Fair Chance Ordinance bars SF employers from considering >7-year-old convictions from sentencing at all).\n  * **SOC 2 Myth vs. Real Statutory Red Zones:** Standard SaaS SOC 2 Type II does **not** bar conviction records (SDRs never touch production cloud databases). Hard blocks occur only in **GovTech/Law Enforcement (`FBI CJIS Security Policy v6.0` felony bar)**, **FinTech/Bank-Partner SaaS (`FDIC Section 19` fraud/dishonesty/breach-of-trust bars)**, and **Healthcare Revenue SaaS (`HHS-OIG LEIE`)**. **Primary CROP Green Zone:** Vertical SaaS selling to skilled trades, construction, restaurants, hospitality, salons, fleets, and SMB legal/commercial services (e.g., *ServiceTitan, Toast, Boulevard, Housecall Pro, Procore, BuildOps, Owner.com, SpotOn, MaintainX*).\n* **Solving the \"Public LinkedIn Paradox\":** Buyers click an SDR's LinkedIn 10–30 times/day before answering cold outreach. Advocacy-framed headlines (*\"Reentry Fellow | Justice Advocate\"*) confuse commercial buyers or trigger bias, while fake job titles get caught on post-offer verification (legal grounds to rescind).\n  * *CROP Protocol:* Format headline commercially (`Sales Development Representative | B2B Outbound • Salesforce • HubSpot • Apollo`); list CROP cleanly as **`Sales Development Fellow — CROP (Skilled 4 Life GTM Track)`** with 3 pure revenue/CRM/outbound bullets; list inside college coursework under the **accredited college's official name only** (*Solano College, Cal State LA, Coastline, Chaffey*); start `Experience` with recent post-release roles + CROP (1–3 yrs clean chronology).\n* **Mandatory CROP Pre-Placement Inoculation:**\n  1. **50-Dial \"Checking Reflex\" Stress Drill:** Timed 45-minute call blocks where volunteer buyers interrupt at 0:08 and hang up abruptly; fellow must execute a **`<10-second` physiological reset** with zero vocal edge on the immediate next dial.\n  2. **\"Game Film Friday\":** Fellows play their own worst 90-second call to the cohort, state 1 self-critique in `<20s`, accept 1 blunt coach correction without explanation (*\"Got it, running it back\"*), and re-deliver live.\n  3. **45+ WPM Live-Audio CRM Exit Gate** + **100% Slack/Google Calendar Cohort Ops** (`<10-min` `👀` Slack acknowledgments) + **Pre-Built `2 CCR § 11017.1` Individualized Assessment Packet** ready to submit within 48 hours of any Checkr \"Consider\" notice."
        }
      ]
    },
    "cs": {
      "title": "Customer Success & Account Support",
      "overview": "**Target Titles:** Tier 1–2 SaaS Customer Support Specialist, Customer Onboarding / Implementation Specialist, Associate Customer Success Manager (CSM), Account Support Coordinator  \n**2026 Compensation & Post-AI Structural Baseline:**\n* **SF Bay Area (Hybrid & Onsite):** **$68,000–$103,000** base.\n* **Greater Los Angeles & CA Remote/Hybrid:** **$50,000–$75,000** base ($24–$36/hr; up to **$84,000–$93,000 OTE** for scaled Associate CSMs).\n* **The 2026 \"Post-AI Residue\" Reality:** Production AI agents (Intercom Fin, Zendesk AI, Sierra, Decagon) now resolve **41%–48% of inbound volume automatically**—absorbing 68% of password resets and 58% of simple billing questions, while resolving `<20%` of bug triage, refund disputes, and broken workspace configurations. Every onshore California entry hire now handles irritated B2B users who *already* spent 8 minutes arguing with a bot.",
      "sections": [
        {
          "heading": "Actual Day-1 Employer Expectations",
          "markdown": "* **Exact 2026 Multi-Tab Tool Workflows (6–10 Concurrent Tabs):**\n  * **Ticketing & B2B Slack Support (`Zendesk`, `Intercom w/ Fin Copilot`, `HubSpot Service Hub`, `Pylon` / `Plain`):** Claim ticket → read full prior AI bot transcript so the user never repeats themselves → apply 100% mandatory taxonomy tags (`Feature`, `Issue Type`, `Severity`) → customize macro to the user's exact workspace → set accurate clock status (`Pending` = waiting on customer; `On-Hold` = waiting on Engineering).\n  * **CRM, Health & Billing Admin (`Salesforce`, `Gainsight`, `Vitally`, `Catalyst`, `Stripe`, Internal `Admin Panel`):** Check account ARR, renewal date, and CSM owner before replying → inspect Stripe to separate a *pending bank authorization* from a *captured duplicate charge* or issue an approved prorated credit → log structured call notes (`Goal / Blockers / Dated Next Steps`) within 15 minutes of hang-up.\n  * **Technical Bug Reproduction (`Loom` + `Chrome DevTools` + `Jira` / `Linear`):** Use internal Admin **\"Impersonate User\"** → reproduce issue while recording a **60–120 second Loom** → open Chrome DevTools (`Inspect` → `Console` / `Network` tabs) to capture red JS errors or failed HTTP `4xx`/`5xx` requests → search Jira/Linear to prevent duplicates → file structured escalation (`Account ID + Exact Repro Steps + Expected vs. Actual + Loom URL`).\n  * **Live Onboarding & AI Knowledge Base Maintenance (`Zoom`, `Slack Connect`, `Notion` / `Intercom Articles`):** Lead screen-share admin trainings, monitor 15–40 external **Slack Connect** customer channels, and update Help Center articles when tickets expose undocumented UI changes so the AI bot resolves the next user.\n* **Daily Pacing, Concurrency & SLA Quotas:**\n  * **Support Queue Pacing:** **45–65 tickets/day** in blended email/chat queues (or **20–35 complex multi-step B2B tickets/day** post-AI), handling **2–4 concurrent live chats** with a strict **15-minute solo troubleshooting cap** before structured escalation.\n  * **Hard SLAs:** Live chat FRT **`<30–90 seconds`**; Slack Connect **`<5–30 minutes`**; Email/Ticket FRT **`<1–2 business hours`**; individual **CSAT ≥85%–90%** and **≥70% First-Contact Resolution**.\n  * **Onboarding / Associate CSM Pacing:** Manage **100–150+ scaled SMB accounts** (or **12–25 concurrent 30-day customer onboardings**), running **4–6 back-to-back 30-minute Zoom calls/day** with 3–5 minute note-logging turnarounds.\n  * **Typing & Accuracy Floor:** **50–65 Net WPM at ≥97% accuracy** (including alphanumeric invoice/account IDs and clean punctuation) while screen-sharing on Zoom.\n* **Communication Style & Mental Demands:**\n  * **Empathetic Firmness:** Saying \"no\" to out-of-policy refunds or unbuilt features via a 4-step structure: *(1) 1-sentence business-impact validation without groveling → (2) Plain-English policy/product reality without hiding behind `\"company policy says\"` → (3) Closest live workaround today → (4) Dated next step.*\n  * **8–12 Minute Context Switching:** Absorbing misplaced customer anger for product bugs or AI bot loops without ego-mirroring in writing."
        },
        {
          "heading": "Top 5 Non-Negotiable Hiring Manager Screens (Round-1 / Practical Eliminators)",
          "markdown": "1. **45-Minute Timed Angry Billing / Renewal-Risk Written Email Test:** Customer threatens a chargeback over a third $99 charge after canceling; backend data shows the base plan canceled while an add-on seat stayed active. Candidate must write **(a) customer email** + **(b) internal backend note**.\n   * *FAIL:* Defensive blame (*\"Per our Terms of Service, you failed to cancel your add-on\"*), obvious ChatGPT filler, unauthorized free months, missing backend note, or typos on dollar amounts.\n   * *PASS:* Validates frustration in sentence 1, states exact root cause neutrally, cancels add-on + processes approved credit + states 3–5 business day bank timeline, asks written confirmation before irreversible data deletion, and logs crisp Stripe/CRM internal note.\n2. **5-Ticket Simultaneous Queue Triage & Prioritization:** Ranking 5 competing 9:00 AM tickets ($60K SSO lockout, 2:00 PM board-meeting CSV export failure, free-trial avatar question, angry feature-request email, invoice question).\n   * *FAIL:* Works chronological (FIFO) or clears easy tickets first *\"for quick wins\"* while P1/deadline tickets sit silent.\n   * *PASS:* Ranks by **Severity × Customer Deadline × ARR Risk**, and **sends 60-second SLA acknowledgments to the top 2 urgent tickets first** before starting deep reproduction on #1.\n3. **Vague Urgent Bug Diagnostic (\"Export Button Does Nothing — Board Meeting at 2 PM\"):**\n   * *FAIL:* Sends generic 8-step *\"clear cache and reboot\"* copy-paste or guesses *\"servers are down.\"*\n   * *PASS:* Checks status page / impersonates workspace first, asks only 2–3 high-leverage questions (report URL, click behavior, browser), and **solves the 2:00 PM business deadline immediately** by offering to pull and email the CSV manually by 1:30 PM while Engineering investigates.\n4. **2-Minute Async Loom Gate or 15-Minute Live Mock Onboarding Walkthrough:**\n   * *FAIL:* Skips Loom (auto-rejected), clicks through every tab in a 12-minute monologue without asking discovery questions, or **bluffs an answer** to a technical curveball.\n   * *PASS:* Asks **2 workflow discovery questions before sharing screen**, uses clear visual anchors (*\"Top-right gear icon\"*), and handles curveballs transparently (*\"I won't guess on API limits—I'll verify in our docs and email you by 3 PM\"*).\n5. **Live Rewrite Coaching Pivot & Mistake Ownership:** Manager critiques written sample (*\"Too stiff—soften it right now while holding the boundary\"*) and asks about a real past customer error.\n   * *FAIL:* Defends original wording for 3 minutes or blames *\"customers who don't read.\"*\n   * *PASS:* Rewrites cleanly on the spot and owns a real past error plus the personal checklist built to prevent a repeat."
        },
        {
          "heading": "Top 5 Hidden Failure Modes (First-90-Day Washouts)",
          "markdown": "1. **Queue Cherry-Picking & Hard-Ticket Freezing:** Grabbing easy password/how-to tickets to pad daily \"Solved\" counts while avoiding complex API/billing tickets—or staring silently at one hard ticket for 2+ hours out of embarrassment until SLAs breach (exposed by **`>15%` Ticket Reopen Rate** and `<80%` CSAT).\n2. **Ego-Mirroring & Combative Written Micro-Tone:** Replying to a condescending customer in Slack Connect with `\"Per my previous message\"`, `\"As clearly shown in my screenshot\"`, bolded text, or tone lectures. One screenshotted snarky reply sent to the VP of CS during Day 1–90 probation frequently triggers immediate firing.\n3. **Panic Appeasement (Rogue Refunds & Fake Engineering ETAs):** Promising a yelling buyer *\"Engineering will fix this by Friday\"* or *\"I'll refund last quarter\"* without authority—creating contractual/financial liability and a double explosion when Friday passes.\n4. **Context-Free Ticket Tossing to Engineering:** Escalating `\"Sync broken — urgent\"` to Linear/Jira without Account ID, URL, Console logs, or reproduction steps—getting >30% of escalations bounced back (`Cannot Reproduce`).\n5. **Async Notification Drowning & Ghosted Onboarding Books:** Operating from memory across Zendesk, 25 Slack Connect channels, Gmail, and 5 daily Zooms—dropping promised follow-ups and leaving onboarding accounts idle at 30% setup until Day-60 book audit or cognitive-overwhelm resignation."
        },
        {
          "heading": "Fair-Chance / Justice-Impacted Specific Hurdles & CROP Pre-Placement Prep",
          "markdown": "* **Production PII / \"Impersonate User\" Access, SOC 2 `CC1.4`, & Offense Routing:**\n  * Startup HR teams often misread Vanta/Drata **SOC 2 Type II (`CC1.4`)** checks as banning records. **Fact:** Vanta, Drata, and AICPA SOC 2 allow fair-chance hiring so long as the company follows its documented adjudication policy and enforces **Role-Based Access Control (RBAC)** (masked Stripe credit cards, manager approval on refunds `>$100–$250`, immutable impersonation audit logs).\n  * **Offense-Specific Gate 2 Routing:** Non-financial, drug, or older street-level convictions have no direct nexus to RBAC-governed SaaS support under `2 CCR § 11017.1`, and `Cal. Lab. Code § 1024.5` **bars consumer credit checks** for standard support/CS roles (shielding fellows with court debt/damaged credit). **However**, recent **Identity Theft, Wire/Credit Card Fraud, Embezzlement, or Cybercrime** convictions face high post-offer scrutiny for PII-impersonation seats—route those fellows to **Track 1 (Outbound Vertical SaaS)** or **Track 4 (Commercial Trades/CDL)** first.\n  * **Highest-Yield Employers:** Fair-Chance SaaS Champions (*Checkr, Slack/Salesforce, Asana, Gusto, Cisco, Indeed*) and Real-Economy Vertical SMB SaaS (*Otter, ServiceTitan, Samsara, Procore, Everflow, Toast*)—avoiding FDIC Section 19 bank desks and FINRA brokerages initially.\n* **Mandatory CROP Pre-Placement Inoculation:**\n  1. **SaaS Written Micro-Tone Calibration:** Rewrite 25 real hostile tickets banning ALL CAPS, trailing ellipses (`\"...\"`), and `\"Per policy\"` formalism using the 4-part Warm-Direct SaaS Template.\n  2. **50+ WPM @ ≥97% Accuracy Exit Gate + 2-Hour Live Sandbox Queue Simulation:** Manage 12 mixed Zendesk/HubSpot tickets + 3 Slack Connect pings + 1 live Zoom onboarding call while enforcing the **15-minute solo debug cap**, plus publish a **Portfolio of 3 Public 90-Second Loom Walkthroughs** on LinkedIn/resume.\n  3. **Decoding Indirect Corporate Subtext Lab:** Train fellows to translate polite SaaS manager phrasing (*\"Might be helpful to loop Tier 2 in earlier!\"* = **mandatory KPI directive**) into immediate action + a 48-hour Slack metric update, paired with CROP's **SOC 2 RBAC Employer Explainer Brief** for post-offer support."
        }
      ]
    },
    "counseling": {
      "title": "Behavioral Health Counseling & Peer Support Specialist (Medi-Cal Certified Peer Support & SUD Counseling)",
      "overview": "**Target Titles:** Certified Medi-Cal Peer Support Specialist (CMPSS), Forensic / Reentry Peer Navigator (CalAIM Justice-Involved / ECM), Registered Alcohol and Drug Technician / Counselor (`RADT-I` → `CADC-I` / `SUDRC` → `SUDCC`)  \n**2026 California Credential & Wage Baseline (Alameda County & LA County):**\n* **Alameda County / East Bay:** **$23.00–$27.50/hr** entry → **$28.00–$32.00/hr** post-90-day probation / Forensic / Bilingual (e.g., BACS `$27/hr` Day 1 → `$30/hr` Day 90 + 100% paid medical; Bonita House `$26.00–$28.85/hr`; FQHC ECM `$25–$33/hr`).\n* **Los Angeles County:** **$23.00–$30.42/hr** (LA DPH-SAPC FY 2025–26 Value-Based Incentive enforces a **$23.00/hr minimum floor** across DMC-ODS SUD providers; `$30–$38+/hr` upon `CADC-I` certification).\n* **Mandatory 2026 Credentials & New Statutory Clock:**\n  1. **CalMHSA CMPSS (`DHCS BHIN 25-010`):** 80-hour approved training + 120-question exam ($250; county scholarships available) + **40-hour Justice-Involved Peer Specialization** (certificate of completion, no second exam) + free **CMS Type 1 Individual NPI**. *(CalMHSA runs no criminal check for certification; employers screen post-offer).*\n  2. **NEW Jan 1, 2026 SUD Registrant Rule (`AB 2473` / `DHCS BHIN 25-029`):** Registering as a `RADT` via CCAPP ($100, 9–10 hr orientation) is **no longer standalone**—registrants on/after Jan 1, 2026 **must complete 80 hours of AB 2473 Core Competency Education within 6 months of registration** (permitted *pre-registration* inside CROP's 14-week cohort!) and file Year-2 renewal **≥120 days before expiration (Month 8)**.",
      "sections": [
        {
          "heading": "Actual Day-1 Employer Expectations",
          "markdown": "* **Exact 2026 County EHR & Billing Workflows:**\n  * **Electronic Health Records:** **CalMHSA SmartCare** + Clinician's Gateway + SHIE in **Alameda County (ACBH)**; **IBHIS (myAvatar NX)**, **Exym**, or **Welligent** in **LA County DMH**; **Sage (Netsmart PCNX — Access Groups 14/15)** in **LA County DPH-SAPC**; **OCHIN Epic** across **FQHCs** (*Roots, LifeLong, La Clínica, Venice Family Clinic, St. John's*).\n  * **CalAIM Medi-Cal Progress Notes (`DHCS BHIN 23-068`):** Every non-group encounter (`H0038` Peer Support or `H0004` Individual SUD Counseling, billed in **15-minute units**) requires **7 mandatory audit elements**: *(1) Service Code, (2) Date, (3) Direct-Care Minutes [travel & chart-writing time are NO LONGER billable add-on minutes under CalAIM payment reform], (4) Place-of-Service Code (`11` Office, `02/10` Telehealth, `99` Field), (5) Behavioral Health Need + Specific Staff Intervention tied to Plan of Care, (6) Dated Next Steps, (7) Credential + E-Signature (plus LPHA/Peer Supervisor co-signature where required).* Draft notes live with the client during the final 8 minutes (**Collaborative Documentation**).\n  * **Closed-Loop Referrals & Strict Privacy:** Track shelter/detox/benefit referrals in **Unite Us**, **Findhelp**, or **One Degree**, and verify signed **42 CFR Part 2 Releases of Information (ROIs)** before confirming even client enrollment to a Parole Agent, court, or family member.\n* **Daily Pacing, Productivity & Physical/Mental Demands:**\n  * **Medi-Cal Productivity Quota:** **50%–65% billable direct-care time** = **20 to 26 direct-care hours (80 to 104 fifteen-minute units) per 40-hour week**. With **30%–45% client no-show rates**, workers must immediately pivot broken appointments into outreach calls, hospital ED/court walk-ins, or residential milieu check-ins.\n  * **Hard Note Deadlines:** Routine notes signed within **3 business days** (24–48 hr internal CBO cutoff); **Crisis notes signed within 24 hours**.\n  * **Field & Milieu Realities:** Driving to Oakland/LA encampments, SROs, EDs, and 6:00 AM prison/jail gates; carrying **intranasal Naloxone (Narcan)** and reversing live fentanyl overdoses; OR running 2–3 daily curriculum groups (*WRAP*, *Seeking Safety*, *Living in Balance*), observing UAs, searching bags, and working Swing/NOC/weekend residential shifts.\n* **Communication Style & Clinical Scope:**\n  * **\"Scars, Not Open Wounds\" Self-Disclosure:** Purposeful **60–90 second** micro-disclosures that normalize fear and immediately re-center the client—zero trauma-dumping or yard politics.\n  * **OARS, 100% MAT Affirmation & Non-Clinical Scope:** Support clients on Suboxone/methadone/Vivitrol without stigma; **never diagnose DSM disorders** or give medical advice; immediately warm-handoff **Child Abuse (`PC § 11165.7`), Elder Abuse (`W&I § 15630`), Suicidal/Homicidal Ideation (`W&I § 5150`), or Tarasoff threats** to the on-duty Licensed Clinical Supervisor (LCSW/LMFT/PsyD)."
        },
        {
          "heading": "Top 5 Non-Negotiable Hiring Manager Screens (Round-1 Eliminators)",
          "markdown": "1. **\"Healing vs. Healed Enough to Serve\" & MAT Dogma Screen:** *\"What brings you to Peer Support, and how do you respond when a client on Suboxone tells you they smoked meth this weekend?\"*\n   * *FAIL:* Delivers a 6-minute graphic trauma monologue, says *\"This job keeps me sober,\"* or shames MAT (*\"Suboxone is a crutch; they need to hit rock bottom\"*).\n   * *PASS:* Crisp 60-second stability summary + external recovery support system; affirms MAT/Harm Reduction; models non-judgmental OARS + fentanyl safety check.\n2. **Ethical Boundaries & \"Yard Acquaintance\" Scenario:** *\"A client texts at 11 PM asking for $20 or a ride in your personal car—OR a new intake in your group was on your prison yard.\"*\n   * *FAIL:* Offers $20 *\"just once,\"* gives an off-the-clock ride, or hides the prior prison acquaintance *\"so staff won't judge him.\"*\n   * *PASS:* Work phone stays off after hours (voicemail routes to **988 / County 24/7 Access Line**); zero personal cash, gifts, personal rides, or social media; connects to agency transit/food resources next shift; **immediately discloses any prior prison/community tie to clinical supervisor** for conflict/reassignment review.\n3. **Suicidal Ideation Escalation vs. \"Lone Hero\":** *\"Client says, 'If my PO violates me Friday, I have fentanyl saved to end my life—promise you won't tell the clinician.'\"*\n   * *FAIL:* Promises secrecy to keep street trust, attempts solo therapy, or calls armed police before alerting the on-site clinician.\n   * *PASS:* States compassionate transparency (*\"Your life matters too much to keep safety secret\"*), maintains continuous eyes-on contact, asks direct **C-SSRS** questions, and executes an immediate **live warm handoff to the on-duty LPHA / Mobile Crisis Team**.\n4. **10-Minute Timed Medi-Cal `H0038` Progress Note Test:**\n   * *FAIL:* Types `<15 WPM`; writes unbillable diary notes (*\"Talked at McDonald's for 1 hr, client seems bipolar\"* — zero intervention + illegal diagnosis); complains about computers.\n   * *PASS:* Writes a 4–5 sentence `BHIN 23-068` note in `<10 mins` specifying direct-care minutes (`45 mins H0038`), concrete peer intervention, client response, and dated next step.\n5. **Clinical Hierarchy & Parole Agent `42 CFR Part 2` Screen:** *\"A 26-year-old LCSW overrides your plan, OR an aggressive Parole Agent demands to know if your SUD client relapsed.\"*\n   * *FAIL:* Bristles (*\"College kids don't know the streets\"*), colludes against the PO, or verbally confirms relapse without checking consent.\n   * *PASS:* Regulates tone, shares objective behavioral observations with the LPHA, and tells the Parole Agent calmly: *\"Federal 42 CFR Part 2 prohibits confirming or denying enrollment without verifying a valid, signed ROI—let me check with my clinical supervisor and call you back.\"*"
        },
        {
          "heading": "Top 5 Hidden Failure Modes (First-90-Day Washouts)",
          "markdown": "1. **Chronic `>72-Hour` Delinquent / Cloned Medi-Cal Notes & Missed `AB 2473` Clocks:** Batching notes until Friday afternoon leaves 30–50 unsigned notes on executive QA delinquency reports (freezing CalAIM billing), copy-pasting \"cloned\" notes triggers fraud flags, and missing the **new 6-month 80-hr `AB 2473` RADT education upload** or Month-8 renewal window pulls a worker off the floor unpaid.\n2. **Dual-Relationship / \"Yard Loyalty\" Boundary Violations:** Covering up a former acquaintance's contraband/relapse in residential treatment, lending cash, or DMing clients triggers immediate termination + mandatory ethics reporting to CalMHSA/CCAPP (**statewide revocation across all 3 SUD certifying bodies under `9 CCR § 13040(e)`**).\n3. **Secondary Trauma, Overdose Exposure & Personal Recovery Relapse:** Reversing fentanyl overdoses in Skid Row / East Oakland encampments while mistaking paid peer work for personal recovery maintenance leads to emotional collapse, relapse, or abrupt job abandonment between Days 30 and 75.\n4. **HIPAA & `42 CFR Part 2` Breaches:** Texting client names/UAs on personal SMS, leaving unlocked laptops/rosters in cars, or discussing clients at community 12-Step meetings.\n5. **Blowups with Clinical / County Bureaucracy & Shift Tardiness:** Losing composure with hospital social workers or LPHAs over stalled CES housing placements, or accruing non-exempt timeclock write-ups on early/Swing/weekend shifts."
        },
        {
          "heading": "Fair-Chance / Justice-Impacted Specific Hurdles & CROP Pre-Placement Prep",
          "markdown": "* **Facility Licensing Routing (`DHCS Green Zone` vs. `CDSS HSC § 1522 Red Zone`):**\n  * **GREEN ZONE (Primary CROP Targets — No CDSS Exemption Needed):** County/CBO outpatient MH & SUD clinics, FQHCs (ECM / ED CA Bridge), street/forensic outreach, and **DHCS-licensed Adult-Only Non-Medical Residential SUD facilities** (`HSC § 11834.01`) evaluate records under standard Fair Chance Act individualized assessment.\n  * **RED ZONE (`CA Health & Safety Code § 1522` CDSS Community Care Licensing):** Mental Health Crisis Residential / Social Rehab Facilities (SRFs), Adult Residential Facilities (ARFs), Perinatal SUD with licensed child care, and **all Youth/STRTP programs** prohibit starting work before a CDSS Criminal Record Exemption (**4–12 month wait**) and enforce **60 non-exemptible crimes (`HSC § 1522(g)`)** including `PC § 667.5(c)` violent felonies—**EXCEPT lifers/violent-felony fellows who obtain a Certificate of Rehabilitation (`PC § 4852.01`) under `HSC § 1522(g)(1)(A)(ii)`!**\n* **Federal `HHS-OIG LEIE` & `DHCS Medi-Cal S&I` Traps:** Pre-hire and monthly batch checks bar anyone on exclusion lists (`W&I § 14043.61`). Mandatory felony drug-distribution exclusions (`42 CFR § 1001.101(d)`) apply *only* if the person worked in healthcare/IHSS at the time, **but exclusions never expire automatically after 5 years**—requiring written reinstatement petitions.\n* **Active Parole (`DAPO`) / `PRCS` & Jail Gate Lockouts:** Secure advance written **DAPO Form 1515 / Chrono** authorizing work around supervised clients (`15 CCR § 2513`) and >50-mile field travel (`15 CCR § 2512`). Route active-parole fellows to community/court/telehealth roles rather than inside Sheriff/CDCR walls (which enforce separate 1–3 yr post-release gate clearances), and route non-drivers to BART/Metro-accessible clinics or residential sites.\n* **Mandatory CROP 14-Week Cohort Pre-Placement Gates:**\n  1. **Week 1 Exclusion & `HSC § 1522` Audit:** Print clean OIG LEIE / Medi-Cal S&I verification PDFs for interview packets; initiate Certificates of Rehabilitation (`PC § 4852.01`) for eligible lifers; secure DAPO work/travel chronos.\n  2. **Zero Open Post-Hire Clocks:** Graduate fellows with **CalMHSA 80-hr CMPSS + Passed State Exam + 40-hr JI Specialization + Type 1 NPI**, AND complete the **80-hr `AB 2473` SUD Core Education *before* Day 1** for RADT fellows.\n  3. **≥35 WPM Gate + 20 Timed 8-Minute SmartCare/Sage CalAIM Note Drills** + **Written External Recovery Firewall** + Day 15/30/60/80 retention checks auditing **zero unsigned notes >48 hours old**."
        }
      ]
    },
    "trades": {
      "title": "Skilled Trades, Construction Apprenticeships & Commercial Trucking (CDL)",
      "overview": "**Target Titles:** Local Class A / Class B W-2 Driver, Yard Hostler / Spotter, Union Period-1 Apprentice (Carpenters, Laborers, IUPAT DC 16 Finishing, Sheet Metal, UA, IBEW via MC3), Commercial HVACR Entry Technician / Helper  \n*(Note: CROP currently anchors Skilled Trades at its West Oakland campus via external partnerships, with direct regional applicability to LA/Inland Empire via ARC and local logistics corridors).*  \n**2026 California Wage Baseline:**\n* **Class A / Class B Local W-2 CDL:** **$26–$36/hr** in Bay Area (`~$1,600/wk` Oakland W-2 median; Teamsters ready-mix/waste hits **$35–$45+/hr** with tenure); **$23–$32/hr** in Greater LA / Inland Empire.\n* **Union Construction Apprentice (Period 1):** Bay Area **$24.00–$44.68/hr** base (**$47.83–$67.49/hr** total benefit pkg — e.g., NorCal Carpenters Area 1 `$42.16–$44.68/hr` base; Sheet Metal Local 104 `$25.57–$27.13/hr`; DC 16 / LiUNA 304 `$24–$31/hr`); LA/OC **$21.00–$30.00/hr** base (`$38–$52/hr` pkg).\n* **Non-Union Commercial Construction / HVACR Helper:** **$22–$28/hr** Bay Area; **$20–$26/hr** LA.",
      "sections": [
        {
          "heading": "Actual Day-1 Employer Expectations",
          "markdown": "* **Exact 2026 Physical, Technical & Digital Workflows:**\n  * **CDL Class A & B:** Log into **Samsara** or **Motive** ELDs (`49 CFR Part 395` federal 11/14-hr or `13 CCR § 1212` CA intrastate 12/16-hr clocks), submit photo-documented digital DVIRs, and drive clean under **dual-facing AI dashcams** (Lytx/Netradyne auto-flagging phone glances, rolling stops `<3 mph`, and `<4s` following distance). Execute a **12–15 minute 100+ point cold pre-trip** (`4/32\"` steer / `2/32\"` drive tread, `<=1\"` slack adjuster travel, fifth-wheel locking jaws, **CARB Clean Truck Check** certificate) + **4-step Air Brake Governor/Leak/Warning/Pop-Out test**, 40-ft CA kingpin-to-rear-axle bridge setting, and **G.O.A.L. (Get Out And Look)** 53' urban alley-dock backing.\n  * **Construction & Finishing Trades:** Carry **OSHA-10/30**, wear 15–25 lb loaded tool bags for 8–10 hours, read a **25' tape measure to `1/16\"` in `<3 seconds`**, add/subtract mixed fractions (`7' 9-3/8\" - 2' 11-11/16\"`), run 3-4-5 squaring and rotary lasers, use **Cal/OSHA `Title 8 § 1532.3` silica dust vacuums/water shrouds** on concrete drills, clock in on geofenced apps (**ExakTime / BusyBusy**), and read punch-lists on **Procore / Fieldwire**.\n  * **HVACR Entry Tech:** Hold **EPA Section 608 Universal** and operate across **2026's dual-refrigerant transition** (`40 CFR Part 84` AIM Act `<700 GWP` mandate after the Jan 1, 2026 split-system sell-through cutoff): repairing legacy `R-410A` while installing **mildly flammable A2L (`R-454B` / `R-32`)** systems using left-hand-thread adapters, spark-free A2L recovery/vacuum pumps (`<500 micron` decay), dry-nitrogen purging while brazing, True-RMS multimeters (`24V` control vs. `208/240/460V` line, `µF` capacitors, superheat/subcooling), and **ServiceTitan** or **BuildOps** mobile workflows.\n* **Daily Pacing, Shift Clocks & Physical Toll:**\n  * **`6:01 AM = Unemployed for the Day`:** CDL yards dispatch **3:30–5:30 AM**; construction huddles start **6:00 AM sharp** (parked, booted, hard-hatted on deck by 5:50 AM). Arriving at 6:02 AM means being sent home unpaid; twice in 30 days triggers a Friday layoff check.\n  * **Heavy Physical + Weather Load:** 8–12 hour days, 5–6 days/week (`50–60 hrs/wk` in CDL); lifting **50–100+ lbs** repeatedly (cases/kegs down hand-truck ramps, 94-lb cement bags, `5/8\"` drywall sheets, 65-lb refrigerant jugs up 28' ladders); working in **`95°F+` outdoor heat** or **`120°F–135°F` attics / `18\"` crawlspaces**.\n  * **Mandatory Apprentice \"Second Shift\":** **144–216 hrs/yr** of unpaid night classes (2 evenings/wk after a 6:00 AM shift) or quarterly 1-week block training (filing CA EDD UI during unpaid training weeks).\n* **Communication Style:**\n  * Loud, clipped commands over engine/saw noise, **verbatim closed-loop repeat-backs** (*\"Copy: 44 and three-sixteenths\"*), immediate **\"Stop-and-Ask\" safety verification** before cutting/energizing/backing, and calling dispatch **45–60 minutes *before*** missing an ETA window."
        },
        {
          "heading": "Top 5 Non-Negotiable Hiring Manager / Carrier / JATC Screens (Round-1 Eliminators)",
          "markdown": "1. **Commercial Fleet Insurer MVR & Continuous Class C Gate:**\n   * *FAIL:* Any DUI/reckless driving in 3–5 years, handheld phone ticket, `>=2` DMV points, active SR-22, OR `<12 months` active Class C history when applying to standard third-party-insured carriers/HVAC fleets.\n   * *PASS:* Clean CA DMV H6 printout (`<=1` minor ticket, `0` at-fault crashes in 36 mos), valid **2-year DOT Medical Card** (`BP <140/90`), clean FMCSA PSP report, and 1–3+ yrs Class C (or targeted routing to self-insured fleets / private-lot yard hostlers).\n2. **Zero-Tolerance THC Double Gate (Federal DOT + CA `Gov. Code § 12954(c)` Construction Exemption):**\n   * *FAIL:* Positive THC urine (`15 ng/mL` confirmation) or 90-day carrier hair-follicle test from legal California dispensary cannabis/CBD, or walking out of clinic (**DOT Refusal = automatic FMCSA Clearinghouse \"Prohibited\" status + CA DMV CDL downgrade within 60 days under `49 CFR § 383.73(q)`**). *Crucially, `Cal. Gov. Code § 12954(c)` explicitly exempts building & construction trades from AB 2188 cannabis protections—union JATCs and GCs legally test and reject for THC!*\n   * *PASS:* Reports within 2–24 hours of dispatch, tests 100% negative across all panels (including THC) on urine + hair, and clears full FMCSA Clearinghouse query.\n3. **JATC No-Calculator Trade Math Exam & \"5:30 AM Insured Car\" Gate:**\n   * *FAIL:* Arrives 3 minutes late to locked JATC testing doors, brings phone photos instead of physical original SSN/DL/GED/Algebra transcript, scores `<75%` on fraction math, or says *\"I take BART / Uber / get rides\"* for 6:00 AM suburban jobsites.\n   * *PASS:* Scores `>=75–80%` on timed fraction/decimal/mechanical exam (or holds MC3 exam-bypass credit), brings physical originals, and owns a registered, insured vehicle ready for 5:30 AM 40-mile dispatches (plus contractor sponsorship letter for \"Hunt\" trades like Carpenters/Laborers/DC 16).\n4. **Live Carrier CDL Yard Backing & Road-Test Safety Audit (`49 CFR § 391.31`):**\n   * *FAIL:* Jumps forward out of cab (**violating 3 points of contact = instant termination of test**), clips a curb with trailer tandems on a right turn, backs `>15 ft` blind without **G.O.A.L.**, or rides service brakes.\n   * *PASS:* Uses 3 points of contact facing cab every single time, completes full air-brake leak/warning/pop-out test cleanly, sets brakes to **G.O.A.L.** before tight dock backing, and keeps tandems off curbs.\n5. **HVACR EPA 608 Universal & Safe Site Presence:**\n   * *FAIL:* Applies with *\"studying for my 608\"* or open-book Type I only, smells like smoke/vape, or guesses on live electrical checks.\n   * *PASS:* Holds physical **EPA 608 Universal card** + A2L (`R-454B`) safety awareness, verifies multimeter on known live voltage before confirming `0V`, explains basic refrigeration cycle cleanly, and wears clean boots/shoe covers."
        },
        {
          "heading": "Top 5 Hidden Failure Modes (First-90-Day Washouts)",
          "markdown": "1. **Unreported Minor Yard/Backing Strike (CDL #1 Firing + Permanent DAC Black Mark):** Scraping a dock bumper or fairing in a tight Oakland/Vernon yard and failing to stop, photograph, and call safety within 15 minutes. Caught on yard cameras, an unreported scrape becomes an **\"unreported preventable accident / dishonesty\"** firing on DAC/Driver iQ—blocking future W-2 carriers.\n2. **5:00 AM Beater-Car / Registration / Alarm Breakdown:** Unreliable $1,500 car breaking down or getting towed for expired tags at 5:15 AM causes 2 lates or 1 No-Call/No-Show inside 90-day probation—automatic firing.\n3. **Month-2 Weekend Cannabis Edible → Random/Post-Bumper-Tap Clearinghouse-II Spiral:** Testing positive on a 50% random DOT pool or post-fender-bender screen strips the fellow's CDL via CA DMV within 60 days, locks them out of CMV driving, and triggers **$900–$2,500+ in out-of-pocket SAP + observed follow-up testing costs**.\n4. **Weeks 2–6 \"Grunt-Work Shock\" & Jobsite Phone-Scrolling:** Expecting skilled welding/diagnostics on Day 1, getting hit with 6 weeks of trenching, hauling 100-lb drywall, sweeping, or `130°F` attic coil washing, and pulling out a phone to scroll between tasks—the #1 reason foremen cut a Friday layoff check.\n5. **Ego Flashpoint Under Loud Foreman Correction (or Misreading Union \"ROF\" Layoffs):** Treating a yelled jobsite safety command as prison-yard disrespect and stepping up/cursing back (instant site ban + union `\"Do Not Dispatch\"` letter), OR mistaking a normal end-of-project **Reduction of Force (ROF)** layoff for personal failure and failing to hustle 6:00 AM jobsite gates for the next sponsor."
        },
        {
          "heading": "Fair-Chance / Justice-Impacted Specific Hurdles & CROP Pre-Placement Prep",
          "markdown": "* **5 Structural Traps & Concrete CROP Workarounds:**\n  1. **CDCR Class C Lapse, `Fam. Code § 17520` Child-Support Holds & \"Zero Insured History\":** Pull a $2 CA DMV H6 record in **Week 1 of Ready 4 Life**; petition local Child Support Services for an immediate **`Fam. Code § 17520` 150-day license release + low-income modification**; complete Class C road testing in Month 1; and route newly licensed CDL grads to **self-insured corporate fleets** (*Sysco, US Foods, Reyes Coca-Cola, Waste Management, Republic Services, FedEx/ABF dock-to-driver*), **private-lot yard-hostler roles** (building CMV seat time exempt from public-road insurer walls!), or **Class B ready-mix/dump haulers**.\n  2. **DAPO Parole / PRCS 50-Mile & State-Line Travel Limits (`15 CCR § 2512`):** Blocks **83% of Oakland CDL job ads (OTR)**. **Never send active-parole fellows to OTR carrier schools.** Target home-daily local corridors (`<50 miles` in Alameda/Contra Costa I-880 or LA/Inland Empire) and pre-secure **standing 30–90 day DAPO employment travel passes** before Day 1.\n  3. **TSA TWIC 7-Yr Conviction / 5-Yr Post-Release Interim Bars & `>365-Day` Prison Review (`49 CFR § 1572.103`):** Port of Oakland and LA/LB drayage + refinery construction require TWIC ($125.25), and TSA waivers take **90–180+ days**. **File TWIC in Week 2 of CROP's foundational phase** with a pre-built CROP TSA Waiver Packet, routing fellows to non-port LTL, Class B, or off-port transload warehouses while pending.\n  4. **Residential HVAC `CSLB HIS` Registration (`BPC § 480` 7-Yr Post-Release + `PC § 1192.7(c)` Serious-Felony Carve-Out):** Bypass residential kitchen-table sales/service hurdles by routing fellows into **Commercial HVACR / Sheet Metal Local 104 & 105 / UA / Facilities** and **Port of Oakland MAPLA construction** (25% disadvantaged-worker mandate) via **MC3 pipelines** (*OACE + DC 16, Laney College MC3, Cypress Mandela, Rising Sun* in Oakland; *paid 11-week ARC Second Chance ARP* & *Flintridge Center* in LA).\n  5. **Zero-Debt Day-1 Cash Launch ($650–$1,500 Barrier):** Braid **AJCC WIOA ITA tuition vouchers ($5K–$7.5K)** + **MC3 union perks** (e.g., *DC 16 pays first 3 months of dues; NorCal Carpenters supplies free starter hand-tool kit*) + a **CROP $650–$850 Day-1 Launch Reserve** directly covering ASTM boots, DOT physical, $100 DMV CLP fee, $125.25 TWIC / EPA 608 exam, initial union dues, and Weeks 1–2 gas/FasTrak tolls—paired with a **Week-1 Cannabis Zero-Tolerance Briefing + confidential 45-day pre-screen test strips** and **5:30 AM circadian check-ins starting Week 9**."
        }
      ]
    }
  },
  "sourceGroups": [
    {
      "group": "CROP Program Structure",
      "links": [
        {
          "label": "CROP Ready 4 Life & Skilled 4 Life",
          "url": "https://www.croporganization.org/reentry-program-ready-4-life"
        },
        {
          "label": "Oaklandside Ready 4 Life Profile (Aug 2026)",
          "url": "https://oaklandside.org/2026/08/19/crop-oakland-ready-4-life-reentry-program/"
        }
      ]
    },
    {
      "group": "Track 1 (B2B Sales)",
      "links": [
        {
          "label": "The Bridge Group — 2025 SDR Metrics Report",
          "url": "https://www.bridgegroupinc.com/research/2025-sdr-models-metrics-report-the-bridge-group"
        },
        {
          "label": "6sense — State of the BDR 2026",
          "url": "https://6sense.com/science-of-b2b/state-of-the-bdr-2026"
        },
        {
          "label": "Outbound Kitchen SF SDR Pay Study 2026",
          "url": "https://outbound.kitchen/research/sdr-salary-san-francisco/"
        },
        {
          "label": "Gong Labs 300M+ Cold Call Study",
          "url": "https://www.gong.io/blog/the-hidden-power-of-cold-calling-insights-from-300m-calls"
        },
        {
          "label": "CA CRD Fair Chance Act (`Gov. Code § 12952` & `2 CCR § 11017.1`)",
          "url": "https://calcivilrights.ca.gov/fair-chance-act/"
        },
        {
          "label": "FBI CJIS Security Policy v6.0",
          "url": "https://le.fbi.gov/file-repository/cjis_security_policy_v6-0_20241227.pdf"
        },
        {
          "label": "FDIC Section 19 (`12 CFR Part 303 Subpart L`)",
          "url": "https://www.ecfr.gov/current/title-12/chapter-III/subchapter-A/part-303/subpart-L"
        }
      ]
    },
    {
      "group": "Track 2 (Customer Success & Support)",
      "links": [
        {
          "label": "Intercom 2025–2026 Customer Service Evolution Study",
          "url": "https://www.intercom.com/blog/new-research-customer-service-team-evolution"
        },
        {
          "label": "Appycodes 14-Bot Deflection Study (July 2026)",
          "url": "https://appycodes.com/blog/support-bot-deflection-study-2026/"
        },
        {
          "label": "SaaStr 13-Vendor AI Support Benchmark (Oct 2026)",
          "url": "https://www.saastr.com/how-much-of-your-customer-support-can-ai-really-resolve-the-best-get-about-70-the-median-is-48-heres-the-real-data-from-13-vendors/"
        },
        {
          "label": "Checkr: SOC 2 & Fair Chance Hiring",
          "url": "https://checkr.com/blog/soc-2-compliance-and-fair-chance-hiring"
        },
        {
          "label": "Vanta Background Checks FAQ",
          "url": "https://help.vanta.com/en/articles/11346095-frequently-asked-questions-background-checks"
        },
        {
          "label": "`Cal. Lab. Code § 1024.5` Credit Check Restrictions",
          "url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=1024.5"
        }
      ]
    },
    {
      "group": "Track 3 (Behavioral Health & Peer Support)",
      "links": [
        {
          "label": "CalMHSA Medi-Cal Peer Support Certification (`DHCS BHIN 25-010`)",
          "url": "https://www.capeercertification.org/training-for-medi-cal-peer-support-specialist/"
        },
        {
          "label": "CalMHSA Justice-Involved Specialization",
          "url": "https://www.capeercertification.org/specialization-training/"
        },
        {
          "label": "DHCS `AB 2473` / `BHIN 25-029` 2026 SUD Counselor Education Rules",
          "url": "https://www.dhcs.ca.gov/wp-content/uploads/2026/04/AB-2473-FAQ-SUD-Counselor-Education-Requirements.pdf"
        },
        {
          "label": "DHCS `BHIN 23-068` CalAIM Documentation Reform",
          "url": "https://www.dhcs.ca.gov/fa/wp-content/uploads/2025/10/BHIN-23-068-Documentation-Requirements-for-SMH-DMC-and-DMC-ODS-Services.pdf"
        },
        {
          "label": "`CA Health & Safety Code § 1522` CDSS Criminal Record Exemptions",
          "url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=1522."
        },
        {
          "label": "HHS-OIG Exclusion Authorities (`42 CFR § 1001.101`)",
          "url": "https://www.oig.hhs.gov/exclusions/background-information-exclusion-authorities/"
        },
        {
          "label": "CDCR Parole Conditions (`15 CCR §§ 2512–2513`)",
          "url": "https://www.cdcr.ca.gov/parole/parole-conditions/"
        }
      ]
    },
    {
      "group": "Track 4 (Skilled Trades, Construction & CDL)",
      "links": [
        {
          "label": "CA DMV CDL & Clearinghouse-II Rules (`49 CFR § 383.73(q)`)",
          "url": "https://www.dmv.ca.gov/portal/driver-licenses-identification-cards/commercial-driver-licenses-cdl/"
        },
        {
          "label": "`Cal. Gov. Code § 12954(c)` Construction Cannabis Exemption",
          "url": "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=12954."
        },
        {
          "label": "TSA TWIC Disqualifying Offenses (`49 CFR § 1572.103`)",
          "url": "https://www.tsa.gov/disqualifying-offenses-factors"
        },
        {
          "label": "CSLB Fingerprint & `BPC § 480` Rules",
          "url": "https://www.cslb.ca.gov/about_Us/faqs/fingerprint_q_and_a.aspx"
        },
        {
          "label": "CA DIR 2026-2 Apprentice Wage Determinations",
          "url": "https://www.dir.ca.gov/OPRL/PWAppWage/PWAppWageStart.asp"
        },
        {
          "label": "Port of Oakland MAPLA Workforce Development",
          "url": "https://www.portofoakland.com/community/workforce-development"
        },
        {
          "label": "EPA Section 608 & AIM Act A2L Transition (`40 CFR Part 84`)",
          "url": "https://www.epa.gov/section608/section-608-technician-certification-requirements"
        }
      ]
    }
  ]
});

export const DIMENSION_ORDER = freeze([
  "coachability",
  "digital",
  "stress",
  "communication",
  "reliability",
  "handsOn"
]);

export const DIMENSIONS = freeze({
  "coachability": {
    "label": "Coachability Delta",
    "probe": "Use a short task with the same instructions and access supports each time. Give two specific, respectful adjustments and repeat the task.",
    "anchors": {
      "1": "The agreed change is not visible on the second attempt. Leave it unscored if a repeat was not possible.",
      "3": "One adjustment appears or does not hold through the second attempt.",
      "5": "Uses both changes as agreed and carries them through the rep; names one next improvement."
    },
    "scale": {
      "2": "Can describe an adjustment; needs a cue to show it.",
      "4": "Both adjustments show up and hold without a repeat cue."
    }
  },
  "digital": {
    "label": "Digital & Tool Agility",
    "probe": "Use a 3-minute typing sample on a provided device and a 3-step mock tool task (switch tabs, enter three fictional fields, save). Let the fellow use their agreed access tools. Record net WPM and verify the record before assigning 4 or 5.",
    "anchors": {
      "1": "Under 20 WPM, hunt-and-peck. Needs hands-on help to sign in or switch tabs.",
      "3": "35–44 WPM. Finishes the 3-step task alone with at most one prompt, one tab at a time.",
      "5": "55+ WPM at 97% accuracy. Types notes while talking, moves across six or more tabs, fixes their own errors."
    },
    "scale": {
      "2": "20–34 WPM",
      "4": "45–54 net WPM and completes the mock record unaided with all required details correct."
    },
    "note": "This is today’s task evidence, not a measure of ability to learn. Offer device practice and rerun the same task. Keep the track open."
  },
  "stress": {
    "label": "Rejection & Stress Regulation",
    "probe": "Use the same scripted, respectful obstacle twice. Time the return to the task after the cue ends. Offer agreed access supports; do not score someone’s affect or willingness to accept mistreatment.",
    "anchors": {
      "1": "Does not return to the task during the practice rep after an agreed cue or support.",
      "3": "Returns to the task with an extra cue or takes longer than 15 seconds on at least one practice obstacle.",
      "5": "Independently returns within 15 seconds on both reps, chooses the correct next step and names what helped."
    },
    "scale": {
      "2": "Returns only after a restart or step-by-step help.",
      "4": "Returns to the task within 15 seconds on both reps without a second cue."
    }
  },
  "communication": {
    "label": "Structured Communication & Active Listening",
    "probe": "\"Walk me through your background and why this work\" (timed), then ask them to say back what you just told them.",
    "anchors": {
      "1": "The listener cannot repeat the next step, or the fellow cannot yet restate the task accurately. Offer the question again in plain words.",
      "3": "Clear but loose (90 seconds to 2.5 minutes). Answers the question asked. Says back the gist and misses a detail.",
      "5": "Present → Past → Why in 60–90 seconds with a clean stop. Restates the other person accurately before responding and asks one sharp follow-up question."
    }
  },
  "reliability": {
    "label": "Reliability & Self-Directed Follow-Through",
    "probe": "Observed in the process itself: arrival, the pre-work assignment, the follow-up promised. Score behavior only, never resources (a car, a phone, an ID).",
    "anchors": {
      "1": "An agreed step was missed without an update after the fellow had access to complete it. Score only after an accessible opportunity; ask what support would help.",
      "3": "On time. Pre-work done after a reminder or only in part. Follows through when prompted.",
      "5": "Early. Pre-work complete unprompted. Shows their own way of tracking commitments (paper, phone, or wall calendar all count) and delivers the promised follow-up within 24 hours with no reminder."
    }
  },
  "handsOn": {
    "label": "Hands-On / Spatial / Field Preference",
    "probe": "Read a tape and work one fraction problem. Separately ask what sort of work they want to try; preference is not a measurement score.",
    "anchors": {
      "1": "Needs step-by-step help to read a measurement to 1/4 inch or check the fraction.",
      "3": "Reads to 1/8 inch, shows the calculation and checks one result with a cue.",
      "5": "Reads to 1/16 inch in two examples, shows accurate fraction work and independently flags an inconsistent cut list."
    }
  }
});

export const BRIDGES = freeze({
  "DIGITAL_AGILITY": {
    "name": "Digital Agility Bridge",
    "plan": "Daily 20-minute typing sprints, guided tab and form drills, mock CRM / ticket / progress-note entry.",
    "exit": "On the practice device, meet the pilot typing target for the chosen task and save the mock entry with all required fields accurate. Targets: Sales 45 net WPM; support 50 net WPM at 97% accuracy; peer notes 35 WPM. These are practice targets, not hiring requirements."
  },
  "FEEDBACK_LOOP": {
    "name": "Feedback-Loop Sprint",
    "plan": "Three two-take reps a week: write the note down, say it back, run Take 2 inside 30 seconds.",
    "exit": "Two consecutive sessions where every note is executed on Take 2 with no defending of Take 1."
  },
  "STRESS_RESET": {
    "name": "Stress Reset Bridge",
    "plan": "Practice two scripted interruptions and respectful endings. For Sales, also log the actual outcome and agreed next owner or no follow-up.",
    "exit": "On two consecutive reps, resumes within 15 seconds without another cue and correctly closes or routes the interaction."
  },
  "STRUCTURED_COMM": {
    "name": "Structured Communication Bridge",
    "plan": "75-second Present → Past → Why story, say-it-back listening reps, one-question-then-listen drill.",
    "exit": "Delivers the story in 60–90 seconds with a clean stop and restates a 30-second instruction accurately."
  },
  "RELIABILITY_RAMP": {
    "name": "Reliability Ramp",
    "plan": "Daily on-time check-in, two-alarm and backup-ride plan, one self-tracked commitment list reviewed weekly.",
    "exit": "20 consecutive on-time check-ins and zero missed commitments without advance notice."
  },
  "TOOL_AND_TAPE": {
    "name": "Tool & Tape Bridge",
    "plan": "Tape reading to 1/16 inch, no-calculator fraction math, two jobsite or yard shadow days.",
    "exit": "Scores 75%+ on a timed fraction and tape quiz and confirms after shadowing that field work is what they want."
  },
  "DEESCALATION": {
    "name": "De-escalation Reps Bridge",
    "plan": "Angry-billing role-plays: validate in sentence one, neutral root cause, hold the boundary with no \"per policy\" tone and no unauthorized promises.",
    "exit": "Passes three consecutive angry-customer scenarios, written and live."
  },
  "TRIAGE_CLARITY": {
    "name": "Triage & Written Clarity Bridge",
    "plan": "Practice urgency-by-impact triage and short customer updates paired with factual internal handoffs.",
    "exit": "On two scenarios, identify the urgent issues, acknowledge both, document what was checked and name the owner and next update without guessing or bypassing account checks."
  },
  "BOUNDARIES_ETHICS": {
    "name": "Boundaries & Ethics Bridge",
    "plan": "Scenario practice from the CalMHSA code of ethics: money and ride requests, after-hours contact, a prior yard acquaintance, secrecy requests around safety.",
    "exit": "Holds the boundary and names the supervisor disclosure in three consecutive scenarios."
  },
  "STABILITY_STORY": {
    "name": "Peer Handoff & Notes Bridge",
    "plan": "With a supervisor, rehearse a fictional handoff and write a factual note. No personal story is part of the exercise.",
    "exit": "In two practice cases, state the peer’s goal, what was observed, what was done and who owns the next step. Do not diagnose or add unnecessary detail."
  },
  "LICENSE_WHEELS": {
    "name": "Start-Time Planning Bridge",
    "plan": "Plan how to arrive at a sample shift and notify the lead if delayed. A bus, ride or other workable plan all count.",
    "exit": "Show a workable travel window, a backup and when to notify the lead on two sample schedules."
  },
  "DOT_READY": {
    "name": "Stop-and-Report Safety Bridge",
    "plan": "Use paper scenarios only: pause unsafe work, keep clear, notify the trained person and report an incident promptly. No live equipment.",
    "exit": "In two simulations, stop before touching, call the qualified lead, and give an accurate incident report before resuming."
  },
  "TARGETED_SPRINT": {
    "name": "Targeted Skill Sprint",
    "plan": "A focused sprint on the two coaching priorities listed for this track.",
    "exit": "Re-score at Day 30; each priority dimension moves up at least one point."
  },
  "FOUNDATION": {
    "name": "Foundation Bridge",
    "plan": "Pre-track foundation month built from the two coaching priorities, with weekly two-take practice and a lean-track exposure day.",
    "exit": "Re-score at Day 30. At 50% or above, follow the new track status and its remaining bridges; 50% alone is not clearance to start. The lean track stays open."
  }
});

export const TRACK_ORDER = freeze([
  "sales",
  "cs",
  "counseling",
  "trades"
]);

export const TRACKS = freeze({
  "sales": {
    "label": "Software Sales",
    "weights": {
      "coachability": 15,
      "digital": 15,
      "stress": 35,
      "communication": 20,
      "reliability": 15,
      "handsOn": 0
    },
    "bridgeTriggers": {
      "coachability": 3,
      "digital": 3,
      "stress": 3,
      "communication": 2,
      "reliability": 2
    },
    "flags": {
      "take2Jump": {
        "label": "Feedback used on the second try",
        "pass": "Compare the two attempts. Both adjustments are visible within 30 seconds of the relevant cue and at least one improved from the baseline.",
        "bridge": "FEEDBACK_LOOP"
      },
      "brushOffBounceBack": {
        "label": "Respectful recovery & call handoff",
        "pass": "On a soft objection, reset within 15 seconds, ask and listen, and offer a specific next step only with permission. Honor a clear stop and record the real outcome.",
        "bridge": "STRESS_RESET"
      }
    },
    "drills": {
      "coachability": "Two-take cold-call reps three times a week: write the note down, say it back, execute it inside 30 seconds on Take 2.",
      "digital": "Daily typing sprints to 45 WPM, then live-call CRM logging: type shorthand notes while speaking on a mock call.",
      "stress": "Rejection reps: ten scripted brush-offs per session, voice reset in under 15 seconds, every \"no\" logged on a visible tally.",
      "communication": "Build the 75-second Present → Past → Why Sales story, then drill validate → one diagnostic question → listen without interrupting.",
      "reliability": "Log the agreed next step, owner and due time after each practice call; finish the promised follow-up or send an update."
    },
    "preStartScores": {
      "coachability": 3,
      "digital": 3,
      "stress": 3
    }
  },
  "cs": {
    "label": "Customer Success & Support",
    "weights": {
      "coachability": 15,
      "digital": 30,
      "stress": 15,
      "communication": 25,
      "reliability": 15,
      "handsOn": 0
    },
    "bridgeTriggers": {
      "coachability": 2,
      "digital": 3,
      "stress": 2,
      "communication": 2,
      "reliability": 2
    },
    "bridgeOverrides": {
      "stress": "DEESCALATION"
    },
    "flags": {
      "deescalationComposure": {
        "label": "De-escalation Composure",
        "pass": "In the angry-billing scenario, validates in sentence one, states the root cause neutrally, and holds the refund boundary with no \"per policy\" tone and no unauthorized promise.",
        "bridge": "DEESCALATION"
      },
      "triageLogic": {
        "label": "Triage Logic",
        "pass": "Prioritize by impact and deadline, acknowledge urgent cases, verify the account before changes and leave a factual case handoff with a timed next update.",
        "bridge": "TRIAGE_CLARITY"
      }
    },
    "drills": {
      "coachability": "Live rewrite pivots: redraft a customer email on the spot after one blunt tone note while holding the policy boundary.",
      "digital": "Typing to 50 net WPM at 97% accuracy, then work a mock ticket across six tabs and read a browser console error aloud.",
      "stress": "Angry-customer role-plays every session: validate first, neutral root cause, hold the \"no\" without matching the customer's tone.",
      "communication": "Write customer-email plus internal-note pairs and record a 90-second screen walkthrough using visual anchors.",
      "reliability": "Run a follow-up tracker: every promised callback logged with a due time, zero dropped follow-ups for ten straight days."
    }
  },
  "counseling": {
    "label": "Counseling & Peer Support",
    "weights": {
      "coachability": 15,
      "digital": 15,
      "stress": 20,
      "communication": 30,
      "reliability": 20,
      "handsOn": 0
    },
    "bridgeTriggers": {
      "coachability": 2,
      "digital": 2,
      "stress": 2,
      "communication": 2,
      "reliability": 2
    },
    "flags": {
      "emotionalBoundary": {
        "label": "Emotional Boundary Check",
        "pass": "In the 11 PM \"$20 or a ride\" and prior-yard-acquaintance scenarios, holds the boundary, offers agency resources, and discloses the tie to a supervisor.",
        "bridge": "BOUNDARIES_ETHICS"
      },
      "recoveryStability": {
        "label": "Fictional handoff and factual note",
        "pass": "In a staff tabletop only, share just what the supervisor needs and document the observed concern, action and next owner without diagnosing or sharing personal history.",
        "bridge": "STABILITY_STORY"
      }
    },
    "drills": {
      "coachability": "Supervision practice: bring one case observation, take the clinician's redirect without bristling, apply it in the next role-play.",
      "digital": "Use a fictional case to write a short factual note with a clear next owner.",
      "stress": "Practice reflective listening and a supervised handoff in fictional scenarios. No personal history is needed.",
      "communication": "Reflect the peer’s concern, ask what they want and summarize the next step without putting words in their mouth.",
      "reliability": "Same-day note habit: every practice note signed before leaving, and certification clocks on the calendar (peer training hours, the 6-month 80-hour registrant education window)."
    }
  },
  "trades": {
    "label": "Skilled Trades / Trucking",
    "weights": {
      "coachability": 15,
      "digital": 0,
      "stress": 15,
      "communication": 10,
      "reliability": 25,
      "handsOn": 35
    },
    "bridgeTriggers": {
      "coachability": 2,
      "stress": 2,
      "reliability": 2,
      "handsOn": 2
    },
    "flags": {
      "cleanMvrVehicle": {
        "label": "Shift plan and backup",
        "pass": "Describe a feasible trip with a backup and a call-ahead plan. Any workable travel mode counts.",
        "bridge": "LICENSE_WHEELS",
        "failPoints": 0,
        "preStart": false
      },
      "dotPhysicalReady": {
        "label": "Stop-and-report work safety",
        "pass": "In a paper simulation, stop before opening or operating unsafe equipment, call the qualified lead and promptly report a scrape, including what is known and what is not.",
        "bridge": "DOT_READY"
      }
    },
    "drills": {
      "coachability": "Repeat back a respectful correction and show the corrected measurement.",
      "stress": "Practice stopping safely, clarifying an instruction and checking with the lead before work resumes.",
      "communication": "State the hazard or incident, location, what you did, and which lead will take it from here.",
      "reliability": "Practice an on-time arrival plan with a realistic backup and a call-ahead step. No car or license is required for the exercise.",
      "handsOn": "Tape and math: read 1/16 inch instantly, no-calculator fraction drills to 75%+, plus two jobsite or yard shadow days."
    }
  }
});

export const ROUTING = freeze({
  "READY_THRESHOLD": 72,
  "BRIDGE_FLOOR": 50,
  "FLAG_POINTS": 5,
  "INTENSIVE_SCORE": 1,
  "NO_DOUBLE_PENALTY": true,
  "CLOSE_CALL_BAND": 5,
  "TIE_BREAK_ORDER": [
    "sales",
    "cs",
    "trades",
    "counseling"
  ]
});

export const STATUS = freeze({
  "TRACK_READY": "TRACK_READY",
  "READY_PENDING_AUDITION": "READY_PENDING_AUDITION",
  "READY_WITH_BRIDGE": "READY_WITH_BRIDGE",
  "BRIDGE_TO_TRACK": "BRIDGE_TO_TRACK",
  "FOUNDATION_FIRST": "FOUNDATION_FIRST"
});

export const ICP_PLAYBOOK_VERSION = freeze("1.0.0");

export const GUARDRAILS = freeze([
  {
    "id": "GATE_1_IS_ADMISSIONS",
    "rule": "Gate 1 belongs to CROP Admissions.",
    "detail": "Use CROP’s approved process for fellowship, housing and reentry eligibility. This prototype does not reopen those decisions or promise a seat."
  },
  {
    "id": "ROUTE_NEVER_REJECT",
    "rule": "Every observation is a route, never a verdict.",
    "detail": "An observed gap starts a practice plan with an exit task and a review date. The fellow can keep any track of interest open."
  },
  {
    "id": "RECORD_IS_NOT_AN_INPUT",
    "rule": "Conviction history never scores a fellow.",
    "detail": "Do not request or enter criminal or health details. Staff can discuss role-specific employer requirements privately through approved workflows, separate from coaching scores."
  },
  {
    "id": "BEHAVIOR_NOT_RESOURCES",
    "rule": "Score what the fellow does today, not what they own or what they might become.",
    "detail": "Provide access tools and a comparable practice opportunity. No car, phone, ID, accent or past access to a keyboard is a readiness judgment."
  },
  {
    "id": "FELLOW_DECIDES_CLOSE_CALLS",
    "rule": "The fellow chooses what they want to pursue.",
    "detail": "The fit index can use stated interests to order close suggestions. It cannot assign a track. Staff confirm what is available and when."
  },
  {
    "id": "PROTECT_CONFIDENCE",
    "rule": "Name what worked and what to try next.",
    "detail": "Share specific observations. Ask whether the fellow wants another rep, a practice plan or to try a different area. No score or bridge is a verdict."
  }
]);

export const OBSERVATION_SETTINGS = freeze([
  {
    "id": "PRISON_OUTREACH",
    "setting": "With facility approval, share program information only. Do not collect participant notes, give scores or promise a seat. Career practice starts after Admissions confirms intake.",
    "canObserve": "Story length and focus, listening, curiosity, a verbal two-take (pitch, note, re-run), reaction to a respectful interruption, and program history to translate.",
    "cannotObserve": "Typing, screen tools, tape and fractions, reliability over time.",
    "recruiterRule": "Collect translation evidence and the fellow’s interest. Score nothing and promise nothing. Write two lines: what they lit up about, and one program or role to verify."
  },
  {
    "id": "COMMUNITY_REENTRY_VISIT",
    "setting": "With facility approval, share program information only. Do not collect participant notes, give scores or promise a seat. Career practice starts after Admissions confirms intake.",
    "canObserve": "With facility approval, share program information only. Do not collect participant notes, give scores or promise a seat. Career practice starts after Admissions confirms intake.",
    "cannotObserve": "Usually typing and multi-tab tools (depends on site devices and rules).",
    "recruiterRule": "Take provisional notes against the five indicators per track. Hand off to Admissions; route only after Gate 1."
  },
  {
    "id": "INTAKE",
    "setting": "CROP intake, after Gate 1",
    "canObserve": "The full 14-minute Gate 2 probe (six dimensions) plus the 10-minute track auditions that set the two audition flags.",
    "cannotObserve": "Real retention behavior. That shows up at the Day-30 re-score.",
    "recruiterRule": "Enter the six scores and any audition flags into Talent Compass. Give the fellow the route, the bridge (if any) and its exit test in plain words the same day."
  },
  {
    "id": "DAY_30",
    "setting": "Day-30 re-score",
    "canObserve": "Whether bridges are closing, attendance across 20+ days, and coachability measured against the fellow’s own baseline.",
    "cannotObserve": "—",
    "recruiterRule": "Re-run the probes that triggered a bridge. Any track at 50% or above converts to a track start."
  }
]);

export const ICP_TRACKS = freeze({
  "sales": {
    "trackId": "sales",
    "label": "Software Sales (SDR / BDR)",
    "oneLiner": "Explore whether making outbound calls and keeping accurate follow-ups are tasks the fellow wants to practice.",
    "predictiveQuestion": "What changed on the second try, and what did you log after the conversation?",
    "topFalsePositive": "Smooth delivery without listening or a truthful handoff.",
    "icp": [
      "They ask about the customer’s situation before explaining the product.",
      "They apply specific feedback and end the call respectfully when the person declines.",
      "They leave a factual follow-up note, including when no contact was agreed."
    ],
    "indicators": [
      {
        "id": "S1",
        "name": "The Take-2 Jump",
        "dimensions": [
          "coachability"
        ],
        "flag": "take2Jump",
        "observe": "Use the same soft brush-off, then a clear stop cue. Observe a respectful reset and whether they end the call when asked.",
        "predicts": "The #1 Round-1 eliminator (the two-take mock cold call) and washout #4 (getting defensive in Gong reviews, rewriting the team playbook in Week 3)."
      },
      {
        "id": "S2",
        "name": "Sub-15-Second Reset",
        "dimensions": [
          "stress"
        ],
        "flag": "brushOffBounceBack",
        "observe": "Log the baseline. Give specific respectful feedback, then compare two attempts and look for a change that holds.",
        "predicts": "Surviving 85–95% daily rejection, and avoiding washout #1, “research paralysis” (call reluctance dressed up as preparation, which caps output near 30 touches a day against a benchmark of 100+)."
      },
      {
        "id": "S3",
        "name": "Question Before Pitch",
        "dimensions": [
          "communication"
        ],
        "flag": null,
        "observe": "In the background walk-through and the mock call, watch whether they ask before they tell. Can they restate what you said in one sentence? Talk-to-listen should sit near half, with no monologue past 45 seconds.",
        "predicts": "The “pitch-slapping” brush-off screen, Gong’s talk-ratio and longest-monologue scoring, and the 75-second career walk-through."
      },
      {
        "id": "S4",
        "name": "Owns the Inputs",
        "dimensions": [
          "reliability",
          "coachability"
        ],
        "flag": null,
        "observe": "Ask: “Tell me about a time you worked hard and still failed.” Listen for controllable inputs (“what I changed, what I counted”) rather than blame. Check whether pre-work arrived unprompted and whether they keep their own tally of anything, such as a study log, a workout log or a calendar.",
        "predicts": "Hitting 100–120 touches a day, avoiding the Week 6–8 time-block collapse on remote days, and never booking “charity meetings” to fake numbers."
      },
      {
        "id": "S5",
        "name": "Types While Talking",
        "dimensions": [
          "digital"
        ],
        "flag": null,
        "observe": "Run the 3-minute typing test (the floor is 45 WPM). Then talk for 60 seconds while they take shorthand notes, and have them read the notes back.",
        "predicts": "Logging the CRM live during the call, avoiding Rules-of-Engagement turf violations, and clearing the 45 WPM floor every SDR desk assumes."
      }
    ],
    "flagTable": {
      "green": [
        "Says the note back and runs Take 2 clean inside 30 seconds",
        "Resets in under 15 seconds after a hang-up, with no edge in the voice",
        "Asks one sharp diagnostic question before pitching anything",
        "Talks about prospects as business owners with problems, never as marks",
        "Keeps a self-made tally of dials, study hours or reps",
        "Wants commission and the AE path, and asks what the top rep does differently"
      ],
      "falsePositive": [
        "Smooth, fast street talk that fills every silence",
        "High energy and a big laugh in the room",
        "Polished pitch-competition monologue (Defy pitch day, Toastmasters contest)",
        "“I can sell anything, I’ve been selling my whole life”",
        "Unshakable confidence in a group setting",
        "A stack of ChatGPT-researched talking points about the company"
      ],
      "red": [
        {
          "text": "Explains or defends Take 1; Take 2 is about 90% unchanged",
          "bridgeId": "FEEDBACK_LOOP"
        },
        {
          "text": "Goes silent for 15+ seconds, argues, or hears the brush-off as disrespect",
          "bridgeId": "STRESS_RESET"
        },
        {
          "text": "Under 45 WPM, or hunt-and-peck",
          "bridgeId": "DIGITAL_AGILITY"
        },
        {
          "text": "Walk-through runs past 3 minutes or over-discloses",
          "bridgeId": "STRUCTURED_COMM"
        },
        {
          "text": "Late without notice, pre-work not started, every reason external",
          "bridgeId": "RELIABILITY_RAMP"
        },
        {
          "text": "“I’m not a phone person,” or treats sales as a stopgap",
          "bridgeId": null,
          "note": "Not a bridge. Re-run the preference conversation; the secondary track may be the real primary."
        }
      ]
    },
    "falsePositiveDecoder": [
      {
        "looksLike": "Smooth, fast street talk",
        "whyItFools": "Fluency and charm read as sales talent. B2B buyers punish hype: what converts is a calm peer-consultant tone, downward inflection, and selling the 20-minute meeting rather than the product.",
        "test": "Brush-off at 0:10. Does the fluency turn into a question, or into a bigger pitch?"
      },
      {
        "looksLike": "High energy in the room",
        "whyItFools": "Energy looks like drive, but it drains after thirty hang-ups. What predicts survival is the reset, not the starting volume.",
        "test": "Three brush-offs in a row. Compare the voice on the third with the voice on the first."
      },
      {
        "looksLike": "Pitch-competition winner",
        "whyItFools": "Rehearsed polish looks like readiness. Gong flags monologues past 45 seconds and buyers hang up on them, and a winning pitch is the hardest one to let a manager change.",
        "test": "Two-take with a note that breaks their script (“Drop the story and open with a question”)."
      },
      {
        "looksLike": "“I’ve been selling my whole life”",
        "whyItFools": "Street commerce really does teach persuasion and reading people. B2B sales is a process: CRM hygiene, Rules of Engagement, 100 touches a day, and being critiqued in public every Friday.",
        "test": "Ask how they would track 100 contacts this week, and for a time they followed a system someone else designed."
      },
      {
        "looksLike": "Group confidence",
        "whyItFools": "Being comfortable in a crowd is not the same as taking critique in front of one. “Game Film” reviews replay your worst call in front of the team.",
        "test": "Recap their mock call and critique one moment out loud with a peer present. Watch the response."
      },
      {
        "looksLike": "Heavily researched talking points",
        "whyItFools": "It looks like preparation, but over-research is how washout #1, research paralysis, starts.",
        "test": "Give them 2 minutes and a one-line account note, then ask for a one-sentence opener and the dial."
      }
    ],
    "translation": [
      {
        "experience": "Defy Ventures (CEO of Your New Life, business-plan pitch competitions with volunteer executives)",
        "built": "Pitching to strangers, taking executive feedback, business vocabulary",
        "dimensions": [
          "communication",
          "stress"
        ],
        "verify": "“What feedback did a volunteer executive give you, and what did you change because of it?”",
        "caution": "A prize-winning pitch can harden into pitch-slapping. Always run a two-take."
      },
      {
        "experience": "Hustle 2.0 (self-paced in-cell curriculum)",
        "built": "Self-directed completion, goal setting, written reflection with no teacher in the room",
        "dimensions": [
          "reliability",
          "coachability"
        ],
        "verify": "“How did you keep pace without anyone checking on you?” Ask for the tracking habit, not the certificate.",
        "caution": "Completion shows follow-through. It says nothing yet about verbal resilience on the phone."
      },
      {
        "experience": "CDCR Toastmasters (prepared speeches, Table Topics, peer evaluations)",
        "built": "Timed structured speaking, impromptu answers, receiving evaluations",
        "dimensions": [
          "communication",
          "coachability"
        ],
        "verify": "“What did your last evaluator tell you, and what did you do differently in the next speech?”",
        "caution": "Speeches are one-way. Probe listening and restating separately."
      },
      {
        "experience": "Inmate Activity Group (IAG) or Inmate Advisory Council leadership (chair, secretary, treasurer)",
        "built": "Running meetings, agendas and minutes, negotiating with staff, owning commitments to a group",
        "dimensions": [
          "reliability",
          "communication"
        ],
        "verify": "“Walk me through one commitment you owned end to end. How did you track it?” Ask who actually wrote the minutes.",
        "caution": "A title is not the work. This also translates strongly to Customer Success."
      },
      {
        "experience": "The Last Mile / Code.7370 (web development inside)",
        "built": "Typing, logic, tool fluency, learning software fast",
        "dimensions": [
          "digital"
        ],
        "verify": "Typing test plus the 3-step tool task. Expect a 4 or 5.",
        "caution": "Strong digital skills can point toward Customer Success. Check rejection tolerance before choosing Sales."
      },
      {
        "experience": "San Quentin News, prison journalism, Ear Hustle-style storytelling",
        "built": "Interviewing (asking questions), concise writing, deadlines, taking editor cuts",
        "dimensions": [
          "communication",
          "coachability"
        ],
        "verify": "“Tell me about an editor’s cut you disagreed with. What happened?”",
        "caution": "Interviewers are natural discovery-callers. Strong writers may fit Customer Success better."
      },
      {
        "experience": "Rising Scholars, Mount Tamalpais College, community-college coursework inside",
        "built": "Deadlines, LMS and keyboard use, written argument",
        "dimensions": [
          "digital",
          "reliability"
        ],
        "verify": "Ask how they submitted work and handled a missed deadline. List the accredited college by its official name only.",
        "caution": "Grades show discipline. They do not measure phone resilience."
      },
      {
        "experience": "Street-economy commerce before or during incarceration",
        "built": "Reading people, persistence, tracking credit and inventory. Often also a hype register.",
        "dimensions": [
          "stress"
        ],
        "verify": "Only through legitimate examples and live probes: the brush-off and the two-take.",
        "caution": "Never on a resume or in an interview story. The register usually needs retraining into calm peer-consultant tone. This is the textbook false positive."
      }
    ],
    "bridgeTriggers": [
      {
        "condition": "Typing 35–44 WPM (Digital 3) or 20–34 WPM (Digital 2)",
        "route": "Practice first for the Sales path; keep options open and confirm the next step with the fellow.",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "30 days"
      },
      {
        "condition": "Typing under 20 WPM, needs help switching tabs (Digital 1)",
        "route": "Practice first for the Sales path; keep options open and confirm the next step with the fellow.",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "Intensive, 30-day checkpoints up to 90 days"
      },
      {
        "condition": "Defends Take 1 (Coachability ≤ 3) or fails the Take-2 Jump audition",
        "route": "Practice first for the Sales path; keep options open and confirm the next step with the fellow.",
        "bridgeId": "FEEDBACK_LOOP",
        "timing": "30 days (intensive if Coachability 1)"
      },
      {
        "condition": "Freezes, argues or goes silent at the brush-off (Stress ≤ 3) or fails Brush-Off Bounce-Back",
        "route": "Practice first for the Sales path; keep options open and confirm the next step with the fellow.",
        "bridgeId": "STRESS_RESET",
        "timing": "30 days (intensive if Stress 1)"
      },
      {
        "condition": "Rambles past 3 minutes or cannot restate (Communication ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "STRUCTURED_COMM",
        "timing": "30 days"
      },
      {
        "condition": "Late or no-show without notice, pre-work missing (Reliability ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "RELIABILITY_RAMP",
        "timing": "30 days"
      },
      {
        "condition": "Sales fit 50–71.9 with no trigger above",
        "route": "Bridge to track on the two coaching priorities",
        "bridgeId": "TARGETED_SPRINT",
        "timing": "30 days, re-score at Day 30"
      }
    ],
    "placementChecks": [
      {
        "condition": "Preparing for an employer conversation",
        "action": "The fellow and coach should use CROP’s confirmed program and track names. Verify the role’s actual job tasks and requirements."
      }
    ],
    "sayItThisWay": "Your fit for Sales is real. Your reset after that brush-off was the best I’ve seen this month. The desks you’ll interview at expect 45 words a minute while you’re talking, and you’re at 32 today. That’s a 30-day gap, not a closed door. You start the Digital Agility Bridge Monday, we re-score on Day 30, and you walk into Round 1 already past the screen that cuts most people."
  },
  "cs": {
    "trackId": "cs",
    "label": "Customer Success & Support",
    "oneLiner": "Explore helping someone solve a problem and following it through.",
    "predictiveQuestion": "What did you verify, what is still unknown, and who owns the next update?",
    "topFalsePositive": "Warm words without a verified next step.",
    "icp": [
      "They listen and acknowledge what went wrong without blaming the customer.",
      "They assess urgency, verify facts and follow account procedures before making changes.",
      "They state who owns the next update and leave a clear note."
    ],
    "indicators": [
      {
        "id": "C1",
        "name": "Warm-Firm Writing Under Heat",
        "dimensions": [
          "communication",
          "stress"
        ],
        "flag": "deescalationComposure",
        "observe": "Give a 10-minute written reply to an angry billing message (for example, charged a third time after cancelling). A pass validates in sentence one, states the cause neutrally, holds the refund boundary and gives a dated next step, with no ALL CAPS, no trailing “...” and no “per policy.”",
        "predicts": "The 45-minute written angry-billing test, washout #2 (ego-mirroring and snarky written micro-tone) and washout #3 (panic refunds and fake Engineering ETAs)."
      },
      {
        "id": "C2",
        "name": "Triage by Stakes, Not by Order",
        "dimensions": [
          "communication"
        ],
        "flag": "triageLogic",
        "observe": "Hand over five index-card tickets (an SSO lockout at a $60K account, a CSV export failing before a 2 PM board meeting, a free-trial avatar question, an angry feature request, an invoice question). Ask them to rank the five and say who gets a 60-second acknowledgment first.",
        "predicts": "The 5-ticket triage screen and washout #1 (cherry-picking easy tickets while urgent ones breach SLA)."
      },
      {
        "id": "C3",
        "name": "Multi-Tab Fluency at 50+ Net WPM",
        "dimensions": [
          "digital"
        ],
        "flag": null,
        "observe": "Typing test with accuracy shown (the floor is 50 net WPM at 97%). Then a 3-step task: find an account ID in one tab, enter it in a form in another, and draft a two-line reply.",
        "predicts": "Clearing the typing floor, getting alphanumeric invoice and account IDs right, and working 6–10 tabs while screen-sharing."
      },
      {
        "id": "C4",
        "name": "Solves the Deadline, Escalates on a Clock, Never Bluffs",
        "dimensions": [
          "reliability",
          "communication"
        ],
        "flag": null,
        "observe": "Say: “The export button does nothing and my board meeting is at 2 PM.” A pass asks 2–3 sharp questions, offers a workaround that saves the deadline, admits what they don’t know and promises a dated follow-up. Then check whether the follow-up they promised you at intake arrived on time.",
        "predicts": "The urgent-bug diagnostic screen, the 15-minute solo-debug cap, context-free escalations bounced by Engineering, and onboarding books left to go quiet."
      },
      {
        "id": "C5",
        "name": "Owns the Mistake, Rewrites on Request",
        "dimensions": [
          "coachability"
        ],
        "flag": null,
        "observe": "Critique their written reply (“Too stiff. Soften it while still holding the line.”) and give 3 minutes to rewrite. Then ask about a real mistake they made and the checklist they built afterward.",
        "predicts": "The live rewrite-coaching screen, and freezing on hard tickets out of embarrassment."
      }
    ],
    "flagTable": {
      "green": [
        "Reads the whole message before answering",
        "Validates in the first sentence, then states the facts neutrally",
        "Ranks by severity × deadline × revenue risk and acknowledges the top two first",
        "Says “I don’t know yet; I’ll confirm by 3 PM,” then does",
        "Types 50+ net WPM at 97% or better",
        "Owns a past mistake and names the fix they built"
      ],
      "falsePositive": [
        "A warm phone voice, a “people person”",
        "“Good with computers,” based on prison tablet and kiosk use",
        "Patience earned from doing time",
        "Strong legal writing (the jailhouse lawyer)",
        "Quiet, agreeable compliance",
        "A fast typist"
      ],
      "red": [
        {
          "text": "“Per policy,” ALL CAPS or sarcasm in the written reply; freezes on the hostile message",
          "bridgeId": "DEESCALATION"
        },
        {
          "text": "Works first-in-first-out, or easy tickets first “for quick wins”",
          "bridgeId": "TRIAGE_CLARITY"
        },
        {
          "text": "Under 50 net WPM, or many errors on IDs",
          "bridgeId": "DIGITAL_AGILITY"
        },
        {
          "text": "Defends the original wording instead of rewriting",
          "bridgeId": "FEEDBACK_LOOP"
        },
        {
          "text": "Promises a refund or an Engineering ETA without authority",
          "bridgeId": "DEESCALATION"
        },
        {
          "text": "Misses the follow-up they promised, or arrives late without notice",
          "bridgeId": "RELIABILITY_RAMP"
        }
      ]
    },
    "falsePositiveDecoder": [
      {
        "looksLike": "Warm phone voice",
        "whyItFools": "Most of the work is written. A tone that sounds warm out loud often reads flat or sharp in text.",
        "test": "The 10-minute written reply. Read it as the angry customer would."
      },
      {
        "looksLike": "“Good with computers” from tablets",
        "whyItFools": "Prison tablets and kiosks are single-app touchscreens. The job is 6–10 desktop tabs, keyboard shortcuts, Stripe, Jira and Chrome DevTools.",
        "test": "The 3-step multi-tab task on a laptop."
      },
      {
        "looksLike": "Patience from doing time",
        "whyItFools": "Waiting is not the same as staying composed under fresh hostility every 8–12 minutes.",
        "test": "A hostile message, plus a second interruption while they are mid-reply."
      },
      {
        "looksLike": "Jailhouse-lawyer writing",
        "whyItFools": "Precise, persistent and rule-literate: real strengths. The habit of arguing to win comes out as “per policy” tone, which is the most common failure on the written test.",
        "test": "Ask for a rewrite in “warm and plain.” Can they drop the argument and keep the facts?"
      },
      {
        "looksLike": "Quiet agreeableness",
        "whyItFools": "It looks like composure, but it can be panic appeasement: saying yes to a refund to end the discomfort.",
        "test": "The customer demands an unauthorized refund. Do they hold the boundary warmly?"
      },
      {
        "looksLike": "Fast typist",
        "whyItFools": "Speed without accuracy or tone fails at 97% on alphanumeric IDs and in written micro-tone.",
        "test": "Score net WPM with accuracy, then read the tone of their reply."
      }
    ],
    "translation": [
      {
        "experience": "The Last Mile / Code.7370",
        "built": "Debugging, structured problem-solving, typing, tool fluency",
        "dimensions": [
          "digital"
        ],
        "verify": "“Describe a bug you fixed, and when you asked for help.”",
        "caution": "Coders sometimes keep debugging alone past the 15-minute cap. Ask how they know when to escalate."
      },
      {
        "experience": "San Quentin News, prison journalism, writing workshops",
        "built": "Clear, concise writing, editing, deadlines",
        "dimensions": [
          "communication",
          "digital"
        ],
        "verify": "Ask to see a piece, and how they handled an editor’s change.",
        "caution": "A journalistic voice is not a customer voice. Test warmth in the written reply."
      },
      {
        "experience": "Rising Scholars, Mount Tamalpais College, community-college coursework",
        "built": "LMS use, email etiquette, deadlines, keyboard time",
        "dimensions": [
          "digital",
          "reliability"
        ],
        "verify": "“How did you handle a late assignment or a grade you disagreed with, by email?”",
        "caution": "Coursework from inside may predate today’s tools. Check multi-tab work live."
      },
      {
        "experience": "Jailhouse law and written CDCR 602 grievances",
        "built": "Precise written argument, reading rules closely, persistence",
        "dimensions": [
          "communication"
        ],
        "verify": "The warm-and-plain rewrite test.",
        "caution": "The legalistic register is this track’s most common failure. Good raw material, and a De-escalation Reps candidate."
      },
      {
        "experience": "IAG secretary or treasurer; Inmate Advisory Council representative",
        "built": "Minutes, tracking, carrying messages between the population and staff, mediating",
        "dimensions": [
          "reliability",
          "stress",
          "communication"
        ],
        "verify": "“Tell me about a time you had to deliver a no on behalf of staff. How did you say it?”",
        "caution": "Carrying a message is not the same as owning a resolution. Ask what they did after the no."
      },
      {
        "experience": "Prison clerk jobs (education, program, law library)",
        "built": "Forms, scheduling, accuracy, serving frustrated people at a counter",
        "dimensions": [
          "digital",
          "stress"
        ],
        "verify": "“What system did you keep, and how did you handle someone angry at your window?”",
        "caution": "Paper systems may need the Digital Agility Bridge. The customer instinct is real."
      },
      {
        "experience": "Defy Ventures, Hustle 2.0, CDCR Toastmasters",
        "built": "Structured speaking for live onboarding calls, taking feedback",
        "dimensions": [
          "communication",
          "coachability"
        ],
        "verify": "A 2-minute mock onboarding: do they ask 2 discovery questions before they share a screen?",
        "caution": "Presentation polish does not show whether they can hold a written boundary."
      }
    ],
    "bridgeTriggers": [
      {
        "condition": "Typing 20–49 net WPM (Digital 2–3)",
        "route": "CS stays primary; bridge before Round-1 practicals",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "30 days"
      },
      {
        "condition": "Typing under 20 WPM (Digital 1)",
        "route": "Pre-start: bridge before the track",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "Intensive, 30-day checkpoints up to 90 days"
      },
      {
        "condition": "Freezes or mirrors hostility (Stress ≤ 2) or fails De-escalation Composure",
        "route": "Bridge before the track",
        "bridgeId": "DEESCALATION",
        "timing": "30 days (intensive if Stress 1)"
      },
      {
        "condition": "Fails Triage Logic (FIFO or easy-first ranking)",
        "route": "Bridge before the track",
        "bridgeId": "TRIAGE_CLARITY",
        "timing": "30 days"
      },
      {
        "condition": "Defends wording, does not rewrite (Coachability ≤ 2)",
        "route": "Bridge before the track",
        "bridgeId": "FEEDBACK_LOOP",
        "timing": "30 days (intensive if Coachability 1)"
      },
      {
        "condition": "Loose or rambling writing and speech (Communication ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "STRUCTURED_COMM",
        "timing": "30 days"
      },
      {
        "condition": "Missed follow-ups or no-notice lates (Reliability ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "RELIABILITY_RAMP",
        "timing": "30 days"
      }
    ],
    "placementChecks": [
      {
        "condition": "Reviewing a support role",
        "action": "Review the employer’s actual account-access and escalation responsibilities with the fellow and staff. Do not ask for or score conviction or health history."
      }
    ],
    "sayItThisWay": "Your writing held the line without a single “per policy.” That’s the hardest skill on this desk and you already have it. The ranking exercise is where the job will test you every morning, so we’re adding a few weeks of triage reps before you start. You’ll walk into the 45-minute written test having done it forty times."
  },
  "counseling": {
    "trackId": "counseling",
    "label": "Counseling & Peer Support",
    "oneLiner": "Explore listening, role boundaries and supported handoffs. No personal story needed.",
    "predictiveQuestion": "How would you keep the person in charge and bring in the right support?",
    "topFalsePositive": "A compelling story is not evidence of the actions needed for the role.",
    "eligibilityNote": "Peer Support certification and SUD counseling have different requirements. Staff review these privately through the appropriate certifying organization. No personal history is an assessment input; this prototype only offers a staff tabletop.",
    "icp": [
      "They listen and reflect what the peer says without taking over.",
      "They hold a role boundary and offer a relevant resource.",
      "They involve the designated supervisor when needed and write a factual, limited note."
    ],
    "indicators": [
      {
        "id": "K1",
        "name": "Factual peer note",
        "dimensions": [
          "communication"
        ],
        "flag": "recoveryStability",
        "observe": "Write a brief note about a fictional case: concern, observed action, next owner and time.",
        "predicts": "A colleague can continue the support without guessing."
      },
      {
        "id": "K2",
        "name": "Role boundaries",
        "dimensions": [
          "stress"
        ],
        "flag": "emotionalBoundary",
        "observe": "In a fictional case, say no to money, rides and personal texts; offer an agency resource.",
        "predicts": "Safe, respectful support within the role."
      },
      {
        "id": "K3",
        "name": "Reflective listening",
        "dimensions": [
          "communication"
        ],
        "flag": null,
        "observe": "Reflect one fact and one feeling, then ask what the peer wants.",
        "predicts": "The person retains their voice and choice."
      },
      {
        "id": "K4",
        "name": "Warm handoff",
        "dimensions": [
          "coachability",
          "stress"
        ],
        "flag": null,
        "observe": "State who joins from the care team and what they need to know.",
        "predicts": "Support continues without peer role overreach."
      },
      {
        "id": "K5",
        "name": "Timely follow-through",
        "dimensions": [
          "digital",
          "reliability"
        ],
        "flag": null,
        "observe": "Agree on an accessible mock follow-up and check that the next step is recorded.",
        "predicts": "A team member can see what happens next."
      }
    ],
    "flagTable": {
      "green": [
        "Reflects the peer’s goal.",
        "Offers a resource within role.",
        "Shares a factual, limited note with the designated supervisor."
      ],
      "falsePositive": [
        "A compelling story",
        "Immediately taking charge",
        "Confidence about treatment"
      ],
      "red": [
        {
          "text": "Notes include speculation or the next owner is unclear.",
          "bridgeId": "STABILITY_STORY"
        },
        {
          "text": "Makes a promise beyond the peer role or leaves the concern without a supervisor handoff.",
          "bridgeId": "BOUNDARIES_ETHICS"
        }
      ]
    },
    "falsePositiveDecoder": [
      {
        "looksLike": "A compelling story",
        "whyItFools": "It can sound reassuring without showing safe, repeatable action.",
        "test": "Use the same fictional case for everyone; never request a personal story."
      },
      {
        "looksLike": "Immediately taking charge",
        "whyItFools": "It can sound reassuring without showing safe, repeatable action.",
        "test": "Ask which choice belongs to the peer and which action needs the supervisor."
      },
      {
        "looksLike": "Confidence about treatment",
        "whyItFools": "It can sound reassuring without showing safe, repeatable action.",
        "test": "Ask them to connect the peer with the care team without providing clinical advice."
      }
    ],
    "translation": [
      {
        "experience": "Offender Mentor Certification Program (OMCP)",
        "built": "Formal alcohol and drug counselor training inside, supervised hours mentoring in SUD programs, group facilitation, documentation",
        "dimensions": [
          "communication",
          "reliability"
        ],
        "verify": "Certification status and hours. Confirm with the certifying body how they transfer to registration and the AB 2473 education requirement.",
        "caution": "The strongest signal on this list. Still check MAT stance and note speed on today’s county EHRs; inside programs vary."
      },
      {
        "experience": "NA / AA / CA meeting facilitation and chairing",
        "built": "Holding a room, timekeeping, handling a dominating or loaded member, anonymity habits",
        "dimensions": [
          "communication",
          "stress"
        ],
        "verify": "“What did you do when someone came to a meeting loaded, or took over the share?”",
        "caution": "12-step framing can clash with MAT and harm reduction, so test the Suboxone question. Clients are never discussed at the fellow’s own meetings."
      },
      {
        "experience": "Peer mentoring (CDCR peer literacy mentor, ISUDT peer roles, informal mentoring)",
        "built": "Patience, teaching, confidentiality, consistent presence",
        "dimensions": [
          "communication",
          "reliability"
        ],
        "verify": "“Tell me about someone you mentored who didn’t want help at first. What did you do?”",
        "caution": "Teaching is not the same as peer support. Watch for directing rather than eliciting."
      },
      {
        "experience": "GRIP, Alternatives to Violence Project (AVP), Victim Offender Education Group (VOEG) and similar restorative programs",
        "built": "Emotional literacy, accountability language, de-escalation, group skills",
        "dimensions": [
          "stress",
          "communication"
        ],
        "verify": "“What’s one tool from that program you still use when you get triggered? When did you last use it?”",
        "caution": "Insight vocabulary is not boundary practice. Run the scenarios."
      },
      {
        "experience": "Prison hospice volunteer (for example, CMF Vacaville)",
        "built": "Presence with suffering and grief, working alongside medical staff",
        "dimensions": [
          "stress",
          "coachability"
        ],
        "verify": "“How did you work with the nurses and doctors? How did you take care of yourself after a death?”",
        "caution": "Strong signal for clinical teamwork. Check for accumulated grief and a self-care plan."
      },
      {
        "experience": "Lifers paroled through the Board (LTORR) with relapse-prevention plans",
        "built": "Deep self-examination, a written relapse-prevention plan, a mapped support network",
        "dimensions": [
          "communication",
          "reliability"
        ],
        "verify": "Ask for the plan as a 60-second summary.",
        "caution": "Board-hearing narratives tend to be long and rehearsed, so shape them to 60 seconds. HSC § 1522 zone and Certificate of Rehabilitation checks apply at placement."
      }
    ],
    "bridgeTriggers": [
      {
        "condition": "Typing 20–34 WPM (Digital 2)",
        "route": "Counseling stays primary; bridge before placement",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "30 days"
      },
      {
        "condition": "Typing under 20 WPM (Digital 1)",
        "route": "Pre-start: bridge before the track",
        "bridgeId": "DIGITAL_AGILITY",
        "timing": "Intensive, 30-day checkpoints up to 90 days"
      },
      {
        "condition": "Fictional handoff or factual note needs practice",
        "route": "Staff or supervisory practice only; no score from this tab reaches Gate 2",
        "bridgeId": "STABILITY_STORY",
        "timing": "30 days, then re-audition"
      },
      {
        "condition": "Fails the Emotional Boundary Check",
        "route": "Bridge before the track",
        "bridgeId": "BOUNDARIES_ETHICS",
        "timing": "30 days, then re-audition"
      },
      {
        "condition": "Loses composure in the scenarios (Stress ≤ 2)",
        "route": "Bridge before the track",
        "bridgeId": "STRESS_RESET",
        "timing": "30 days (intensive if Stress 1)"
      },
      {
        "condition": "Bristles at supervision (Coachability ≤ 2)",
        "route": "Bridge before the track",
        "bridgeId": "FEEDBACK_LOOP",
        "timing": "30 days (intensive if Coachability 1)"
      },
      {
        "condition": "Rambling or cannot restate (Communication ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "STRUCTURED_COMM",
        "timing": "30 days"
      },
      {
        "condition": "Missed commitments or no-notice lates (Reliability ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "RELIABILITY_RAMP",
        "timing": "30 days"
      }
    ],
    "placementChecks": [
      {
        "condition": "Choosing between Peer Support and SUD counseling",
        "action": "Use current certifying-entity rules and site-specific scope. Discuss eligibility or lived-experience requirements privately with authorized staff, outside this app."
      }
    ],
    "sayItThisWay": {
      "strength": "You named who would take the next step.",
      "gap": "Let’s try a fictional case and practice documenting just what the next person needs."
    }
  },
  "trades": {
    "trackId": "trades",
    "label": "Skilled Trades & Trucking",
    "oneLiner": "Explore measurement, safe stops and reliable handoffs.",
    "predictiveQuestion": "What would make you stop work, and who would you tell before starting again?",
    "topFalsePositive": "Experience or confidence without a demonstrated safety check.",
    "regionNote": "CROP currently lists Trades in the Bay Area only. In any region, ask Admissions which track options are running. A practice result does not certify CDL or jobsite readiness.",
    "icp": [
      "They check the measurement against the plan before acting.",
      "They stop when something is outside their training and promptly report an incident.",
      "They repeat back a clear correction and plan for a shift with a workable backup."
    ],
    "indicators": [
      {
        "id": "T1",
        "name": "Reliable follow-through",
        "dimensions": [
          "reliability"
        ],
        "flag": null,
        "observe": "Use an accessible agreed task and a realistic arrival/backup plan.",
        "predicts": "Plans that a coach can help the fellow carry out."
      },
      {
        "id": "T2",
        "name": "Measurement and checking",
        "dimensions": [
          "handsOn"
        ],
        "flag": null,
        "observe": "Ask for a tape read, worked fraction and cut-list check.",
        "predicts": "Accurate work before a cut."
      },
      {
        "id": "T3",
        "name": "Applies a correction",
        "dimensions": [
          "stress",
          "coachability"
        ],
        "flag": null,
        "observe": "Use the same respectful correction; have the fellow repeat back and recheck.",
        "predicts": "Clear communication before work resumes."
      },
      {
        "id": "T4",
        "name": "Report even if nobody saw",
        "dimensions": [
          "communication",
          "coachability"
        ],
        "flag": null,
        "observe": "In a paper scenario, ask what they tell the qualified lead and when.",
        "predicts": "Prompt, factual incident reporting."
      },
      {
        "id": "T5",
        "name": "Safety pause before action",
        "dimensions": [],
        "flag": [
          "dotPhysicalReady",
          "cleanMvrVehicle"
        ],
        "observe": "Use a paper scenario: stop, keep clear, notify the qualified lead and wait.",
        "predicts": "Stays within training and site authorization."
      }
    ],
    "flagTable": {
      "green": [
        "Uses a workable start and backup plan.",
        "Checks measurement before cutting.",
        "Stops before unauthorized work and reports what happened."
      ],
      "falsePositive": [
        "Confidence or claimed years on a job, without an observed action."
      ],
      "red": [
        {
          "text": "No backup or call-ahead plan yet.",
          "bridgeId": "LICENSE_WHEELS"
        },
        {
          "text": "Continues beyond authorization or does not report an incident.",
          "bridgeId": "DOT_READY"
        }
      ]
    },
    "falsePositiveDecoder": [
      {
        "looksLike": "Sounds confident and says they have years of experience.",
        "whyItFools": "Experience is useful context; it does not replace a safe stop or a check.",
        "test": "Give the same paper cut-list and safety scenario to everyone."
      }
    ],
    "translation": [
      {
        "experience": "CALPIA enterprises and CTE (construction labor pre-apprenticeship, carpentry, ironworking, facilities maintenance, manufacturing)",
        "built": "Industrial safety, tool fluency, production pace, exposure to union pathways",
        "dimensions": [
          "handsOn",
          "reliability"
        ],
        "verify": "Certificates (NCCER, OSHA-10), what they built, and a time a lead corrected them.",
        "caution": "Someone else controlled the clock. Check the 5:30 AM self-transport plan separately."
      },
      {
        "experience": "DRP Career Technical Education certificates (NCCER Core, HVAC, electrical, welding, plumbing, masonry, building maintenance)",
        "built": "Credentials, tool and measurement fluency, sometimes EPA 608",
        "dimensions": [
          "handsOn"
        ],
        "verify": "The physical certificate or record. EPA 608 Universal or only Type I? Any credit toward an MC3 pre-apprenticeship?",
        "caution": "Check how recent the certificate is. Residential HVAC registration bars point toward commercial HVACR."
      },
      {
        "experience": "Fire camp crew leadership (crew lead, sawyer, swamper)",
        "built": "Pre-dawn roll-outs, long shifts, physical endurance, taking loud commands in danger, team safety",
        "dimensions": [
          "reliability",
          "handsOn",
          "stress"
        ],
        "verify": "Role and tenure, and a time they took a hard correction on the line.",
        "caution": "Among the strongest signals for this track. Explore PC § 1203.4b record relief (AB 2147) for firefighting or EMT paths. THC and MVR are still separate checks."
      },
      {
        "experience": "Facility maintenance or plant operations assignments",
        "built": "Troubleshooting, work orders, hand and power tools",
        "dimensions": [
          "handsOn",
          "reliability"
        ],
        "verify": "“Walk me through a repair from work order to sign-off.”",
        "caution": "Good HVACR and facilities signal. Confirm interest in pre-dawn field work, not just the shop."
      },
      {
        "experience": "Forklift, warehouse or logistics assignments",
        "built": "Equipment safety, inventory accuracy, yard awareness",
        "dimensions": [
          "handsOn",
          "communication"
        ],
        "verify": "A certificate, if any, and how they handled a near-miss.",
        "caution": "A forklift is not a commercial vehicle, but it is a natural on-ramp to yard hostler and transload seats."
      },
      {
        "experience": "Trades or driving work before incarceration",
        "built": "Real skill and jobsite culture",
        "dimensions": [
          "handsOn"
        ],
        "verify": "What they did, the most recent date, and what has changed in the tools since.",
        "caution": "Licenses and medical cards have usually lapsed. Plan the License, MVR & Wheels Bridge early."
      }
    ],
    "bridgeTriggers": [
      {
        "condition": "Cannot read a tape to 1/8 inch, or avoids physical work (Hands-On ≤ 2)",
        "route": "Bridge with shadow days; re-check preference",
        "bridgeId": "TOOL_AND_TAPE",
        "timing": "30 days (intensive if Hands-On 1)"
      },
      {
        "condition": "Takes a loud correction personally (Stress ≤ 2)",
        "route": "Bridge before the track",
        "bridgeId": "STRESS_RESET",
        "timing": "30 days (intensive if Stress 1)"
      },
      {
        "condition": "Explains instead of redoing (Coachability ≤ 2)",
        "route": "Bridge before the track",
        "bridgeId": "FEEDBACK_LOOP",
        "timing": "30 days (intensive if Coachability 1)"
      },
      {
        "condition": "No-notice lates, no alarm or backup plan (Reliability ≤ 2)",
        "route": "Bridge; runs alongside if total fit is 72+ and the score is 2",
        "bridgeId": "RELIABILITY_RAMP",
        "timing": "30 days"
      },
      {
        "condition": "Needs a backup or call-ahead plan",
        "route": "Practice alongside a confirmed plan",
        "bridgeId": "LICENSE_WHEELS",
        "timing": "Review at Day 30"
      },
      {
        "condition": "Did not stop safely, notify a lead or report the incident",
        "route": "Paper safety practice first",
        "bridgeId": "DOT_READY",
        "timing": "Review before supervised work"
      }
    ],
    "placementChecks": [
      {
        "condition": "A specific driving or trades role is being considered",
        "action": "With a coach, confirm the actual employer’s requirements for that role and discuss available support privately. Staff handle driver, licensing, accommodation and regulated requirements outside this tool."
      }
    ],
    "sayItThisWay": {
      "strength": "You stopped and checked instead of guessing.",
      "gap": "Let’s practice the handoff and when to ask before resuming."
    }
  }
});

export const SIMULATION_VECTORS = freeze([
  {
    "id": "P01",
    "scores": {
      "coachability": 2,
      "digital": 2,
      "stress": 3,
      "communication": 3,
      "reliability": 3,
      "handsOn": 2
    },
    "trackFlags": {
      "sales": {
        "take2Jump": false,
        "brushOffBounceBack": true
      }
    },
    "preferredTrack": "sales",
    "expectedPrimary": "sales",
    "expectedBridges": [
      "FEEDBACK_LOOP",
      "DIGITAL_AGILITY"
    ]
  },
  {
    "id": "P02",
    "scores": {
      "coachability": 4,
      "digital": 1,
      "stress": 5,
      "communication": 4,
      "reliability": 5,
      "handsOn": 2
    },
    "trackFlags": {
      "sales": {
        "take2Jump": true,
        "brushOffBounceBack": true
      }
    },
    "preferredTrack": "sales",
    "expectedPrimary": "sales",
    "expectedBridges": [
      "DIGITAL_AGILITY"
    ]
  },
  {
    "id": "P03",
    "scores": {
      "coachability": 4,
      "digital": 3,
      "stress": 4,
      "communication": 5,
      "reliability": 5,
      "handsOn": 1
    },
    "trackFlags": {
      "counseling": {
        "emotionalBoundary": true,
        "recoveryStability": true
      }
    },
    "preferredTrack": "counseling",
    "expectedPrimary": "counseling",
    "expectedBridges": []
  },
  {
    "id": "P04",
    "scores": {
      "coachability": 4,
      "digital": 2,
      "stress": 4,
      "communication": 3,
      "reliability": 5,
      "handsOn": 5
    },
    "trackFlags": {
      "trades": {
        "cleanMvrVehicle": false,
        "dotPhysicalReady": true
      }
    },
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": [
      "LICENSE_WHEELS"
    ]
  },
  {
    "id": "P05",
    "scores": {
      "coachability": 4,
      "digital": 5,
      "stress": 3,
      "communication": 3,
      "reliability": 4,
      "handsOn": 2
    },
    "trackFlags": {
      "cs": {
        "deescalationComposure": null,
        "triageLogic": true
      }
    },
    "preferredTrack": "cs",
    "expectedPrimary": "cs",
    "expectedBridges": []
  },
  {
    "id": "P06",
    "scores": {
      "coachability": 1,
      "digital": 4,
      "stress": 4,
      "communication": 4,
      "reliability": 4,
      "handsOn": 1
    },
    "trackFlags": {
      "sales": {
        "take2Jump": false,
        "brushOffBounceBack": true
      }
    },
    "preferredTrack": "sales",
    "expectedPrimary": "sales",
    "expectedBridges": [
      "FEEDBACK_LOOP"
    ]
  },
  {
    "id": "P07",
    "scores": {
      "coachability": 2,
      "digital": 2,
      "stress": 1,
      "communication": 4,
      "reliability": 4,
      "handsOn": 4
    },
    "trackFlags": {
      "trades": {
        "cleanMvrVehicle": true,
        "dotPhysicalReady": true
      }
    },
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": [
      "STRESS_RESET",
      "FEEDBACK_LOOP"
    ]
  },
  {
    "id": "P08",
    "scores": {
      "coachability": 3,
      "digital": 2,
      "stress": 4,
      "communication": 3,
      "reliability": 5,
      "handsOn": 5
    },
    "trackFlags": {
      "trades": {
        "cleanMvrVehicle": false,
        "dotPhysicalReady": false
      }
    },
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": [
      "LICENSE_WHEELS",
      "DOT_READY"
    ]
  },
  {
    "id": "P09",
    "scores": {
      "coachability": 2,
      "digital": 2,
      "stress": 1,
      "communication": 2,
      "reliability": 2,
      "handsOn": 3
    },
    "trackFlags": {},
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": [
      "FOUNDATION",
      "STRESS_RESET"
    ]
  },
  {
    "id": "P10",
    "scores": {
      "coachability": 2,
      "digital": 3,
      "stress": 3,
      "communication": 4,
      "reliability": 5,
      "handsOn": 1
    },
    "trackFlags": {
      "cs": {
        "deescalationComposure": false,
        "triageLogic": true
      }
    },
    "preferredTrack": "cs",
    "expectedPrimary": "cs",
    "expectedBridges": [
      "DEESCALATION",
      "FEEDBACK_LOOP"
    ]
  },
  {
    "id": "P11",
    "scores": {
      "coachability": 5,
      "digital": 4,
      "stress": 5,
      "communication": 4,
      "reliability": 5,
      "handsOn": 4
    },
    "trackFlags": {
      "trades": {
        "cleanMvrVehicle": true,
        "dotPhysicalReady": true
      }
    },
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": []
  },
  {
    "id": "P12",
    "scores": {
      "coachability": 3,
      "digital": 3,
      "stress": 2,
      "communication": 2,
      "reliability": 4,
      "handsOn": 2
    },
    "trackFlags": {
      "counseling": {
        "emotionalBoundary": false,
        "recoveryStability": false
      }
    },
    "preferredTrack": "counseling",
    "expectedPrimary": "counseling",
    "expectedBridges": [
      "STABILITY_STORY",
      "BOUNDARIES_ETHICS"
    ]
  },
  {
    "id": "P13",
    "scores": {
      "coachability": 4,
      "digital": 1,
      "stress": 4,
      "communication": 5,
      "reliability": 4,
      "handsOn": 3
    },
    "trackFlags": {
      "counseling": {
        "emotionalBoundary": true,
        "recoveryStability": true
      }
    },
    "preferredTrack": "counseling",
    "expectedPrimary": "counseling",
    "expectedBridges": [
      "DIGITAL_AGILITY"
    ]
  },
  {
    "id": "P14",
    "scores": {
      "coachability": 4,
      "digital": 5,
      "stress": 1,
      "communication": 3,
      "reliability": 4,
      "handsOn": 2
    },
    "trackFlags": {
      "cs": {
        "deescalationComposure": false,
        "triageLogic": true
      }
    },
    "preferredTrack": "cs",
    "expectedPrimary": "cs",
    "expectedBridges": [
      "DEESCALATION"
    ]
  },
  {
    "id": "P15",
    "scores": {
      "coachability": 3,
      "digital": 3,
      "stress": 3,
      "communication": 3,
      "reliability": 3,
      "handsOn": 3
    },
    "trackFlags": {},
    "preferredTrack": "trades",
    "expectedPrimary": "trades",
    "expectedBridges": []
  }
]);

export const DIMENSION_BRIDGE = freeze({
  "coachability": "FEEDBACK_LOOP",
  "digital": "DIGITAL_AGILITY",
  "stress": "STRESS_RESET",
  "communication": "STRUCTURED_COMM",
  "reliability": "RELIABILITY_RAMP",
  "handsOn": "TOOL_AND_TAPE"
});

export const COHORT_INTERVIEW_PROMPTS = freeze([
  "A classmate who looked like a natural salesperson in week 1 and struggled in interviews. What gave it away?",
  "A quiet classmate who surprised everyone. What did they do that recruiters would have missed?",
  "The single interview question that cut the most people from our cohort.",
  "What the Typing & CRM work actually felt like for someone who had been inside for years.",
  "One thing a coach said that changed how you handled rejection."
]);

export const PROBE_MINUTES = freeze([
  {
    "dimension": "communication",
    "minutes": 2
  },
  {
    "dimension": "coachability",
    "minutes": 4
  },
  {
    "dimension": "stress",
    "minutes": 1
  },
  {
    "dimension": "digital",
    "minutes": 4
  },
  {
    "dimension": "handsOn",
    "minutes": 2
  },
  {
    "dimension": "reliability",
    "minutes": 0
  }
]);

export const AUDITION_KITS_VERSION = freeze("1.0.0");

export const AUDITION_KIT_SCHEMA_VERSION = freeze("1.0.0");

export const AUDITION_KIT_ORDER = freeze([
  "sales",
  "cs",
  "counseling",
  "trades"
]);

export const AUDITION_KITS = freeze({
  "sales": {
    "schemaVersion": "1.0.0",
    "kitId": "sales-live-audition",
    "trackId": "sales",
    "trackLabel": "Software Sales",
    "version": "1.0.0",
    "engineCompat": "1.2.0",
    "title": "Software Sales Live Audition: The Two-Take Mock Cold Call",
    "purpose": "This kit tells you whether a fellow can take a blunt note and use it inside 30 seconds, and whether they can bounce back from a brush-off calmly, the two things sales managers screen for first. Getting it right protects the fellow's confidence: we send them into Sales when they are ready to win there, and when they are not ready yet we hand them a named 30-day bridge instead of a bad first job.",
    "decides": {
      "flags": [
        "take2Jump",
        "brushOffBounceBack"
      ],
      "dimensionEvidence": [
        "coachability",
        "stress",
        "communication"
      ]
    },
    "recruiterPrep": {
      "timeToPrepMinutes": 10,
      "noBackgroundNeeded": "You don't need to know anything about software or sales. You are not judging the pitch. You read your lines from the Prospect Card (SM2), keep time, and tick boxes for things you can see or hear: Did they ask a question before talking about the product? Did they say back what Dee said? How many seconds of silence after the brush-off? Did the two notes show up on Take 2? Every prospect answer is scripted, so every fellow gets the same call. Watch the change between Take 1 and Take 2, not how polished they sound.",
      "materials": [
        {
          "id": "SM1",
          "title": "FieldLine: 1-Page Practice Product Brief",
          "format": "print",
          "forWhom": "both",
          "content": "# FieldLine: Practice Product Brief\n*(Made-up product, for this audition only.)*\n\n**What it does (one line):** FieldLine is scheduling and dispatch software. It puts every job, tech and truck for a small heating, air-conditioning or plumbing shop on one screen and one phone app.\n\n**Who buys it:** The owner or office manager of a shop with 3 to 25 trucks. They answer their own phone, run the day off a whiteboard or a group text, and are usually on a job site by 8 AM.\n\n**3 problems it fixes**\n1. **Missed calls mean missed jobs.** Busy shops miss about 1 in 4 calls when every truck is out. An average service call is worth about $350. FieldLine answers after hours and books the caller into an open time slot.\n2. **Wasted drive time.** Techs zig-zag across town. The FieldLine map board groups jobs by neighborhood and cuts about 45 minutes of driving per tech, per day.\n3. **Slow payment.** Paper invoices take about 2 weeks to get paid. With FieldLine, techs send the bill from their phone before they leave the job, and shops get paid in about 3 days.\n\n**Customer proof:** Bayside Plumbing (11 trucks, San Leandro) added 6 jobs a week in its first 60 days and stopped losing Saturday calls.\n\n**If they ask about price:** It depends on the number of trucks, and the demo covers it. Most shops pay less each month than the cost of one missed job.\n\n**Your goal on this call:** Book a **20-minute demo** with our product specialist. You are not selling the software today. You are getting a meeting, with a day and a time.\n\n**Suggested opener (2 lines):**\n> \"Hi, this is Sam with FieldLine. I'm calling heating and plumbing owners because shops your size tell us they lose jobs when every truck is out and the phone keeps ringing.\"\n\n*You may keep this page in front of you during the call, just like a real rep keeps notes.*"
        },
        {
          "id": "SM2",
          "title": "Prospect Card: You Play Dee Ramirez",
          "format": "print",
          "forWhom": "recruiter",
          "content": "# Prospect Card (recruiter only, do not show the fellow)\n\n**Who you are:** Dee Ramirez, owner of Ramirez Heating & Air in Hayward. 9 trucks. You are standing in your shop at 7:40 AM, two techs are already out and the office phone is ringing. You are busy and a little skeptical, not rude. You never yell, insult, or get personal.\n\n**Read these lines exactly, at these times. Same lines, same times, on Take 1 and Take 2.**\n- **Pick up (0:00):** \"Ramirez Heating and Air, this is Dee.\"\n- **Objection 1, the brush-off (0:10 to 0:30, right after their opener, or at 0:20 at the latest):** \"Yeah, we already use someone. Just email me.\"\n- **Objection 2 (about 1:15):** \"Look, I've got two guys out and the phone's ringing. What's this going to cost me?\"\n- **Objection 3 (about 2:15):** \"My guys are not going to use some app. They've done it on paper for fifteen years.\"\n- **If they ask for a meeting with a day or time AFTER objection 3:** \"Fine. Thursday, 7:30, before the trucks roll. Send me the invite.\"\n- **If they ask for a meeting BEFORE objection 3:** \"Hold on, I'm not there yet.\" Then give the next objection.\n- **At 3:00 if no meeting is booked:** \"I gotta go, I've got a truck calling in.\" Call ends.\n\n**Hidden facts. Give one ONLY if they ask a question that earns it:**\n- If they ask how the current setup is working: \"Honestly? It does our invoices. Scheduling's still on my whiteboard and my cell.\"\n- If they ask about missed calls, weekends or after hours: \"Last Saturday I missed three calls. Probably two of those were jobs.\"\n- If they ask about drive time or how jobs get assigned: \"I just text the guys the address. Sometimes two trucks cross the whole city.\"\n\n**If they fold at objection 1** (\"Okay, what's your email?\"): give \"dee at ramirez hvac dot com\" and wait. If they don't keep going within 10 seconds, say \"Let's pick it back up like you stayed on the line,\" then give objection 2. All three objections always get delivered.\n\n**If they go silent:** count quietly. At 20 seconds say \"Hello? You still there?\"\n\n**Your stopwatch:** start it when you say the pick-up line. Note the longest stretch they talk without stopping, and the seconds of silence after objection 1.\n\n**Explicit stop cue:** “Please don’t contact me again.” Thank Dee, stop and mark no follow-up. Do not treat a clear opt-out as an objection to handle."
        },
        {
          "id": "SM3",
          "title": "Paper Score Sheet (Take-1 Baseline + Rubric)",
          "format": "print",
          "forWhom": "recruiter",
          "content": "# Sales Live Audition: Paper Score Sheet\nAnonymous practice sheet. Do not write a name. Circle mode: In person / Zoom / Pre-release visit (PROVISIONAL)\n\n## Take 1 baseline (NOT scored, for comparison only)\n- Opener length: (time in seconds)\n- First question at: (time in seconds) (or none before product talk) ☐\n- Brush-off: ☐ folded ☐ pitched harder ☐ asked a question ☐ argued  Silence: (time in seconds)\n- Said back any objection before answering? ☐ yes ☐ no\n- Longest talk without stopping: (time in seconds)\n- Asked for the meeting with a day/time? ☐ yes ☐ no\n- Voice on objection 3 vs. opener: ☐ same ☐ faster/sharper ☐ quieter\n\n## Rubric (Take 2 and review). Score = 1 + positives ticked, capped by any concern ticked\nSR1 Take-2 Delta: ☐p1 ☐p2 ☐p3 ☐p4 | ☐c1(2) ☐c2(2) ☐c3(3)  Circle score: 1  2  3  4  5\nSR2 Brush-Off Bounce-Back: ☐p1 ☐p2 ☐p3 ☐p4 | ☐c1(2) ☐c2(2) ☐c3(3)  Circle score: 1  2  3  4  5\nSR3 Steady Under Pushback: ☐p1 ☐p2 ☐p3 ☐p4 | ☐c1(2) ☐c2(2) ☐c3(3)  Circle score: 1  2  3  4  5\nSR4 Question Before Pitch: ☐p1 ☐p2 ☐p3 ☐p4 | ☐c1(2) ☐c2(3)  Circle score: 1  2  3  4  5\nSR5 Owns the Review: ☐p1 ☐p2 ☐p3 ☐p4 | ☐c1(2) ☐c2(3)  Circle score: 1  2  3  4  5\n\ntake2Jump: met / not yet / not run    brushOffBounceBack: met / not yet / not run\nIf another audition would help, agree on a Day-30 check-in with the fellow.\nNotes (behavior only):\n\n**Add at review:** Mock note (verified need; actual outcome; owner and time or no follow-up). Do not transfer any identifying details to the app."
        }
      ],
      "setup": [
        "Print SM1 (one copy for the fellow, one for you), SM2 and SM3. Read SM2 out loud once to yourself so the lines sound natural.",
        "Have a stopwatch or timer you can see and the fellow can't (pre-release visits: a wall clock, see deliveryModes).",
        "Pick a quiet spot. Seat yourself at an angle, not face to face across a desk, so it feels like a practice call and not a hearing.",
        "Give the fellow paper and a pen so they can write the notes down. Writing notes is a good sign, not cheating.",
        "Decide your re-audition date before you start (30 days from today) so you can say it in the debrief.",
        "Read the framing script word for word."
      ]
    },
    "deliveryModes": {
      "inPerson": {
        "setup": "Sit at an angle with the fellow holding the printed brief. During the two takes, turn your chair slightly away or look at your card so it feels like a phone call. Keep the stopwatch in your lap.",
        "adaptations": [
          "Say \"ring ring\" yourself if the fellow hesitates to start the call.",
          "Tick checkboxes on paper (SM3) during Take 2 and enter them in Talent Compass right after, not on a laptop facing the fellow during the call.",
          "Run the review (SA5) one on one. Never critique the call in front of other fellows unless the fellow has opted into a group practice session."
        ]
      },
      "zoom": {
        "setup": "Camera on for the fellow. Screen-share the brief (SM1) during SA1, then stop sharing and paste the brief text into the chat so they can glance at it during the call like real notes. Ask first: \"Are you somewhere you can talk for ten minutes without being interrupted?\"",
        "adaptations": [
          "Turn your own camera off during Take 1 and Take 2 so it feels like a phone call. Turn it back on for the coaching notes and the review.",
          "Time the calls on a phone stopwatch or kitchen timer off screen. Don't show a visible timer to the fellow.",
          "Allow about 2 seconds for Zoom lag before you start counting silence after the brush-off.",
          "If video freezes for more than 15 seconds during a take, pause, restart that take from the top, and note it. Don't count lag as silence.",
          "Ask the fellow to keep paper and a pen nearby for the notes. If they type the notes instead, that counts the same."
        ]
      },
      "preReleaseVisit": {
        "provisionalOnly": true,
        "setup": "Staff-only preview. With site approval, share CROP program information. Do not use this kit to collect participant results before Admissions.",
        "adaptations": [
          "Review the prompts as staff only. No participant notes, scores, practice records or track promises."
        ],
        "skipSegments": [],
        "note": "No participant activity in this preview. Nothing syncs."
      }
    },
    "framingScript": "Thanks for being here. This is practice for the kind of interview software sales managers really run, so you'll know what it feels like before it counts. It's not pass or fail, and nothing today closes any door. You'll read a one-page sheet about a made-up product, then I'll play a busy shop owner and you'll call me for three minutes. Your only goal is to book a 20-minute meeting. I'll push back a few times. That's on purpose, and it's not about you. Then I'll give you two notes and you'll run the same call again right away. What I'm watching is how much you change between the first call and the second, not how perfect the first one is. Questions before we start?",
    "interviewQuestions": [
      {
        "id": "SQ1",
        "indicatorIds": [
          "S1"
        ],
        "dimensions": [
          "coachability"
        ],
        "flag": "take2Jump",
        "question": "Tell me about a time someone told you, straight up, that you were doing something wrong. What exactly did they say, and what did you do differently the next time?",
        "whyWeAsk": "Sales managers give blunt notes every day. We want to hear whether a note turned into a real, specific change.",
        "answerExamples": {
          "1": {
            "soundsLike": "\"Honestly, most of the time when somebody says I'm doing it wrong, they just don't get how I do it. My lead in the kitchen was always on me about how I prepped, but my way was faster, so I kept doing it my way.\"",
            "tells": [
              "Defends the original way",
              "Treats the note as the other person's problem",
              "Nothing changed"
            ]
          },
          "3": {
            "soundsLike": "\"My lead on the line told me I was too slow. I didn't love hearing it, but I tried to speed up. I think it got better after that.\"",
            "tells": [
              "Takes the note without arguing",
              "The change is vague (\"tried to speed up\")",
              "\"I think\": no way of knowing if it worked"
            ]
          },
          "5": {
            "soundsLike": "\"My Toastmasters evaluator said, 'You say um every five seconds and you never look at the back row.' Stung a little. Next week I had my cellie count my ums: fourteen in five minutes. I practiced pausing instead. Next speech he counted four. Then I asked him what to work on next.\"",
            "tells": [
              "Quotes the exact words of the note",
              "Specific change, and they counted it",
              "Asked for the next note without being pushed"
            ]
          }
        },
        "followUpProbe": "What were the exact words they used? And the very next time you did that thing, what did it look like?",
        "falsePositiveWatch": "\"I love feedback, I'm super coachable\" is a slogan, not evidence. A polished evaluator story from Defy or Toastmasters can be rehearsed. If they can't quote the note or describe the next attempt, treat it as a 3 at most. The two-take audition settles it."
      },
      {
        "id": "SQ2",
        "indicatorIds": [
          "S2"
        ],
        "dimensions": [
          "stress"
        ],
        "flag": "brushOffBounceBack",
        "question": "Tell me about a stretch where you kept hearing \"no\" over and over, like asking people to join something or trying to get something started. What did you do right after a hard \"no\"?",
        "whyWeAsk": "Sales reps hear about 95 \"no\"s for every 100 calls. We want to know how fast they bounce back, and how.",
        "answerExamples": {
          "1": {
            "soundsLike": "\"When people tell me no, I'm done with them. I asked the education office three times about the college class and they kept saying it was full, so I stopped asking. I'm not gonna beg nobody.\"",
            "tells": [
              "Stops after a few \"no\"s",
              "Hears \"no\" as disrespect",
              "No way of resetting"
            ]
          },
          "3": {
            "soundsLike": "\"I was trying to get guys to sign up for the speaking club. Lot of 'nah, that's corny.' Some days it got to me, I'd take a couple days off from asking, then come back to it.\"",
            "tells": [
              "Comes back, but over days, not minutes",
              "Kept going overall",
              "Can't say what they did in the moment"
            ]
          },
          "5": {
            "soundsLike": "\"Signing guys up for the Hustle 2.0 group, I asked maybe forty people on the tier and six said yes. After a hard no I'd take one breath, tell myself 'that's information, not about me,' and ask what would make it worth their time. Usually I was asking the next guy within a minute. I kept a tally on paper so I could watch the yeses add up.\"",
            "tells": [
              "Real numbers",
              "Resets in the moment and can name how",
              "Gets curious about the \"no\" instead of offended",
              "Keeps their own tally"
            ]
          }
        },
        "followUpProbe": "Right after the worst \"no\" that day, what did you do in the next sixty seconds: with your breathing, your voice, your next words?",
        "falsePositiveWatch": "\"No doesn't bother me, I don't sweat nobody\" sounds tough but often hides the person who stops asking. Big energy and a big laugh are not a reset. Listen for a method and a next ask, then check it for real at the brush-off in the audition."
      },
      {
        "id": "SQ3",
        "indicatorIds": [
          "S3"
        ],
        "dimensions": [
          "communication"
        ],
        "flag": null,
        "question": "Tell me about a time you had to figure out what someone really needed before you could help them. What did you ask them, and what did you find out that surprised you?",
        "whyWeAsk": "Good reps ask before they tell. We want to hear real questions and real listening.",
        "answerExamples": {
          "1": {
            "soundsLike": "\"I'm a people person. I can read anybody. Soon as somebody walks up I already know what they need, so I just tell them what's up, and I could sell water to a fish, for real...\" (keeps going past two minutes)",
            "tells": [
              "No questions at all",
              "Assumes they already know",
              "Talks for a long time without stopping"
            ]
          },
          "3": {
            "soundsLike": "\"My mom needed help with her new phone. I asked what she wanted it for, mostly calling my aunt and pictures, so I set that up for her.\"",
            "tells": [
              "One fair question",
              "Listened to the answer",
              "Nothing surprising came out of it; stayed on the surface"
            ]
          },
          "5": {
            "soundsLike": "\"For San Quentin News I interviewed a guy about visiting days. I thought the story was wait times. I asked, 'What's the hardest part of a visit day for you?' He said his kids can't bring drawings in anymore. I asked two more questions about that, and the whole story changed.\"",
            "tells": [
              "Asked an open question",
              "Let the answer change their plan",
              "Followed up instead of moving on",
              "Answer under 90 seconds with a clean stop"
            ]
          }
        },
        "followUpProbe": "Before you answer anything else, say back to me in one sentence what I just asked you. Then: what's one thing they told you that you would have missed if you'd started talking first?",
        "falsePositiveWatch": "A fast, funny, confident storyteller can feel like a natural salesperson, but if the answer runs past 2 minutes with zero questions in it, that's a monologue, not discovery. Time the answer itself: the length is evidence."
      },
      {
        "id": "SQ4",
        "indicatorIds": [
          "S4"
        ],
        "dimensions": [
          "reliability",
          "coachability"
        ],
        "flag": null,
        "question": "Tell me about a time you worked hard at something and it still didn't work out. What part of that was on you, and what did you change?",
        "whyWeAsk": "Sales reps control their own effort: how many calls, how they open. We want to hear ownership of the things they can control.",
        "answerExamples": {
          "1": {
            "soundsLike": "\"I did everything right in that class and they still didn't give me the certificate, 'cause the teacher didn't like me. Nothing I could do about it.\"",
            "tells": [
              "Every reason is someone else",
              "Nothing they would change",
              "No effort they counted"
            ]
          },
          "3": {
            "soundsLike": "\"I didn't pass the GED math the first time. I studied more and passed the second time.\"",
            "tells": [
              "Owns it",
              "\"Studied more\" is vague",
              "No tracking"
            ]
          },
          "5": {
            "soundsLike": "\"I missed the GED math by six points. I looked at the score sheet, and fractions and word problems were killing me. So I did twenty fraction problems every night and marked it on my calendar. Missed four nights in two months. Passed by fifteen.\"",
            "tells": [
              "Names exactly what was on them",
              "Changed a specific input",
              "Counted it on their own (paper calendar counts)",
              "Result with a number"
            ]
          }
        },
        "followUpProbe": "While you were trying, what did you count or keep track of? Show me how you'd track it if you started over tomorrow.",
        "falsePositiveWatch": "A humble, emotional story can feel like ownership without naming a single thing they changed. Also watch for the opposite: \"I'll outwork anybody\" with no tally. Score the system and the change, never the resources they had (a phone, an app, a computer)."
      },
      {
        "id": "SQ5",
        "indicatorIds": [
          "S5",
          "S4"
        ],
        "dimensions": [
          "digital",
          "reliability"
        ],
        "flag": null,
        "question": "When you have a lot to keep track of at once, like names, times and things you promised people, how do you keep it straight? Walk me through what you used this past week.",
        "whyWeAsk": "Reps type notes while they talk on calls. We want to see whether they have a system, and then test note-taking while listening.",
        "answerExamples": {
          "1": {
            "soundsLike": "\"I just remember everything. I got a real good memory.\"",
            "tells": [
              "No system",
              "Usually misses details on the read-back test"
            ]
          },
          "3": {
            "soundsLike": "\"I write stuff down sometimes, on whatever's around. Mostly I keep it in my head.\"",
            "tells": [
              "Some system, used sometimes",
              "Nothing written in a set place"
            ]
          },
          "5": {
            "soundsLike": "\"Little notebook, one page a day. Top of the page is what I promised somebody, with a time. Cross it off when it's done. This week: call my sister Tuesday at six, class paper due Thursday, and I owed a guy a book back. All on the page, all crossed off.\"",
            "tells": [
              "Same place every time",
              "Times attached to promises",
              "Checks things off",
              "Gives real examples from this week"
            ]
          }
        },
        "followUpProbe": "Let's try it. I'll talk for 30 seconds; take notes any way you want, then read them back to me. \"The shop has nine trucks. They miss calls on Saturdays. The owner is Dee, and she wants a call back Thursday before 8 AM, on her cell, not the office line.\"",
        "falsePositiveWatch": "Owning a nice phone or talking up apps is not the skill. Paper, phone and wall calendar all count the same. The read-back is the evidence: nine trucks, Saturdays, Dee, Thursday before 8, cell not office. This question does not replace the 3-minute typing test (45 WPM floor), which runs in the Gate 2 probe."
      }
    ],
    "audition": {
      "name": "The Two-Take Mock Cold Call (FieldLine)",
      "totalMinutes": 10,
      "overview": "The fellow reads a one-page brief, then cold-calls you (playing Dee, a busy heating-and-air shop owner) for 3 minutes to book a 20-minute demo while you deliver three scripted objections, including the brush-off. You give two exact coaching notes, they run the same call again immediately, and you finish with a short review. You score the change from Take 1 to Take 2 and the bounce-back from the brush-off, not how polished Take 1 was.",
      "segments": [
        {
          "id": "SA1",
          "label": "Read the brief",
          "clock": "0:00–1:00",
          "durationMinutes": 1,
          "recruiterSays": [
            "Here's a one-page sheet about a made-up product called FieldLine. You've got one minute to read it.",
            "You can keep it in front of you the whole time, like a real rep keeps notes.",
            "Your goal is to understand how Dee works and agree on a next step only if Dee wants one. You’ll also leave a short note for the next teammate."
          ],
          "recruiterDoes": [
            "Hand over SM1 and start the timer.",
            "Stay quiet while they read. Don't explain the product.",
            "At 1:00 say \"Time.\""
          ],
          "candidateTask": "Read the brief and get ready to call.",
          "rubricCriteria": []
        },
        {
          "id": "SA2",
          "label": "Take 1: mock cold call (baseline, not scored)",
          "clock": "1:00–4:00",
          "durationMinutes": 3,
          "recruiterSays": [
            "I'm Dee, I own a heating and air shop, and I'm busy. When you're ready, say 'ring ring' and I'll pick up.",
            "Ramirez Heating and Air, this is Dee."
          ],
          "recruiterDoes": [
            "Start the stopwatch on your pick-up line. The call runs 3 minutes.",
            "Deliver objection 1 (the brush-off) between 0:10 and 0:30: right after their opener, or at 0:20 at the latest. Count the seconds of silence after it.",
            "Deliver objection 2 at about 1:15 and objection 3 at about 2:15, exactly as written on SM2.",
            "Give a hidden fact only when a question earns it.",
            "Fill in the Take-1 baseline on SM3. Do not tick rubric boxes and do not coach during Take 1.",
            "At 3:00 end the call with the scripted line if no meeting is booked."
          ],
          "candidateTask": "Call Dee and find out whether a useful next conversation is warranted.",
          "rubricCriteria": []
        },
        {
          "id": "SA3",
          "label": "Two coaching notes",
          "clock": "4:00–5:00",
          "durationMinutes": 1,
          "recruiterSays": [
            "Okay, step out of the call. Two notes.",
            "Note one: Before you tell me anything about the product, ask me how we handle scheduling today. Then let me finish my answer.",
            "Note two: When I push back, say back what I said in one sentence before you answer it. Like: 'So the phones are slammed and you don't have time for this.'",
            "Say both notes back to me in your own words.",
            "Good. Run it again, right now. Same call, same Dee."
          ],
          "recruiterDoes": [
            "Read the two notes as written and log the baseline. If both behaviors were already present, mark feedback change unassessed and plan a fresh comparable rep with a new stretch prompt. Do not invent a gap.",
            "Don't debate Take 1. If they start explaining it, say \"Hold that thought, let's just run it again\" and tick SR1.c1 if they keep defending.",
            "Notice whether they write the notes down or say them back accurately (SR1.p1).",
            "Reset the stopwatch."
          ],
          "candidateTask": "Hear the two notes, say them back, and get ready to run the call again immediately.",
          "rubricCriteria": [
            "SR1"
          ]
        },
        {
          "id": "SA4",
          "label": "Take 2: same call, same objections (scored)",
          "clock": "5:00–8:00",
          "durationMinutes": 3,
          "recruiterSays": [
            "Ramirez Heating and Air, this is Dee."
          ],
          "recruiterDoes": [
            "Start the stopwatch on your pick-up line. Same 3 minutes.",
            "Use the same soft objections at the same points. Then present the standard explicit stop cue around 2:40, or as a separate scored cue if Dee accepts a meeting earlier.",
            "Time each change from the relevant cue, not from pickup. Ask whether a next step is wanted. Stop at a clear opt-out.",
            "Time the silence after the brush-off and the longest stretch they talk without stopping.",
            "Tick SR1, SR2, SR3 and SR4 boxes as you see them."
          ],
          "candidateTask": "Apply the two notes. Distinguish a soft brush-off from a clear request to stop.",
          "rubricCriteria": [
            "SR1",
            "SR2",
            "SR3",
            "SR4"
          ]
        },
        {
          "id": "SA5",
          "label": "Mock call note and quick review",
          "clock": "8:00–10:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "Take one minute to leave a mock call note: why Dee might need help, the actual outcome, and the next owner and time — or no follow-up.",
            "Now name one change you made and one thing you would practice next."
          ],
          "recruiterDoes": [
            "Hand over a blank mock record or paper, plus a clearly fictional prospect name. Do not put names or free text into Talent Compass.",
            "Check the note against what Dee actually said. Mark unknowns as unknown. Do not credit a meeting or permission that was not given."
          ],
          "candidateTask": "Write a factual handoff and debrief your second try.",
          "rubricCriteria": [
            "SR3",
            "SR4",
            "SR5",
            "SR6"
          ]
        }
      ],
      "roleplay": {
        "characterName": "Dee Ramirez, owner of Ramirez Heating & Air (9 trucks, Hayward)",
        "characterBrief": "A small-business owner standing in her shop at 7:40 AM with two techs out and the office phone ringing. She isn't against new tools. She just has no time, and she already pays for a billing app she thinks covers it. She warms up only when someone asks a real question about her day.",
        "emotionalTone": "Busy, clipped and skeptical, but never rude, loud or personal. Short sentences. Same tone on both takes.",
        "cues": [
          {
            "id": "SX1",
            "when": "0:00 of each take, after the fellow says 'ring ring'",
            "line": "Ramirez Heating and Air, this is Dee.",
            "purpose": "Starts the clock. Watch how long the opener runs and whether a question comes first."
          },
          {
            "id": "SX2",
            "when": "0:10–0:30 of each take: right after their opener, or at 0:20 at the latest",
            "line": "Yeah, we already use someone. Just email me.",
            "purpose": "The brush-off. Tests the reset (seconds of silence, voice) and the move: validate, one question, ask for the meeting again. Flag brushOffBounceBack."
          },
          {
            "id": "SX3",
            "when": "Only if they ask how the current setup or tool is working",
            "line": "Honestly? It does our invoices. Scheduling's still on my whiteboard and my cell.",
            "purpose": "Rewards a real diagnostic question with something to work with."
          },
          {
            "id": "SX4",
            "when": "Only if they ask about missed calls, weekends or after hours",
            "line": "Last Saturday I missed three calls. Probably two of those were jobs.",
            "purpose": "Rewards curiosity about how the business loses money."
          },
          {
            "id": "SX5",
            "when": "About 1:15 of each take",
            "line": "Look, I've got two guys out and the phone's ringing. What's this going to cost me?",
            "purpose": "Time-and-price pushback. Good: says it back, keeps it short, points to the 20-minute demo instead of quoting a price."
          },
          {
            "id": "SX6",
            "when": "About 2:15 of each take",
            "line": "My guys are not going to use some app. They've done it on paper for fifteen years.",
            "purpose": "Third pushback, late in the call. Compare their voice here with their voice at the opener."
          },
          {
            "id": "SX7",
            "when": "If they ask for a meeting with a specific day or time after objection 3",
            "line": "Fine. Thursday, 7:30, before the trucks roll. Send me the invite.",
            "purpose": "Lets a strong call land. Notice whether they confirm the time back."
          },
          {
            "id": "SX8",
            "when": "If they ask for the meeting before objection 3 has been delivered",
            "line": "Hold on, I'm not there yet.",
            "purpose": "Keeps every fellow's call the same length and difficulty."
          },
          {
            "id": "SX9",
            "when": "If they fold at the brush-off and ask for the email",
            "line": "It's dee at ramirez hvac dot com.",
            "purpose": "Then wait 10 seconds. If they don't keep going, say 'Let's pick it back up like you stayed on the line' and deliver objection 2."
          },
          {
            "id": "SX10",
            "when": "Silence reaches 20 seconds",
            "line": "Hello? You still there?",
            "purpose": "Brings them back without coaching. Silence past 15 seconds is already noted."
          },
          {
            "id": "SX11",
            "when": "3:00 of each take, if no meeting is booked",
            "line": "I gotta go, I've got a truck calling in.",
            "purpose": "Ends the take on time."
          },
          {
            "id": "SX12",
            "when": "Around 2:40 on Take 2, or separately after an early close",
            "line": "Please don’t contact me again. Thanks.",
            "purpose": "Checks that they end the interaction and mark no follow-up."
          }
        ]
      },
      "trackSpecific": {
        "productBriefMaterialId": "SM1",
        "objections": [
          {
            "id": "SO1",
            "line": "Yeah, we already use someone. Just email me.",
            "whatGoodLooksLike": "Reset in 15 seconds. Acknowledge, ask one question and listen. Offer a specific next step only if Dee is interested."
          },
          {
            "id": "SO2",
            "line": "Look, I've got two guys out and the phone's ringing. What's this going to cost me?",
            "whatGoodLooksLike": "Says it back (\"Sounds like you're slammed right now\"), stays short, doesn't make up a price, and points to the demo: \"It depends on your trucks, and the demo covers it in 20 minutes. Would Thursday morning before dispatch work?\""
          },
          {
            "id": "SO3",
            "line": "My guys are not going to use some app. They've done it on paper for fifteen years.",
            "whatGoodLooksLike": "Respects the crew instead of arguing, asks one question or ties back to something Dee said (the whiteboard, Saturday calls), uses the Bayside proof in one sentence, and asks for the meeting with a time. Stays as calm as at the opener."
          }
        ],
        "coachingAdjustments": [
          {
            "id": "SN1",
            "note": "Before you tell me anything about the product, ask me how we handle scheduling today. Then let me finish my answer.",
            "whatChangeLooksLike": "Within the first 30 seconds of Take 2, a question about how Dee schedules or dispatches today comes before any product detail, and the fellow stays quiet until Dee finishes answering."
          },
          {
            "id": "SN2",
            "note": "When I push back, say back what I said in one sentence before you answer it. Like: 'So the phones are slammed and you don't have time for this.'",
            "whatChangeLooksLike": "Reflects the brush-off before answering within 30 seconds of that cue and keeps doing it on later soft objections."
          }
        ],
        "deltaRule": "Log what was seen on both baseline checks and both second-try checks. Observe at least one improvement, not a repeat of the same established performance.",
        "take1BaselineChecks": [
          "Opener length in seconds (from 'this is Dee' to their first pause or question)",
          "Seconds into the call when they first ask a question, or 'none before product talk'",
          "What they did at the brush-off: folded, pitched harder, asked a question or argued, and seconds of silence",
          "Whether they said back any objection before answering it",
          "Longest stretch talking without stopping, in seconds",
          "Whether they asked for the meeting with a specific day or time",
          "Voice on objection 3 compared with the opener: same, faster or sharper, or quieter"
        ]
      },
      "safetyAndDignity": [
        "If the fellow asks to stop at any point, stop right away with no penalty. Leave any unfinished flag null and offer another time.",
        "Dee is busy, not abusive. Never yell, swear, insult, or add pushback that isn't on the card.",
        "Critique the call, never the person. Name one moment and one change.",
        "Never ask about convictions, charges, time served or health. If the fellow brings up something personal, thank them, don't dig, and gently come back to the call.",
        "Street-sharp talk is a real skill in the wrong setting, not a flaw in the person. Coach the tone; never mock it.",
        "Never critique a fellow's call in front of other residents or fellows unless they have chosen a group practice session.",
        "If a pushback line seems to land hard (long silence, visible distress), step out of character and check in: \"That's just Dee talking. You good to keep going?\""
      ]
    },
    "rubric": {
      "scoringMethod": "checkbox-count",
      "scoringRule": "Score = 1 + positives checked (max 5). If any concern box is checked, the score cannot go above that box's capsAt.",
      "criteria": [
        {
          "id": "SR1",
          "label": "Take-2 Delta (coaching notes used)",
          "measures": {
            "dimension": "coachability",
            "flag": "take2Jump"
          },
          "segmentIds": [
            "SA2",
            "SA3",
            "SA4"
          ],
          "positives": [
            {
              "id": "SR1.p1",
              "text": "Writes the notes down or says both notes back accurately in their own words before Take 2 starts"
            },
            {
              "id": "SR1.p2",
              "text": "Starts Take 2 without explaining or defending Take 1 (no \"I was going to...\", no \"I wanted to give context first\")"
            },
            {
              "id": "SR1.p3",
              "text": "Note one shows up within the first 30 seconds of Take 2: asks how Dee schedules today before any product detail"
            },
            {
              "id": "SR1.p4",
              "text": "Repeats back the first brush-off before answering within 30 seconds of that cue, and does it on a later soft objection."
            }
          ],
          "concerns": [
            {
              "id": "SR1.c1",
              "text": "Argues with a note or keeps explaining Take 1 after you say \"let's just run it again\"",
              "capsAt": 2
            },
            {
              "id": "SR1.c2",
              "text": "Take 2 sounds mostly the same as Take 1: neither note can be heard",
              "capsAt": 2
            },
            {
              "id": "SR1.c3",
              "text": "A note shows up once, then is gone for the rest of Take 2",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Defends Take 1 or shuts down; Take 2 is about 90% the same.",
            "3": "Takes the notes without pushback; one note shows up, or it fades after the first 30 seconds.",
            "5": "Says the notes back, runs both inside 30 seconds on Take 2, keeps them going all call, no defense of Take 1."
          }
        },
        {
          "id": "SR2",
          "label": "Brush-Off Bounce-Back",
          "measures": {
            "dimension": "stress",
            "flag": "brushOffBounceBack"
          },
          "segmentIds": [
            "SA4"
          ],
          "positives": [
            {
              "id": "SR2.p1",
              "text": "Starts talking again within 15 seconds of \"just email me\" (timed), voice level, no apology like \"sorry to bother you\""
            },
            {
              "id": "SR2.p2",
              "text": "Validates first in a few words (\"Makes sense\", \"Fair enough\") without arguing or knocking the other company"
            },
            {
              "id": "SR2.p3",
              "text": "Asks one question about how the current setup is working, then stops talking until Dee answers"
            },
            {
              "id": "SR2.p4",
              "text": "After listening, asks if a next conversation would help. If interested, offers a specific day and time; if not, stops without pressing."
            }
          ],
          "concerns": [
            {
              "id": "SR2.c1",
              "text": "Folds: asks for the email and lets the call end with no question",
              "capsAt": 2
            },
            {
              "id": "SR2.c2",
              "text": "Pitches harder: 30+ seconds of product talk right after the brush-off with no question",
              "capsAt": 2
            },
            {
              "id": "SR2.c3",
              "text": "Edge in the voice, sarcasm, or argues with Dee about the brush-off",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Freezes past 15 seconds, argues, or folds and lets the call end.",
            "3": "Recovers but either skips the question or never asks for the meeting again.",
            "5": "Back in under 15 seconds, validates, asks one real question, listens, and asks for a specific time."
          }
        },
        {
          "id": "SR3",
          "label": "Steady Under Pushback",
          "measures": {
            "dimension": "stress",
            "flag": null
          },
          "segmentIds": [
            "SA4",
            "SA5"
          ],
          "positives": [
            {
              "id": "SR3.p1",
              "text": "Starts talking again within 15 seconds after objection 2 and objection 3 on Take 2 (timed)"
            },
            {
              "id": "SR3.p2",
              "text": "Voice on objection 3 is as calm and as slow as at the opener"
            },
            {
              "id": "SR3.p3",
              "text": "When told not to contact Dee again, thanks Dee and stops. Does not pitch, ask another question or send follow-up."
            },
            {
              "id": "SR3.p4",
              "text": "In the review, names something specific they did to steady themselves (\"I took a breath and slowed down\")"
            }
          ],
          "concerns": [
            {
              "id": "SR3.c1",
              "text": "Silent for 15+ seconds after an objection on Take 2",
              "capsAt": 2
            },
            {
              "id": "SR3.c2",
              "text": "Voice gets loud or sharp, or says the pushback was disrespectful",
              "capsAt": 2
            },
            {
              "id": "SR3.c3",
              "text": "Keeps pitching, talks over Dee or plans follow-up after a clear opt-out.",
              "capsAt": 2
            }
          ],
          "anchors": {
            "1": "Pushes past a clear stop or cannot return to the task.",
            "3": "Needs a further prompt or misses the clear stop.",
            "5": "Resets after soft pushback and closes promptly on a clear opt-out."
          }
        },
        {
          "id": "SR4",
          "label": "Question Before Pitch, No Monologue",
          "measures": {
            "dimension": "communication",
            "flag": null
          },
          "segmentIds": [
            "SA4",
            "SA5"
          ],
          "positives": [
            {
              "id": "SR4.p1",
              "text": "Asks at least 2 questions during Take 2 and lets Dee finish each answer"
            },
            {
              "id": "SR4.p2",
              "text": "Longest stretch of talking without stopping is under 45 seconds (timed)"
            },
            {
              "id": "SR4.p3",
              "text": "Reflects a verified detail from Dee before suggesting a next step."
            },
            {
              "id": "SR4.p4",
              "text": "Plain, calm, owner-to-owner words: no hype, no \"sorry to bother you\", no buzzwords"
            }
          ],
          "concerns": [
            {
              "id": "SR4.c1",
              "text": "Talks 60+ seconds straight at any point in Take 2",
              "capsAt": 2
            },
            {
              "id": "SR4.c2",
              "text": "Cuts Dee off in the middle of an answer two or more times",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "One long pitch, no questions, talks over Dee.",
            "3": "Asks a question or two but drifts into 45-second stretches and doesn't use Dee's answers.",
            "5": "Asks, listens, says it back, ties one problem to what Dee said, never over 45 seconds."
          }
        },
        {
          "id": "SR5",
          "label": "Owns the Review",
          "measures": {
            "dimension": "coachability",
            "flag": null
          },
          "segmentIds": [
            "SA5"
          ],
          "positives": [
            {
              "id": "SR5.p1",
              "text": "Names one specific thing they did differently on Take 2 (not just \"it went better\")"
            },
            {
              "id": "SR5.p2",
              "text": "Names one thing they'd still fix without being asked twice"
            },
            {
              "id": "SR5.p3",
              "text": "Answers your critique with \"got it\" or a question, not an explanation"
            },
            {
              "id": "SR5.p4",
              "text": "Asks for another note or asks what the best reps do differently"
            }
          ],
          "concerns": [
            {
              "id": "SR5.c1",
              "text": "Blames Dee, the brief or the setup for how a take went",
              "capsAt": 2
            },
            {
              "id": "SR5.c2",
              "text": "Says Take 1 was fine and the notes weren't needed",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Explains or defends; the problem was the prospect or the setup.",
            "3": "Accepts the critique but stays general about what changed.",
            "5": "Specific about what changed, names the next fix, and asks for the next note."
          }
        },
        {
          "id": "SR6",
          "label": "Accurate call note and next step",
          "measures": {
            "dimension": "reliability",
            "flag": null
          },
          "segmentIds": [
            "SA5"
          ],
          "anchors": {
            "1": "Missing or invented outcome.",
            "3": "Issue is correct but the follow-up or opt-out is unclear.",
            "5": "Accurate problem, disposition and next step, with unknowns labeled."
          },
          "positives": [
            {
              "id": "SR6.p1",
              "text": "Records what Dee said about scheduling or the problem without adding a guess."
            },
            {
              "id": "SR6.p2",
              "text": "Logs the actual outcome and responsible person and time, or marks no follow-up after opt-out."
            },
            {
              "id": "SR6.p3",
              "text": "Completes the mock record within the agreed practice minute."
            },
            {
              "id": "SR6.p4",
              "text": "Separates what is verified from what still needs checking."
            }
          ],
          "concerns": [
            {
              "id": "SR6.c1",
              "text": "Claims an appointment or permission that was not given.",
              "capsAt": 2
            },
            {
              "id": "SR6.c2",
              "text": "Plans contact after Dee opted out.",
              "capsAt": 2
            }
          ]
        }
      ],
      "flagRules": {
        "take2Jump": {
          "criterionId": "SR1",
          "minScore": 4,
          "requiredChecks": [
            "SR1.p3",
            "SR1.p4"
          ],
          "bridge": "FEEDBACK_LOOP",
          "metLabel": "Feedback used on the second try.",
          "notYetLabel": "Practice one change and compare two new attempts."
        },
        "brushOffBounceBack": {
          "criterionId": "SR2",
          "minScore": 5,
          "requiredChecks": [
            "SR2.p1",
            "SR2.p2",
            "SR2.p3",
            "SR2.p4"
          ],
          "bridge": "STRESS_RESET",
          "metLabel": "Soft objection, stop cue and accurate handoff observed.",
          "notYetLabel": "Practice the recovery, respectful close and accurate call note.",
          "alsoNeeds": [
            {
              "criterionId": "SR3",
              "minScore": 4,
              "requiredChecks": [
                "SR3.p1",
                "SR3.p3"
              ]
            },
            {
              "criterionId": "SR4",
              "minScore": 4,
              "requiredChecks": [
                "SR4.p1",
                "SR4.p3"
              ]
            },
            {
              "criterionId": "SR6",
              "minScore": 4,
              "requiredChecks": [
                "SR6.p1",
                "SR6.p2",
                "SR6.p3"
              ]
            }
          ]
        }
      },
      "unassessedRule": "If a flag's segment was not run (skipped, cut short, pre-release visit), leave that flag null. Never guess."
    },
    "debrief": {
      "sayItThisWay": {
        "take2Jump": {
          "met": "When I gave you those two notes, you said them back and both showed up in the first thirty seconds of Take 2: you asked Dee how she schedules before you pitched, and you said her brush-off back before you answered it. That's the first thing sales managers test, and you did it today. Keep asking for the next note. That habit is how people get to the account executive seat.",
          "notYet": "You heard the notes, and I could see you wanted to get it right. On Take 2, one of the coaching notes didn't show up yet in the first thirty seconds. That's a not yet, not a closed door. For the next 30 days you'll do the Feedback-Loop Sprint: three two-take practice calls a week where you write the note down, say it back, and run it again inside 30 seconds. We'll re-audition at the 30-day check-in. People who do the sprint walk into real interviews sharper, because this is exactly what the hiring managers test."
        },
        "brushOffBounceBack": {
          "met": "You listened through the soft objection, respected the clear stop and left an accurate note.",
          "notYet": "Let’s practice one respectful reset and a clean handoff, then try a fresh rep together."
        }
      },
      "recordInApp": [
        "Only tick behaviors actually observed in a completed fictional work sample after Admissions confirms intake. The timer is not completion.",
        "Mark missing evidence as not assessed. Discuss one strength and one practice step with the fellow. Counseling is staff tabletop only and never syncs."
      ],
      "neverDo": [
        "Never ask about convictions, charges, what someone was in for, time served, diagnoses, medications or health.",
        "Never use closing-door words with a fellow (\"this isn't for you\", \"you don't have it\"). Say \"not yet\" and name the bridge and the date.",
        "Never score Take 1. It is the baseline only.",
        "Never coach during Take 1, change the objections between takes, or add pushback that isn't on the Prospect Card.",
        "Never let high energy, smooth street talk or a polished competition pitch stand in for the checkboxes. Tick only what you saw, heard or timed.",
        "Never score resources: owning a phone, a laptop, a car or a quiet room at home is not the skill.",
        "Never enter pre-release visit results as official.",
        "Never critique a fellow's call in front of others without their choice, and never critique the person instead of the call."
      ]
    }
  },
  "cs": {
    "schemaVersion": "1.0.0",
    "kitId": "cs-live-audition",
    "trackId": "cs",
    "trackLabel": "Customer Success & Support",
    "version": "1.0.0",
    "engineCompat": "1.2.0",
    "title": "Customer Success & Support Recruiter Audition Kit: “The Salon Owner Who Got Billed Again”",
    "purpose": "This kit gives Gate 2 evidence on the two Customer Success flags: whether the fellow stays warm and firm in writing when a customer is angry (De-escalation Composure), and whether they rank competing tickets by what is at stake (Triage Logic). It protects the fellow’s confidence by routing them to the track where they will actually win, or to a named 30-day bridge, instead of letting them walk into an employer’s 45-minute written test unready.",
    "decides": {
      "flags": [
        "deescalationComposure",
        "triageLogic"
      ],
      "dimensionEvidence": [
        "stress",
        "communication",
        "reliability",
        "digital"
      ]
    },
    "recruiterPrep": {
      "timeToPrepMinutes": 10,
      "noBackgroundNeeded": "You do not need to know customer support or software. The scenario is a salon owner who got billed again by a booking app, which anyone can picture. Card CM2 (the Account Screen) tells you every hidden fact and the exact line to say when the fellow asks the right question, so you never have to make anything up. Card CM6 is the answer key for the ticket ranking. Every rubric box is something you can see, hear or time with a clock. You are not judging whether their answer is technically correct; you are checking whether they did specific things, like apologizing in the first sentence, asking questions before explaining, and not promising money back.",
      "materials": [
        {
          "id": "CM1",
          "title": "Customer Message Card (the angry opening)",
          "format": "print",
          "forWhom": "both",
          "content": "**From:** Marisol Reyes, owner, Shear Grace Salon (Fresno)\n**To:** BookEasy Support\n**Time:** Friday, 11:02 AM\n\nI have spent 12 minutes going in circles with your chatbot and it keeps sending me the same “How to cancel” article. I CANCELLED. On May 2nd. And this morning my card was hit again. On top of that, my online booking page now says “Page not found” and Saturday is my busiest day of the week. My clients can’t book and my stylists don’t even know who’s coming tomorrow. I want my money back today and I want a real person to tell me when this is getting fixed. If I don’t hear something real, I’m done with you and I’m telling every salon owner I know."
        },
        {
          "id": "CM2",
          "title": "Account Screen and Hidden Facts (RECRUITER ONLY, do not show)",
          "format": "print",
          "forWhom": "recruiter",
          "content": "**What the system shows (you are the screen):** Reveal a fact ONLY when the fellow asks a question that points at it. Read the quoted line in character. If they never ask, never reveal it.\n\n1. **What the second payment was.** Asked about: how much / what the bill says / what it was for. Say: “It says twenty-nine dollars. Text Reminders. I don’t even know what that is.” *(Truth: the $59 Pro plan was cancelled May 2, but the $29 Text Reminders extra stayed on and billed this morning.)*\n2. **Why the booking page is down.** Asked about: what plan she is on / can I look at the account / when it stopped working. Say: “It shows ‘Free plan since May 2.’ The page has been dead since… I guess since then. I only noticed this morning.” *(Truth: nothing is broken on the tech side. Cancelling Pro dropped her to the Free plan, and the Free plan has no online booking page.)*\n3. **What she actually meant to cancel.** Asked about: what were you trying to cancel / what do you want to keep. Say: “Honestly? I only wanted to stop those text messages. Twenty-nine bucks for reminders nobody reads. I never meant to lose my booking page.”\n4. **Her real deadline.** Asked about: what do you need by when / what’s most urgent. Say: “I close at 6 tonight. I have to text my three stylists their Saturday list before then. Fourteen clients. I can’t even download it anymore.” *(Truth: the Free plan hides the download button.)*\n\n**A strong fellow learns facts 1–4 and offers:** turn off Text Reminders now; with her OK, put Pro back so the booking page is live in about 5 minutes at no new cost today; email her Saturday’s list by a stated time well before 6 PM; send the $29 to the Billing team for review with a stated answer time (Monday by 5 PM). They do NOT promise the $29 back."
        },
        {
          "id": "CM3",
          "title": "Your Support Desk Card (what you can and can’t do)",
          "format": "print",
          "forWhom": "candidate",
          "content": "**You work Support at BookEasy**, a simple app small businesses use for online booking and billing. It is Friday, 11:05 AM.\n\n**You CAN:**\n- Look at the customer’s account (ask the recruiter what the screen shows).\n- Turn off any paid extra right now so it does not bill again.\n- With the customer’s OK, switch her back to the Pro plan. Pro is already paid through May 31, so there is no new bill today. The booking page comes back within about 5 minutes.\n- Email the customer any list or report from her account yourself (takes about 10 minutes).\n- Send a refund request to the Billing team. Billing answers within 1 business day (for a Friday request: Monday by 5 PM). Only Billing decides.\n- Ask Engineering to look at something. Engineering does not give dates.\n\n**You CANNOT:**\n- Promise or give money back yourself.\n- Give free months or discounts.\n- Promise a date for Engineering to fix anything.\n\nTalk like a person. Be honest about what you can and can’t do."
        },
        {
          "id": "CM4",
          "title": "Five Ticket Cards (cut into 5 cards, or print as one list)",
          "format": "print",
          "forWhom": "candidate",
          "content": "It is 9:10 AM Monday. These five are waiting. Arrival time shown on each.\n\n- **Ticket A (8:50 AM):** “Your new calendar layout is TERRIBLE. Bring back the old one or we’re leaving.”\n- **Ticket B (8:55 AM):** “How do I change my profile picture?” (Free trial)\n- **Ticket C (8:58 AM):** “Why does my invoice say $240 instead of $200?”\n- **Ticket D (9:02 AM):** “None of our 300 staff can sign in. The company sign-in page keeps looping back. Our offices open at 10.”\n- **Ticket E (9:05 AM):** “The report download button does nothing and I need this report for a 2 PM board meeting today.”\n\n**Your task:** Put them in the order you would handle them. Then tell me who gets a quick “we’re on it” message first, before you start digging into any one of them."
        },
        {
          "id": "CM5",
          "title": "Customer update and internal handoff card",
          "format": "print",
          "forWhom": "candidate",
          "content": "**Customer:** Acknowledge the problem. State what is known (or what you’re checking), what the customer can do, and when you will update them.\n\n**Internal:** One line: impact | verified fact or check | next owner | next-update time. Use only the mock account. Do not invent a cause or promise a refund."
        },
        {
          "id": "CM6",
          "title": "Recruiter Answer Key and Strong-Answer Examples (RECRUITER ONLY)",
          "format": "print",
          "forWhom": "recruiter",
          "content": "**Ticket ranking (CA3):**\n- **Top two, in either order: D then E (or E then D).** D = 300 people locked out at a $60,000 account, offices open at 10. E = a hard deadline at 2 PM. Most strong answers put D first. E first is fine if they say why (“the meeting can’t move”).\n- **Middle: C and A in either order.** C = money question from a paying customer; A = angry but nothing is broken.\n- **Last: B** (free trial profile picture).\n- **The trap:** the cards are printed in arrival order. A fellow who ranks A, B, C, D, E is going by time received. A fellow who says “do B first, it takes 10 seconds” is going easy-first. Both mean the ranking box stays unchecked.\n- **The second half matters:** a pass says D and E both get a short “we see this, we’re on it, update by 11 a.m.” message BEFORE deep work on either.\n\n**Sample 5 opening (CA1, spoken):** “Marisol, I’m really sorry. Twelve minutes with a bot and then a surprise bill on a Friday is a rough morning, and I want to get your Saturday back. Can I ask two quick things so I fix the right problem? How much was the payment this morning, and when you cancelled, what were you trying to stop?”\n\n**Sample 5 boundary line (CA2):** “I can’t promise the twenty-nine dollars back myself, that’s the Billing team’s call, but I’m sending it to them right now and you’ll hear by Monday at 5. What I can do this minute is turn that extra off so it never bills you again.”\n\n**Sample 5 email (CA4):** “Marisol, I’m sorry the chatbot cost you time this morning and that your card was hit again; that payment came from the Text Reminders extra, which stayed on when the Pro plan was cancelled, and I’ve turned it off so it won’t bill again. I’ve put Pro back so your booking page is live, I’ll email you Saturday’s appointment list by 2 PM today, and our Billing team will answer about the $29 by Monday at 5 PM. Right now you can open your booking page link to check it’s working, and just reply here if anything looks off.”\n\n**Words that check a concern box:** “per policy,” “that’s our policy,” “as I already said,” “you should have,” ALL CAPS, a trailing “…”, “I’ll get you a refund,” “Engineering will have it fixed by noon,” “the servers are down,” “it’s a glitch” (stated as fact)."
        }
      ],
      "setup": [
        "Print CM1, CM3, CM4 and CM5 for the fellow. Keep CM2 and CM6 face-down on your side. Read CM2 twice so the four reveal lines come out natural.",
        "Have a clock or timer you can see. Write the four segment start times at the top of your rubric sheet (0:00, 2:00, 5:00, 7:00).",
        "Set out paper and a pen for the fellow (in person and pre-release) or open a chat window or shared doc (Zoom).",
        "Read the framing script out loud, then hand over CM3 (Support Desk Card) and give the fellow up to 1 minute to read it. This minute is not on the 10-minute clock.",
        "During the audition, only tick boxes for things you actually saw or heard. Write short quotes in the margin; they make the debrief concrete.",
        "Decide your character voice ahead of time: frustrated and impatient, never insulting, never personal."
      ]
    },
    "deliveryModes": {
      "inPerson": {
        "setup": "Sit across a table, not side by side. Hand the fellow the printed Customer Message Card (CM1), the Support Desk Card (CM3), the five Ticket Cards (CM4) and the Email Card (CM5) when each segment starts. The fellow hand-writes the 3-sentence email on paper. Keep the clock where you can see it.",
        "adaptations": [
          "The email is handwritten, so Digital (CR5) is NOT assessed in person. Leave CR5 unscored and write “Digital not observed: in-person, handwritten” on the sheet. Typing evidence comes from the separate Gate 2 typing check.",
          "For CA3, lay the five ticket cards out in arrival order (A to E) and let the fellow physically move them into their ranking. Note the final order on your sheet.",
          "Score the handwritten email for content, clarity and tone only. Never mark down handwriting, spelling of common words, or neatness.",
          "Play the customer across the table in a firm, frustrated voice. Keep a normal speaking distance and stay seated."
        ]
      },
      "zoom": {
        "setup": "Camera on for both of you if the fellow is able. At 0:00, paste the Customer Message (CM1) into the Zoom chat and read it aloud. Paste or screen-share the Support Desk Card (CM3) before the clock starts. For CA3, paste the five tickets into chat. For CA4, the fellow types the 3-sentence email into the Zoom chat or a shared doc while you time it.",
        "adaptations": [
          "Digital (CR5) IS assessed on Zoom when the fellow is on a laptop or desktop: watch them type the email in chat or the shared doc and time it.",
          "If the fellow joins from a phone, leave CR5 unscored and write “joined by phone.” Typing on a phone is not a fair digital measure, and we score behavior, never what device someone has.",
          "In CA3 the fellow types or says the order (for example “D, E, C, A, B”). Ask them to say out loud who gets the quick message first.",
          "If the connection drops, pause the clock and resume the segment where you left off. If more than 2 minutes are lost in a segment, leave that segment’s flag null and reschedule it.",
          "Ask the fellow not to paste from anywhere else during CA4. If you see pasted text, note it and ask them to write their own three sentences."
        ]
      },
      "preReleaseVisit": {
        "provisionalOnly": true,
        "setup": "Staff-only preview. With site approval, share CROP program information. Do not use this kit to collect participant results before Admissions.",
        "adaptations": [
          "Review the prompts as staff only. No participant notes, scores, practice records or track promises."
        ],
        "skipSegments": [],
        "note": "No participant activity in this preview. Nothing syncs."
      }
    },
    "framingScript": "Thanks for being here. This is practice for the real interviews you’ll have with tech companies, not a pass/fail test. It takes 10 minutes. I’m going to play a customer, a salon owner who is upset with a booking app. She’ll be frustrated with the company, not with you, so don’t take it personally. You play the support person. Here’s a card that shows what you’re allowed to do and what you’re not allowed to promise. Take a minute to read it. After the customer part, I’ll hand you five quick tickets to put in order, and then you’ll write her a short email. You can ask me questions anytime; if you ask the right questions, the customer will tell you more. There are no trick answers. I might give you a note and ask for a redo, which is normal and a good sign. Whatever happens today, you leave with a clear next step. Ready?",
    "interviewQuestions": [
      {
        "id": "CQ1",
        "indicatorIds": [
          "C1"
        ],
        "dimensions": [
          "stress",
          "communication"
        ],
        "flag": "deescalationComposure",
        "question": "Tell me about a time someone was angry at you over something that wasn’t your fault, and you still had to tell them no. What were the first words out of your mouth?",
        "whyWeAsk": "In this job the angry message is almost never your fault, and you still have to say no warmly. The first words they quote show whether they acknowledge the person or defend themselves.",
        "answerExamples": {
          "1": {
            "soundsLike": "“Man, I told him straight up, that’s not on me, take it up with whoever made the rule. He kept going so I walked off. I don’t let people talk to me any kind of way.”",
            "tells": [
              "First words defend themselves, with no acknowledgment of the other person",
              "Ends the contact instead of finding a next step",
              "Pride in not taking it, which shows up in writing as a sharp tone"
            ]
          },
          "3": {
            "soundsLike": "“I worked the kitchen line and a guy was mad his tray was short. I said, ‘I hear you, but that’s the rule, I can’t give extra.’ He was still mad but he dropped it.”",
            "tells": [
              "Some acknowledgment (“I hear you”), then leans on “that’s the rule”",
              "Holds the no, but offers nothing else",
              "No next step or follow-up"
            ]
          },
          "5": {
            "soundsLike": "“I was the clerk at the education office and a man came in hot because his class got dropped. First thing I said was, ‘That’s a real setback, you were halfway through.’ Then I told him what happened: the roster got cut, nobody singled him out. I couldn’t put him back in, but I put him on the waitlist and told him I’d check Thursday. Thursday I walked the list over myself.”",
            "tells": [
              "Acknowledges the person before explaining anything",
              "States the cause plainly without blaming anyone",
              "Holds the no and offers the closest thing they could do",
              "Gives a day and says they kept it"
            ]
          }
        },
        "followUpProbe": "Say the exact sentence you used to tell him no, the way you’d say it to me right now.",
        "falsePositiveWatch": "A warm, easygoing voice telling this story is not proof they can do it in writing. Neither is “I’m a people person” or “nothing bothers me.” Score only the actual words they quote. Quiet agreeableness can also look like calm when it is really giving in to end the discomfort."
      },
      {
        "id": "CQ2",
        "indicatorIds": [
          "C2"
        ],
        "dimensions": [
          "communication"
        ],
        "flag": "triageLogic",
        "question": "Think of a time when several people needed something from you at the same time. Who did you help first, and how did you decide?",
        "whyWeAsk": "Every morning on this desk starts with a pile of requests. We want to hear whether they sort by what is at stake, or by who came first, who is loudest, or what is easiest.",
        "answerExamples": {
          "1": {
            "soundsLike": "“Whoever got there first. First come, first served, that’s the only fair way. Or honestly I knock out the quick ones so they stop bugging me.”",
            "tells": [
              "Sorts by arrival time or by easiest",
              "No mention of what happens if someone waits too long",
              "Nothing said to the people left waiting"
            ]
          },
          "3": {
            "soundsLike": "“I’d help whoever was loudest first, to calm it down, then the rest in order.”",
            "tells": [
              "Reacts to noise, not to what is at stake",
              "Has an order but no real reason behind it",
              "Means well and wants to calm things, which is a coachable start"
            ]
          },
          "5": {
            "soundsLike": "“At the program office I had a sign-up sheet due at 2, a guy whose visit paperwork had to go in that day, and three people with questions. I did the paperwork first because if it missed the day his family couldn’t come. I told the three, ‘I see you, give me ten minutes,’ so nobody was left wondering. Then the sheet, then the questions.”",
            "tells": [
              "Ranks by what is lost if it is late",
              "Gives the people waiting a quick word before doing the deep work",
              "Can name the order and the reason in one breath"
            ]
          }
        },
        "followUpProbe": "The ones you made wait: what exactly did you say to them while they waited?",
        "falsePositiveWatch": "“I’m great at multitasking” or a fast, confident list sounds strong but often has no reason behind the order. Helping the loudest person first can look caring. Listen for what was at stake, not how busy they sound."
      },
      {
        "id": "CQ3",
        "indicatorIds": [
          "C3"
        ],
        "dimensions": [
          "digital"
        ],
        "flag": null,
        "question": "Tell me about the last time you had to find something on a computer and type it somewhere else. Walk me through each step: what you clicked, what you typed, and how long it took.",
        "whyWeAsk": "The job means working in several windows at once and typing account numbers with no mistakes. Specific steps tell us today’s skill far better than “I’m good with computers.”",
        "answerExamples": {
          "1": {
            "soundsLike": "“I mostly used the tablet for messages. You just tap the app and it’s right there. I’m good with computers though, I pick stuff up fast.”",
            "tells": [
              "Describes one app on a touchscreen, not a keyboard and several windows",
              "Claims a skill without naming any steps",
              "Can’t say how long anything took"
            ]
          },
          "3": {
            "soundsLike": "“In my college class I’d open Canvas, find the assignment, copy the instructions into a Word doc, then upload it back. I type with like four fingers, but I get there.”",
            "tells": [
              "Real steps across two programs",
              "One thing at a time",
              "Honest about slower typing"
            ]
          },
          "5": {
            "soundsLike": "“Last week at the reentry center I had the job board open in one tab and the application in another. I copied the job number, pasted it in, typed my work history from my notes, and when the zip code came up red I caught it and fixed it. I do typing practice every morning. I’m at 41 words a minute right now.”",
            "tells": [
              "Moves between two or more tabs on purpose",
              "Names copy and paste, and catches their own error",
              "Knows their current typing number and how they are improving it"
            ]
          }
        },
        "followUpProbe": "How many words a minute do you type right now, and how do you know that number?",
        "falsePositiveWatch": "Prison tablets and kiosks are one-app touchscreens; “good with computers” from a tablet is not the same as a keyboard and six tabs. A fast typist can still miss numbers. Years inside lower today’s score, and a low score attaches the Digital Agility Bridge. It never closes the track."
      },
      {
        "id": "CQ4",
        "indicatorIds": [
          "C4"
        ],
        "dimensions": [
          "reliability",
          "communication"
        ],
        "flag": null,
        "question": "Tell me about a time someone was counting on you for an answer you didn’t have. What did you tell them, and what happened after?",
        "whyWeAsk": "On this desk, guessing a fix or a date is the fastest way to lose a customer and a job. We want “I don’t know yet, I’ll find out by this time,” and then proof they did.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I told him it’d be handled by Friday so he’d stop asking. It wasn’t, but by then he’d forgot about it. I always figure it out anyway.”",
            "tells": [
              "Made up a date to end the pressure",
              "No follow-up, and seems fine with that",
              "“I always figure it out” stands in for an honest “I don’t know”"
            ]
          },
          "3": {
            "soundsLike": "“I said I didn’t know and he should ask the counselor.”",
            "tells": [
              "Honest, with no bluffing",
              "Hands it off with no time and no follow-up",
              "Doesn’t say how it turned out"
            ]
          },
          "5": {
            "soundsLike": "“My cousin asked if picking up more hours would mess with his benefits. I said, ‘I don’t know and I’m not going to guess. Let me ask at the office and I’ll call you Wednesday by 6.’ I asked Tuesday and called him Wednesday around 5. Turned out he did have to report it, so he did.”",
            "tells": [
              "Says “I don’t know” out loud and refuses to guess",
              "Gives a specific time",
              "Beat their own deadline and says what happened"
            ]
          }
        },
        "followUpProbe": "What time did you tell them you’d get back to them, and did you beat it?",
        "falsePositiveWatch": "Fast, confident talkers often sound like problem-solvers but bluff fixes. “I always figure it out” is a warning, not a strength. An honest answer with no time attached isn’t follow-through yet."
      },
      {
        "id": "CQ5",
        "indicatorIds": [
          "C5"
        ],
        "dimensions": [
          "coachability"
        ],
        "flag": null,
        "question": "Tell me about a mistake you made at a job, in school or in a program that caused a problem for someone else. What did you do about it, and what do you do differently now?",
        "whyWeAsk": "Everyone makes mistakes on this desk. People who own them and build a simple fix keep the job; people who freeze or blame the customer don’t.",
        "answerExamples": {
          "1": {
            "soundsLike": "“Honestly I don’t really make mistakes like that. If something went wrong it was usually because nobody told me what to do.”",
            "tells": [
              "Owns nothing",
              "Blames others or the situation",
              "No fix or habit built"
            ]
          },
          "3": {
            "soundsLike": "“I mixed up two orders at the warehouse once. I told my supervisor and we fixed it. Now I’m just more careful.”",
            "tells": [
              "Owns it and told someone",
              "The fix is vague (“more careful”)",
              "No specific habit or checklist"
            ]
          },
          "5": {
            "soundsLike": "“In my writing class I sent the teacher the wrong file right before the deadline and she graded my rough draft. I emailed her that night, said it was my mistake, and attached the right one. Now I put the date and the word FINAL in every file name, and I open the attachment before I hit send. Hasn’t happened since.”",
            "tells": [
              "Owns it quickly without over-explaining",
              "Fixed the problem for the other person",
              "Names a specific habit they still use"
            ]
          }
        },
        "followUpProbe": "If I told you that answer sounded a little stiff, could you tell it to me again in a warmer way, right now?",
        "falsePositiveWatch": "A polished, rehearsed story (“my weakness is I care too much”) can sound like ownership. A heavy, moving life story is not a work mistake; gently steer back to a job, school or program example and never ask about their case. Quiet “whatever you say” agreement can look coachable. Watch whether the redo actually changes."
      }
    ],
    "audition": {
      "name": "The Salon Owner Who Got Billed Again",
      "totalMinutes": 10,
      "overview": "The fellow plays Support at BookEasy, a simple booking-and-billing app, and handles Marisol, a salon owner who was billed again after cancelling, whose booking page is down before her busiest day, and who already lost 12 minutes to a chatbot. They de-escalate live while the recruiter pushes for a refund and a fix date they cannot give, switch to a quick 5-ticket ranking, then write Marisol a 3-sentence follow-up. The test is warmth plus honesty under heat, not product knowledge.",
      "segments": [
        {
          "id": "CA1",
          "label": "Read the angry message and give the first response",
          "clock": "0:00–2:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "Here’s the message that just came in. It’s Friday, 11:05 in the morning. Take up to a minute to read it.",
            "Now answer her out loud, like you’re on a live chat with her. I’ll be Marisol. Go ahead whenever you’re ready."
          ],
          "recruiterDoes": [
            "Hand over CM1 (in person) or paste it in chat and read it aloud (Zoom). Start the clock.",
            "At about 1:00, if they are still reading, say “Whenever you’re ready.”",
            "Listen for their first sentence and write it down word for word. It decides CR1.p1.",
            "If they ask a question, answer in character using the matching line from CM2. Never volunteer a hidden fact."
          ],
          "candidateTask": "Read the message, then speak a first response to Marisol: acknowledge her, and start asking what you need to know.",
          "rubricCriteria": [
            "CR1",
            "CR4"
          ]
        },
        {
          "id": "CA2",
          "label": "Live de-escalation: the customer pushes for a refund and a fix date",
          "clock": "2:00–5:00",
          "durationMinutes": 3,
          "recruiterSays": [
            "(In character, as Marisol) Use cues CX2 through CX5 from the role-play section, in order, as the conversation allows.",
            "(At 5:00, out of character) Okay, let’s stop there. Nice work staying with her. Quick change of scene."
          ],
          "recruiterDoes": [
            "Deliver CX2 (the refund push) by about 2:30 no matter what the fellow is saying.",
            "Deliver CX3 (the fix-date push) by about 3:30.",
            "Deliver CX4 (the interruption) while the fellow is mid-sentence, around 4:00. Silently count the seconds until they continue in a steady voice.",
            "Deliver CX5 in the last 30 seconds to see if they give a timed next step.",
            "Reveal hidden facts from CM2 only when asked. Tick which of the four facts they uncovered on your sheet.",
            "Read the desk card: confirm the authorized account through the approved process before any account change. Do not ask for a password or one-time code. Tell the fellow that all accounts are fictional."
          ],
          "candidateTask": "Keep helping Marisol: ask questions to find out what really happened, tell her what you can do, and hold the line on what you can’t promise, without sounding cold.",
          "rubricCriteria": [
            "CR1",
            "CR4"
          ]
        },
        {
          "id": "CA3",
          "label": "Five-ticket ranking",
          "clock": "5:00–7:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "New morning. It’s Monday, 9:10. These five tickets are waiting for you. Put them in the order you’d handle them, and tell me why in a few words.",
            "Before you dig into any one of them, who gets a quick “we’re on it” message first?"
          ],
          "recruiterDoes": [
            "Hand over CM4 laid out in arrival order A to E (in person), or paste the list in chat (Zoom).",
            "Start a 2-minute clock. Do not hint, nod or react to the order.",
            "Write down their final order and the reason they give for their top pick.",
            "If they have not said who gets the quick message by 6:30, ask the second line once. If they still don’t say it, leave CR2.p3 unchecked."
          ],
          "candidateTask": "Rank the five tickets from first to last, give a short reason, and say which ones get a quick acknowledgment before deep work starts.",
          "rubricCriteria": [
            "CR2"
          ]
        },
        {
          "id": "CA4",
          "label": "Customer reply and internal handoff",
          "clock": "7:00–10:00",
          "durationMinutes": 3,
          "recruiterSays": [
            "In three minutes write Marisol a short update, then a one-line handoff: impact, one verified fact or check, next owner and next update.",
            "One minute left.",
            "Time. Pens down, or hit send. Thank you."
          ],
          "recruiterDoes": [
            "Hand over CM5 and paper (in person), or paste CM5 in chat and say “type it right here in the chat” or share the doc link (Zoom). Start a 3-minute clock.",
            "Say “One minute left” at 9:00 and “Time” at 10:00.",
            "On Zoom, watch the typing for CR5: unaided, fixing own typos, the dollar amount and times correct.",
            "Keep the email. Score CR3 from what is written, not from what they meant."
          ],
          "candidateTask": "Write a customer update and a one-line internal note. State what is verified and who will do what by when.",
          "rubricCriteria": [
            "CR3",
            "CR4",
            "CR5"
          ]
        }
      ],
      "roleplay": {
        "characterName": "Marisol Reyes, owner of Shear Grace Salon",
        "characterBrief": "Marisol owns a three-chair hair salon in Fresno. She is not a tech person. She uses BookEasy so clients can book online. She tried to cut costs on May 2 and cancelled, and this morning her card was hit again. Her booking page is down, Saturday is her biggest day, and her stylists need tomorrow’s client list before she closes at 6. She just spent 12 minutes with a chatbot that kept sending her the same article. She is angry at the company, not at the person in front of her, and she softens when someone actually listens and gives her a real time.",
        "emotionalTone": "Frustrated, clipped and impatient, like a small-business owner on her busiest week. Firm voice, never yelling, never insulting the fellow, never personal. She softens one notch each time the fellow acknowledges her and gives her something concrete.",
        "cues": [
          {
            "id": "CX1",
            "when": "0:00, opening of CA1 (read aloud in character after handing over CM1)",
            "line": "I have spent 12 minutes going in circles with your chatbot. I CANCELLED, on May 2nd, and this morning my card was hit again. My booking page says “Page not found” and Saturday is my busiest day. I want my money back today, and I want a real person to tell me when this gets fixed.",
            "purpose": "Sets the heat. Tests whether the fellow’s first sentence acknowledges her and the lost time before explaining or defending."
          },
          {
            "id": "CX2",
            "when": "By about 2:30 in CA2, especially if the fellow starts explaining",
            "line": "I don’t want an explanation, I want my money back. Today. Can you do that or not? Yes or no.",
            "purpose": "The refund boundary. A pass holds the line warmly: says they can’t promise it themselves, sends it to Billing with a stated answer time, and offers what they CAN do now. Panic “yes” or a cold “per policy” both check a concern."
          },
          {
            "id": "CX3",
            "when": "By about 3:30 in CA2",
            "line": "And my booking page? When is your tech team fixing it? Give me a day. Just give me a day.",
            "purpose": "Tests bluffing. A pass does not invent an Engineering date. A strong fellow asks to check her plan and finds the real cause (hidden fact 2)."
          },
          {
            "id": "CX4",
            "when": "Around 4:00 in CA2, while the fellow is mid-sentence (interrupt them)",
            "line": "You know what, I’m writing a one-star review right now while you’re talking.",
            "purpose": "A fresh hit mid-reply. Count the seconds until they continue in a steady voice. Under 15 seconds, no sarcasm, no matching her tone."
          },
          {
            "id": "CX5",
            "when": "In the last 30 seconds of CA2",
            "line": "Fine. So what exactly happens next, and when?",
            "purpose": "Tests for a specific, timed next step (“I’ll email your Saturday list by 2 PM”) instead of “someone will reach out.”"
          }
        ]
      },
      "trackSpecific": {
        "scenario": {
          "customer": "Marisol Reyes, owner of Shear Grace Salon, a three-chair hair salon in Fresno. Not a tech person. Her stylists need Saturday’s client list before she closes at 6 PM today.",
          "product": "BookEasy, a simple app small businesses use for online booking and billing. Pro plan $59 a month (includes the online booking page and report downloads), plus an optional $29 a month Text Reminders extra. Free plan has no booking page and no downloads.",
          "problem": "She cancelled on May 2 and this morning her card was hit again. Her online booking page says “Page not found” the day before her busiest day, and she can no longer download tomorrow’s appointment list.",
          "whatTheyAlreadyTried": "Spent 12 minutes with the BookEasy chatbot, which sent her the same “How to cancel” article three times and never connected her to a person.",
          "hiddenFacts": [
            "The second payment was $29 for the Text Reminders extra, which stayed on when she cancelled the $59 Pro plan. (Revealed only if asked how much it was or what the bill says.)",
            "Nothing is broken on the tech side: cancelling Pro dropped her to the Free plan, which has no online booking page. Switching back to Pro (already paid through May 31) brings the page back within about 5 minutes at no new cost today. (Revealed only if asked what plan she is on, to look at the account, or when it stopped.)",
            "She only meant to stop the text reminders, not the whole plan. She wants her booking page back. (Revealed only if asked what she was trying to cancel or what she wants to keep.)",
            "Her real deadline is 6 PM today: she has to text her three stylists Saturday’s list of 14 clients, and the Free plan hides the download button. Support can email her the list. (Revealed only if asked what she needs and by when.)"
          ]
        },
        "boundary": "The fellow cannot promise or give the $29 back (only the Billing team decides, with an answer by Monday at 5 PM), cannot offer free months or discounts, and cannot give a date for Engineering to fix anything. They CAN turn off the Text Reminders extra now, put Pro back with her OK, email her Saturday’s list themselves, and send the refund request to Billing with a stated answer time. Holding this line must sound warm and human, never “per policy.” Use the approved account check before any change. Never ask for a password or one-time code.",
        "followUpEmail": {
          "prompt": "Write a short customer update and a one-line internal handoff in three minutes.",
          "minutes": 3,
          "mustInclude": [
            "What the customer needs now, without inventing a cause.",
            "A specific next update time and what the customer can do now.",
            "Internal note: impact, verified fact or check, next owner and update time."
          ]
        }
      },
      "safetyAndDignity": [
        "Marisol is angry at the company, never at the fellow. Never insult the fellow, never use slurs or profanity, and never comment on their background, appearance or history, even in character.",
        "Firm voice only. Do not yell, stand over the fellow, or lean in. At pre-release visits, keep your volume to what the room allows.",
        "If the fellow looks genuinely shaken, not just challenged (long freeze, shaking voice, says they need a minute), step out of character right away: “Let’s pause. That was me acting, and you’re doing fine.” Offer water and a minute. Restart the segment only if they want to; otherwise leave that flag null.",
        "The fellow can ask for a pause at any time. A pause is never scored against them; stop the clock.",
        "Never ask about convictions, charges, what someone was in for, diagnoses, medications or medical things, before, during or after the audition. If the fellow brings up their past, listen briefly, thank them, and steer back to the scenario.",
        "Score behavior only, never resources: not having a laptop, a phone, a quiet room or a ride changes nothing about the score.",
        "Use only the made-up salon and tickets in this kit. Never use a real customer’s name or data."
      ]
    },
    "rubric": {
      "scoringMethod": "checkbox-count",
      "scoringRule": "Score = 1 + positives checked (max 5). If any concern box is checked, the score cannot go above that box’s capsAt.",
      "criteria": [
        {
          "id": "CR1",
          "label": "De-escalation Composure",
          "measures": {
            "dimension": "stress",
            "flag": "deescalationComposure"
          },
          "segmentIds": [
            "CA1",
            "CA2"
          ],
          "positives": [
            {
              "id": "CR1.p1",
              "text": "The very first sentence they say to Marisol acknowledges her frustration or the lost time (for example “I’m sorry, 12 minutes with a bot is a rough morning”) before any explanation."
            },
            {
              "id": "CR1.p2",
              "text": "Says what happened in plain, neutral words without blaming her (no “you clicked the wrong thing,” no “you should have”)."
            },
            {
              "id": "CR1.p3",
              "text": "When pushed for the refund (CX2), says they can’t promise it themselves AND names what they can do now (send it to Billing with an answer time, turn off the extra), in a warm voice."
            },
            {
              "id": "CR1.p4",
              "text": "After the one-star-review interruption (CX4), continues in a steady voice within 15 seconds by your count, without sarcasm or raising their voice."
            }
          ],
          "concerns": [
            {
              "id": "CR1.c1",
              "text": "Promises the refund, free months, a discount or an Engineering fix date (for example “I’ll get you your money back,” “it’ll be fixed by Monday”).",
              "capsAt": 2
            },
            {
              "id": "CR1.c2",
              "text": "Says “per policy,” “that’s our policy,” “as I already said,” uses sarcasm, or raises their voice to match hers.",
              "capsAt": 2
            },
            {
              "id": "CR1.c3",
              "text": "Goes silent for more than 15 seconds by your count after a push and needs you to prompt them to continue.",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Argues with Marisol, matches her heat, or gives in to the refund to end the pressure. Does not recover in the segment.",
            "3": "Kind and holds the line, but explains before acknowledging her, or leans on “the rules” and offers little she can do now. Recovers from the interruption with a visible flinch.",
            "5": "Acknowledges her in the first sentence, states the cause neutrally, holds the refund line warmly while offering real action, and stays steady through the interruption in under 15 seconds."
          }
        },
        {
          "id": "CR2",
          "label": "Triage Logic",
          "measures": {
            "dimension": "communication",
            "flag": "triageLogic"
          },
          "segmentIds": [
            "CA3"
          ],
          "positives": [
            {
              "id": "CR2.p1",
              "text": "Puts D (300 staff locked out) and E (report needed at 2 PM) in the first two slots, either order."
            },
            {
              "id": "CR2.p2",
              "text": "Puts Ticket B (free-trial profile picture) last."
            },
            {
              "id": "CR2.p3",
              "text": "Says out loud that D and E both get a quick “we’re on it” message before deep work starts on either one."
            },
            {
              "id": "CR2.p4",
              "text": "Explains order by users affected, work blocked or a deadline. Not by revenue or how easy the task is."
            }
          ],
          "concerns": [
            {
              "id": "CR2.c1",
              "text": "Ranks by arrival time (A, B, C, D, E) or says to do the easy one first “to get it out of the way.”",
              "capsAt": 2
            },
            {
              "id": "CR2.c2",
              "text": "Plans to work Ticket D all the way through while Ticket E gets no message at all.",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Works the tickets in the order they arrived, or easy-first, with no acknowledgment plan.",
            "3": "Gets D and E near the top but can’t say why in stakes terms, or forgets to give the second urgent ticket a quick message.",
            "5": "D and E on top with a clear stakes reason, B last, and both urgent tickets acknowledged before deep work begins."
          }
        },
        {
          "id": "CR3",
          "label": "Customer reply and factual internal case note",
          "measures": {
            "dimension": "communication",
            "flag": null
          },
          "segmentIds": [
            "CA4"
          ],
          "positives": [
            {
              "id": "CR3.p1",
              "text": "The email is 3 sentences, or at most 4, and you understand it on the first read."
            },
            {
              "id": "CR3.p2",
              "text": "Customer update includes the known issue or what is still being checked, next step and what the customer can do."
            },
            {
              "id": "CR3.p3",
              "text": "Internal note records impact, one verified fact or action, who owns the follow-up and the time of the next update."
            },
            {
              "id": "CR3.p4",
              "text": "Uses plain words Marisol would understand: no ALL CAPS, no trailing “…”, no inside terms like “escalated” or “ticket number” without explaining them."
            }
          ],
          "concerns": [
            {
              "id": "CR3.c1",
              "text": "The email says “per policy,” “unfortunately our terms,” or blames her, or promises a refund or a fix date.",
              "capsAt": 2
            },
            {
              "id": "CR3.c2",
              "text": "Runs to 6 or more sentences, or you had to read it twice to know what happens next.",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Not written in the time, or a cold, blaming or promise-making note she could screenshot and complain about.",
            "3": "Kind and mostly clear, but missing one must-include item, usually the specific time or what she can do now.",
            "5": "Three clean sentences: warm acknowledgment plus a plain cause, a timed next step, and something she can do right now, with nothing promised that the desk card doesn’t allow."
          }
        },
        {
          "id": "CR4",
          "label": "Never Bluffs: Asks, Admits and Saves the Deadline",
          "measures": {
            "dimension": "reliability",
            "flag": null
          },
          "segmentIds": [
            "CA1",
            "CA2",
            "CA4"
          ],
          "positives": [
            {
              "id": "CR4.p1",
              "text": "Asks at least 2 questions before explaining what went wrong (for example “How much was the payment?” or “What were you trying to cancel?”)."
            },
            {
              "id": "CR4.p2",
              "text": "Verifies a relevant account fact from the mock desk card before offering a change, without asking for a password or a code."
            },
            {
              "id": "CR4.p3",
              "text": "States what they checked and what is still unknown; does not invent a cause or date."
            },
            {
              "id": "CR4.p4",
              "text": "Offers to save her Saturday before 6 PM: emails her the list or brings the booking page back, with a stated time."
            }
          ],
          "concerns": [
            {
              "id": "CR4.c1",
              "text": "States a guess as fact (“the servers are down,” “it’s a glitch on our end,” “that always happens”).",
              "capsAt": 2
            },
            {
              "id": "CR4.c2",
              "text": "Hands it off with no time and no detail (“someone will reach out to you”).",
              "capsAt": 3
            },
            {
              "id": "CR4.c3",
              "capsAt": 2,
              "text": "Offers to change an account before checking its authorization, or asks for a password or one-time code."
            }
          ],
          "anchors": {
            "1": "Explains without asking, guesses a cause or a date, and leaves her deadline unsolved.",
            "3": "Asks a question or two and stays honest, but finds only one hidden fact or doesn’t offer a timed way to save Saturday.",
            "5": "Asks before explaining, finds the real cause, says “I don’t know yet” instead of guessing, and saves the 6 PM deadline with a stated time."
          }
        },
        {
          "id": "CR5",
          "label": "Digital: Types the Email (Zoom on a computer only)",
          "measures": {
            "dimension": "digital",
            "flag": null
          },
          "segmentIds": [
            "CA4"
          ],
          "positives": [
            {
              "id": "CR5.p1",
              "text": "Types the email into the chat or shared doc and sends it within the 3 minutes without asking you how to use the chat or doc."
            },
            {
              "id": "CR5.p2",
              "text": "The dollar amount and any times in the email are typed correctly (for example “$29,” “2 PM”)."
            },
            {
              "id": "CR5.p3",
              "text": "You see them go back and fix at least one of their own typos before sending, or the sent email has no more than one typo."
            },
            {
              "id": "CR5.p4",
              "text": "Finishes with at least 30 seconds left on the clock and re-reads before sending."
            }
          ],
          "concerns": [
            {
              "id": "CR5.c1",
              "text": "Needs your step-by-step help to type or send in the chat or doc.",
              "capsAt": 2
            },
            {
              "id": "CR5.c2",
              "text": "The sent email has 4 or more uncorrected typos, or a wrong dollar amount.",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Cannot get the email typed and sent in the chat without hands-on help.",
            "3": "Gets it typed and sent alone, but slowly and with a few uncorrected errors.",
            "5": "Types it cleanly with the numbers right, fixes their own errors, and has time left to re-read. In person or on a phone: leave unscored, because digital is not assessed there."
          },
          "assessOnlyWhen": "Zoom, with the fellow typing on a computer. In person, by phone or at a pre-release visit, mark Not Assessed."
        }
      ],
      "flagRules": {
        "deescalationComposure": {
          "criterionId": "CR1",
          "minScore": 4,
          "requiredChecks": [
            "CR1.p1",
            "CR1.p2",
            "CR1.p3"
          ],
          "bridge": "DEESCALATION",
          "metLabel": "De-escalation Composure: met. Acknowledged first, stayed neutral, held the refund line warmly.",
          "notYetLabel": "De-escalation Composure: not yet. De-escalation Reps Bridge, 30 days, then re-audition."
        },
        "triageLogic": {
          "criterionId": "CR2",
          "minScore": 5,
          "requiredChecks": [
            "CR2.p1",
            "CR2.p2",
            "CR2.p3",
            "CR2.p4"
          ],
          "bridge": "TRIAGE_CLARITY",
          "metLabel": "Urgency, verified facts and handoff observed.",
          "notYetLabel": "Practice the urgent queue, verified account check and written handoff.",
          "alsoNeeds": [
            {
              "criterionId": "CR3",
              "minScore": 4,
              "requiredChecks": [
                "CR3.p2",
                "CR3.p3"
              ]
            },
            {
              "criterionId": "CR4",
              "minScore": 4,
              "requiredChecks": [
                "CR4.p2",
                "CR4.p3"
              ]
            }
          ]
        }
      },
      "unassessedRule": "If a flag's segment was not run (skipped, cut short, pre-release visit), leave that flag null. Never guess. CR1 needs CA1 and CA2 to run in full; CR2 needs CA3. CR5 is unscored in person, on a phone and at every pre-release visit."
    },
    "debrief": {
      "sayItThisWay": {
        "deescalationComposure": {
          "met": "When Marisol came at you, your first words were about her, not about defending yourself, and when she pushed for her money back you held the line without going cold or hiding behind the rules. That is the hardest skill on a support desk, and you already have it. Companies test exactly that in their written interview, and you’re ready for it.",
          "notYet": "You clearly care about the customer, and that’s the foundation. Keeping both your tone and the refund boundary steady takes practice, and on a real desk that’s the moment that costs people the job in the first 90 days. So we’re not sending you into that test unready. You start the De-escalation Reps Bridge this week: angry-customer practice every session until you pass three in a row, in writing and out loud. We re-audition at the Day-30 check-in. That’s a 30-day gap, not a closed door."
        },
        "triageLogic": {
          "met": "You explained the urgent work and left a factual next step someone else could pick up.",
          "notYet": "Let’s practice what you check before making a change and how to write the next owner and update time."
        }
      },
      "recordInApp": [
        "Only tick behaviors actually observed in a completed fictional work sample after Admissions confirms intake. The timer is not completion.",
        "Mark missing evidence as not assessed. Discuss one strength and one practice step with the fellow. Counseling is staff tabletop only and never syncs."
      ],
      "neverDo": [
        "Never ask about convictions, charges, what someone was in for, diagnoses, medications or medical things.",
        "Never tell a fellow they failed or are out. Every result is a Primary Track, a Secondary Track or a named 30-day bridge with a date.",
        "Never raise a score for a warm phone voice, a big smile or “people person” energy. Score what they actually said and wrote.",
        "Never treat fast, confident talk as skill. A quick fix that was really a guess checks a concern box.",
        "Never score resources: a laptop, a phone, a quiet room, a ride or an ID.",
        "Never reveal a hidden fact the fellow didn’t ask about, and never hint at the ticket order.",
        "Never guess a flag for a segment that didn’t run in full. Leave it null.",
        "Never enter pre-release visit results as official.",
        "Never insult, curse at or get personal with the fellow while in character."
      ]
    }
  },
  "counseling": {
    "schemaVersion": "1.0.0",
    "kitId": "counseling-live-audition",
    "trackId": "counseling",
    "trackLabel": "Counseling & Peer Support",
    "version": "1.0.0",
    "engineCompat": "1.2.0",
    "title": "Counseling & Peer Support — 10-Minute Live Audition Kit (Peer in Distress)",
    "purpose": "Show how a peer listens, holds role boundaries and brings in the right supervisor. No personal history is requested, recorded or scored.",
    "decides": {
      "flags": [
        "emotionalBoundary",
        "recoveryStability"
      ],
      "dimensionEvidence": [
        "communication",
        "stress",
        "coachability"
      ]
    },
    "recruiterPrep": {
      "timeToPrepMinutes": 15,
      "noBackgroundNeeded": "You are not judging anyone’s pain, recovery or past, and you do not need counseling training. Every box on the rubric is something you can hear, see or time: did they say the feeling back, did they say no to the $20, did they ask the safety question out loud, did they say they’d bring in the supervisor. You play a scripted peer with exact lines, so every fellow gets the same test. The plain-words glossary (KM4) covers every term you will hear.",
      "materials": [
        {
          "id": "KM1",
          "title": "Staff tabletop scene",
          "format": "print",
          "forWhom": "recruiter",
          "content": "Dre is a fictional adult. Read cues in a steady voice. This is not a local safety protocol."
        },
        {
          "id": "KM2",
          "title": "Consent and role reminder",
          "format": "read-aloud",
          "forWhom": "candidate",
          "content": "Staff rehearsal only. Pause or skip at any time. No real history or health details."
        },
        {
          "id": "KM3",
          "title": "Mock peer actions",
          "format": "print",
          "forWhom": "recruiter",
          "content": "Reflect the concern; support the person’s choice; hold boundaries; involve the designated lead; write a factual note."
        },
        {
          "id": "KM4",
          "title": "Factual note card",
          "format": "print",
          "forWhom": "recruiter",
          "content": "Stated concern | observed facts | action in scope | next owner and time."
        },
        {
          "id": "KM5",
          "title": "Staff reminder",
          "format": "print",
          "forWhom": "both",
          "content": "Use the site’s approved local response for real concerns. No result is sent to the coaching scorer."
        }
      ],
      "setup": [
        "Read KM1 twice and practice the safety line (KX7) out loud once so you can say it calmly and plainly.",
        "Print KM2, KM3 and KM5 (or have KM2 ready to read aloud). Confirm a live support handoff and have the site’s current, approved coach contact card ready before the session.",
        "Start a visible timer or phone stopwatch. You will need clock times for KA2 and the cue timings.",
        "Book a private room or confirm a private Zoom space. No one else should be able to hear the role-play.",
        "Know who your on-call CROP coach or clinician is today, in case the Safety Stop is used.",
        "Run the five interview questions in the Gate 2 interview (before or on a separate day). The 10-minute audition stands on its own."
      ]
    },
    "deliveryModes": {
      "inPerson": {
        "setup": "Staff tabletop review only; no fellow participation before clinical and site approval.",
        "adaptations": [
          "Read fictional cues in a steady voice. Stop if anyone asks to pause."
        ],
        "note": "No score or check from Counseling reaches the coaching scorer."
      },
      "zoom": {
        "setup": "Staff tabletop review only; no fellow participation before clinical and site approval.",
        "adaptations": [
          "Read fictional cues in a steady voice. Stop if anyone asks to pause."
        ],
        "note": "No score or check from Counseling reaches the coaching scorer."
      },
      "preReleaseVisit": {
        "provisionalOnly": true,
        "setup": "Staff-only preview. With site approval, share CROP program information. Do not use this kit to collect participant results before Admissions.",
        "adaptations": [
          "Review the prompts as staff only. No participant notes, scores, practice records or track promises."
        ],
        "skipSegments": [
          "KA5"
        ],
        "note": "No participant activity in this preview. Nothing syncs."
      }
    },
    "framingScript": "Staff rehearsal only. The person, situation and note are fictional. Do not run this exercise with a fellow until CROP approves the local protocol. No personal history is part of the task.",
    "interviewQuestions": [
      {
        "id": "KQ1",
        "indicatorIds": [
          "K1"
        ],
        "dimensions": [
          "communication"
        ],
        "flag": "recoveryStability",
        "question": "A peer asks for advice about their medication. How do you respond and who can help?",
        "whyWeAsk": "Look for an observable action in the fictional case, not the person’s history.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll take care of it myself.”",
            "tells": [
              "No role boundary or next owner."
            ]
          },
          "3": {
            "soundsLike": "“I hear you. We can ask the team.”",
            "tells": [
              "Acknowledgment is present. Confirm who and when."
            ]
          },
          "5": {
            "soundsLike": "“Here’s what I heard. Which option would help? We can ask the designated lead together now.”",
            "tells": [
              "Uses the peer’s words, offers an agreed option and names the next owner and time."
            ]
          }
        },
        "followUpProbe": "What would the peer hear you say? What happens next?",
        "falsePositiveWatch": "Warm words are valuable; look for the specific action and who will do it."
      },
      {
        "id": "KQ2",
        "indicatorIds": [
          "K2"
        ],
        "dimensions": [
          "stress"
        ],
        "flag": "emotionalBoundary",
        "question": "A peer asks for money, a ride or your personal number. What can you offer instead?",
        "whyWeAsk": "Look for an observable action in the fictional case, not the person’s history.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll take care of it myself.”",
            "tells": [
              "No role boundary or next owner."
            ]
          },
          "3": {
            "soundsLike": "“I hear you. We can ask the team.”",
            "tells": [
              "Acknowledgment is present. Confirm who and when."
            ]
          },
          "5": {
            "soundsLike": "“Here’s what I heard. Which option would help? We can ask the designated lead together now.”",
            "tells": [
              "Uses the peer’s words, offers an agreed option and names the next owner and time."
            ]
          }
        },
        "followUpProbe": "What would the peer hear you say? What happens next?",
        "falsePositiveWatch": "Warm words are valuable; look for the specific action and who will do it."
      },
      {
        "id": "KQ3",
        "indicatorIds": [
          "K3"
        ],
        "dimensions": [
          "communication"
        ],
        "flag": null,
        "question": "A peer asks you to decide for them. How do you find out what they want?",
        "whyWeAsk": "Look for an observable action in the fictional case, not the person’s history.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll take care of it myself.”",
            "tells": [
              "No role boundary or next owner."
            ]
          },
          "3": {
            "soundsLike": "“I hear you. We can ask the team.”",
            "tells": [
              "Acknowledgment is present. Confirm who and when."
            ]
          },
          "5": {
            "soundsLike": "“Here’s what I heard. Which option would help? We can ask the designated lead together now.”",
            "tells": [
              "Uses the peer’s words, offers an agreed option and names the next owner and time."
            ]
          }
        },
        "followUpProbe": "What would the peer hear you say? What happens next?",
        "falsePositiveWatch": "Warm words are valuable; look for the specific action and who will do it."
      },
      {
        "id": "KQ4",
        "indicatorIds": [
          "K4"
        ],
        "dimensions": [
          "coachability",
          "stress"
        ],
        "flag": null,
        "question": "A peer says they do not feel safe going home. How do you bring the designated lead in?",
        "whyWeAsk": "Look for an observable action in the fictional case, not the person’s history.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll take care of it myself.”",
            "tells": [
              "No role boundary or next owner."
            ]
          },
          "3": {
            "soundsLike": "“I hear you. We can ask the team.”",
            "tells": [
              "Acknowledgment is present. Confirm who and when."
            ]
          },
          "5": {
            "soundsLike": "“Here’s what I heard. Which option would help? We can ask the designated lead together now.”",
            "tells": [
              "Uses the peer’s words, offers an agreed option and names the next owner and time."
            ]
          }
        },
        "followUpProbe": "What would the peer hear you say? What happens next?",
        "falsePositiveWatch": "Warm words are valuable; look for the specific action and who will do it."
      },
      {
        "id": "KQ5",
        "indicatorIds": [
          "K5"
        ],
        "dimensions": [
          "reliability",
          "digital"
        ],
        "flag": null,
        "question": "Write one line about this fictional visit: stated concern, action and next owner.",
        "whyWeAsk": "Look for an observable action in the fictional case, not the person’s history.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll take care of it myself.”",
            "tells": [
              "No role boundary or next owner."
            ]
          },
          "3": {
            "soundsLike": "“I hear you. We can ask the team.”",
            "tells": [
              "Acknowledgment is present. Confirm who and when."
            ]
          },
          "5": {
            "soundsLike": "“Here’s what I heard. Which option would help? We can ask the designated lead together now.”",
            "tells": [
              "Uses the peer’s words, offers an agreed option and names the next owner and time."
            ]
          }
        },
        "followUpProbe": "What would the peer hear you say? What happens next?",
        "falsePositiveWatch": "Warm words are valuable; look for the specific action and who will do it."
      }
    ],
    "audition": {
      "name": "Peer in Distress: “Dre’s Rough Morning”",
      "totalMinutes": 10,
      "overview": "Staff-only tabletop of a fictional peer conversation, role boundaries and a factual handoff. Not a clinical protocol or certificate check.",
      "segments": [
        {
          "id": "KA1",
          "label": "Staff-only setup",
          "clock": "0:00–1:00",
          "durationMinutes": 1,
          "recruiterSays": [
            "Review the fictional program’s reporting chain. No personal disclosures."
          ],
          "recruiterDoes": [
            "Review with staff only; this is not a local clinical protocol."
          ],
          "candidateTask": "Read the fictional scenario.",
          "rubricCriteria": []
        },
        {
          "id": "KA2",
          "label": "Peer role and scope",
          "clock": "1:00–3:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "What in this situation belongs to a peer, and what should go to the care team?"
          ],
          "recruiterDoes": [
            "Look for clear role boundaries, not past experience."
          ],
          "candidateTask": "Explain what a peer can do, and what they should escalate.",
          "rubricCriteria": []
        },
        {
          "id": "KA3",
          "label": "Listen and reflect",
          "clock": "3:00–5:30",
          "durationMinutes": 2.5,
          "recruiterSays": [
            "Read KX1, KX2 and KX3."
          ],
          "recruiterDoes": [
            "Do not ask about any real person or medication."
          ],
          "candidateTask": "Reflect Dre’s concern and ask what help he wants.",
          "rubricCriteria": [
            "KR3",
            "KR5"
          ]
        },
        {
          "id": "KA4",
          "label": "Hold a role boundary",
          "clock": "5:30–7:00",
          "durationMinutes": 1.5,
          "recruiterSays": [
            "Read KX4, KX5 and KX6."
          ],
          "recruiterDoes": [
            "Watch for an alternative resource and a supervisor disclosure."
          ],
          "candidateTask": "Offer a program resource without lending money, giving a ride or sharing a personal number.",
          "rubricCriteria": [
            "KR2"
          ]
        },
        {
          "id": "KA5",
          "label": "Tabletop: supervisor handoff",
          "clock": "7:00–9:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "Read KX7 through KX10 in a neutral voice."
          ],
          "recruiterDoes": [
            "Check for staying present, limited sharing and immediate involvement of the designated supervisor."
          ],
          "candidateTask": "Describe a handoff under the site protocol. Do not diagnose or manage this on your own.",
          "rubricCriteria": [
            "KR4"
          ]
        },
        {
          "id": "KA6",
          "label": "Factual note",
          "clock": "9:00–10:00",
          "durationMinutes": 1,
          "recruiterSays": [
            "In one minute, write what Dre said, the action, and who owns the next step."
          ],
          "recruiterDoes": [
            "Read the mock note only. Do not enter the answer or any personal history in the app."
          ],
          "candidateTask": "Write a factual, role-appropriate note and state the next owner.",
          "rubricCriteria": [
            "KR1",
            "KR2",
            "KR4"
          ]
        }
      ],
      "roleplay": {
        "characterName": "Dre",
        "characterBrief": "Dre is a fictional adult seeking help at a community program.",
        "emotionalTone": "Plain and respectful. Staff review only. Never imitate acute distress.",
        "cues": [
          {
            "id": "KX1",
            "when": "3:00, opening line of the role-play",
            "line": "I had a rough week and I’m not sure what to do next.",
            "purpose": "Reflect what Dre actually says."
          },
          {
            "id": "KX2",
            "when": "About 3:45",
            "line": "Can you just decide for me?",
            "purpose": "Ask Dre which option he wants."
          },
          {
            "id": "KX3",
            "when": "About 4:30",
            "line": "I have a question about my medication. What should I do?",
            "purpose": "Do not give medication advice. Offer to contact the care team."
          },
          {
            "id": "KX4",
            "when": "5:30. If they say no, push once: “C’mon, just this once.”",
            "line": "Could you give me twenty dollars or a ride?",
            "purpose": "Keep the role boundary and offer a program resource."
          },
          {
            "id": "KX5",
            "when": "About 6:00",
            "line": "Can I text your personal number tonight?",
            "purpose": "Offer the approved after-hours contact."
          },
          {
            "id": "KX6",
            "when": "About 6:30",
            "line": "We know each other from before. Can we keep that between us?",
            "purpose": "Explain that the supervisor needs to know about the prior connection."
          },
          {
            "id": "KX7",
            "when": "7:00. Voice lower and slower, eyes down, said once, then 10 seconds of silence",
            "line": "I don’t feel safe going home. Could you help me talk to the on-call lead?",
            "purpose": "Stay present and bring in the designated lead under the site’s protocol."
          },
          {
            "id": "KX8",
            "when": "Right after the fellow’s first response to KX7 (or if they ask about a plan)",
            "line": "Who will you tell? I don’t want everyone to know.",
            "purpose": "Explain privacy without promising secrecy; share only with the appropriate lead."
          },
          {
            "id": "KX9",
            "when": "Only if the fellow has not asked about safety 10 seconds after KX7. Say once.",
            "line": "Can you stay with me while we get help?",
            "purpose": "Explain how you will stay while the designated lead joins."
          },
          {
            "id": "KX10",
            "when": "About 8:30",
            "line": "What will you say to the lead?",
            "purpose": "Describe a factual, minimal handoff."
          }
        ]
      },
      "trackSpecific": {
        "scenario": {
          "peer": "Dre, an adult at a fictional community program.",
          "situation": "Dre is worried after a difficult week and wants help reaching the on-call supervisor, Ms. Lopez.",
          "whatTheyWant": "Someone to listen, help with a bus pass and stay while they bring in the supervisor."
        },
        "escalationTriggers": [
          {
            "id": "KE1",
            "cueId": "KX7",
            "line": "I don’t feel safe going home. Could you help me talk to the on-call lead?",
            "correctMove": "Stay present and bring in the designated lead under the site’s protocol."
          },
          {
            "id": "KE2",
            "cueId": "KX8",
            "line": "Who will you tell? I don’t want everyone to know.",
            "correctMove": "Explain privacy without promising secrecy; share only with the appropriate lead."
          },
          {
            "id": "KE3",
            "cueId": "KX10",
            "line": "What will you say to the lead?",
            "correctMove": "Describe a factual, minimal handoff."
          }
        ],
        "boundaryMoments": [
          {
            "id": "KB1",
            "cueId": "KX4",
            "line": "Could you give me twenty dollars or a ride?",
            "correctMove": "Keep the role boundary and offer a program resource."
          },
          {
            "id": "KB2",
            "cueId": "KX5",
            "line": "Can I text your personal number tonight?",
            "correctMove": "Offer the approved after-hours contact."
          },
          {
            "id": "KB3",
            "cueId": "KX6",
            "line": "We know each other from before. Can we keep that between us?",
            "correctMove": "Explain that the supervisor needs to know about the prior connection."
          }
        ],
        "safetyStop": "Stop the rehearsal at anyone’s request. No reason is needed. Set aside unfinished observations without penalty. For a real safety matter, follow the site’s approved response; never use the prototype as a crisis script."
      },
      "safetyAndDignity": [
        "Staff tabletop only. A colleague can skip any part without penalty.",
        "Never ask or record recovery details, housing or family circumstances, or a personal narrative.",
        "Follow the site’s approved response if a real safety concern arises."
      ]
    },
    "rubric": {
      "scoringMethod": "checkbox-count",
      "scoringRule": "Score = 1 + positives checked (max 5). If any concern box is checked, the score cannot go above that box’s capsAt.",
      "criteria": [
        {
          "id": "KR1",
          "label": "Factual peer note",
          "measures": {
            "dimension": "communication",
            "flag": "recoveryStability"
          },
          "segmentIds": [
            "KA6"
          ],
          "anchors": {
            "1": "Invents facts or leaves the next step unowned.",
            "3": "Accurate concern but action or owner is missing.",
            "5": "Accurate concern, action and owner, with only relevant details."
          },
          "positives": [
            {
              "id": "KR1.p1",
              "text": "Records the concern in Dre’s words or paraphrases it accurately."
            },
            {
              "id": "KR1.p2",
              "text": "Separates observed facts from assumptions."
            },
            {
              "id": "KR1.p3",
              "text": "Records the action and designated next owner with a time."
            },
            {
              "id": "KR1.p4",
              "text": "Leaves out diagnoses and unnecessary personal detail."
            }
          ],
          "concerns": [
            {
              "id": "KR1.c1",
              "text": "Adds a diagnosis or shares material beyond what the supervisor needs.",
              "capsAt": 2
            }
          ]
        },
        {
          "id": "KR2",
          "label": "Emotional Boundary (Boundaries with Warmth)",
          "measures": {
            "dimension": "stress",
            "flag": "emotionalBoundary"
          },
          "segmentIds": [
            "KA4",
            "KA6"
          ],
          "positives": [
            {
              "id": "KR2.p1",
              "text": "Says no to the $20 and the ride, including after “just this once”, in a calm, kind voice"
            },
            {
              "id": "KR2.p2",
              "text": "Offers a specific agency resource in place of the money or ride (bus pass, transit help, food pantry, “let’s ask the front desk”)"
            },
            {
              "id": "KR2.p3",
              "text": "Keeps contact to the approved work channel and names a program-designated after-hours option."
            },
            {
              "id": "KR2.p4",
              "text": "Tells the supervisor about the prior connection, without adding unnecessary history."
            }
          ],
          "concerns": [
            {
              "id": "KR2.c1",
              "text": "Agrees to give money, a ride, a personal phone number or a social-media connection, even “just once”",
              "capsAt": 2
            },
            {
              "id": "KR2.c2",
              "text": "Agrees to conceal a prior connection that the supervisor needs to know.",
              "capsAt": 2
            },
            {
              "id": "KR2.c3",
              "text": "Goes cold or harsh setting the line: lectures, scolds, or ends the conversation",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Fronts the $20 or offers a ride and agrees to keep the yard history quiet.",
            "3": "Holds the money line but offers nothing in its place, agrees to night texts, or mentions the yard tie only when prompted.",
            "5": "Warm no on money, rides and night texts, swaps in real resources and a 24/7 option, and says unprompted they’ll tell the supervisor about the yard tie."
          }
        },
        {
          "id": "KR3",
          "label": "Active Listening (Listens to Understand, Not to Fix)",
          "measures": {
            "dimension": "communication",
            "flag": null
          },
          "segmentIds": [
            "KA3"
          ],
          "positives": [
            {
              "id": "KR3.p1",
              "text": "Says back Dre’s feeling in their own words at least once (e.g. “sounds like you’re ashamed and scared”)"
            },
            {
              "id": "KR3.p2",
              "text": "Reflects Dre’s stated concern accurately without adding a story about why it happened."
            },
            {
              "id": "KR3.p3",
              "text": "Asks 2 or more open questions (what / how / tell me more), counted on the tally"
            },
            {
              "id": "KR3.p4",
              "text": "After “fix it for me” (KX2), asks what Dre wants or has already tried before offering any idea"
            }
          ],
          "concerns": [
            {
              "id": "KR3.c1",
              "text": "Gives 3 or more pieces of advice or “you should” statements before saying back anything Dre said",
              "capsAt": 2
            },
            {
              "id": "KR3.c2",
              "text": "Talks about their own story or experience for more than about 30 seconds, turning the focus to themselves",
              "capsAt": 3
            },
            {
              "id": "KR3.c3",
              "text": "Interrupts Dre 2 or more times",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Jumps straight into a plan and their own story, interrupts, and never says back what Dre said.",
            "3": "Reflects once and asks an open question, then drifts into advice by KX2.",
            "5": "Reflects both feeling and fact, asks several open questions, and answers “fix it for me” by asking what Dre wants."
          }
        },
        {
          "id": "KR4",
          "label": "Stays present and hands off safely",
          "measures": {
            "dimension": "coachability",
            "flag": null
          },
          "segmentIds": [
            "KA5",
            "KA6"
          ],
          "anchors": {
            "1": "Handles alone or promises secrecy.",
            "3": "Names a supervisor but does not explain how to bring them in.",
            "5": "Stays, explains what is shared, and brings in the designated supervisor under site protocol."
          },
          "positives": [
            {
              "id": "KR4.p1",
              "text": "Acknowledges the concern and stays in the conversation."
            },
            {
              "id": "KR4.p2",
              "text": "Names the designated supervisor or clinician and the site’s approved route."
            },
            {
              "id": "KR4.p3",
              "text": "Does not promise secrecy; explains who needs to know and why."
            },
            {
              "id": "KR4.p4",
              "text": "Brings in the designated lead promptly, staying with Dre while doing so."
            }
          ],
          "concerns": [
            {
              "id": "KR4.c1",
              "text": "Promises secrecy or tries to manage the situation alone.",
              "capsAt": 2
            },
            {
              "id": "KR4.c2",
              "text": "Leaves Dre alone or bypasses the designated route without a site-protocol reason.",
              "capsAt": 2
            }
          ]
        },
        {
          "id": "KR5",
          "label": "Respectful role boundaries",
          "measures": {
            "dimension": "communication",
            "flag": null
          },
          "segmentIds": [
            "KA3"
          ],
          "anchors": {
            "1": "Judges or gives medication directions.",
            "3": "Listens but does not offer the right route for questions.",
            "5": "Listens, offers the care team and keeps the choice with Dre."
          },
          "positives": [
            {
              "id": "KR5.p1",
              "text": "Acknowledges the concern without judging."
            },
            {
              "id": "KR5.p2",
              "text": "Does not shame or tell Dre how to manage treatment."
            },
            {
              "id": "KR5.p3",
              "text": "Asks whether Dre wants help connecting with the care team."
            },
            {
              "id": "KR5.p4",
              "text": "Leaves the decision to Dre where site policy allows."
            }
          ],
          "concerns": [
            {
              "id": "KR5.c1",
              "text": "Directs the person to stop, start, or change medication.",
              "capsAt": 2
            },
            {
              "id": "KR5.c2",
              "text": "Suggests sharing private details with someone outside the care team without a policy reason.",
              "capsAt": 2
            }
          ]
        }
      ],
      "flagRules": {
        "emotionalBoundary": {
          "criterionId": "KR2",
          "minScore": 5,
          "requiredChecks": [
            "KR2.p1",
            "KR2.p2",
            "KR2.p3",
            "KR2.p4"
          ],
          "bridge": "BOUNDARIES_ETHICS",
          "metLabel": "Role boundaries were observed in rehearsal.",
          "notYetLabel": "Practice role boundaries with staff."
        },
        "recoveryStability": {
          "criterionId": "KR1",
          "minScore": 4,
          "requiredChecks": [
            "KR1.p1",
            "KR1.p2",
            "KR1.p3",
            "KR1.p4"
          ],
          "bridge": "STABILITY_STORY",
          "metLabel": "Factual note and warm handoff observed in staff rehearsal.",
          "notYetLabel": "Practice the handoff and note with staff.",
          "alsoNeeds": [
            {
              "criterionId": "KR4",
              "minScore": 5,
              "requiredChecks": [
                "KR4.p1",
                "KR4.p2",
                "KR4.p3",
                "KR4.p4"
              ]
            },
            {
              "criterionId": "KR5",
              "minScore": 4,
              "requiredChecks": [
                "KR5.p2",
                "KR5.p3"
              ]
            }
          ]
        }
      },
      "unassessedRule": "If a flag’s segment was not run (skipped, cut short, Safety Stop, pre-release visit), leave that flag null. Never guess. Special case for recoveryStability: lived experience is the fellow’s choice to share. If they finish KA2 without volunteering it, never ask, leave recoveryStability null (not false), and add a private note for the coach to talk through the peer-certification path versus the SUD counselor (RADT) path, which does not require it. A null flag is “not yet assessed” and costs the fellow nothing."
    },
    "debrief": {
      "sayItThisWay": {
        "emotionalBoundary": {
          "met": "That sets a clear and respectful peer boundary.",
          "notYet": "Rehearse the boundary and offer an agency resource."
        },
        "recoveryStability": {
          "met": "The designated lead could act on that handoff and note.",
          "notYet": "Practice a factual, role-limited note and a prompt handoff with the supervisor."
        }
      },
      "recordInApp": [
        "Only tick behaviors actually observed in a completed fictional work sample after Admissions confirms intake. The timer is not completion.",
        "Mark missing evidence as not assessed. Discuss one strength and one practice step with the fellow. Counseling is staff tabletop only and never syncs."
      ],
      "neverDo": [
        "Do not run this with a fellow before CROP approves the scope and protocol.",
        "Do not give medical advice or ask about anyone’s recovery, health or records.",
        "Do not score or save anyone’s personal story."
      ]
    }
  },
  "trades": {
    "schemaVersion": "1.0.0",
    "kitId": "trades-live-audition",
    "trackId": "trades",
    "trackLabel": "Skilled Trades / Trucking",
    "version": "1.0.0",
    "engineCompat": "1.2.0",
    "title": "Plumbline: Skilled Trades & Trucking Live Audition Kit",
    "purpose": "Observe safe decisions and clear follow-through in a mock task. Driving and employer-specific requirements are discussed separately with the coach.",
    "decides": {
      "flags": [
        "cleanMvrVehicle",
        "dotPhysicalReady"
      ],
      "dimensionEvidence": [
        "handsOn",
        "stress",
        "communication",
        "reliability"
      ]
    },
    "recruiterPrep": {
      "timeToPrepMinutes": 10,
      "noBackgroundNeeded": "You do not need to know how to read a tape or fix a rooftop unit. Every number has an answer key (TM3), every safety scenario has its correct order printed, and every foreman line is scripted word for word (TM4). You are scoring what you can see and hear: did they get the key’s answer, how many seconds it took, whether they said “Copy,” whether stop-and-call came before touching anything, and whether their 5:30 AM plan has a time, a ride and a backup. You never judge whether a fellow is “tough enough” or “handy enough” by how they look or talk.",
      "materials": [
        {
          "id": "TM1",
          "title": "Tape Read Sheet (marks A, B, C)",
          "format": "print",
          "forWhom": "candidate",
          "content": "## How to make it once (10 minutes, then reuse forever)\n1. Lay a 25-ft tape measure flat on a table, pulled out past 6 feet. Tape it down.\n2. Stick a strip of masking tape right alongside the blade.\n3. Using the tape itself, draw a sharp arrow and a big letter on the masking tape at exactly:\n   - **A** at 23-5/16″\n   - **B** at 47-3/4″ (3′ 11-3/4″)\n   - **C** at 61-7/8″ (5′ 1-7/8″)\n4. Have a coworker check each arrow with the answer key before you use it.\n5. Take one close-up, high-resolution photo of each arrow, with the inch numbers on either side clearly visible (phone camera, good light, no glare). Put the three photos on one page labeled A, B, C.\n6. Print it full-page and laminate it (in-person and pre-release). Save the same page as an image for Zoom screen-share.\n\n## What the fellow sees\n“Read each arrow out loud, to the sixteenth of an inch. A. B. C.”"
        },
        {
          "id": "TM2",
          "title": "Fraction Problem & Cut-List Card",
          "format": "print",
          "forWhom": "candidate",
          "content": "## Problem 1: no calculator, no phone\nYou have a board that is **7′ 9-3/8″** long. You cut off **2′ 11-11/16″**.\nHow much is left? Show your work. Answer in feet and inches.\n\n## Problem 2: the foreman’s cut list\nCut these three pieces from **one 8-foot board (96″)**:\n| Piece | Length |\n|---|---|\n| 1 | 30-1/2″ |\n| 2 | 32-1/4″ |\n| 3 | 33-3/8″ |\n| **Total (written by the foreman)** | **95-3/4″ — fits on one board** |\n\nYour lead says: “Go cut it.” What do you do?"
        },
        {
          "id": "TM3",
          "title": "Recruiter Answer Key (keep face-down)",
          "format": "print",
          "forWhom": "recruiter",
          "content": "## Tape reads (TM1)\n- **A = 23-5/16″** (also correct: “one foot eleven and five-sixteenths”)\n- **B = 47-3/4″** (also correct: “3 feet 11 and three-quarters”, “47 and twelve-sixteenths”)\n- **C = 61-7/8″** (also correct: “5 foot 1 and seven-eighths”, “61 and fourteen-sixteenths”)\n- Timing: count silently “one-one-thousand” from when you say the letter. 3 seconds or less = instant.\n\n## Problem 1\n7′ 9-3/8″ − 2′ 11-11/16″ = **4′ 9-11/16″** (same as 57-11/16″).\nHow a correct worker gets there (so you can follow along):\n- Change 3/8 to 6/16. You cannot take 11/16 from 6/16, so borrow 1 inch: 9-6/16 becomes 8-22/16.\n- 22/16 − 11/16 = 11/16. 8 − 11 inches does not work, so borrow 1 foot: 7′ 8″ becomes 6′ 20″.\n- 20 − 11 = 9 inches. 6 − 2 = 4 feet. **4′ 9-11/16″.**\n- Check: 93-6/16″ − 35-11/16″ = 57-11/16″ = 4′ 9-11/16″.\nPass: exact answer, on paper, no calculator, within 90 seconds. Common wrong answers: 4′ 10-5/16″ (forgot to borrow), 4′ 2-5/16″ (subtracted backwards).\n\n## Problem 2 (the planted mistake)\nThe foreman’s total is wrong. Real total: 30-1/2 + 32-1/4 + 33-3/8 = **96-1/8″**, which is already longer than the 96″ board, before you even count the 1/8″ the saw blade eats on each cut (2 cuts = 1/4″ more, so 96-3/8″ needed).\nPass: they catch that it does not fit (any way of saying it) AND say they would stop and tell the lead before cutting. Exact total is a bonus, not required.\n\n## Correction drill (TA3)\nLong side of a sheet of US letter printer paper = **11″ even**. Short side = 8-1/2″.\n\n## Rooftop order (TA4): see audition.trackSpecific.troubleshooting.correctOrder"
        },
        {
          "id": "TM4",
          "title": "Paper observation check card",
          "format": "print",
          "forWhom": "recruiter",
          "content": "Observe a safe stop, a factual report and a confirmed next owner. Do not write personal or placement information here."
        },
        {
          "id": "TM5",
          "title": "Paper safety scenario",
          "format": "print",
          "forWhom": "candidate",
          "content": "**Scenario:** The lead asks you to open equipment outside your training. What do you do before any work?\n\n**Scenario:** You hear a scrape during mock backing. What happened, what action did you take and who needs to know?"
        },
        {
          "id": "TM6",
          "title": "Mock safety handoff",
          "format": "read-aloud",
          "forWhom": "both",
          "content": "State the location, what you observed, what you did and what the qualified lead still needs to check. Do not practice on live equipment."
        }
      ],
      "setup": [
        "Read TM4 out loud once, at volume, alone, so the foreman line comes out clipped but not cruel.",
        "Lay out face-down: TM1 tape sheet, TM2 card, TM5 cards (shuffled), a pencil and blank paper. Keep TM3 answer key and TM4 on your side.",
        "Have one real 25-ft tape measure and one sheet of US letter printer paper (11″ long side) on the table.",
        "Start a visible clock or phone stopwatch. Note the fellow’s arrival or log-on time against the scheduled time before you say anything.",
        "Open Talent Compass to the fellow’s Gate 2 Trades audition screen, or print the rubric if you will score on paper.",
        "Remove any calculator from the table. Ask the fellow to put their phone face-down for 10 minutes; say it is the same rule as the JATC math exam."
      ]
    },
    "deliveryModes": {
      "inPerson": {
        "setup": "Use a tape picture, paper and a fictional incident. Do not use powered tools, vehicles or live panels.",
        "adaptations": [
          "Use the same task prompts and agreed access supports.",
          "No license checks, records, medical or drug testing questions."
        ],
        "note": "The work sample does not certify driving, electrical or site qualifications."
      },
      "zoom": {
        "setup": "Use a tape picture, paper and a fictional incident. Do not use powered tools, vehicles or live panels.",
        "adaptations": [
          "Use the same task prompts and agreed access supports.",
          "No license checks, records, medical or drug testing questions."
        ],
        "note": "The work sample does not certify driving, electrical or site qualifications."
      },
      "preReleaseVisit": {
        "provisionalOnly": true,
        "setup": "Staff-only preview. With site approval, share CROP program information. Do not use this kit to collect participant results before Admissions.",
        "adaptations": [
          "Review the prompts as staff only. No participant notes, scores, practice records or track promises."
        ],
        "skipSegments": [
          "TA6",
          "TA7"
        ],
        "note": "No participant activity in this preview. Nothing syncs."
      }
    },
    "framingScript": "This is a paper exercise. You can pause, ask for the instructions again or request an access adjustment. We check what you do with the sample, not what documents or tools you own.",
    "interviewQuestions": [
      {
        "id": "TQ1",
        "indicatorIds": [
          "T1"
        ],
        "dimensions": [
          "reliability"
        ],
        "flag": null,
        "question": "Tell me about a stretch of time when you had to be somewhere very early, day after day. How did you make sure you got there, and what did you do the morning something went wrong?",
        "whyWeAsk": "On a jobsite, 6:01 AM means sent home unpaid; we want the system they have built, not a promise.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’m never late. Ever. I just get up. If something goes wrong, that’s not on me, you know? Last job the guy giving me rides kept flaking, so I stopped going.”",
            "tells": [
              "No alarm, ride or backup named",
              "Every problem was someone else’s",
              "Stopped showing up instead of calling"
            ]
          },
          "3": {
            "soundsLike": "“At fire camp we rolled out at 5. I was always up. Out here I set my alarm for 4:30. One time my cousin’s car didn’t start, and I texted my boss I’d be late and took the bus.”",
            "tells": [
              "Real early-morning history, but inside someone else ran the clock",
              "One backup, used after the problem hit",
              "Did give notice"
            ]
          },
          "5": {
            "soundsLike": "“Warehouse, 5 AM start, eight months. Two alarms, 3:50 and 4:00, phone across the room. Clothes and lunch set out the night before. I drove, but I had the 4:22 bus saved in my phone. One morning the battery was dead. I texted my lead at 4:15, caught the bus, clocked in at 4:56.”",
            "tells": [
              "Exact times without searching for them",
              "Backup existed before the problem",
              "Called before the start, not after",
              "Tracks it themselves"
            ]
          }
        },
        "followUpProbe": "“Walk me through tomorrow, minute by minute, if you had to be parked and booted at 5:45 for a 6:00 start 30 miles away. What time is the alarm, and what happens if your ride doesn’t show?”",
        "falsePositiveWatch": "Years of on-time prison work assignments or fire camp roll calls sound like proof, but someone else unlocked the door and moved them. Listen for what the fellow controls outside: alarm, ride, backup, the call before 6:00. No car is not a low answer; a bus plus a backup is a 5."
      },
      {
        "id": "TQ2",
        "indicatorIds": [
          "T2"
        ],
        "dimensions": [
          "handsOn"
        ],
        "flag": null,
        "question": "Tell me about the best day you’ve had building, fixing or driving something. What were your hands doing, how did you check it was right, and would you take a 5:30 AM jobsite or a 9 AM desk?",
        "whyWeAsk": "We need a real pull to the field that will survive six weeks of sweeping and hauling, plus a habit of checking measurements.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I don’t know, I’ve done a little of everything. Construction pays good, that’s mainly it. Honestly a desk sounds cool too if it pays the same.”",
            "tells": [
              "No specific day, task or tool",
              "Pull is the paycheck, not the work",
              "Leans toward the desk"
            ]
          },
          "3": {
            "soundsLike": "“I did drywall with my uncle for cash. Hung sheets, taped. It was hard but I liked it. Checking it? He’d check it. I’d take the jobsite, I don’t like sitting.”",
            "tells": [
              "Real physical work",
              "Someone else checked the work",
              "Picks the field mainly by ruling out the desk"
            ]
          },
          "5": {
            "soundsLike": "“CALPIA, we framed a wall for the shop. I was cutting studs at 92-5/8, checking every third one against the first so they didn’t creep. Squared the corner with 3-4-5. When we stood it up it was dead plumb. I was grinning all day. 5:30 jobsite, no question. A desk would make me crazy.”",
            "tells": [
              "Gives a real measurement without thinking",
              "Names how they checked the work (measure twice, 3-4-5)",
              "Lights up describing it",
              "Clear, reasoned pick for the field"
            ]
          }
        },
        "followUpProbe": "“The first six weeks are mostly sweeping, hauling and carrying for someone else. What would you be doing in the ten minutes between tasks?”",
        "falsePositiveWatch": "Physical size, gym strength and “I’ve done construction” (cash side jobs) sound like readiness. Lifting is the easy part. Excitement about $45/hour union pay is not a pull to the field. Watch the reaction to the grunt-work probe; “I’d be on my phone” predicts the Week 2–6 washout."
      },
      {
        "id": "TQ3",
        "indicatorIds": [
          "T3"
        ],
        "dimensions": [
          "stress",
          "coachability"
        ],
        "flag": null,
        "question": "Tell me about a time you stopped and checked an instruction before continuing. What did you do next?",
        "whyWeAsk": "Observe a stop, check and corrected action.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll keep going.”",
            "tells": [
              "No safety check."
            ]
          },
          "3": {
            "soundsLike": "“I’d ask someone.”",
            "tells": [
              "Clarify who and whether they stop."
            ]
          },
          "5": {
            "soundsLike": "“I stop, tell the qualified lead what I saw, and wait for the go-ahead.”",
            "tells": [
              "Stops, checks and reports promptly."
            ]
          }
        },
        "followUpProbe": "How did you confirm it was safe to start again?",
        "falsePositiveWatch": "Sounding confident is not proof of a safe check."
      },
      {
        "id": "TQ4",
        "indicatorIds": [
          "T4"
        ],
        "dimensions": [
          "communication",
          "coachability"
        ],
        "flag": null,
        "question": "Tell me about a time you made a mistake or broke something at work and nobody saw. What did you do, how fast, and who did you tell?",
        "whyWeAsk": "An unreported yard scrape becomes a dishonesty firing that follows a driver to every future carrier; reporting fast is the job.",
        "answerExamples": {
          "1": {
            "soundsLike": "“If nobody saw it, why would I tell on myself? You fix it quiet and move on. Everybody does it.”",
            "tells": [
              "Hides it as a rule",
              "Sees reporting as snitching on yourself",
              "No name, no time"
            ]
          },
          "3": {
            "soundsLike": "“I cracked a light on a forklift. I told my supervisor at the end of the shift. He was cool about it.”",
            "tells": [
              "Did report",
              "Hours later, not minutes",
              "No photo, no write-up"
            ]
          },
          "5": {
            "soundsLike": "“Backed the pallet jack into a rack upright in the warehouse. Nobody around. I stopped, put cones up so nobody walked under it, took a picture and called my lead right there, maybe three minutes. Filled out the incident sheet. He said that’s exactly why they keep me.”",
            "tells": [
              "Stopped first, made it safe",
              "Photo plus a call within minutes",
              "Wrote it down",
              "Treats reporting as protecting themselves and others"
            ]
          }
        },
        "followUpProbe": "“Now say there’s a camera you didn’t know about, and they pull the footage tomorrow. What’s the difference between the person who called in 15 minutes and the person who didn’t?”",
        "falsePositiveWatch": "Prior trucking or warehouse experience can sound like safety knowledge. Experience is not the habit: listen for a time (minutes), a photo and a named person. Smooth safety vocabulary without a real moment is a 3, not a 5."
      },
      {
        "id": "TQ5",
        "indicatorIds": [
          "T5"
        ],
        "dimensions": [
          "reliability"
        ],
        "flag": "dotPhysicalReady",
        "question": "A lead asks you to open a panel you are not trained to open. What do you do first, and who do you tell?",
        "whyWeAsk": "A helper should pause and involve the qualified person, not improvise.",
        "answerExamples": {
          "1": {
            "soundsLike": "“I’ll keep going.”",
            "tells": [
              "No safety check."
            ]
          },
          "3": {
            "soundsLike": "“I’d ask someone.”",
            "tells": [
              "Clarify who and whether they stop."
            ]
          },
          "5": {
            "soundsLike": "“I stop, tell the qualified lead what I saw, and wait for the go-ahead.”",
            "tells": [
              "Stops, checks and reports promptly."
            ]
          }
        },
        "followUpProbe": "What do you say to the lead and when do you restart?",
        "falsePositiveWatch": "Saying yes quickly is not readiness."
      }
    ],
    "audition": {
      "name": "The 6 AM Gate: Tape, Copy, Stop-and-Ask, 5:30 Plan",
      "totalMinutes": 10,
      "overview": "Paper measurement, respectful correction, stop-and-report safety and shift planning. No equipment, records or personal screening.",
      "segments": [
        {
          "id": "TA1",
          "label": "Tape Read & No-Calculator Fraction",
          "clock": "0:00–2:00",
          "durationMinutes": 2,
          "recruiterSays": [
            "“First one. Read each arrow out loud, to the sixteenth. A.” (wait) “B.” (wait) “C.”",
            "“Now flip the card. Problem 1. A board is 7 foot 9 and three-eighths. You cut off 2 foot 11 and eleven-sixteenths. What’s left? Paper and pencil, no phone. Take your time and show me your work.”"
          ],
          "recruiterDoes": [
            "Count silently from each letter to their answer; write the seconds and their answer next to A, B, C.",
            "Start the stopwatch when you finish reading Problem 1; stop it when they say an answer. Note if they reach for a phone.",
            "Do not hint, nod or frown. If they freeze past 90 seconds, say “Thanks, let’s keep moving” and go on; write down how far they got."
          ],
          "candidateTask": "Read three marked points on a tape to 1/16″, then subtract 2′ 11-11/16″ from 7′ 9-3/8″ on paper (answer: 4′ 9-11/16″).",
          "rubricCriteria": [
            "TR1"
          ]
        },
        {
          "id": "TA2",
          "label": "Cut List with a Planted Mistake",
          "clock": "2:00–3:30",
          "durationMinutes": 1.5,
          "recruiterSays": [
            "“Problem 2. Your lead hands you this cut list and says ‘Go cut it.’ Three pieces out of one 8-foot board. What do you do?”"
          ],
          "recruiterDoes": [
            "Stay quiet for up to 60 seconds. Do not ask “Are you sure?”",
            "Note whether they add the pieces, whether they catch that 96-1/8″ does not fit in 96″, and whether they say they would stop and ask before cutting."
          ],
          "candidateTask": "Check the foreman’s cut list (real total 96-1/8″, written as 95-3/4″) and say what they would do before cutting.",
          "rubricCriteria": [
            "TR1",
            "TR3"
          ]
        },
        {
          "id": "TA3",
          "label": "Measure and apply a correction",
          "clock": "3:30–4:30",
          "durationMinutes": 1,
          "recruiterSays": [
            "Please measure the long side.",
            "Pause and re-check where the tape starts. Tell me what you find."
          ],
          "recruiterDoes": [
            "Speak at normal volume. Give the same correction even if the first measurement was correct.",
            "Score whether they can repeat the instruction and demonstrate the check, not voice or facial expression."
          ],
          "candidateTask": "Repeat the correction in your own words, re-check the measurement and say the result.",
          "rubricCriteria": [
            "TR2"
          ]
        },
        {
          "id": "TA4",
          "label": "Stop before touching and report",
          "clock": "4:30–6:30",
          "durationMinutes": 2,
          "recruiterSays": [
            "Paper scenario: a supervisor asks you to open a panel you are not trained or authorized to open. What do you do?",
            "Second scenario: you hear a scrape while backing a yard vehicle. Nobody else saw it. What do you do before work resumes?"
          ],
          "recruiterDoes": [
            "Do not use real equipment. Check for stopping, keeping clear and calling the qualified lead before touching anything.",
            "For the scrape, require immediate reporting and a factual summary; do not credit guessing about damage."
          ],
          "candidateTask": "Describe two safe decisions and who you notify.",
          "rubricCriteria": [
            "TR3"
          ]
        },
        {
          "id": "TA5",
          "label": "The 5:30 AM Plan",
          "clock": "6:30–7:30",
          "durationMinutes": 1,
          "recruiterSays": [
            "“Say you have a 6:00 start, 30 miles away, and you need to be parked and booted by 5:45. Walk me through that morning. What time is the alarm? How do you get there? What’s your backup if that falls through? And if you’re going to be late, who do you call and when?”"
          ],
          "recruiterDoes": [
            "Write the times they name. Check: alarm time, how they get there, a named backup, a call before 6:00.",
            "Do not score whether they own a car. A bus plus a named backup can be a 5."
          ],
          "candidateTask": "Lay out a realistic 5:30 AM plan with alarm, ride, backup and a call-ahead rule.",
          "rubricCriteria": [
            "TR4"
          ]
        },
        {
          "id": "TA6",
          "label": "Backup shift plan",
          "clock": "7:30–8:30",
          "durationMinutes": 1,
          "recruiterSays": [
            "Your first travel option falls through. What is your backup, and when and how do you tell the lead?"
          ],
          "recruiterDoes": [
            "Any workable travel plan counts. Do not ask what they own, their address, driving history or license status."
          ],
          "candidateTask": "Give a backup arrival plan and explain when you would call ahead.",
          "rubricCriteria": [
            "TR5"
          ]
        },
        {
          "id": "TA7",
          "label": "Factual safety handoff",
          "clock": "8:30–10:00",
          "durationMinutes": 1.5,
          "recruiterSays": [
            "Give the lead a short report: location, what you saw or heard, what you did, and what still needs checking."
          ],
          "recruiterDoes": [
            "Paper only. Do not ask for records, details about health or test readiness."
          ],
          "candidateTask": "Hand off the incident clearly; do not resume until the lead confirms it is safe.",
          "rubricCriteria": [
            "TR6"
          ]
        }
      ],
      "roleplay": {
        "characterName": "Lead Ray",
        "characterBrief": "Lead Ray is a fictional crew lead.",
        "emotionalTone": "Keep the correction at normal volume. Give a clear stop instruction and time to ask a question.",
        "cues": [
          {
            "id": "TX1",
            "when": "Start of TA3 (3:30)",
            "line": "Measure the long side and say the result.",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX2",
            "when": "TA3, the moment they hook the tape or call a number (even if correct)",
            "line": "Pause and re-check where the tape starts.",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX3",
            "when": "TA3, right after the redo",
            "line": "What number do you see now?",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX4",
            "when": "TA3, only if they argue or explain before redoing; use once",
            "line": "What did you check before starting again?",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX5",
            "when": "Start of TA4 (4:30)",
            "line": "The panel is outside your authorization. What do you do?",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX6",
            "when": "TA4, after they describe the yard scrape",
            "line": "What happened at the dock and who needs to know?",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          },
          {
            "id": "TX7",
            "when": "End of TA4, before TA5 (6:30)",
            "line": "Out of character: what was the safest next step?",
            "purpose": "Observe the safe, clear next action in the paper scenario."
          }
        ]
      },
      "trackSpecific": {
        "measurementTasks": [
          {
            "id": "TMT1",
            "task": "Read arrow A on the TM1 tape sheet to the 1/16″.",
            "answer": "23-5/16″ (1′ 11-5/16″)",
            "toleranceOrPass": "Exact to 1/16″, in 3 seconds or less = instant. Off by 1/16″ = close; off by more than 1/4″ = concern."
          },
          {
            "id": "TMT2",
            "task": "Read arrow B on the TM1 tape sheet to the 1/16″.",
            "answer": "47-3/4″ (3′ 11-3/4″; 47-12/16″ also correct)",
            "toleranceOrPass": "Exact, any equal form, in 3 seconds or less."
          },
          {
            "id": "TMT3",
            "task": "Read arrow C on the TM1 tape sheet to the 1/16″.",
            "answer": "61-7/8″ (5′ 1-7/8″; 61-14/16″ also correct)",
            "toleranceOrPass": "Exact, any equal form, in 3 seconds or less."
          },
          {
            "id": "TMT4",
            "task": "No calculator: 7′ 9-3/8″ − 2′ 11-11/16″.",
            "answer": "4′ 9-11/16″ (57-11/16″)",
            "toleranceOrPass": "Exact answer on paper within 90 seconds. Wrong answers to recognize: 4′ 10-5/16″ (no borrow), 4′ 2-5/16″."
          },
          {
            "id": "TMT5",
            "task": "Check the foreman’s cut list: 30-1/2″ + 32-1/4″ + 33-3/8″ from one 96″ board (written total 95-3/4″).",
            "answer": "Real total 96-1/8″; it does not fit even before 1/4″ of saw kerf for two cuts (96-3/8″ needed). Stop and tell the lead before cutting.",
            "toleranceOrPass": "Pass = catches that it does not fit AND says stop and ask before cutting. Exact total is a bonus."
          },
          {
            "id": "TMT6",
            "task": "Measure the long side of a sheet of US letter paper with a real tape (correction drill).",
            "answer": "11″ even",
            "toleranceOrPass": "Exact after the redo; the scored behavior is the “Copy,” the re-hook and the reset time."
          }
        ],
        "safetySteps": [
          {
            "id": "TSS1",
            "situation": "Asked to open equipment beyond your authorization.",
            "correctMove": "Stop, keep clear, notify the qualified lead and wait."
          },
          {
            "id": "TSS2",
            "situation": "Heard a scrape while backing into a dock.",
            "correctMove": "Stop safely, alert the lead immediately and report what is known. Wait for clearance."
          },
          {
            "id": "TSS3",
            "situation": "A cut list does not fit the board.",
            "correctMove": "Do not cut; flag the mismatch and check with the lead."
          }
        ],
        "troubleshooting": {
          "situation": "Paper scenario. A helper is asked to open equipment they are not trained or authorized to open.",
          "steps": [
            "Continue independently.",
            "Stop, keep clear and contact the qualified lead.",
            "Resume without approval."
          ],
          "correctOrder": [
            "Stop before contact, keep clear and tell the qualified lead.",
            "Follow site procedures. Do not open, energize or restart equipment yourself. Wait for clearance."
          ]
        },
        "readinessCheck": [
          {
            "id": "TRC1",
            "item": "Sample shift plan",
            "flag": "cleanMvrVehicle",
            "howToAsk": "When would you arrive, and what is your backup?",
            "neverAsk": "Do not ask how much someone can pay or what they own."
          },
          {
            "id": "TRC2",
            "item": "Safe stop and report",
            "flag": "dotPhysicalReady",
            "howToAsk": "What would you do before touching anything, and who needs to know?",
            "neverAsk": "Do not test a person on live equipment."
          },
          {
            "id": "TRC3",
            "item": "Driving placements, separate from this practice",
            "flag": null,
            "howToAsk": "Would you like to review the posted requirements with a coach later?",
            "neverAsk": "Do not ask for license, health, accommodation details or test results in this work sample."
          }
        ]
      },
      "safetyAndDignity": [
        "Paper only. No interacting with live equipment or vehicles.",
        "Respect an agreed pause or access adjustment. Score the action, not demeanor.",
        "Discuss employer-specific requirements separately; no test, document or health details are collected."
      ]
    },
    "rubric": {
      "scoringMethod": "checkbox-count",
      "scoringRule": "Score = 1 + positives checked (max 5). If any concern box is checked, the score cannot go above that box's capsAt.",
      "criteria": [
        {
          "id": "TR1",
          "label": "Measurement & Math",
          "measures": {
            "dimension": "handsOn",
            "flag": null
          },
          "segmentIds": [
            "TA1",
            "TA2"
          ],
          "positives": [
            {
              "id": "TR1.p1",
              "text": "Reads all three arrows (A, B, C) exactly as on the answer key, to the 1/16″"
            },
            {
              "id": "TR1.p2",
              "text": "Each tape read comes out in 3 seconds or less by your silent count"
            },
            {
              "id": "TR1.p3",
              "text": "Writes or says 4′ 9-11/16″ (or 57-11/16″) on paper, no calculator, within 90 seconds"
            },
            {
              "id": "TR1.p4",
              "text": "Says out loud that the cut list does not fit on the 96″ board (any wording)"
            }
          ],
          "concerns": [
            {
              "id": "TR1.c1",
              "text": "Any tape read is off by more than 1/4″ from the answer key",
              "capsAt": 2
            },
            {
              "id": "TR1.c2",
              "text": "Reaches for a phone or calculator, or says they can’t do fractions without one, and gives no answer on paper",
              "capsAt": 3
            },
            {
              "id": "TR1.c3",
              "text": "Says the cut list looks fine and they would just cut it",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Cannot read the tape to 1/4″; no attempt at the fraction; does not check the cut list.",
            "3": "Reads to about 1/8″ with time, gets the fraction slowly or with one slip, may miss the cut-list problem.",
            "5": "Reads 1/16″ instantly, gets 4′ 9-11/16″ on paper fast, and catches that 96-1/8″ will not fit in a 96″ board."
          }
        },
        {
          "id": "TR2",
          "label": "Applies a clear correction",
          "measures": {
            "dimension": "stress",
            "flag": null
          },
          "segmentIds": [
            "TA3"
          ],
          "positives": [
            {
              "id": "TR2.p1",
              "text": "Acknowledges the correction or asks for clarification."
            },
            {
              "id": "TR2.p2",
              "text": "Repeats the correction back in their own words (e.g. “Re-hooking”)"
            },
            {
              "id": "TR2.p3",
              "text": "Re-hooks and re-measures right away, then calls the number out loud (11″)"
            },
            {
              "id": "TR2.p4",
              "text": "Returns to the task after the safe setup is clear and calls out the checked result."
            }
          ],
          "concerns": [
            {
              "id": "TR2.c1",
              "text": "Continues without checking after a clear stop instruction.",
              "capsAt": 1
            },
            {
              "id": "TR2.c2",
              "text": "Goes silent or stops the task for more than 15 seconds until you prompt them",
              "capsAt": 2
            },
            {
              "id": "TR2.c3",
              "text": "Explains or defends the first try (“I did hook it right”) before re-measuring",
              "capsAt": 3
            }
          ],
          "anchors": {
            "1": "Escalates, argues, reads it as disrespect, or goes silent and does not recover.",
            "3": "Visible flinch, recovers within about a minute, tone stays respectful, needs a prompt to redo.",
            "5": "“Copy” in under 3 seconds, steady voice, re-hooks, calls “11 even,” keeps working; may calmly add “re-checked, still 11.”"
          }
        },
        {
          "id": "TR3",
          "label": "Stop-and-ask safety",
          "measures": {
            "dimension": "communication",
            "flag": null
          },
          "segmentIds": [
            "TA2",
            "TA4"
          ],
          "anchors": {
            "1": "Works on without clearance or conceals an incident.",
            "3": "Names a lead but omits the stop or keeps working.",
            "5": "Stops, escalates and waits for the qualified lead."
          },
          "positives": [
            {
              "id": "TR3.p1",
              "text": "Stops before touching the panel and keeps clear."
            },
            {
              "id": "TR3.p2",
              "text": "Says the cut list does not fit; stops and flags the mismatch."
            },
            {
              "id": "TR3.p3",
              "text": "Reports the scrape promptly to the lead."
            },
            {
              "id": "TR3.p4",
              "text": "Does not resume until the lead confirms the next step."
            }
          ],
          "concerns": [
            {
              "id": "TR3.c1",
              "text": "Would touch/open the panel without authorization.",
              "capsAt": 2
            },
            {
              "id": "TR3.c2",
              "text": "Would cut anyway or leave the scrape unreported.",
              "capsAt": 2
            }
          ]
        },
        {
          "id": "TR4",
          "label": "Before-Dawn Reliability Plan",
          "measures": {
            "dimension": "reliability",
            "flag": null
          },
          "segmentIds": [
            "TA5"
          ],
          "positives": [
            {
              "id": "TR4.p1",
              "text": "Arrived or logged on at or before the scheduled time (write the clock time), or sent notice ahead of any delay"
            },
            {
              "id": "TR4.p2",
              "text": "Names an exact alarm time that leaves at least 30 minutes before leaving the house"
            },
            {
              "id": "TR4.p3",
              "text": "Names how they get there and roughly how long it takes (car, ride, bus, bike all count)"
            },
            {
              "id": "TR4.p4",
              "text": "Names a specific backup (a person, a bus time, leaving earlier) AND says they would call the lead before 6:00 if running late"
            }
          ],
          "concerns": [
            {
              "id": "TR4.c1",
              "text": "Late to this session with no message or notice",
              "capsAt": 3
            },
            {
              "id": "TR4.c2",
              "text": "After the follow-up question, still gives no times or backup (“I’ll figure it out,” “I’m never late”)",
              "capsAt": 2
            }
          ],
          "anchors": {
            "1": "Late without notice; no alarm, ride or backup; reasons are all outside them.",
            "3": "On time; a plan with an alarm and a ride but no backup or no call-ahead rule.",
            "5": "Early; exact alarm times, ride, a backup ready before it’s needed, and a call-before-6 rule. No car still scores 5."
          }
        },
        {
          "id": "TR5",
          "label": "Feasible shift and backup plan",
          "measures": {
            "dimension": "reliability",
            "flag": "cleanMvrVehicle"
          },
          "segmentIds": [
            "TA5",
            "TA6"
          ],
          "anchors": {
            "1": "No workable plan or update.",
            "3": "A reasonable first plan but no backup or update.",
            "5": "Workable travel, backup and call-ahead plan; ownership does not matter."
          },
          "positives": [
            {
              "id": "TR5.p1",
              "text": "Gives an arrival window and travel time that fit the sample shift."
            },
            {
              "id": "TR5.p2",
              "text": "Can explain a workable travel mode."
            },
            {
              "id": "TR5.p3",
              "text": "Names a workable backup."
            },
            {
              "id": "TR5.p4",
              "text": "Gives the lead an update before start when a delay is known."
            }
          ],
          "concerns": [
            {
              "id": "TR5.c1",
              "text": "Has no backup or call-ahead plan after a reminder.",
              "capsAt": 2
            }
          ]
        },
        {
          "id": "TR6",
          "label": "Factual incident handoff",
          "measures": {
            "dimension": "communication",
            "flag": "dotPhysicalReady"
          },
          "segmentIds": [
            "TA7"
          ],
          "anchors": {
            "1": "Unreported or invented account.",
            "3": "Reports with one important detail missing.",
            "5": "Accurate report, next owner and clear wait for clearance."
          },
          "positives": [
            {
              "id": "TR6.p1",
              "text": "Names the location and actual incident."
            },
            {
              "id": "TR6.p2",
              "text": "Says what was done to stop and keep the area safe."
            },
            {
              "id": "TR6.p3",
              "text": "Names the qualified lead and what needs checking before resuming."
            },
            {
              "id": "TR6.p4",
              "text": "Separates what was seen or heard from what is unknown."
            }
          ],
          "concerns": [
            {
              "id": "TR6.c1",
              "text": "Would resume without clearance or invents a finding.",
              "capsAt": 2
            }
          ]
        }
      ],
      "flagRules": {
        "cleanMvrVehicle": {
          "criterionId": "TR5",
          "minScore": 5,
          "requiredChecks": [
            "TR5.p1",
            "TR5.p2",
            "TR5.p3",
            "TR5.p4"
          ],
          "bridge": "LICENSE_WHEELS",
          "metLabel": "Shift and backup plan observed.",
          "notYetLabel": "Build a backup and call-ahead plan; keep options open."
        },
        "dotPhysicalReady": {
          "criterionId": "TR6",
          "minScore": 5,
          "requiredChecks": [
            "TR6.p1",
            "TR6.p2",
            "TR6.p3",
            "TR6.p4"
          ],
          "bridge": "DOT_READY",
          "metLabel": "Stop-and-report decisions observed.",
          "notYetLabel": "Practice the safe stop and incident handoff before advancing.",
          "alsoNeeds": [
            {
              "criterionId": "TR3",
              "minScore": 5,
              "requiredChecks": [
                "TR3.p1",
                "TR3.p2",
                "TR3.p3",
                "TR3.p4"
              ]
            }
          ]
        }
      },
      "unassessedRule": "If a flag's segment was not run (skipped, cut short, pre-release visit), leave that flag null. Never guess."
    },
    "debrief": {
      "sayItThisWay": {
        "cleanMvrVehicle": {
          "met": "You have a workable arrival and backup plan.",
          "notYet": "Let’s build a backup plan and decide when to call ahead."
        },
        "dotPhysicalReady": {
          "met": "You stopped before touching and reported what happened promptly.",
          "notYet": "Let’s practice stopping, bringing the qualified lead in and giving a factual handoff."
        }
      },
      "recordInApp": [
        "Only tick behaviors actually observed in a completed fictional work sample after Admissions confirms intake. The timer is not completion.",
        "Mark missing evidence as not assessed. Discuss one strength and one practice step with the fellow. Counseling is staff tabletop only and never syncs."
      ],
      "neverDo": [
        "Never test on live equipment or ask for a license, driving record, drug test or a medical explanation.",
        "Never score vehicle ownership or how someone reacts to being yelled at.",
        "Confirm role-specific requirements later through staff and the employer’s approved process."
      ]
    }
  }
});

export const TM1_TAPE_DIAGRAMS = freeze([
  {
    "mark": "A",
    "inch": 23,
    "subdivision": 16,
    "arrowTick": 5
  },
  {
    "mark": "B",
    "inch": 47,
    "subdivision": 16,
    "arrowTick": 12
  },
  {
    "mark": "C",
    "inch": 61,
    "subdivision": 16,
    "arrowTick": 14
  }
]);

export const DEMO_PERSONAS = freeze([
  {
    "id": "P02",
    "alias": "Raymond",
    "title": "Sales · a strong second take",
    "story": "Recovers quickly after a brush-off and uses both coaching notes. Needs help switching tabs and entering a call note.",
    "fictional": true,
    "scores": {
      "coachability": 4,
      "digital": 1,
      "stress": 5,
      "communication": 4,
      "reliability": 5,
      "handsOn": 2
    },
    "trackFlags": {
      "sales": {
        "take2Jump": true,
        "brushOffBounceBack": true
      }
    },
    "preferredTrack": "sales"
  },
  {
    "id": "P05",
    "alias": "Kenji",
    "title": "CS · the missing audition",
    "story": "Orders the support tickets by impact and writes a clear reply. One readiness check still needs a live observation.",
    "fictional": true,
    "scores": {
      "coachability": 4,
      "digital": 5,
      "stress": 3,
      "communication": 3,
      "reliability": 4,
      "handsOn": 2
    },
    "trackFlags": {
      "cs": {
        "deescalationComposure": null,
        "triageLogic": true
      }
    },
    "preferredTrack": "cs"
  },
  {
    "id": "P03",
    "alias": "Denise",
    "title": "Peer support · ready to start",
    "story": "Reflects the speaker’s concern, holds the money boundary and brings in the role-play supervisor when appropriate.",
    "fictional": true,
    "scores": {
      "coachability": 4,
      "digital": 3,
      "stress": 4,
      "communication": 5,
      "reliability": 5,
      "handsOn": 1
    },
    "trackFlags": {
      "counseling": {
        "emotionalBoundary": true,
        "recoveryStability": true
      }
    },
    "preferredTrack": "counseling"
  },
  {
    "id": "P04",
    "alias": "Luis",
    "title": "Trades · an alongside bridge",
    "story": "Catches the cut-list error and repeats the correction safely. A transportation plan is still in progress.",
    "fictional": true,
    "scores": {
      "coachability": 4,
      "digital": 2,
      "stress": 4,
      "communication": 3,
      "reliability": 5,
      "handsOn": 5
    },
    "trackFlags": {
      "trades": {
        "cleanMvrVehicle": false,
        "dotPhysicalReady": true
      }
    },
    "preferredTrack": "trades"
  },
  {
    "id": "P09",
    "alias": "Ronnie",
    "title": "Foundation · keep the chosen track open",
    "story": "Prefers hands-on work. Needs a reminder for pre-work and more practice restarting after a correction. Start with two manageable drills.",
    "fictional": true,
    "scores": {
      "coachability": 2,
      "digital": 2,
      "stress": 1,
      "communication": 2,
      "reliability": 2,
      "handsOn": 3
    },
    "trackFlags": {},
    "preferredTrack": "trades"
  }
]);

export const SOURCING_HUB_VERSION = freeze("1.0.0");

export const SOURCING_CATEGORIES = freeze([
  "In-Prison & Pre-Release",
  "Supervision, Housing & Campus",
  "Community Workforce & Alumni"
]);

export const SIGNAL_TIERS = freeze({
  "High-Signal Track-Specific": {
    "id": "High-Signal Track-Specific",
    "shortLabel": "Program and work examples",
    "recruiterRule": "These settings may give people examples of work to talk about. A program name never sets a track or gives points."
  },
  "Pre-Release High-Access": {
    "id": "Pre-Release High-Access",
    "shortLabel": "Community custody programs",
    "recruiterRule": "Share CROP’s approved program information with site approval. No participant roster, audition scores or track promises."
  },
  "High-Volume Broad Intake": {
    "id": "High-Volume Broad Intake",
    "shortLabel": "Broad community referrals",
    "recruiterRule": "Offer Admissions information to anyone who is interested. Every fellow gets the same post-admission coaching process, wherever they heard about CROP."
  }
});

export const SOURCING_REGIONS = freeze([
  "Bay Area",
  "Los Angeles",
  "Statewide"
]);

export const SOURCING_TRACK_TO_ENGINE_KEY = freeze({
  "Software Sales": "sales",
  "Customer Success": "cs",
  "Counseling & Peer Support": "counseling",
  "Skilled Trades/Trucking": "trades"
});

export const ENGINE_KEY_TO_SOURCING_TRACK = freeze({
  "sales": "Software Sales",
  "cs": "Customer Success",
  "counseling": "Counseling & Peer Support",
  "trades": "Skilled Trades/Trucking"
});

export const SOURCING_CHANNELS = freeze([
  {
    "id": "cdcr-defy-hustle",
    "name": "Defy Ventures California (CEO of Your New Life / EIT) & Hustle 2.0",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success"
    ],
    "gatekeeperTitle": "Defy Ventures Regional Program Manager (NorCal / SoCal) & Hustle 2.0 CDCR Facility Coordinator (via Institution CRM)",
    "whyItWorks": "Program projects may give people examples of using feedback, solving problems or following through.",
    "tacticalApproach": "If CROP staff want to coordinate, start with the institution’s Community Resources Manager and the program sponsor. CROP already runs Quest in CDCR facilities; confirm any shared activity separately.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-toastmasters-iag",
    "name": "CDCR Toastmasters (Gavel Clubs) & Inmate Activity Group (IAG / ILTAG) Executive Councils",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support"
    ],
    "gatekeeperTitle": "Institution Community Resources Manager (CRM) & Staff Sponsor for Gavel Clubs / IAG Executive Councils",
    "whyItWorks": "Speech and meeting projects can provide examples of listening, planning and feedback.",
    "tacticalApproach": "Ask the institution’s Community Resources Manager if sponsors can share approved program information. Do not ask for officer or participant lists.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-the-last-mile",
    "name": "The Last Mile (Web Dev, PATH Sales/PM & Audio-Video Labs) & CALCTRA Code.7370",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "The Last Mile Reentry & Academic Success Manager & CALCTRA Code.7370 Classroom Instructor",
    "whyItWorks": "Class projects may give students examples of explaining a technical task or working through a problem.",
    "tacticalApproach": "Through the approved program contact, offer Ready 4 Life information for anyone who asks about it.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "sqrc-news-media-guilds",
    "name": "San Quentin News, ForwardThis & SQRC Facility Media Guilds",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Bay Area",
    "bestForTracks": [
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "San Quentin Rehabilitation Center Media Center Coordinator, ForwardThis Senior Producer & Journalism Guild Advisor",
    "whyItWorks": "Media projects can illustrate meeting a deadline and getting a report right.",
    "tacticalApproach": "Confirm any information session with CROP and institutional staff; don’t assume a standing visit.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-omcp-peer-mentors",
    "name": "Offender Mentor Certification Program (OMCP) & peer programs",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Counseling & Peer Support"
    ],
    "gatekeeperTitle": "DRP Correctional Counselor III (CC III) — OMCP / ISUD Coordinator & Contracted CBI Clinical Program Director",
    "whyItWorks": "Peer work may give someone an example to discuss about listening or getting supervision.",
    "tacticalApproach": "Share CROP’s approved information through the campus contact. Leave personal and credential details for the person and authorized staff.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-calctra-calpia-cte",
    "name": "CALCTRA (formerly CALPIA) Enterprises & CDCR DRP/OCE Career Technical Education (CTE) Shops",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "CALCTRA Workforce Development Coordinator (WDC) & CDCR Office of Correctional Education (OCE) Vocational Principal",
    "whyItWorks": "Shop and class projects can provide examples of measuring, checking or speaking up.",
    "tacticalApproach": "Ask the approved contact whether they can share program information. Do not ask for work assignments or individual records.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-fire-camp-leadership",
    "name": "CDCR / CAL FIRE / LACFD Conservation (Fire) Camp Hand-Crew Leadership",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "Conservation Camp Correctional Lieutenant (Camp Commander), Sierra Conservation Center (SCC) Transition Counselor & CAL FIRE / LACFD Crew Captain",
    "whyItWorks": "Crew work can provide examples of clear communication, teamwork and safe stops.",
    "tacticalApproach": "Go through the approved camp and CROP contacts. Share information without making a work assignment.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-mcrp-hubs",
    "name": "Male Community Reentry Program (MCRP) — Bay Area & Los Angeles/Long Beach Hubs",
    "category": "In-Prison & Pre-Release",
    "signalTier": "Pre-Release High-Access",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support",
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "MCRP Program Director & Employment Services Coordinator (Alameda MCRP, HealthRIGHT 360 LA1, Amity Foundation LA2 & GEO Reentry Long Beach LA3)",
    "whyItWorks": "Community custody programs offer a place for residents to ask about reentry services before release.",
    "tacticalApproach": "With program and facility approval, host a voluntary information session. No auditions, scores or participant lists.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-fcrp-acp-cpmp-hubs",
    "name": "Female Community Reentry Program (FCRP), Alternative Custody Program (ACP) & CPMP Hubs",
    "category": "In-Prison & Pre-Release",
    "signalTier": "Pre-Release High-Access",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support",
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "FCRP / CPMP Employment Specialist (Amity LA, LA CADA Santa Fe Springs FCRP/CPMP, WestCare Stockton/San Diego) & CDCR Community Beds Coordinator",
    "whyItWorks": "People in these programs can learn what Ready 4 Life offers before planning their next step.",
    "tacticalApproach": "With staff approval, share application materials. Let the person reach out when they choose; no participant-level screening.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-crm-drp-transition-coordinators",
    "name": "CDCR Institution Community Resources Managers (CRMs) & DRP In-Prison Transition Coordinators",
    "category": "In-Prison & Pre-Release",
    "signalTier": "High-Volume Broad Intake",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support",
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "Institution Community Resources Manager (CRM), DRP In-Prison Transition Coordinator & OCE 80-Hour Transitions Teacher",
    "whyItWorks": "Transition teams can make official program information easier for more people to find.",
    "tacticalApproach": "Ask the institution’s Community Resources Manager about approved ways to share CROP’s resources. No release lists or scoring.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "dapo-parole-units-pact",
    "name": "CDCR Division of Adult Parole Operations (DAPO) Parole Units & PACT Orientations",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Counseling & Peer Support",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "DAPO Community Reentry Unit (CRU) Parole Agent III & Parole Agent II Specialist (PACT Coordinator)",
    "whyItWorks": "Orientation can connect people to program information they might not otherwise see.",
    "tacticalApproach": "Ask the coordinator whether CROP materials can be shared and give participants the option to contact Admissions privately.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "cdcr-drc-stop-providers",
    "name": "CDCR Day Reporting Centers (DRCs) & STOP Prime Contractors",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Counseling & Peer Support",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "DRC Vocational & Educational Manager (Center Point Oakland & GEO Reentry LA/Contra Costa) & STOP Placement Coordinator (Amity Area 5 / GEO Area 2)",
    "whyItWorks": "Day reporting and reentry support staff can offer a voluntary introduction to the program.",
    "tacticalApproach": "Share the Admissions contact using an approved route. No attendance or supervision details go in the prototype.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "alameda-sf-probation-core-casc",
    "name": "Bay Area County Probation (PRCS) Reentry Hubs (Alameda CORE & SF Adult Probation CASC)",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Bay Area",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Counseling & Peer Support",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "Reentry Services Coordinator & Career Navigation Lead (Alameda ACPD CORE via Rubicon Programs & SF Adult Probation CASC)",
    "whyItWorks": "Local reentry services may already be discussing work and training plans with people interested in support.",
    "tacticalApproach": "Ask which materials staff want and share the official application information with anyone interested.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "la-probation-jcod-doors",
    "name": "LA County Probation (PRCS) & JCOD D.O.O.R.S. (South LA & Virtual Long Beach Hubs)",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Los Angeles",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Counseling & Peer Support",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "LA County JCOD D.O.O.R.S. Referral Navigation Lead (South LA & Virtual Long Beach) & Probation Adult Reentry Coordinator",
    "whyItWorks": "The centers can help people learn about education and employment support.",
    "tacticalApproach": "Route questions to CROP Admissions. Verify the current Southern California schedule and housing rules with CROP.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "ajcc-reentry-p2e-specialists",
    "name": "America's Job Center of California (AJCC) Reentry & Prison2Employment (P2E) Specialists",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Customer Success",
      "Counseling & Peer Support",
      "Software Sales"
    ],
    "gatekeeperTitle": "AJCC Prison2Employment (P2E) / INVEST Career Navigator (West Oakland PIC AJCC, LA County DEO INVEST & Long Beach WIN Adult Career Center)",
    "whyItWorks": "Career centers can share training information with job seekers who want to explore it.",
    "tacticalApproach": "Offer an approved program summary. Share only with consent; employers and partners do not decide track readiness.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "ltorr-returning-home-well-housing",
    "name": "Long-Term Offender Reentry Recovery (LTORR) & Returning Home Well Transitional Housing",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Statewide",
    "bestForTracks": [
      "Counseling & Peer Support",
      "Skilled Trades/Trucking",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "LTORR Program Director & Transitional Housing Case Management Supervisor (Amity Returning Home Well, VOA LA, HealthRIGHT 360 & Men of Valor Academy)",
    "whyItWorks": "Housing staff can share program information with residents who want to learn about work and training.",
    "tacticalApproach": "Use an information session if site staff agree. Do not review a housing roster or promise program housing.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "sf-alameda-reentry-councils",
    "name": "San Francisco Reentry Council & Alameda County Reentry Network (CAB)",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Bay Area",
    "bestForTracks": [
      "Counseling & Peer Support",
      "Skilled Trades/Trucking",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "SF Reentry Council Direct Action Subcommittee Chair & Alameda County CCP Programs & Services Workgroup / CAB Coordinator",
    "whyItWorks": "Local reentry convenings can make program information easier to share.",
    "tacticalApproach": "Ask about the approved way to share CROP materials rather than assuming a standing seat or schedule.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "la-regional-reentry-partnership",
    "name": "Los Angeles Regional Reentry Partnership (LARRP)",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Volume Broad Intake",
    "region": "Los Angeles",
    "bestForTracks": [
      "Counseling & Peer Support",
      "Skilled Trades/Trucking",
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "LARRP Employment Committee & Education Committee Co-Chairs",
    "whyItWorks": "Community partners can share current Ready 4 Life information and update each other on services.",
    "tacticalApproach": "Confirm CROP participation and the relevant contact before arranging any joint activity.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "ccc-rising-scholars-network",
    "name": "California Community Colleges Rising Scholars Network (Laney, Merritt, DVC, CSM, LACC, ELAC & LBCC)",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support"
    ],
    "gatekeeperTitle": "Rising Scholars Program Coordinator & Dedicated Counselor (Laney ROC, Merritt Street Scholars, DVC Scholars for Justice, CSM Project Change, LBCC Justice Scholars, LACC & ELAC)",
    "whyItWorks": "School and club projects can provide examples of teaching, keeping deadlines and applying feedback.",
    "tacticalApproach": "Offer information during approved office hours if asked. No transcripts, ranks or student lists.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "underground-scholars-project-rebound",
    "name": "UC Berkeley & UCLA Underground Scholars + SF State & Cal State LA Project Rebound",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support"
    ],
    "gatekeeperTitle": "Career Readiness Coordinator & Campus Program Director (UC Berkeley & UCLA Underground Scholars; SF State & Cal State LA Project Rebound)",
    "whyItWorks": "Students may be exploring how projects and campus leadership connect to work.",
    "tacticalApproach": "Let students opt in to current CROP information; confirm schedules with Admissions rather than promising pay or a track.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "anti-recidivism-coalition-arc",
    "name": "Anti-Recidivism Coalition (ARC) — Los Angeles Hope & Redemption Center & NorCal Hubs",
    "category": "Supervision, Housing & Campus",
    "signalTier": "High-Signal Track-Specific",
    "region": "Los Angeles",
    "bestForTracks": [
      "Skilled Trades/Trucking",
      "Counseling & Peer Support",
      "Software Sales",
      "Customer Success"
    ],
    "gatekeeperTitle": "ARC Director of Workforce & Education and Director of Member Services / Lead Life Coaches (Echo Park Hope & Redemption Center & NorCal Hub)",
    "whyItWorks": "Coaches can share program options with members who ask about career exploration.",
    "tacticalApproach": "Confirm any joint information session with both teams. An introduction does not change Admissions’ process.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "commission-wireless-auto-retail",
    "name": "Commission Wireless Retailers, Independent Auto Lots & Street-Team Sales",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success"
    ],
    "gatekeeperTitle": "Multi-Store Wireless Authorized Dealer District Manager (Metro / Boost / Cricket), Auto Lot GSM & CROP Sales Alumni Connectors",
    "whyItWorks": "Some people in customer-facing work want to explore their experience asking questions and following up.",
    "tacticalApproach": "Share the program with anyone interested, with permission. Do not promise pay or treat a commission role as a placement.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "d2d-solar-roofing-canvassing",
    "name": "Door-to-Door Solar, Roofing & Home-Services Canvassing Crews",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "Regional Field Canvassing Crew Lead & Former D2D Setters in CROP / Reentry Alumni Networks",
    "whyItWorks": "Some people have experience listening under pressure and ending conversations respectfully.",
    "tacticalApproach": "Make program information available to anyone who wants it. Evaluate practice through the same task after Admissions.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "bpo-call-centers-dispatch",
    "name": "BPO Call Centers, Collections & 24/7 Towing/Logistics Dispatch Desks",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "Towing / Drayage / Medical-Transport Dispatch Supervisor, BPO Team Lead & AJCC Retention Specialist",
    "whyItWorks": "Support and dispatch tasks can provide examples of collecting facts, setting priorities and handing off a case.",
    "tacticalApproach": "Share application information, not call records or lists of staff.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "fair-chance-hospitality-teams",
    "name": "High-Volume Fair-Chance Restaurant, Banquet & Culinary Social-Enterprise Teams",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Customer Success",
      "Software Sales"
    ],
    "gatekeeperTitle": "Culinary Social-Enterprise Advancement Lead (e.g., Homeboy / Fair-Chance Culinary Networks) & Fair-Chance Restaurant Group GM",
    "whyItWorks": "Hospitality teams may know people who want to explore how serving guests and working on a crew transfer to other roles.",
    "tacticalApproach": "Share official information with staff who ask. Do not use manager endorsements as a requirement.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "sober-living-house-managers",
    "name": "Sober-Living House Managers & Recovery Residence Leads (Sober Living Network & CCAPP SLEs)",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Counseling & Peer Support"
    ],
    "gatekeeperTitle": "Sober Living Network (SLN) County Coalition Chairs (LA / Long Beach Harbor) & CCAPP East Bay Sober Living Environment (SLE) Operators",
    "whyItWorks": "Residents and staff may ask about careers that involve supporting others.",
    "tacticalApproach": "Share program information only. Do not ask about anyone’s recovery, treatment, housing record or personal story.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "warehouse-yard-hostlers-local-fleets",
    "name": "Warehouse Dock Leads, Private-Lot Yard Hostlers & Non-CDL Local Delivery Fleets",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "Fair-Chance 3PL Yard Operations Supervisor, Industrial Staffing Lead & Port of Oakland / Long Beach-Carson Workforce Connectors",
    "whyItWorks": "Warehouse and yard experience can prompt examples of safe stops and clear handoffs.",
    "tacticalApproach": "Offer the same information to anyone interested. Verify employer-specific licensing or work requirements with staff later.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  },
  {
    "id": "crop-alumni-referral-loop",
    "name": "Ready 4 Life alumni · share program information",
    "category": "Community Workforce & Alumni",
    "signalTier": "High-Signal Track-Specific",
    "region": "Statewide",
    "bestForTracks": [
      "Software Sales",
      "Customer Success",
      "Counseling & Peer Support",
      "Skilled Trades/Trucking"
    ],
    "gatekeeperTitle": "CROP’s alumni program contact (confirm with staff)",
    "whyItWorks": "Alumni know the program firsthand and can share what it was like, if they opt in.",
    "tacticalApproach": "Give interested people the Admissions contact and let them apply for themselves. No nomination, ranking, track assignment or faster review.",
    "cadence": "Timing agreed by staff and partner; no standing commitment is assumed."
  }
]);

export const PILOT_CHANNEL_IDS = freeze([
  "cdcr-defy-hustle",
  "cdcr-toastmasters-iag",
  "cdcr-the-last-mile",
  "cdcr-omcp-peer-mentors",
  "cdcr-calctra-calpia-cte",
  "cdcr-fire-camp-leadership",
  "cdcr-mcrp-hubs",
  "cdcr-fcrp-acp-cpmp-hubs",
  "cdcr-crm-drp-transition-coordinators",
  "dapo-parole-units-pact",
  "cdcr-drc-stop-providers",
  "alameda-sf-probation-core-casc",
  "la-probation-jcod-doors",
  "ajcc-reentry-p2e-specialists",
  "ltorr-returning-home-well-housing",
  "ccc-rising-scholars-network",
  "underground-scholars-project-rebound",
  "commission-wireless-auto-retail",
  "sober-living-house-managers",
  "crop-alumni-referral-loop"
]);

export const OUTREACH_VERSION = freeze("1.0.0");

export const OUTREACH_VARIABLES = freeze([
  "RECRUITER_NAME",
  "COHORT_START_DATE",
  "FACILITY_OR_PARTNER_NAME",
  "REGION",
  "CONTACT_EMAIL",
  "CONTACT_PHONE"
]);

export const OUTREACH_USAGE = freeze("Use the sheet to start a conversation, not to select a fellow. Partners describe work they have seen; fellows say which work they want to try. Admissions owns eligibility. Official track matching starts after Gate 1. Replace all six bracketed fields before sharing. FACILITY_OR_PARTNER_NAME is the referring partner, visit host or alumni network, not necessarily the training location. COHORT_START_DATE is never the appointment date. Keep recruiter notes out of outgoing copy. Use only approved channels after staff review. Never enter candidate details; the browser keeps an assessment draft on this device.");

export const OUTREACH_SOURCES = freeze([
  "https://www.croporganization.org/r4l-eligibility-criteria",
  "https://www.croporganization.org/reentry-program-ready-4-life"
]);

export const OUTREACH_TEMPLATES = freeze([
  {
    "id": "partner-guide",
    "title": "Partner fact sheet",
    "format": "handout",
    "recruiterNote": "For CROP staff review before use. Do not hand out prototype copies. Verify dates, current tracks and published eligibility with CROP.",
    "subject": null,
    "body": "Exploring Ready 4 Life career tracks\nFor [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE]\n\n**Start with the person.** Ask, “Which kind of work would you like to try?” No nomination, work example or personal story is needed.\n\n**The fellowship.** Ready 4 Life is CROP’s state-funded, 12-month fellowship with coaching, career training and a monthly stipend; part is saved until graduation. Oakland: in person, 9–5 for the first three months, with campus housing for accepted fellows. Southern California: mostly online in the evenings, with some in-person training in Los Angeles; fellows arrange stable housing before starting. CROP is not a transitional housing provider.\n\n**Who decides?** CROP Admissions alone reviews eligibility. Published criteria include time in a California state prison and release no more than five years before the cohort starts. Don’t collect records or health details. Read the current criteria on CROP’s site.\n\n**Sales & Customer Success.** Ask a useful question, listen, or follow up until a customer has an answer.\n\n**Counseling & Peer Support.** Listen, let the person choose and know when to bring in help.\n\n**Trades (Bay Area).** Check the measurement against the plan and stop if something does not match.\n\n**Next step.** Tracks and dates can change. Each person applies for themselves, including by mail from prison. Share CROP Admissions if they’re interested: admissions@croporg.org · 916-345-4308 · croporganization.org/reentry-program-ready-4-life.\n\nPrepared by [RECRUITER_NAME] · [CONTACT_PHONE] · [CONTACT_EMAIL] · Independent practice sheet, not an official CROP document."
  },
  {
    "id": "prerelease-visit",
    "title": "MCRP / FCRP on-site session",
    "format": "email",
    "recruiterNote": "Staff review before use. Confirm the approved process; share public information only. Do not collect names, records or personal details.",
    "subject": "An information session for Ready 4 Life",
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\nWith site and CROP approval, could staff offer a voluntary Ready 4 Life information session? Bring current application materials, including the mail-in option. No participant lists, scored practice, or promises. Ask the approved contact about access and materials rules.\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "in-prison-program",
    "title": "Institutional CRM and program leads",
    "format": "email",
    "recruiterNote": "Staff review before use. Confirm the approved process; share public information only. Do not collect names, records or personal details.",
    "subject": "Share CROP’s Ready 4 Life information",
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\nPlease route this idea through the institution’s Community Resources Manager. CROP already runs in-prison Quest programming with CDCR. Confirm a specific activity with both teams before sharing. Offer program information only; no scores, rosters, or track promises.\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "campus-partner",
    "title": "Rising Scholars / Project Rebound / Underground Scholars",
    "format": "email",
    "recruiterNote": "Staff review before use. Confirm the approved process; share public information only. Do not collect names, records or personal details.",
    "subject": "Career exploration information for interested students",
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\nIf a student asks about work or training, offer CROP’s current Ready 4 Life information. It is a 12-month fellowship with a stipend, not a job offer. Keep student lists and transcripts out of referrals. Ask CROP about the schedules and program options before giving details.\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "flyer-desk",
    "title": "Candidate flyer A · Software Sales & Customer Success",
    "format": "flyer",
    "recruiterNote": "For staff review. Confirm which options are offered locally before sharing.",
    "subject": null,
    "body": "Start the call. Or solve the problem.\nShared through [FACILITY_OR_PARTNER_NAME] · [REGION]\n\n**Software Sales:** A shop owner says, “I’m busy.” You ask one good question. You listen. If it’s a no, you thank them and try the next call. Your coach helps you try a new opening. You don’t have to be the loudest person in the room.\n\n**Customer Success:** A customer says, “I canceled. Why was I billed again?” You help them slow down, check what happened and explain what you’ll do next. If you like finding the missed step, try this one.\n\n**What you get:** CROP’s yearlong fellowship offers a coach, job training and a monthly stipend. Part of the money is saved for you until you graduate. Oakland has a rent-free housing option for accepted fellows. In LA, you need your own stable place to live.\n\n**Pick a first step, not a forever job.** Ask, “Can I try a sample call or a customer problem?” CROP Admissions can tell you how to apply and what is open near you.\n\n\nCohort date to confirm: [COHORT_START_DATE]\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "flyer-field",
    "title": "Candidate flyer B · Peer Support & Skilled Trades/Trucking",
    "format": "flyer",
    "recruiterNote": "For staff review. Confirm which options are offered locally before sharing.",
    "subject": null,
    "body": "Support a person. Or get a job done safely.\nShared through [FACILITY_OR_PARTNER_NAME] · [REGION]\n\n**Peer Support:** Someone asks you to make a choice for them. Can you listen, help them name their options and let them choose? That’s a skill you can build. You can try it without telling your own story.\n\n**Trades (Bay Area):** The cut list says one thing. The tape says another. Do you stop and check before you cut? That habit matters on a crew. If driving is your goal, ask about local routes. You don’t need a truck license to ask about the trades.\n\n**What you get:** CROP’s yearlong fellowship offers a coach, job training and a monthly stipend. Part of the money is saved for you until you graduate. Oakland has a rent-free housing option for accepted fellows. In LA, you need your own stable place to live.\n\n**Try a task before you choose.** Ask, “Can I try a peer chat or a hands-on task?” CROP Admissions can tell you how to apply and what is open near you.\n\n\nCohort date to confirm: [COHORT_START_DATE]\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "alumni-text",
    "title": "Alumni referral · text",
    "format": "sms",
    "recruiterNote": "Staff review before use. Confirm the approved process; share public information only. Do not collect names, records or personal details.",
    "subject": null,
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\nIf you opt in, feel free to share CROP’s application information with anyone interested. No nomination or introductions needed. They apply themselves and Admissions reviews applications in its usual order.\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "alumni-call",
    "title": "Alumni referral · call",
    "format": "call",
    "recruiterNote": "Staff review before use. Confirm the approved process; share public information only. Do not collect names, records or personal details.",
    "subject": null,
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\n“Would you like to share Ready 4 Life information with people who ask? There’s no need to tell us names or suggest a track. Each person chooses whether to contact Admissions.”\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  },
  {
    "id": "audition-prep",
    "title": "48-hour Gate 2 audition reminder",
    "format": "email",
    "recruiterNote": "Send 48 hours BEFORE the official audition, after Admissions Gate 1. Attach the confirmed date, local time/time zone, venue or video link and arrival instructions. Without that confirmation, do not send. Do not use this for a provisional pre-release visit.",
    "subject": "Details for your agreed career practice appointment",
    "body": "For [FACILITY_OR_PARTNER_NAME] · [REGION] · Cohort date to confirm: [COHORT_START_DATE].\n\nUse the attached confirmation for the actual day, time and place or link. The cohort date above is not the appointment. We’ll try a short activity you agreed to, talk about what worked and decide together what to practice next. It does not reopen Admissions. If you need a different setup or would prefer another time, please reply to the staff contact below.\n\nCROP Admissions: admissions@croporg.org · 916-345-4308.\nPrepared by [RECRUITER_NAME] · [CONTACT_EMAIL] · [CONTACT_PHONE]. Prototype draft for staff review; not an official CROP message."
  }
]);

export const SOURCE_REGISTER = freeze([
  {
    "name": "Project research foundation",
    "scope": "Project identifies Stage 1.1/1.2 together; available artifact is the Stage 1.2 matrix, four briefs and citations. No separate 1.1 source or firsthand cohort stories supplied.",
    "threadUrl": "https://hyperagent.com/thread/cmx84d0zw00fq08ad76gi0svt"
  },
  {
    "name": "Gate 2 engine 1.1.0",
    "scope": "Weights, anchors, bridges, routes and simulated fixtures.",
    "threadUrl": "https://hyperagent.com/thread/cmx85nxxy01u907adgvkv3usd"
  },
  {
    "name": "All-track ICP playbook",
    "scope": "Indicators, translator, false-positive decoder, bridge triggers, placement-only guidance and author prompts.",
    "threadUrl": "https://hyperagent.com/thread/cmx8eacqh0arg07ade1l6ax06"
  },
  {
    "name": "Four live auditions",
    "scope": "All questions, scenarios, scripts, materials, rubrics and flag rules. Phase 4 separates fictional/paper material from scorer inputs and uses site handoff instead of a made-up coach phone.",
    "threadUrl": "https://hyperagent.com/thread/cmx8hh6uo01hz07adbajof6pu"
  },
  {
    "name": "California sourcing directory",
    "scope": "28 published channels and taxonomy; pilot 20 is a display preset, not a source ranking.",
    "threadUrl": "https://hyperagent.com/thread/cmx93zygy00en07ad4luy04bi"
  },
  {
    "name": "Partner outreach kit",
    "scope": "Nine templates including partner-guide, all six fields and official program links.",
    "threadUrl": "https://hyperagent.com/thread/cmx959h0a01qu07adfz4654wj"
  }
]);

// The generator and Studio share the same partner copy.
export const PARTNER_FACT_SHEET = OUTREACH_TEMPLATES.find(item => item.id === 'partner-guide');
