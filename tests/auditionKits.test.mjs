import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDITION_KITS, AUDITION_KIT_ORDER } from '../src/data/cropData.js';
import { scoreAudition, scoreCriterion, mergeTrackFlags } from '../src/utils/scoringEngine.js';
import { calculateTrackFit, TRACKS, TRACK_ORDER, STATUS } from '../src/utils/scoringEngine.js';
import { validateKit, duplicateIds } from './kits/validate.mjs';

const allPositives = (kit) => kit.rubric.criteria.flatMap((c) => c.positives.map((p) => p.id));
const strong = { coachability: 5, digital: 5, stress: 5, communication: 5, reliability: 5, handsOn: 5 };
const shapeOf = (o) => (Array.isArray(o) ? 'array' : o && typeof o === 'object' ? Object.keys(o).sort().join(',') : typeof o);

test('one kit per engine track, in engine order', () => {
  assert.deepEqual(AUDITION_KIT_ORDER, TRACK_ORDER);
  assert.deepEqual(Object.keys(AUDITION_KITS), TRACK_ORDER);
});

for (const t of TRACK_ORDER) {
  const kit = AUDITION_KITS[t];

  test(`${t}: passes the schema validator`, () => assert.deepEqual(validateKit(kit, t), []));

  test(`${t}: segments total exactly 10 minutes`, () => {
    assert.equal(kit.audition.segments.reduce((a, s) => a + s.durationMinutes, 0), 10);
  });

  test(`${t}: every positive ticked, no concerns → both flags met and engine accepts trackFlags`, () => {
    const r = scoreAudition(kit, { ticked: allPositives(kit) });
    for (const f of Object.keys(TRACKS[t].flags)) assert.equal(r.flags[f].value, true, f);
    const out = calculateTrackFit(strong, r.trackFlags);
    assert.equal(out.tracks[t].flags.passed.length, 2);
    assert.equal(out.tracks[t].status, STATUS.TRACK_READY);
  });

  test(`${t}: nothing ticked → flags not yet (or null by rule) with the engine's bridge`, () => {
    const r = scoreAudition(kit, { ticked: [] });
    for (const [f, rule] of Object.entries(kit.rubric.flagRules)) {
      const expected = rule.nullIfUnchecked ? null : false;
      assert.equal(r.flags[f].value, expected, f);
      if (expected === false) assert.equal(r.flags[f].bridge.id, TRACKS[t].flags[f].bridge);
    }
    for (const c of Object.values(r.criteria)) assert.equal(c.score, 1);
    assert.doesNotThrow(() => calculateTrackFit(strong, r.trackFlags));
  });

  test(`${t}: a ticked concern caps its criterion and can turn a flag to not yet`, () => {
    for (const [f, rule] of Object.entries(kit.rubric.flagRules)) {
      const crit = kit.rubric.criteria.find((c) => c.id === rule.criterionId);
      const low = crit.concerns.reduce((a, c) => (c.capsAt < a.capsAt ? c : a));
      const r = scoreAudition(kit, { ticked: [...allPositives(kit), low.id] });
      assert.equal(r.criteria[crit.id].score, Math.min(5, low.capsAt));
      if (low.capsAt < rule.minScore) assert.equal(r.flags[f].value, false, `${f} capped by ${low.id}`);
    }
  });

  test(`${t}: a skipped check with all observed checks met remains unassessed`, () => {
    for (const rule of Object.values(kit.rubric.flagRules)) {
      const seg = kit.rubric.criteria.find((c) => c.id === rule.criterionId).segmentIds[0];
      const run = kit.audition.segments.map((s) => s.id).filter((s) => s !== seg);
      const r = scoreAudition(kit, { ticked: allPositives(kit), segmentsRun: run });
      const f = Object.keys(kit.rubric.flagRules).find((k) => kit.rubric.flagRules[k] === rule);
      assert.equal(r.flags[f].value, null);
    }
  });

  test(`${t}: Not Assessed criteria have no score and their flags stay null`, () => {
    const ids = kit.rubric.criteria.map((c) => c.id);
    const r = scoreAudition(kit, { ticked: allPositives(kit), notAssessed: ids });
    for (const c of Object.values(r.criteria)) assert.equal(c.score, null);
    for (const v of Object.values(r.trackFlags[t])) assert.equal(v, null);
  });

  test(`${t}: pre-release visit is provisional — no flags reach the engine`, () => {
    const r = scoreAudition(kit, { ticked: allPositives(kit), setting: 'preReleaseVisit' });
    assert.equal(r.provisional, true);
    for (const v of Object.values(r.trackFlags[t])) assert.equal(v, null);
    for (const s of kit.deliveryModes.preReleaseVisit.skipSegments) assert.ok(!r.segmentsRun.includes(s));
    assert.deepEqual(mergeTrackFlags(r), {});
  });

  test(`${t}: unknown checkbox, criterion or segment ids throw`, () => {
    assert.throws(() => scoreAudition(kit, { ticked: ['NOPE.p1'] }), RangeError);
    assert.throws(() => scoreAudition(kit, { notAssessed: ['NOPE'] }), RangeError);
    assert.throws(() => scoreAudition(kit, { segmentsRun: ['NOPE'] }), RangeError);
    assert.throws(() => scoreAudition(kit, { setting: 'yard' }), RangeError);
  });

  test(`${t}: every flag's criterion is reachable in person and on Zoom`, () => {
    for (const rule of Object.values(kit.rubric.flagRules)) {
      const crit = kit.rubric.criteria.find((c) => c.id === rule.criterionId);
      assert.ok(rule.requiredChecks.length <= 4 && rule.minScore <= 5);
      for (const s of crit.segmentIds) assert.ok(kit.audition.segments.some((x) => x.id === s));
    }
  });
}

