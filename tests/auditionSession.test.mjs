// Rules between the Live Audition console and the Gate 2 scorer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDITION_KITS, DIMENSION_ORDER, TRACK_ORDER } from '../src/data/cropData.js';
import { assessForRouting, loadDemoPersona, newAssessment, syncAudition } from '../src/utils/scoringEngine.js';
import { advisoryEvidence, auditionMode, buildReview, decidedFlags, fitRanges, syncBlocker } from '../src/utils/auditionSession.js';
import { applyDelta, deltaBinding, emptyTrackAudition } from '../src/context/draft.js';

const cleared = (over = {}) => ({ ...loadDemoPersona('P02', 3), ...over });
const segments = (t) => AUDITION_KITS[t].audition.segments.map((s) => s.id);
const positives = (t, criterionId) => AUDITION_KITS[t].rubric.criteria.find((c) => c.id === criterionId).positives.map((p) => p.id);

test('only a cleared intake audition outside Counseling is official', () => {
  assert.equal(auditionMode(cleared(), 'sales').mode, 'official');
  assert.equal(auditionMode(cleared(), 'trades').mode, 'official');
  assert.equal(auditionMode(cleared(), 'counseling').mode, 'rehearsal');
  assert.equal(auditionMode(cleared({ gate1Cleared: false }), 'sales').mode, 'rehearsal');
  assert.equal(auditionMode(cleared({ context: 'inPrison' }), 'sales').mode, 'rehearsal');
  assert.equal(auditionMode(cleared({ context: 'preReleaseVisit' }), 'sales').mode, 'provisional');
  for (const t of TRACK_ORDER) assert.ok(auditionMode(newAssessment(0), t).reason.length > 20);
});

test('nothing is decided until the scored stages have run', () => {
  const a = cleared();
  const evidence = { ...emptyTrackAudition(3, 'sales'), ticked: ['SR2', 'SR3', 'SR4', 'SR6'].flatMap(c => positives('sales', c)) };
  assert.deepEqual(decidedFlags(buildReview('sales', evidence)), []);
  assert.match(syncBlocker(a, 'sales', evidence), /No readiness check/);
  const ran = { ...evidence, segmentsRun: segments('sales') };
  const flags = decidedFlags(buildReview('sales', ran));
  assert.equal(flags.find((f) => f.id === 'brushOffBounceBack').value, true);
  assert.equal(syncBlocker(a, 'sales', ran), null);
});

test('sync is refused with a reason for missing, stale, provisional and rehearsal evidence', () => {
  const full = { ...emptyTrackAudition(3, 'sales'), segmentsRun: segments('sales'), ticked: positives('sales', 'SR2') };
  assert.match(syncBlocker(cleared(), 'sales', undefined), /tick what you saw/);
  assert.match(syncBlocker(cleared(), 'sales', { ...full, epoch: 2 }), /earlier assessment/);
  assert.match(syncBlocker(cleared(), 'sales', { ...full, setting: 'preReleaseVisit' }), /cannot sync/);
  assert.match(syncBlocker(cleared({ gate1Cleared: false }), 'sales', full), /Gate 1/);
  assert.match(syncBlocker(cleared({ context: 'preReleaseVisit' }), 'sales', full), /Staff-only preview/);
  assert.match(syncBlocker(cleared(), 'counseling', { ...emptyTrackAudition(3, 'counseling'), ticked: ['KR2.p1'] }), /clinical and program leads/);
});

