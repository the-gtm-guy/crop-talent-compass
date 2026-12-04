import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, TRACK_ORDER, BRIDGES, DIMENSION_ORDER, ENGINE_VERSION } from '../src/utils/scoringEngine.js';
import { ICP_TRACKS, ENGINE_COMPAT, GUARDRAILS, OBSERVATION_SETTINGS } from '../src/data/cropData.js';

const flagsOf = (f) => (f == null ? [] : Array.isArray(f) ? f : [f]);

test('engine version matches', () => assert.equal(ENGINE_VERSION, ENGINE_COMPAT));

test('playbook covers exactly the engine tracks', () => {
  assert.deepEqual(Object.keys(ICP_TRACKS).sort(), [...TRACK_ORDER].sort());
});

for (const t of TRACK_ORDER) {
  const p = ICP_TRACKS[t];
  test(`${t}: ICP is exactly 3 sentences`, () => assert.equal(p.icp.length, 3));

  test(`${t}: exactly 5 indicators with valid dimensions and flags`, () => {
    assert.equal(p.indicators.length, 5);
    for (const ind of p.indicators) {
      for (const d of ind.dimensions) assert.ok(DIMENSION_ORDER.includes(d), `${ind.id} bad dim ${d}`);
      for (const f of flagsOf(ind.flag)) assert.ok(f in TRACKS[t].flags, `${ind.id} bad flag ${f}`);
      assert.ok(ind.dimensions.length || flagsOf(ind.flag).length, `${ind.id} links nothing`);
    }
  });

  test(`${t}: both audition flags are covered by an indicator`, () => {
    const covered = new Set(p.indicators.flatMap((i) => flagsOf(i.flag)));
    for (const f of Object.keys(TRACKS[t].flags)) assert.ok(covered.has(f), `flag ${f} uncovered`);
  });

  test(`${t}: every weighted dimension appears in some indicator`, () => {
    const used = new Set(p.indicators.flatMap((i) => i.dimensions));
    for (const [d, w] of Object.entries(TRACKS[t].weights)) if (w > 0) assert.ok(used.has(d), `${d} (w=${w}) unused`);
  });

  test(`${t}: every bridge reference exists in the engine`, () => {
    const ids = [...p.flagTable.red.map((r) => r.bridgeId), ...p.bridgeTriggers.map((b) => b.bridgeId)].filter(Boolean);
    for (const id of ids) assert.ok(id in BRIDGES, `unknown bridge ${id}`);
  });

  test(`${t}: every flag's engine bridge appears in bridge triggers`, () => {
    const listed = new Set(p.bridgeTriggers.map((b) => b.bridgeId));
    for (const f of Object.values(TRACKS[t].flags)) assert.ok(listed.has(f.bridge), `missing ${f.bridge}`);
  });

  test(`${t}: field notes contain strengths, coaching issues and a test for each tempting first impression`, () => {
    const { green, falsePositive, red } = p.flagTable;
    assert.ok(green.length > 0 && falsePositive.length > 0 && red.length > 0);
    assert.equal(p.falsePositiveDecoder.length, falsePositive.length);
  });

  test(`${t}: at least 5 lived-experience translations`, () => assert.ok(p.translation.length >= 5));
}

test('required lived-experience programs are mapped to the required tracks', () => {
  const has = (t, re) => ICP_TRACKS[t].translation.some((r) => re.test(r.experience));
  for (const re of [/Defy/, /Hustle 2\.0/, /Toastmasters/, /IAG|Inmate Activity Group/]) {
    assert.ok(has('sales', re), `sales missing ${re}`);
    assert.ok(has('cs', re), `cs missing ${re}`);
  }
  for (const re of [/OMCP|Offender Mentor/, /NA \/ AA/, /[Pp]eer mentoring/]) assert.ok(has('counseling', re));
  for (const re of [/CALPIA/, /CTE|Career Technical/, /[Ff]ire camp/]) assert.ok(has('trades', re));
  for (const re of [/Last Mile/, /San Quentin News/, /Rising Scholars/]) {
    assert.ok(has('sales', re), `sales missing ${re}`);
    assert.ok(has('cs', re), `cs missing ${re}`);
  }
});

test('guardrails include the no-record-input and route-never-reject rules', () => {
  const ids = GUARDRAILS.map((g) => g.id);
  assert.ok(ids.includes('RECORD_IS_NOT_AN_INPUT') && ids.includes('ROUTE_NEVER_REJECT'));
  assert.equal(OBSERVATION_SETTINGS.length, 4);
});
