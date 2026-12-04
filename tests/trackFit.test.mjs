// Regression suite for the Gate 2 Track-Fit engine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateTrackFit, TRACKS, TRACK_ORDER, DIMENSION_ORDER, STATUS } from '../src/utils/scoringEngine.js';

const personas = JSON.parse(readFileSync(new URL('./fixtures/trackFit.personas.json', import.meta.url), 'utf8'));
const STARTS = [STATUS.TRACK_READY, STATUS.READY_PENDING_AUDITION, STATUS.READY_WITH_BRIDGE];

test('every track has weights summing to 100 and exactly two flags', () => {
  for (const id of TRACK_ORDER) {
    assert.equal(Object.values(TRACKS[id].weights).reduce((a, b) => a + b, 0), 100, id);
    assert.equal(Object.keys(TRACKS[id].flags).length, 2, id);
  }
});

test('no-reject guarantee: all 15,625 score combinations produce a route and a plan', () => {
  const R = [1, 2, 3, 4, 5];
  let n = 0;
  for (const a of R) for (const b of R) for (const c of R) for (const d of R) for (const e of R) for (const f of R) {
    const r = calculateTrackFit({ coachability: a, digital: b, stress: c, communication: d, reliability: e, handsOn: f });
    n++;
    assert.ok(TRACK_ORDER.includes(r.primary.trackId));
    assert.ok(TRACK_ORDER.includes(r.secondary.trackId) && r.secondary.trackId !== r.primary.trackId);
    assert.equal(r.strengths.length, 3);
    assert.equal(r.coachingPriorities.length, 2);
    assert.ok(r.coachingPlan.length >= 4);
    for (const t of Object.values(r.tracks)) {
      assert.ok(t.fit >= 0 && t.fit <= 100);
      // Nobody starts a track on a score of 1 in a trigger dimension.
      assert.ok(!(STARTS.includes(t.status) && t.bridges.some((x) => x.intensity === 'intensive')));
      // Track-Ready is only ever claimed with both auditions passed.
      assert.ok(t.status !== STATUS.TRACK_READY);
    }
    const hasBridge = r.primary.bridges.length > 0;
    assert.equal(hasBridge, ![STATUS.TRACK_READY, STATUS.READY_PENDING_AUDITION].includes(r.primary.status));
  }
  assert.equal(n, 15625);
});

test('a failed pre-start audition always puts the bridge before the track', () => {
  const top = Object.fromEntries(DIMENSION_ORDER.map((d) => [d, 5]));
  const r = calculateTrackFit(top, { counseling: { emotionalBoundary: false, recoveryStability: true } });
  assert.equal(r.tracks.counseling.status, STATUS.BRIDGE_TO_TRACK);
  const t = calculateTrackFit(top, { trades: { cleanMvrVehicle: false, dotPhysicalReady: true } });
  assert.equal(t.tracks.trades.status, STATUS.READY_WITH_BRIDGE); // license bridge runs alongside
  assert.equal(t.tracks.trades.flagAdjustment, 5); // a lapsed license costs no points
});

test('same inputs always give the same output; bad inputs throw instead of misrouting', () => {
  const s = { coachability: 3, digital: 2, stress: 4, communication: 3, reliability: 5, handsOn: 4 };
  assert.deepEqual(calculateTrackFit(s), calculateTrackFit({ ...s }));
  assert.throws(() => calculateTrackFit({ ...s, digital: 6 }), RangeError);
  assert.throws(() => calculateTrackFit({ ...s, digital: 2.5 }), RangeError);
  assert.throws(() => calculateTrackFit(s, { sales: { typo: true } }), RangeError);
  assert.throws(() => calculateTrackFit(s, {}, { preferredTrack: 'welding' }), RangeError);
});

for (const p of personas) {
  test(`${p.id} ${p.name}: routes to ${p.expected.primary}`, () => {
    const r = calculateTrackFit(p.scores, p.flags, { preferredTrack: p.preferredTrack });
    assert.equal(r.primary.trackId, p.expected.primary);
    const ok = new Set(p.expected.acceptableStatus);
    if (ok.has(STATUS.TRACK_READY)) ok.add(STATUS.READY_PENDING_AUDITION);
    assert.ok(ok.has(r.primary.status), `status ${r.primary.status}`);
    const ids = r.primary.bridges.map((b) => b.id);
    for (const b of p.expected.bridges) assert.ok(ids.includes(b), `missing bridge ${b}`);
  });
}
