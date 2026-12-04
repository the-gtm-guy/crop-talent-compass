// The anonymous browser draft: what may be written, what must never be, and what survives a reload.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, RELEASE_STAGES, applyDelta, decodeDraft, emptyDraft, emptyTrackAudition, encodeDraft } from '../src/context/draft.js';
import { AUDITION_KITS, SOURCING_CHANNELS } from '../src/data/cropData.js';
import { assessForRouting, loadDemoPersona, syncAudition } from '../src/utils/scoringEngine.js';
import { buildReview } from '../src/utils/auditionSession.js';

const demo = () => ({
  ...emptyDraft(),
  assessment: loadDemoPersona('P05', 9),
  intake: { releaseStage: 'post0to6', channelId: SOURCING_CHANNELS[0].id },
  notes: ['agreed-checkpoint'],
});
const round = (d) => decodeDraft(encodeDraft(d));
const allPositives = (kit) => kit.rubric.criteria.flatMap((c) => c.positives.map((p) => p.id));
const csEvidence = (over = {}) => ({
  ...emptyTrackAudition(9, 'cs'),
  setting: 'zoom',
  onComputer: true,
  segmentsRun: AUDITION_KITS.cs.audition.segments.map((s) => s.id),
  ticked: allPositives(AUDITION_KITS.cs),
  ...over,
});

test('a fresh assessment has no persistent record', () => {
  assert.equal(encodeDraft(emptyDraft(40)), null);
  assert.equal(decodeDraft(null).assessment.gate1Cleared, false);
  assert.deepEqual(decodeDraft(null).intake, { releaseStage: null, channelId: null });
  assert.match(STORAGE_KEY, /v1$/);
});

test('scores, tri-state flags, release stage, channel, tags and engine results round-trip', () => {
  const d = demo();
  d.audition = { cs: csEvidence({ synced: true }) };
  d.assessment.trackFlags.cs = { deescalationComposure: true, triageLogic: true };
  assert.deepEqual(round(d), d);
  assert.deepEqual(assessForRouting(round(d).assessment), assessForRouting(d.assessment));
});

test('only allowlisted fields are written: no alias, typed notes or stray text', () => {
  const d = demo();
  d.unrelated = 'private';
  d.session = { alias: 'private', recruiterNotes: 'private' };
  d.assessment.person = 'private';
  d.assessment.scores.sensitive = 'private';
  d.notes.push('private');
  d.intake.alias = 'private';
  d.intake.channelId = 'private';
  d.assessment.trackFlags.private = { x: 'private' };
  d.audition = { cs: csEvidence({ note: 'private', marks: { CQ1: 'private' }, ticked: ['private'] }), private: { epoch: 9 } };
  const raw = encodeDraft(d);
  assert.ok(!raw.includes('private'));
  assert.equal(JSON.parse(raw).intake.channelId, null);
});

test('malformed, unknown-version and oversized input are refused', () => {
  for (const v of ['{', 'null', '{}', '{"v":2}', '{"v":3}', ' '.repeat(40000)]) assert.throws(() => decodeDraft(v));
});

test('a draft saved by the earlier build still loads, without its old audition record', () => {
  const old = JSON.stringify({
    v: 1,
    assessment: loadDemoPersona('P05', 9),
    notes: ['agreed-checkpoint'],
    audition: { phase: 'review', track: 'cs', ticked: ['CR1.p1'] },
  });
  const d = decodeDraft(old);
  assert.equal(d.assessment.demoId, 'P05');
  assert.deepEqual(d.audition, {});
  assert.deepEqual(d.intake, { releaseStage: null, channelId: null });
});

test('invalid scores and flags are unassessed, not zero or failed', () => {
  const d = demo();
  d.assessment.scores.digital = '5';
  d.assessment.trackFlags.cs.triageLogic = 'false';
  const a = round(d).assessment;
  assert.equal(a.scores.digital, null);
  assert.equal(a.trackFlags.cs, undefined);
  assert.equal(assessForRouting(a).kind, 'incomplete');
});

