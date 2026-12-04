/**
 * The worked example shown in the "Extensible tracks" window.
 *
 * It is a real TRACKS entry, not a mock-up: tests/extensibleTracks.test.mjs splices exactly this
 * object into a copy of cropData.js and proves the engine, labels and routing accept it. The
 * weights are illustrative placeholders. Real weights need program staff and, later, retention data.
 * It is never merged into cropData.js, so the shipped tool still has four tracks.
 */
export const EXAMPLE_TRACK_ID = 'aiops';

export const EXAMPLE_TRACK = Object.freeze({
  label: 'AI Operations',
  short: 'AI Ops',
  weights: { coachability: 15, digital: 35, stress: 10, communication: 20, reliability: 20, handsOn: 0 },
  bridgeTriggers: { coachability: 2, digital: 3, stress: 2, communication: 2, reliability: 2 },
  flags: {
    promptIteration: {
      label: 'Prompt iteration',
      pass: 'Improves a weak AI answer in three tries and says what each change fixed.',
      bridge: 'DIGITAL_AGILITY',
    },
    reviewDiscipline: {
      label: 'Review discipline',
      pass: 'Finds the planted error in an AI-written summary before sending it.',
      bridge: 'TRIAGE_CLARITY',
    },
  },
  drills: {
    coachability: 'Rewrite one prompt after each coach note and compare the two outputs side by side.',
    digital: 'Daily 20-minute tool sprints: spreadsheet, shared doc and one AI assistant, ending in a three-step task done unaided.',
    stress: 'Handle three vague requests in a row: restate the ask, then ask one clarifying question.',
    communication: 'Write the request, the AI output and a two-line review note for five sample tasks.',
    reliability: 'Own a small recurring checklist for ten working days with no missed hand-off.',
  },
});
