/**
 * Rules that sit between the Live Audition console and the Gate 2 scorer.
 * Pure functions: no React, no storage. The engine does the scoring; this file only
 * decides when evidence may travel to the scorer and summarises it for the screen.
 */
import { AUDITION_KITS, DIMENSION_ORDER, TRACK_ORDER } from '../data/cropData.js';
import { assessForRouting, reviewAudition } from './scoringEngine.js';

/**
 * official     Gate 1 confirmed, intake setting: results may sync to the scorer.
 * provisional  Pre-release visit: paper practice, nothing reaches the engine.
 * rehearsal    Everything else: the recruiter can practise the console, nothing syncs.
 */
export function auditionMode(assessment, trackId) {
  if (assessment.context === 'inPrison') {
    return {
      mode: 'rehearsal',
      label: 'Recruiter rehearsal',
      reason:
        'Share CROP’s approved program information only when the site allows it. This is staff rehearsal, not an activity to run with participants.',
    };
  }
  if (assessment.context === 'preReleaseVisit') {
    return {
      mode: 'provisional',
      label: 'Pre-release staff preview',
      reason: 'Staff-only preview. With facility approval, share program information; do not collect participant scores or examples. Nothing here syncs.',
    };
  }
  if (assessment.gate1Cleared !== true) {
    return {
      mode: 'rehearsal',
      label: 'Recruiter rehearsal',
      reason: 'Gate 1 is not confirmed yet. Admissions clears eligibility first; until then this console is a rehearsal and nothing syncs.',
    };
  }
  if (trackId === 'counseling') {
    return {
      mode: 'rehearsal',
      label: 'Instructor-led rehearsal',
      reason:
        'Staff tabletop only. Do not run this activity with a fellow until CROP’s clinical and program leads approve a local protocol. This tab never sends checks to the scorer.',
    };
  }
  return { mode: 'official', label: 'Intake work sample', reason: 'Post-admission practice. Completed observations can sync to the coaching scorer.' };
}

/**
 * Score the stored evidence for one track. Returns null when there is none.
 * Ids are filtered against the kit first, so a stray id can never make the engine throw mid-render.
 */
export function buildReview(trackId, evidence) {
  if (!evidence || !Object.hasOwn(AUDITION_KITS, trackId)) return null;
  const kit = AUDITION_KITS[trackId];
  const known = (list, valid) => (Array.isArray(list) ? list.filter((id) => valid.has(id)) : []);
  const boxes = new Set(kit.rubric.criteria.flatMap((c) => [...c.positives, ...c.concerns].map((b) => b.id)));
  const segments = new Set(kit.audition.segments.map((s) => s.id));
  const criteria = new Set(kit.rubric.criteria.map((c) => c.id));
  const notAssessed = known(evidence.notAssessed, criteria);
  if (trackId === 'sales') {
    const notes = kit.audition.trackSpecific.coachingAdjustments;
    const baseline = notes.map(({ id }) => evidence.delta?.baseline?.[id]);
    const take2 = notes.map(({ id }) => evidence.delta?.take2?.[id]);
    if (baseline.some((v) => !v) || baseline.every((v) => v === 'there') || take2.some((v) => !v)) {
      notAssessed.push('SR1'); // missing or unchanged baseline is not a demonstrated change
    }
  }
  return reviewAudition(trackId, {
    epoch: evidence.epoch,
    setting: evidence.setting,
    onComputer: evidence.onComputer,
    ticked: known(evidence.ticked, boxes),
    segmentsRun: known(evidence.segmentsRun, segments),
    notAssessed,
  });
}

/** Flags the review actually decided (true or false). A null is never sent as a result. */
export function decidedFlags(review) {
  if (!review) return [];
  return Object.entries(review.flags)
    .filter(([, f]) => f.value !== null)
    .map(([id, f]) => ({ id, ...f }));
}

/** Why a sync cannot happen right now, or null when it can. */
export function syncBlocker(assessment, trackId, evidence) {
  const { mode, reason } = auditionMode(assessment, trackId);
  if (mode !== 'official') return reason;
  if (!evidence) return 'Run the scored stages and tick what you saw first.';
  if (evidence.epoch !== assessment.epoch) return 'This evidence belongs to an earlier assessment. Start the audition again.';
  if (evidence.setting === 'preReleaseVisit')
    return 'Pre-release paper practice cannot sync. Choose In person or Zoom for an intake audition.';
  if (!decidedFlags(buildReview(trackId, evidence)).length) {
    return 'No readiness check has been observed yet. Run the scored stages and tick what you saw.';
  }
  return null;
}

/**
 * Advisory dimension evidence from every track's audition, for the scorer to show beside
 * each probe. Advisory only: the six official scores always come from the Gate 2 probes.
 */
export function advisoryEvidence(audition) {
  const out = {};
  for (const trackId of TRACK_ORDER) {
    if (trackId === 'counseling') continue; // Rehearsal is not scoring evidence.
    const review = buildReview(trackId, audition?.[trackId]);
    if (!review || review.provisional) continue;
    for (const dim of DIMENSION_ORDER) {
      const e = review.dimensionEvidence[dim];
      if (e) (out[dim] ||= []).push({ trackId, suggested: e.suggested });
    }
  }
  return out;
}

/**
 * While scoring is incomplete, the range each track's fit can still land in.
 * Exact (every remaining combination is run through the guarded engine), so it is only
 * offered when at most `maxMissing` probes are left.
 */
export function fitRanges(assessment, maxMissing = 3) {
  const first = assessForRouting(assessment);
  if (first.kind !== 'incomplete' || first.missing.length > maxMissing) return null;
  const ranges = Object.fromEntries(TRACK_ORDER.map((t) => [t, { min: 100, max: 0 }]));
  const fill = (i, scores) => {
    if (i === first.missing.length) {
      const { result } = assessForRouting({ ...assessment, scores });
      for (const t of TRACK_ORDER) {
        ranges[t].min = Math.min(ranges[t].min, result.fit[t]);
        ranges[t].max = Math.max(ranges[t].max, result.fit[t]);
      }
      return;
    }
    for (let v = 1; v <= 5; v += 1) fill(i + 1, { ...scores, [first.missing[i]]: v });
  };
  fill(0, { ...assessment.scores });
  return ranges;
}