test('a release stage that disagrees with the engine context is dropped', () => {
  const d = demo();
  d.intake.releaseStage = 'inPrison'; // demo context is intake
  assert.equal(round(d).intake.releaseStage, null);
  for (const stage of RELEASE_STAGES) {
    const x = demo();
    x.assessment.context = stage.context;
    x.intake.releaseStage = stage.id;
    assert.equal(round(x).intake.releaseStage, stage.id);
  }
});

test('ticked audition boxes survive a reload and sync without touching the six scores', () => {
  const d = demo();
  d.audition = { cs: csEvidence() };
  const restored = round(d);
  assert.deepEqual(restored.audition.cs.ticked, d.audition.cs.ticked);
  assert.equal(restored.audition.cs.onComputer, true);
  const review = buildReview('cs', restored.audition.cs);
  const a = syncAudition(restored.assessment, review);
  assert.equal(a.trackFlags.cs.deescalationComposure, true);
  assert.deepEqual(a.scores, d.assessment.scores);
});

test('evidence from another assessment generation is never restored', () => {
  const d = demo();
  d.audition = { cs: csEvidence({ epoch: 8 }) };
  assert.deepEqual(round(d).audition, {});
});

test('a synced mark is only kept for an official, non-Counseling, intake audition', () => {
  const official = demo();
  official.audition = { cs: csEvidence({ synced: true }) };
  assert.equal(round(official).audition.cs.synced, true);

  const notCleared = demo();
  notCleared.assessment.gate1Cleared = false;
  notCleared.audition = { cs: csEvidence({ synced: true }) };
  assert.equal(round(notCleared).audition.cs.synced, false);

  const counseling = demo();
  counseling.audition = { counseling: { ...emptyTrackAudition(9, 'counseling'), ticked: ['KR2.p1'], synced: true } };
  assert.equal(round(counseling).audition.counseling.synced, false);
});

test('a pre-release visit can only hold paper practice, and a Counseling safety hold survives reload', () => {
  const d = demo();
  d.assessment.context = 'preReleaseVisit';
  d.intake.releaseStage = 'preRelease';
  d.audition = {
    sales: { ...emptyTrackAudition(9, 'sales'), setting: 'zoom', ticked: ['SR2.p1'], synced: true },
    counseling: { ...emptyTrackAudition(9, 'counseling'), safetyStopped: true },
  };
  const r = round(d).audition;
  assert.equal(r.sales.setting, 'preReleaseVisit');
  assert.equal(r.sales.synced, false);
  assert.equal(r.counseling.safetyStopped, true);
});

test('the Take 2 selector is the only source for the four delta boxes', () => {
  const kit = AUDITION_KITS.sales;
  // A stored tick on a controlled box with no selector value behind it is dropped.
  const d = demo();
  d.audition = {
    sales: {
      ...emptyTrackAudition(9, 'sales'),
      ticked: ['SR1.p1', 'SR1.p3', 'SR1.c2'],
      delta: { baseline: { SN1: 'partly', SN9: 'x' }, take2: {} },
    },
  };
  const r = round(d).audition.sales;
  assert.deepEqual(r.ticked, ['SR1.p1']);
  assert.deepEqual(r.delta.baseline, { SN1: 'partly' });

  assert.deepEqual(applyDelta(kit, ['SR1.p1'], { SN1: 'held', SN2: 'held' }), ['SR1.p1', 'SR1.p3', 'SR1.p4']);
  assert.deepEqual(applyDelta(kit, ['SR1.p3'], { SN1: 'none', SN2: 'none' }), ['SR1.c2']);
  assert.deepEqual(applyDelta(kit, [], { SN1: 'held', SN2: 'faded' }), ['SR1.p3', 'SR1.c3']);
  assert.deepEqual(applyDelta(kit, ['SR2.p1'], { SN1: 'none' }), ['SR2.p1']);
});
