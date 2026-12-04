/**
 * The one anonymous draft this browser keeps, and the rules for what may be written to it.
 *
 * Everything durable is an enum, a whole number or an id that already exists in cropData.js.
 * There is no free text here: the candidate alias and the recruiter's typed notes live in
 * tab memory only (see AssessmentContext) and are never passed to encodeDraft.
 */
import { AUDITION_KITS, DEMO_PERSONAS as LEGACY_DEMO_PERSONAS, DIMENSION_ORDER, SOURCING_CHANNELS, TRACK_ORDER } from '../data/cropData.js';
import { DEMO_PERSONAS } from '../data/demoPersonas.js';
import { newAssessment } from '../utils/scoringEngine.js';
import { buildReview } from '../utils/auditionSession.js';

const EVIDENCE_REVISION = 2; // Never carry checks from an older rubric into a coaching result.

export const STORAGE_KEY = 'crop.talent-compass.anonymous-draft.v1';
const PAYLOAD_VERSION = 2; // v1 payloads (earlier build) still load; their audition shape is dropped.

/** Engine observation contexts. Routing is only produced for `intake` after Gate 1. */
export const contexts = ['intake', 'inPrison', 'preReleaseVisit'];

/** The four release stages a recruiter picks from, and the engine context each one implies. */
export const RELEASE_STAGES = Object.freeze([
  {
    id: 'inPrison',
    label: 'Pre-Release In-Prison',
    context: 'inPrison',
    rule: 'Facility-approved information only. No participant notes, scores or track promises.',
  },
  {
    id: 'preRelease',
    label: 'Pre-Release MCRP/FCRP',
    context: 'preReleaseVisit',
    rule: 'With site approval, offer program information. No participant-level auditions or results for Admissions.',
  },
  {
    id: 'post0to6',
    label: '0–6 Mo Post-Release',
    context: 'intake',
    rule: 'Post-release intake: score all six dimensions once Admissions confirms Gate 1.',
  },
  {
    id: 'post6plus',
    label: '6+ Mo Post-Release',
    context: 'intake',
    rule: 'Post-release intake: score all six dimensions once Admissions confirms Gate 1.',
  },
]);
export const releaseStage = (id) => RELEASE_STAGES.find((s) => s.id === id) || null;

/** Quick observation tags. Checked ids persist; they never affect routing. */
export const noteChoices = Object.freeze([
  { id: 'used-feedback', label: 'Used feedback on the next attempt' },
  { id: 'asked-clarifier', label: 'Asked a clarifying question' },
  { id: 'returned-prework', label: 'Returned with agreed pre-work' },
  { id: 'requested-practice', label: 'Requested another practice round' },
  { id: 'agreed-checkpoint', label: 'Agreed on the next coaching check-in' },
]);

export const AUDITION_SETTINGS = ['inPerson', 'zoom', 'preReleaseVisit'];
export const BASELINE_LEVELS = ['none', 'partly', 'there']; // Take 1, never scored
export const TAKE2_LEVELS = ['none', 'faded', 'held']; // Take 2, drives the SR1 boxes
export const ANSWER_MARKS = [1, 3, 5];

/**
 * How the Sales "Take 1 vs Take 2" selector maps onto the published rubric boxes.
 * One coaching note = one required box on the take2Jump flag, in the same order.
 */
export function deltaBinding(kit) {
  const notes = kit?.audition?.trackSpecific?.coachingAdjustments;
  const rule = kit?.rubric?.flagRules?.take2Jump;
  if (!Array.isArray(notes) || !rule) return null;
  const criterion = kit.rubric.criteria.find((c) => c.id === rule.criterionId);
  if (!criterion || rule.requiredChecks.length !== notes.length) return null;
  const concern = (suffix) => criterion.concerns.find((c) => c.id === `${criterion.id}.${suffix}`)?.id;
  const neither = concern('c2'); // "neither note can be heard"
  const faded = concern('c3'); // "a note shows up once, then is gone"
  if (!neither || !faded) return null;
  return {
    criterionId: criterion.id,
    notes: notes.map((n, i) => ({ id: n.id, note: n.note, looksLike: n.whatChangeLooksLike, heldBox: rule.requiredChecks[i] })),
    neitherBox: neither,
    fadedBox: faded,
    controlled: [...rule.requiredChecks, neither, faded],
  };
}

