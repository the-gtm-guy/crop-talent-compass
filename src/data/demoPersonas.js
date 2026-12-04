/**
 * Five fictional demo candidates for the scorer's "Load demo persona" switcher (Stage 5.3).
 *
 * Every profile is invented. None is a fellow record, and none carries an identifier, a charge,
 * a diagnosis or a case history: time inside and program names appear only as context for the
 * story, never as an engine input. Only the six scores, the readiness checks, the track
 * interest, the intake setting and the audition boxes below reach the Gate 2 engine.
 *
 * Shape: everything a persona needs to fill the scorer, the chart, the audition console, the
 * header and the printable brief in one click. `src/utils/personaLoader.js` turns a profile
 * into an AssessmentContext draft; `tests/demoPersonas.test.mjs` proves each one routes the way
 * its `expect` block says, and that its audition boxes really produce its readiness checks.
 *
 * Adding a persona: add one object here. No view or engine change is needed.
 */
const freeze = (v) => {
  if (v && typeof v === 'object') Object.values(v).forEach(freeze);
  return Object.freeze(v);
};

const ALL = (id, n) => Array.from({ length: n }, (_, i) => `${id}.p${i + 1}`);

export const DEMO_PERSONAS = freeze([
  {
    id: 'marcus',
    alias: 'Marcus',
    title: 'Software Sales · Take 2 lands',
    badge: 'Sales practice · feedback applied',
    background: 'Met at an MCRP visit. Defy Ventures and CDCR Toastmasters alumnus.',
    story:
      'Took Take 1 flat, wrote both coaching notes down and used them inside 30 seconds on Take 2. Types fast and moves between tabs without help. The second try and an accurate call note give the coach specific strengths to discuss.',
    fictional: true,
    releaseStage: 'post0to6',
    channelId: 'cdcr-mcrp-hubs',
    preferredTrack: 'sales',
    scores: { coachability: 5, digital: 4, stress: 4, communication: 5, reliability: 4, handsOn: 2 },
    trackFlags: { sales: { take2Jump: true, brushOffBounceBack: true } },
    notes: ['used-feedback', 'asked-clarifier', 'returned-prework', 'agreed-checkpoint'],
    recruiterNotes:
      'Take 1 baseline was a 2 out of 5. Take 2 used both notes inside 30 seconds, a clear 5. Gate 1 cleared. Scored at post-release intake; first met at an MCRP visit, where practice was provisional only.',
    audition: {
      sales: {
        setting: 'inPerson',
        segmentsRun: ['SA1', 'SA2', 'SA3', 'SA4', 'SA5'],
        delta: { baseline: { SN1: 'none', SN2: 'none' }, take2: { SN1: 'held', SN2: 'held' } },
        ticked: [...ALL('SR1', 4), ...ALL('SR2', 4), 'SR3.p1', 'SR3.p2', 'SR3.p3', 'SR4.p1', 'SR4.p2', 'SR4.p3', 'SR5.p1', 'SR5.p2', 'SR5.p3', 'SR6.p1', 'SR6.p2', 'SR6.p3'],
        marks: { SQ1: 5, SQ2: 5, SQ3: 3, SQ4: 5, SQ5: 3 },
      },
    },
    expect: { primary: 'sales', status: 'TRACK_READY', bridges: [] },
  },
  {
    id: 'elena',
    alias: 'Elena',
    title: 'Customer Success · strong de-escalation',
    badge: 'Different strengths, both tracks open',
    background: 'Referred by a Day Reporting Center. Retail background.',
    story:
      'Wants Software Sales. She listened well but did not yet apply both notes on the second try. In the angry-billing role-play she stayed calm, validated first and held the refund line warmly.',
    fictional: true,
    releaseStage: 'post0to6',
    channelId: 'cdcr-drc-stop-providers',
    preferredTrack: 'sales',
    scores: { coachability: 3, digital: 4, stress: 5, communication: 5, reliability: 4, handsOn: 2 },
    trackFlags: {
      sales: { take2Jump: false, brushOffBounceBack: true },
      cs: { deescalationComposure: true, triageLogic: true },
    },
    notes: ['asked-clarifier', 'requested-practice'],
    recruiterNotes:
      'Elena wants Sales. She held the billing boundary and documented what happened and who would follow up. Explore Customer Success now if she wants; keep Sales open with feedback practice. Review at Day 30.',
    audition: {
      sales: {
        setting: 'inPerson',
        segmentsRun: ['SA1', 'SA2', 'SA3', 'SA4', 'SA5'],
        delta: { baseline: { SN1: 'partly', SN2: 'none' }, take2: { SN1: 'none', SN2: 'none' } },
        ticked: ['SR1.p1', 'SR1.p2', ...ALL('SR2', 4), 'SR3.p1', 'SR3.p2', 'SR3.p3', 'SR4.p1', 'SR4.p2', 'SR4.p3', 'SR5.p1', 'SR5.p2', 'SR6.p1', 'SR6.p2', 'SR6.p3'],
        marks: { SQ1: 5, SQ2: 3, SQ3: 3, SQ4: 3, SQ5: 3 },
      },
      cs: {
        setting: 'zoom',
        onComputer: true,
        segmentsRun: ['CA1', 'CA2', 'CA3', 'CA4'],
        ticked: [...ALL('CR1', 4), 'CR2.p1', 'CR2.p2', 'CR2.p3', 'CR2.p4', 'CR3.p1', 'CR3.p2', 'CR3.p3', 'CR4.p1', 'CR4.p2', 'CR4.p3', 'CR5.p1', 'CR5.p2', 'CR5.p3'],
        marks: { CQ1: 5, CQ2: 5, CQ3: 3, CQ4: 5, CQ5: 3 },
      },
    },
    expect: { primary: 'cs', status: 'TRACK_READY', bridges: [] },
  },
  {
    id: 'devon',
    alias: 'Devon',
    title: 'Counseling & Peer Support · steady listener',
    badge: 'Peer-support route',
    background: 'Offender Mentor Certification Program graduate. First met through in-prison in-reach.',
    story:
      'Listens before speaking, reflects feelings back and holds a clear boundary with warmth. Stated the peer’s concern plainly, offered a resource and gave the designated supervisor a useful factual note in the fictional staff exercise.',
    fictional: true,
    releaseStage: 'post0to6',
    channelId: 'cdcr-omcp-peer-mentors',
    preferredTrack: 'counseling',
    scores: { coachability: 4, digital: 3, stress: 4, communication: 5, reliability: 5, handsOn: 1 },
    trackFlags: { counseling: { emotionalBoundary: true, recoveryStability: true } },
    notes: ['used-feedback', 'returned-prework', 'agreed-checkpoint'],
    recruiterNotes:
      'First met in prison through in-reach, where only translation evidence was gathered. Scored here at post-release intake after Gate 1. Checks in this fictional example illustrate staff observation only. The Counseling tab never syncs and must not be run with a fellow without clinical and site approval.',
    audition: {},
    expect: { primary: 'counseling', status: 'TRACK_READY', bridges: [] },
  },
  {
    id: 'carlos',
    alias: 'Carlos',
    title: 'Skilled Trades / Trucking · shows up',
    badge: 'Hands-on route',
    background: 'Worked in a CALCTRA shop (formerly CALPIA) and on a conservation crew.',
    story:
      'Checks the cut list, resets the measurement after a clear correction, stops before touching equipment and gives a factual incident report. His plan for an early shift includes a backup.',
    fictional: true,
    releaseStage: 'post0to6',
    channelId: 'cdcr-fire-camp-leadership',
    preferredTrack: 'trades',
    scores: { coachability: 4, digital: 2, stress: 4, communication: 3, reliability: 5, handsOn: 5 },
    trackFlags: { trades: { cleanMvrVehicle: true, dotPhysicalReady: true } },
    notes: ['used-feedback', 'returned-prework', 'agreed-checkpoint'],
    recruiterNotes:
      'Paper-only practice: he stopped, notified the qualified lead and reported the scrape without guessing. Any future role-specific driving requirements are handled outside the assessment.',
    audition: {
      trades: {
        setting: 'inPerson',
        segmentsRun: ['TA1', 'TA2', 'TA3', 'TA4', 'TA5', 'TA6', 'TA7'],
        ticked: [
          ...ALL('TR1', 3),
          ...ALL('TR2', 3),
          ...ALL('TR3', 4),
          ...ALL('TR4', 3),
          'TR5.p1',
          'TR5.p2',
          'TR5.p3',
          'TR5.p4',
          'TR6.p1',
          'TR6.p2',
          'TR6.p3',
          'TR6.p4',
        ],
        marks: { TQ1: 5, TQ2: 5, TQ3: 3, TQ4: 5, TQ5: 5 },
      },
    },
    expect: { primary: 'trades', status: 'TRACK_READY', bridges: [] },
  },
  {
    id: 'tasha',
    alias: 'Tasha',
    title: 'Software Sales + Digital Agility Bridge',
    badge: 'Develops, never rejects',
    background: 'First heard about the fellowship through a community reentry program.',
    story:
      'Applies both notes on the second try and handles the stop cue appropriately. She is new to the keyboard workflow. Offer a device and practice with the same task; keep Sales open.',
    fictional: true,
    releaseStage: 'post0to6',
    channelId: 'ltorr-returning-home-well-housing',
    preferredTrack: 'sales',
    scores: { coachability: 5, digital: 1, stress: 5, communication: 4, reliability: 5, handsOn: 2 },
    trackFlags: { sales: { take2Jump: true, brushOffBounceBack: true } },
    notes: ['used-feedback', 'asked-clarifier', 'requested-practice', 'agreed-checkpoint'],
    recruiterNotes:
      'Offer keyboard and mock call-note practice on a provided device. Review progress every 30 days. Her work sample already shows she can listen, use feedback and respect a clear stop.',
    audition: {
      sales: {
        setting: 'inPerson',
        segmentsRun: ['SA1', 'SA2', 'SA3', 'SA4', 'SA5'],
        delta: { baseline: { SN1: 'none', SN2: 'partly' }, take2: { SN1: 'held', SN2: 'held' } },
        ticked: [...ALL('SR1', 4), ...ALL('SR2', 4), 'SR3.p1', 'SR3.p2', 'SR3.p3', 'SR4.p1', 'SR4.p2', 'SR4.p3', 'SR5.p1', 'SR5.p2', 'SR5.p3', 'SR6.p1', 'SR6.p2', 'SR6.p3'],
        marks: { SQ1: 5, SQ2: 5, SQ3: 5, SQ4: 3, SQ5: 3 },
      },
    },
    expect: { primary: 'sales', status: 'BRIDGE_TO_TRACK', bridges: ['DIGITAL_AGILITY'] },
  },
]);

export const DEMO_PERSONA_IDS = Object.freeze(DEMO_PERSONAS.map((p) => p.id));
