import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDITION_KITS, SOURCING_CHANNELS, TRACK_ORDER } from '../src/data/cropData.js';
import { DEMO_PERSONAS } from '../src/data/demoPersonas.js';
import { buildPersonaDraft } from '../src/utils/personaLoader.js';
import { assessForRouting, reviewAudition } from '../src/utils/scoringEngine.js';
import { cleanDraft, encodeDraft, decodeDraft, noteChoices, releaseStage } from '../src/context/draft.js';

const byId = Object.fromEntries(DEMO_PERSONAS.map((p) => [p.id, p]));

test('five fictional personas, one per brief, with stable ids', () => {
  assert.deepEqual(DEMO_PERSONAS.map((p) => p.id), ['marcus', 'elena', 'devon', 'carlos', 'tasha']);
  assert.ok(DEMO_PERSONAS.every((p) => p.fictional === true));
  assert.equal(new Set(DEMO_PERSONAS.map((p) => p.alias)).size, 5);
});

test('each persona routes exactly as its expect block says', () => {
  for (const p of DEMO_PERSONAS) {
    const draft = buildPersonaDraft(p.id, 7);
    const out = assessForRouting(draft.assessment);
    assert.equal(out.kind, 'routed', p.id);
    const r = out.result;
    assert.equal(r.primary.trackId, p.expect.primary, `${p.id} primary`);
    assert.equal(r.primary.status, p.expect.status, `${p.id} status`);
    assert.deepEqual(r.primary.bridges.map((b) => b.id), p.expect.bridges, `${p.id} bridges`);
    assert.notEqual(r.secondary.trackId, r.primary.trackId);
  }
});

test('the brief’s five stories hold', () => {
  const route = (id) => assessForRouting(buildPersonaDraft(id, 1).assessment).result;
  // Elena wants Sales and is routed to Customer Success; her Sales check is the "not yet".
  const elena = route('elena');
  assert.equal(elena.preferred.trackId, 'sales');
  assert.equal(elena.primary.trackId, 'cs');
  assert.equal(elena.tracks.sales.bridges.some((b) => b.id === 'FEEDBACK_LOOP'), true);
  assert.equal(elena.secondary.trackId, 'sales');
  // Tasha: Sales primary, Digital Agility bridge before the start, Digital scored 1.
  const tasha = route('tasha');
  assert.equal(byId.tasha.scores.digital, 1);
  assert.equal(tasha.primary.trackId, 'sales');
  assert.equal(tasha.primary.bridges[0].id, 'DIGITAL_AGILITY');
  assert.equal(tasha.primary.bridges[0].preStart, true);
  assert.match(tasha.primary.bridges[0].label, /30-day checkpoints/);
  // Marcus and Tasha both show the Take-2 jump in the audition record.
  for (const id of ['marcus', 'tasha']) {
    const t2 = buildPersonaDraft(id, 1).audition.sales.delta.take2;
    assert.deepEqual(t2, { SN1: 'held', SN2: 'held' });
  }
});

test('audition boxes produce exactly the readiness checks each persona carries', () => {
  for (const p of DEMO_PERSONAS) {
    const draft = buildPersonaDraft(p.id, 4);
    for (const [trackId, a] of Object.entries(draft.audition)) {
      const review = reviewAudition(trackId, {
        epoch: 4, setting: a.setting, ticked: a.ticked, segmentsRun: a.segmentsRun, notAssessed: a.notAssessed, onComputer: a.onComputer,
      });
      assert.deepEqual(review.trackFlags[trackId], p.trackFlags[trackId], `${p.id}/${trackId}`);
    }
    // Every readiness check a persona carries is backed by a live audition, except Counseling (rehearsal only).
    for (const t of Object.keys(p.trackFlags)) assert.ok(t === 'counseling' || draft.audition[t], `${p.id} has evidence for ${t}`);
  }
});

test('a persona survives the draft allowlist unchanged', () => {
  for (const p of DEMO_PERSONAS) {
    const d = buildPersonaDraft(p.id, 5);
    const { session, ...stored } = d;
    const back = decodeDraft(encodeDraft(stored));
    assert.equal(back.assessment.demoId, p.id);
    assert.deepEqual(back.assessment.scores, p.scores);
    assert.deepEqual(back.assessment.trackFlags, p.trackFlags);
    assert.equal(back.intake.releaseStage, p.releaseStage);
    assert.equal(back.intake.channelId, p.channelId);
    assert.deepEqual(back.notes, p.notes);
    assert.deepEqual(Object.keys(back.audition).sort(), Object.keys(p.audition).sort());
    for (const t of Object.keys(p.audition)) {
      assert.deepEqual(back.audition[t].ticked, d.audition[t].ticked, `${p.id}/${t} ticked`);
      assert.equal(back.audition[t].synced, true);
    }
    assert.equal(cleanDraft(stored).assessment.preferredTrack, p.preferredTrack);
  }
});

test('references resolve and fair-chance language stays out of the data', () => {
  const channels = new Set(SOURCING_CHANNELS.map((c) => c.id));
  const tags = new Set(noteChoices.map((n) => n.id));
  for (const p of DEMO_PERSONAS) {
    assert.ok(channels.has(p.channelId), p.id);
    assert.ok(releaseStage(p.releaseStage), p.id);
    assert.ok(p.notes.every((n) => tags.has(n)), p.id);
    assert.ok(TRACK_ORDER.includes(p.preferredTrack));
    assert.ok(p.recruiterNotes.length <= 600, `${p.id} notes fit the 600-character box`);
    assert.ok(p.alias.length <= 24);
    const text = JSON.stringify([p.story, p.background, p.recruiterNotes, p.title]).toLowerCase();
    for (const bad of ['convict', 'felon', 'charge', 'offense', 'inmate', 'diagnos', 'reject', 'your record']) {
      assert.ok(!text.includes(bad), `${p.id} uses "${bad}"`);
    }
    for (const t of Object.keys(p.audition)) assert.ok(AUDITION_KITS[t]);
  }
});

test('loading a persona twice gives independent copies', () => {
  const a = buildPersonaDraft('marcus', 1);
  a.assessment.scores.digital = 1;
  a.audition.sales.ticked.pop();
  const b = buildPersonaDraft('marcus', 2);
  assert.equal(b.assessment.scores.digital, 4);
  assert.equal(b.assessment.epoch, 2);
  assert.equal(b.audition.sales.epoch, 2);
  assert.throws(() => { byId.marcus.scores.digital = 1; }, TypeError);
});