/** Apply the Take 2 selector to the ticked list. The selector is the single source for these boxes. */
export function applyDelta(kit, ticked, take2) {
  const bind = deltaBinding(kit);
  if (!bind) return ticked;
  const set = new Set(ticked.filter((id) => !bind.controlled.includes(id)));
  const levels = bind.notes.map((n) => take2?.[n.id] ?? null);
  bind.notes.forEach((n, i) => {
    if (levels[i] === 'held') set.add(n.heldBox);
  });
  if (levels.some((l) => l === 'faded')) set.add(bind.fadedBox);
  if (levels.every((l) => l === 'none')) set.add(bind.neitherBox);
  return orderTicks(kit, set);
}

function boxIds(kit) {
  return kit.rubric.criteria.flatMap((c) => [...c.positives, ...c.concerns].map((b) => b.id));
}
function orderTicks(kit, set) {
  return boxIds(kit).filter((id) => set.has(id));
}

export const isOfficial = (a) => a.gate1Cleared === true && a.context === 'intake';

export function emptyTrackAudition(epoch, trackId, context = 'intake') {
  return {
    epoch,
    evidenceRevision: EVIDENCE_REVISION,
    setting: context === 'preReleaseVisit' ? 'preReleaseVisit' : 'inPerson',
    onComputer: false,
    ticked: [],
    segmentsRun: [],
    notAssessed: [],
    delta: { baseline: {}, take2: {} },
    marks: {},
    synced: false,
    safetyStopped: false,
    trackId,
  };
}

export const emptyDraft = (epoch = 0) => ({
  assessment: newAssessment(epoch),
  intake: { releaseStage: null, channelId: null },
  notes: [],
  audition: {},
});

const pick = (arr, allowed) => (Array.isArray(arr) ? allowed.filter((k) => arr.includes(k)) : []);
const safeEpoch = (e) => Number.isSafeInteger(e) && e >= 0 && e < Number.MAX_SAFE_INTEGER - 1;

function cleanAssessment(a) {
  if (!a || !safeEpoch(a.epoch) || !contexts.includes(a.context) || typeof a.gate1Cleared !== 'boolean') {
    throw Error('Invalid draft');
  }
  const v = newAssessment(a.epoch);
  v.context = a.context;
  v.gate1Cleared = a.gate1Cleared;
  // Ids from the earlier five-profile set still load, so an old draft keeps its "fictional demo" label.
  v.demoId = [...DEMO_PERSONAS, ...LEGACY_DEMO_PERSONAS].some((p) => p.id === a.demoId) ? a.demoId : null;
  v.preferredTrack = TRACK_ORDER.includes(a.preferredTrack) ? a.preferredTrack : null;
  for (const k of DIMENSION_ORDER) {
    const n = a.scores?.[k];
    v.scores[k] = Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  }
  return v;
}

function cleanIntake(intake, assessment) {
  const stage = releaseStage(intake?.releaseStage);
  return {
    // A stage that disagrees with the engine context is dropped: the context is the guard.
    releaseStage: stage && stage.context === assessment.context ? stage.id : null,
    channelId: SOURCING_CHANNELS.some((c) => c.id === intake?.channelId) ? intake.channelId : null,
  };
}

