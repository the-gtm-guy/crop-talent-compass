import { TRACK_ORDER, TRACKS } from '../data/cropData.js';

/** Display copy only. Status, timing, ranking and evidence always come from the engine. */

/**
 * Display names for the tracks CROP has written copy for. A track added later in cropData.js
 * needs no entry here: its own TRACKS label is used (add `short` there for a tighter chip).
 */
const NAME_COPY = {
  sales: 'Software Sales',
  cs: 'Customer Success',
  counseling: 'Counseling & Peer Support',
  trades: 'Skilled Trades/Trucking',
};
const SHORT_COPY = {
  sales: 'Sales',
  cs: 'Customer Success',
  counseling: 'Counseling',
  trades: 'Trades/Trucking',
};
export const TRACK_NAMES = Object.freeze(Object.fromEntries(TRACK_ORDER.map((id) => [id, NAME_COPY[id] ?? TRACKS[id].label])));
export const TRACK_SHORT = Object.freeze(
  Object.fromEntries(TRACK_ORDER.map((id) => [id, SHORT_COPY[id] ?? TRACKS[id].short ?? TRACK_NAMES[id]])),
);
export const DIMENSION_SHORT = Object.freeze({
  coachability: 'Coachability',
  digital: 'Digital agility',
  stress: 'Stress regulation',
  communication: 'Communication',
  reliability: 'Reliability',
  handsOn: 'Hands-on',
});

const STATUS_LABELS = {
  TRACK_READY: 'Coaching option · checks observed',
  READY_PENDING_AUDITION: 'Explore · work sample still needed',
  READY_WITH_BRIDGE: 'Explore with practice support',
  BRIDGE_TO_TRACK: 'Practice first · keep the track open',
  FOUNDATION_FIRST: 'Foundation bridge first',
};
const TIMING_LABELS = {
  'next-cohort': 'Confirm choice and timing with CROP staff',
  'after-audition': 'Observe the missing work before discussing a start',
  'alongside-bridge': 'The practice plan can run alongside a confirmed start',
  'after-bridge': 'Try the practice plan and review it together at Day 30',
  'after-foundation': 'Revisit choices after foundation practice',
};
export const statusLabel = (key) => STATUS_LABELS[key] || key;
export const timingLabel = (key) => TIMING_LABELS[key] || key;

export const SETTING_LABELS = Object.freeze({
  inPerson: 'In person',
  zoom: 'Zoom',
  preReleaseVisit: 'Pre-release visit (paper)',
});

/** When a bridge runs, in the words a coach would use. */
export function bridgeTiming(bridge, primaryStartTiming) {
  if (bridge.id === 'FOUNDATION') return 'Start here';
  if (bridge.preStart) return 'Before the track starts';
  if (primaryStartTiming === 'alongside-bridge' || bridge.id === 'LICENSE_WHEELS') return 'Runs alongside the start';
  return 'Bridge period';
}

export const todayLabel = () => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date());