test('all four kits share an identical top-level, audition, rubric and debrief shape', () => {
  const ref = AUDITION_KITS.sales;
  for (const t of TRACK_ORDER) {
    const k = AUDITION_KITS[t];
    assert.equal(shapeOf(k), shapeOf(ref), `${t} top-level`);
    assert.equal(shapeOf(k.audition), shapeOf(ref.audition), `${t} audition`);
    assert.equal(shapeOf(k.rubric), shapeOf(ref.rubric), `${t} rubric`);
    assert.equal(shapeOf(k.debrief), shapeOf(ref.debrief), `${t} debrief`);
    assert.equal(shapeOf(k.deliveryModes), shapeOf(ref.deliveryModes), `${t} deliveryModes`);
    for (const q of k.interviewQuestions) assert.equal(shapeOf(q), shapeOf(ref.interviewQuestions[0]), `${t} ${q.id}`);
  }
});

test('every id is unique across all four kits', () => assert.deepEqual(duplicateIds(AUDITION_KITS), []));

test('every ICP indicator is probed by at least one interview question', async () => {
  const { ICP_TRACKS } = await import('../src/data/cropData.js');
  for (const t of TRACK_ORDER) {
    const covered = new Set(AUDITION_KITS[t].interviewQuestions.flatMap((q) => q.indicatorIds));
    for (const ind of ICP_TRACKS[t].indicators) assert.ok(covered.has(ind.id), `${t} ${ind.id}`);
  }
});

test('engine integration: failed Sales Take-2 Jump is a pre-start bridge; an observed gap in the Trades shift plan runs alongside', () => {
  const sales = AUDITION_KITS.sales;
  const salesRule = sales.rubric.flagRules.take2Jump;
  const ticked = allPositives(sales).filter((id) => !salesRule.requiredChecks.includes(id));
  const rs = scoreAudition(sales, { ticked });
  assert.equal(rs.flags.take2Jump.value, false);
  assert.equal(rs.flags.brushOffBounceBack.value, true);
  const outS = calculateTrackFit(strong, rs.trackFlags);
  assert.equal(outS.tracks.sales.status, STATUS.BRIDGE_TO_TRACK);
  assert.ok(outS.tracks.sales.bridges.some((b) => b.id === 'FEEDBACK_LOOP' && b.preStart));

  const trades = AUDITION_KITS.trades;
  const tr = trades.rubric.flagRules.cleanMvrVehicle;
  const rt = scoreAudition(trades, { ticked: allPositives(trades).filter((id) => !tr.requiredChecks.includes(id)) });
  assert.equal(rt.flags.cleanMvrVehicle.value, false);
  const outT = calculateTrackFit(strong, rt.trackFlags);
  assert.equal(outT.tracks.trades.status, STATUS.READY_WITH_BRIDGE);
  assert.ok(outT.tracks.trades.bridges.some((b) => b.id === 'LICENSE_WHEELS' && !b.preStart));
});

test('counseling: a skipped handoff is unassessed; no personal story is required', () => {
  const k = AUDITION_KITS.counseling;
  const good = scoreAudition(k, { ticked: allPositives(k) });
  assert.equal(good.flags.recoveryStability.value, true);
  const partial = scoreAudition(k, { ticked: allPositives(k), notAssessed: ['KR4'] });
  assert.equal(partial.flags.recoveryStability.value, null);
  assert.equal(partial.flags.emotionalBoundary.value, true);
});

test('mergeTrackFlags: re-audition supersedes, null never erases, all four tracks combine', () => {
  const first = scoreAudition(AUDITION_KITS.cs, { ticked: [] });
  const again = scoreAudition(AUDITION_KITS.cs, { ticked: allPositives(AUDITION_KITS.cs) });
  const partial = scoreAudition(AUDITION_KITS.cs, { ticked: [], notAssessed: AUDITION_KITS.cs.rubric.criteria.map((c) => c.id) });
  const m = mergeTrackFlags(first, again, partial);
  assert.deepEqual(m.cs, { deescalationComposure: true, triageLogic: true });
  const all = mergeTrackFlags(TRACK_ORDER.map((t) => scoreAudition(AUDITION_KITS[t], { ticked: allPositives(AUDITION_KITS[t]) })));
  assert.deepEqual(Object.keys(all), TRACK_ORDER);
  const out = calculateTrackFit(strong, all);
  assert.equal(out.routed, true);
});

test('scoreCriterion: 1 + positives, lowest concern cap wins', () => {
  const c = { id: 'X', label: 'x', measures: {}, anchors: {}, positives: [1, 2, 3, 4].map((n) => ({ id: `X.p${n}` })), concerns: [{ id: 'X.c1', capsAt: 3 }, { id: 'X.c2', capsAt: 2 }] };
  assert.equal(scoreCriterion(c, new Set(['X.p1', 'X.p2'])).score, 3);
  assert.equal(scoreCriterion(c, new Set(['X.p1', 'X.p2', 'X.p3', 'X.p4', 'X.c1', 'X.c2'])).score, 2);
});