function cleanTrackAudition(d, trackId, assessment) {
  if (!d || typeof d !== 'object' || d.epoch !== assessment.epoch) return null;
  const kit = AUDITION_KITS[trackId];
  const base = emptyTrackAudition(assessment.epoch, trackId, assessment.context);
  if (d.evidenceRevision !== EVIDENCE_REVISION) {
    return trackId === 'counseling' && d.safetyStopped === true ? { ...base, safetyStopped: true } : null;
  }
  // A pre-release visit can only ever be a paper practice run.
  const setting =
    assessment.context === 'preReleaseVisit'
      ? 'preReleaseVisit'
      : AUDITION_SETTINGS.includes(d.setting) && d.setting !== 'preReleaseVisit'
        ? d.setting
        : 'inPerson';
  const bind = deltaBinding(kit);
  const noteIds = bind ? bind.notes.map((n) => n.id) : [];
  const level = (obj, allowed) => Object.fromEntries(noteIds.filter((id) => allowed.includes(obj?.[id])).map((id) => [id, obj[id]]));
  const delta = { baseline: level(d.delta?.baseline, BASELINE_LEVELS), take2: level(d.delta?.take2, TAKE2_LEVELS) };
  const ticked = pick(d.ticked, boxIds(kit));
  const marks = Object.fromEntries(
    kit.interviewQuestions.filter((q) => ANSWER_MARKS.includes(d.marks?.[q.id])).map((q) => [q.id, d.marks[q.id]]),
  );
  return {
    ...base,
    setting,
    onComputer: trackId === 'cs' && setting === 'zoom' && d.onComputer === true,
    ticked: bind ? applyDelta(kit, ticked, delta.take2) : ticked,
    segmentsRun: pick(
      d.segmentsRun,
      kit.audition.segments.map((s) => s.id),
    ),
    notAssessed: pick(
      d.notAssessed,
      kit.rubric.criteria.map((c) => c.id),
    ),
    delta,
    marks,
    synced: d.synced === true && isOfficial(assessment) && d.setting === setting && setting !== 'preReleaseVisit' && trackId !== 'counseling',
    safetyStopped: trackId === 'counseling' && d.safetyStopped === true,
  };
}

export function hasAuditionWork(d) {
  return !!(
    d &&
    (d.ticked.length ||
      d.segmentsRun.length ||
      d.notAssessed.length ||
      Object.keys(d.marks).length ||
      Object.keys(d.delta.baseline).length ||
      Object.keys(d.delta.take2).length ||
      d.safetyStopped ||
      d.onComputer ||
      (d.setting !== 'inPerson' && d.setting !== 'preReleaseVisit'))
  );
}

function cleanAudition(audition, assessment) {
  const out = {};
  if (!audition || typeof audition !== 'object' || Array.isArray(audition)) return out;
  for (const t of TRACK_ORDER) {
    const d = cleanTrackAudition(audition[t], t, assessment);
    if (hasAuditionWork(d)) out[t] = d;
  }
  return out;
}

export function cleanDraft(s) {
  const assessment = cleanAssessment(s.assessment);
  const audition = cleanAudition(s.audition, assessment);
  if (isOfficial(assessment)) {
    for (const [trackId, evidence] of Object.entries(audition)) {
      if (!evidence.synced) continue;
      const review = buildReview(trackId, evidence);
      assessment.trackFlags[trackId] = { ...review.trackFlags[trackId] };
    }
    // Instructor-led demo data is never evidence about an actual fellow.
    const fixture = DEMO_PERSONAS.find((p) => p.id === assessment.demoId)?.trackFlags.counseling;
    if (fixture) assessment.trackFlags.counseling = { ...fixture };
  }
  return {
    assessment,
    intake: cleanIntake(s.intake, assessment),
    notes: pick(
      s.notes,
      noteChoices.map((n) => n.id),
    ),
    audition,
  };
}

export function hasWork(s) {
  const a = s.assessment;
  return !!(
    a.gate1Cleared ||
    a.context !== 'intake' ||
    a.demoId ||
    a.preferredTrack ||
    Object.values(a.scores).some((v) => v != null) ||
    Object.values(a.trackFlags).some((f) => Object.keys(f).length) ||
    s.intake?.releaseStage ||
    s.intake?.channelId ||
    s.notes.length ||
    Object.keys(s.audition || {}).length
  );
}

/** Returns the JSON to store, or null when there is nothing worth keeping. */
export function encodeDraft(s) {
  const d = cleanDraft(s);
  return hasWork(d) ? JSON.stringify({ v: PAYLOAD_VERSION, ...d }) : null;
}

export function decodeDraft(raw) {
  if (raw === null) return emptyDraft();
  if (typeof raw !== 'string' || raw.length > 32000) throw Error('Invalid draft');
  const obj = JSON.parse(raw);
  if (obj?.v !== 1 && obj?.v !== PAYLOAD_VERSION) throw Error('Unknown draft version');
  return cleanDraft(obj);
}
