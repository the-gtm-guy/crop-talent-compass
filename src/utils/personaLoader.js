import { AUDITION_KITS } from '../data/cropData.js';
import { DEMO_PERSONAS } from '../data/demoPersonas.js';
import { newAssessment } from './scoringEngine.js';
import { applyDelta, emptyTrackAudition, releaseStage } from '../context/draft.js';

/**
 * Turn a fictional demo profile into one complete AssessmentContext draft:
 * scores, readiness checks, release stage, channel, observation tags and per-track audition boxes.
 * Pure: the caller decides when to store it. The alias and coach note go to tab memory separately.
 */
export function buildPersonaDraft(id, epoch) {
  const p = DEMO_PERSONAS.find((d) => d.id === id);
  if (!p) throw new RangeError('Unknown demo profile.');
  const stage = releaseStage(p.releaseStage);
  if (!stage) throw new RangeError('Unknown release stage.');
  const assessment = {
    ...newAssessment(epoch),
    demoId: p.id,
    gate1Cleared: true,
    context: stage.context,
    preferredTrack: p.preferredTrack,
    scores: { ...p.scores },
    trackFlags: Object.fromEntries(Object.entries(p.trackFlags).map(([t, f]) => [t, { ...f }])),
  };
  const audition = {};
  for (const [trackId, ev] of Object.entries(p.audition || {})) {
    const base = emptyTrackAudition(epoch, trackId, stage.context);
    const delta = { baseline: { ...(ev.delta?.baseline || {}) }, take2: { ...(ev.delta?.take2 || {}) } };
    const kit = AUDITION_KITS[trackId];
    audition[trackId] = {
      ...base,
      setting: ev.setting || base.setting,
      onComputer: ev.onComputer === true,
      ticked: applyDelta(kit, [...ev.ticked], delta.take2),
      segmentsRun: [...ev.segmentsRun],
      delta,
      marks: { ...(ev.marks || {}) },
      // The flags above are exactly what Sync would send, so show them as synced.
      synced: trackId !== 'counseling',
    };
  }
  return {
    assessment,
    intake: { releaseStage: stage.id, channelId: p.channelId },
    notes: [...p.notes],
    audition,
    session: { alias: p.alias, recruiterNotes: p.recruiterNotes },
  };
}