test('a clear Take 2 jump meets the flag; a faded or missing note does not', () => {
  const kit = AUDITION_KITS.sales;
  const bind = deltaBinding(kit);
  assert.deepEqual(
    bind.notes.map((n) => n.id),
    ['SN1', 'SN2'],
  );
  assert.deepEqual(bind.controlled, ['SR1.p3', 'SR1.p4', 'SR1.c2', 'SR1.c3']);
  const base = { ...emptyTrackAudition(3, 'sales'), segmentsRun: segments('sales') };
  const run = (take2, extra = []) => buildReview('sales', { ...base, delta: { baseline: { SN1: 'none', SN2: 'none' }, take2 }, ticked: applyDelta(kit, extra, take2) }).flags.take2Jump.value;
  assert.equal(run({ SN1: 'held', SN2: 'held' }, ['SR1.p1']), true);
  assert.equal(run({ SN1: 'held', SN2: 'faded' }, ['SR1.p1', 'SR1.p2']), false);
  assert.equal(run({ SN1: 'none', SN2: 'none' }, ['SR1.p1', 'SR1.p2']), false);
  assert.equal(run({ SN1: 'held', SN2: 'none' }, ['SR1.p1', 'SR1.p2']), false);
  for (const t of ['cs', 'counseling', 'trades']) assert.equal(deltaBinding(AUDITION_KITS[t]), null);
});

test('a stray id never reaches the engine', () => {
  const evidence = {
    ...emptyTrackAudition(3, 'cs'),
    ticked: ['SR1.p1', 'CR1.p1'],
    segmentsRun: ['SA2', 'CA1', 'CA2'],
    notAssessed: ['SR9'],
  };
  const review = buildReview('cs', evidence);
  assert.equal(review.criteria.CR1.assessed, true);
  assert.equal(review.criteria.CR1.score, 2);
  assert.equal(buildReview('nope', evidence), null);
  assert.equal(buildReview('cs', undefined), null);
});

test('synced flags reach the scorer and the six probe scores stay as they were', () => {
  const a = cleared();
  const evidence = {
    ...emptyTrackAudition(3, 'trades'),
    segmentsRun: segments('trades'),
    ticked: [...positives('trades', 'TR5'), 'TR6.p1'],
  };
  const review = buildReview('trades', evidence);
  const next = syncAudition(a, review);
  assert.equal(next.trackFlags.trades.cleanMvrVehicle, true);
  assert.equal(next.trackFlags.trades.dotPhysicalReady, false);
  assert.deepEqual(next.scores, a.scores);
  assert.deepEqual(next.trackFlags.sales, a.trackFlags.sales);
});

test('advisory evidence is collected per dimension and skips provisional practice', () => {
  const audition = {
    sales: { ...emptyTrackAudition(3, 'sales'), segmentsRun: segments('sales'), ticked: positives('sales', 'SR2') },
    cs: { ...emptyTrackAudition(3, 'cs', 'preReleaseVisit'), segmentsRun: segments('cs'), ticked: positives('cs', 'CR1') },
  };
  const advice = advisoryEvidence(audition);
  assert.deepEqual(
    advice.stress.map((e) => e.trackId),
    ['sales'],
  );
  assert.ok(advice.stress[0].suggested >= 1 && advice.stress[0].suggested <= 5);
  assert.deepEqual(advisoryEvidence({}), {});
});

test('fit ranges are exact bounds and only offered when three or fewer probes are left', () => {
  const full = loadDemoPersona('P05', 1);
  assert.equal(fitRanges(full), null); // already routed
  assert.equal(fitRanges(newAssessment(0)), null); // Gate 1 not cleared
  const actual = assessForRouting(full).result.fit;
  for (const n of [1, 2, 3]) {
    const partial = { ...full, scores: { ...full.scores } };
    DIMENSION_ORDER.slice(0, n).forEach((d) => (partial.scores[d] = null));
    const ranges = fitRanges(partial);
    for (const t of TRACK_ORDER) {
      assert.ok(ranges[t].min <= actual[t] && actual[t] <= ranges[t].max, `${t} with ${n} missing`);
      assert.ok(ranges[t].min >= 0 && ranges[t].max <= 100);
    }
  }
  const four = { ...full, scores: { ...full.scores } };
  DIMENSION_ORDER.slice(0, 4).forEach((d) => (four.scores[d] = null));
  assert.equal(fitRanges(four), null);
});
