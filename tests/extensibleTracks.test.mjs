import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { EXAMPLE_TRACK, EXAMPLE_TRACK_ID } from '../src/data/extensibleTrackExample.js';
import { BRIDGES, TRACK_ORDER, TRACKS, DIMENSION_ORDER } from '../src/data/cropData.js';

/**
 * The "Extensible tracks" window promises that a track is a data change. Prove it: splice the
 * example into a COPY of cropData.js, then load the real engine and labels against that copy.
 */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const tmp = mkdtempSync(path.join(tmpdir(), 'crop-ext-'));
cpSync(path.join(root, 'data'), path.join(tmp, 'data'), { recursive: true });
cpSync(path.join(root, 'utils'), path.join(tmp, 'utils'), { recursive: true });
cpSync(path.join(root, 'context'), path.join(tmp, 'context'), { recursive: true });
writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const file = path.join(tmp, 'data', 'cropData.js');
let src = readFileSync(file, 'utf8');
const order = 'export const TRACK_ORDER = freeze([\n  "sales",\n  "cs",\n  "counseling",\n  "trades"\n]);';
const tracks = 'export const TRACKS = freeze({\n  "sales": {';
assert.ok(src.includes(order) && src.includes(tracks), 'splice anchors exist');
src = src.replace(order, order.replace('"trades"', `"trades",\n  "${EXAMPLE_TRACK_ID}"`));
src = src.replace(tracks, `export const TRACKS = freeze({\n  "${EXAMPLE_TRACK_ID}": ${JSON.stringify(EXAMPLE_TRACK)},\n  "sales": {`);
writeFileSync(file, src);
const load = (rel) => import(pathToFileURL(path.join(tmp, rel)).href);

test('the shipped data still has four tracks; the example is not merged', () => {
  assert.deepEqual([...TRACK_ORDER], ['sales', 'cs', 'counseling', 'trades']);
  assert.ok(!(EXAMPLE_TRACK_ID in TRACKS));
});

test('example entry is well-formed: weights total 100, flags name real bridges', () => {
  assert.equal(Object.values(EXAMPLE_TRACK.weights).reduce((a, b) => a + b, 0), 100);
  assert.deepEqual(Object.keys(EXAMPLE_TRACK.weights), DIMENSION_ORDER);
  for (const f of Object.values(EXAMPLE_TRACK.flags)) assert.ok(BRIDGES[f.bridge], f.bridge);
  assert.equal(EXAMPLE_TRACK.weights.coachability, TRACKS.sales.weights.coachability, 'coachability equal across tracks');
  for (const d of DIMENSION_ORDER) if (EXAMPLE_TRACK.weights[d] > 0) assert.ok(EXAMPLE_TRACK.drills[d], `drill for ${d}`);
});

test('the engine routes a fifth track from data alone', async () => {
  const E = await load('utils/scoringEngine.js');
  const a = {
    ...E.newAssessment(1),
    gate1Cleared: true,
    preferredTrack: EXAMPLE_TRACK_ID,
    scores: { coachability: 4, digital: 5, stress: 3, communication: 4, reliability: 5, handsOn: 2 },
    trackFlags: { [EXAMPLE_TRACK_ID]: { promptIteration: true, reviewDiscipline: true } },
  };
  const { result } = E.assessForRouting(a);
  assert.equal(result.primary.trackId, EXAMPLE_TRACK_ID);
  assert.equal(result.primary.status, 'TRACK_READY');
  assert.deepEqual(Object.keys(result.tracks).sort(), [...E.TRACK_ORDER].sort());
  assert.equal(E.TRACK_ORDER.length, 5);
});

test('with five tracks every score combination still routes, and nothing is rejected', async () => {
  const E = await load('utils/scoringEngine.js');
  let n = 0;
  const base = { ...E.newAssessment(1), gate1Cleared: true };
  for (let k = 0; k < 5 ** 6; k += 1) {
    const scores = {};
    let m = k;
    for (const d of E.DIMENSION_ORDER) { scores[d] = (m % 5) + 1; m = Math.floor(m / 5); }
    const out = E.assessForRouting({ ...base, scores });
    assert.equal(out.kind, 'routed');
    assert.ok(E.TRACK_ORDER.includes(out.result.primary.trackId));
    assert.ok(out.result.primary.status in E.STATUS);
    assert.ok(out.result.secondary && out.result.secondary.trackId !== out.result.primary.trackId);
    n += 1;
  }
  assert.equal(n, 15625);
});

test('labels fall back to the track’s own name, so no screen shows “undefined”', async () => {
  const L = await load('utils/labels.js');
  assert.equal(L.TRACK_NAMES[EXAMPLE_TRACK_ID], 'AI Operations');
  assert.equal(L.TRACK_SHORT[EXAMPLE_TRACK_ID], 'AI Ops');
  assert.equal(L.TRACK_NAMES.sales, 'Software Sales');
});

test('a new draft drops unverified readiness on a newly added track', async () => {
  const D = await load('context/draft.js');
  const E = await load('utils/scoringEngine.js');
  const a = { ...E.newAssessment(2), gate1Cleared: true, trackFlags: { [EXAMPLE_TRACK_ID]: { promptIteration: true, madeUp: true } } };
  const clean = D.cleanDraft({ assessment: a, intake: {}, notes: [], audition: {} });
  assert.equal(clean.assessment.trackFlags[EXAMPLE_TRACK_ID], undefined);
});
