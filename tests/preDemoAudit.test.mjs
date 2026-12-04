import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { AUDITION_KITS, PARTNER_FACT_SHEET, SIGNAL_TIERS } from '../src/data/cropData.js';
import { assessForRouting, calculateTrackFit, makeAdmissionsBrief, newAssessment, reviewAudition, syncAudition } from '../src/utils/scoringEngine.js';
import { buildPersonaDraft } from '../src/utils/personaLoader.js';
import { buildReview, advisoryEvidence } from '../src/utils/auditionSession.js';
import { cleanDraft, decodeDraft, encodeDraft, emptyTrackAudition } from '../src/context/draft.js';

const maxDesk = { coachability: 5, digital: 5, stress: 5, communication: 5, reliability: 5, handsOn: 1 };
const full = (track) => AUDITION_KITS[track].rubric.criteria.flatMap(c => c.positives.map(p => p.id));
const segs = (track) => AUDITION_KITS[track].audition.segments.map(s => s.id);
const review = (track, ticked, more = {}) => reviewAudition(track, { epoch: 4, segmentsRun: segs(track), ticked, ...more });
const intake = { ...newAssessment(4), scores: maxDesk, gate1Cleared: true, preferredTrack: 'sales' };
const guessed = { sales: { take2Jump: true, brushOffBounceBack: true } };
const marcus = () => ({ ...buildPersonaDraft('marcus', 4), assessment: { ...intake, trackFlags: guessed } });

test('Live scorer ignores unsupported raw flags, legacy evidence and revoked observations', () => {
  const valid = marcus();
  assert.equal(assessForRouting(cleanDraft(valid).assessment).result.primary.status, 'TRACK_READY');
  for (const audition of [
    {}, // removed / changed observation setting
    { sales: { ...valid.audition.sales, synced: false } }, // edited since sync
    { sales: { ...valid.audition.sales, epoch: 3 } }, // stale assessment
    { sales: { ...valid.audition.sales, evidenceRevision: undefined } }, // previous rubric
    { sales: { ...valid.audition.sales, setting: 'preReleaseVisit' } }, // paper-only evidence
  ]) {
    const d = { ...valid, audition };
    assert.deepEqual(cleanDraft(d).assessment.trackFlags, {});
    assert.notEqual(assessForRouting(decodeDraft(encodeDraft(d)).assessment).result.tracks.sales.status, 'TRACK_READY');
  }
  assert.equal(assessForRouting(cleanDraft({ ...valid, assessment: { ...intake, gate1Cleared: false } }).assessment).result, null);
});

test('Two marked Sales booleans cannot buy back the agreed skill floors', () => {
  for (const [dimension, id] of [['coachability','FEEDBACK_LOOP'], ['stress','STRESS_RESET'], ['digital','DIGITAL_AGILITY']]) {
    for (const value of [1, 2, 3]) {
      const r = calculateTrackFit({ ...maxDesk, [dimension]: value }, guessed);
      assert.equal(r.tracks.sales.status, 'BRIDGE_TO_TRACK');
      assert.ok(r.tracks.sales.bridges.some(b => b.id === id && b.preStart));
    }
  }
});

test('The same observed skills and checks yield the same coaching result regardless of referral setting', () => {
  const a = marcus();
  const next = (channelId) => assessForRouting(cleanDraft({ ...a, intake: { ...a.intake, channelId } }).assessment);
  assert.deepEqual(next('cdcr-drc-stop-providers'), next('cdcr-defy-hustle'));
});

test('Sales score needs a baseline, applied feedback, a timed reset, an honored opt-out and a factual handoff', () => {
  const valid = marcus().audition.sales;
  assert.equal(buildReview('sales', valid).flags.take2Jump.value, true);
  assert.equal(buildReview('sales', { ...valid, delta: { ...valid.delta, baseline: {} } }).flags.take2Jump.value, null);
  assert.equal(buildReview('sales', { ...valid, delta: { ...valid.delta, baseline: { SN1: 'there', SN2: 'there' } } }).flags.take2Jump.value, null);
  const r = review('sales', full('sales').filter(i => i !== 'SR2.p1'));
  assert.equal(r.flags.brushOffBounceBack.value, false);
  for (const concern of ['SR3.c3','SR4.c1','SR6.c1']) {
    assert.equal(review('sales', [...full('sales'), concern]).flags.brushOffBounceBack.value, false);
  }
  assert.equal(review('sales', full('sales'), { segmentsRun: ['SA2','SA3','SA4'] }).flags.brushOffBounceBack.value, null);
});

test('Elena’s close-call Sales preference stays open but does not hide the verified support option', () => {
  const r = assessForRouting(cleanDraft(buildPersonaDraft('elena', 4)).assessment).result;
  assert.equal(r.primary.trackId, 'cs');
  assert.equal(r.primary.status, 'TRACK_READY');
  assert.equal(r.preferred.trackId, 'sales');
  assert.ok(r.preferred.bridges.some(b => b.id === 'FEEDBACK_LOOP' && b.preStart));
  assert.match(r.coachingPlan.at(-1), /first choice/);
});

test('Customer Support triage requires the actual written case handoff and safe account check', () => {
  for (const removed of ['CR2.p4', 'CR3.p3', 'CR4.p2']) {
    assert.equal(review('cs', full('cs').filter(i => i !== removed)).flags.triageLogic.value, false);
  }
  assert.equal(review('cs', [...full('cs'), 'CR4.c3']).flags.triageLogic.value, false);
  assert.equal(review('cs', full('cs'), { segmentsRun: ['CA1','CA2','CA3'] }).flags.triageLogic.value, null);
});

test('Peer note in the staff tabletop needs a safe handoff; the scorer never imports it for an actual assessment', () => {
  const r = review('counseling', [...full('counseling'), 'KR4.c1']);
  assert.equal(r.flags.recoveryStability.value, false);
  assert.throws(() => syncAudition(intake, r), /does not sync/);
  const evidence = { ...emptyTrackAudition(4, 'counseling'), synced: true, segmentsRun: segs('counseling'), ticked: full('counseling') };
  assert.deepEqual(advisoryEvidence({ counseling: evidence }), {});
  assert.deepEqual(cleanDraft({ assessment: intake, audition: { counseling: evidence } }).assessment.trackFlags, {});
});

test('A trades shift plan cannot compensate for unsafe work', () => {
  const r = review('trades', [...full('trades'), 'TR3.c1']);
  assert.equal(r.flags.cleanMvrVehicle.value, true);
  assert.equal(r.flags.dotPhysicalReady.value, false);
  const t = calculateTrackFit({ ...maxDesk, handsOn: 5 }, r.trackFlags).tracks.trades;
  assert.equal(t.status, 'BRIDGE_TO_TRACK');
  assert.ok(t.bridges.some(b => b.id === 'DOT_READY' && b.preStart));
  assert.equal(review('trades', [...full('trades'), 'TR3.c1'], { notAssessed: ['TR6'] }).flags.dotPhysicalReady.value, false);
});

test('The partner and coaching print models remain separate, limited, and non-official', () => {
  assert.match(PARTNER_FACT_SHEET.body, /Sales & Customer Success/);
  assert.match(PARTNER_FACT_SHEET.body, /Trades \(Bay Area\)/);
  assert.match(PARTNER_FACT_SHEET.body, /Admissions alone reviews eligibility/);
  assert.match(PARTNER_FACT_SHEET.body, /not an official CROP document/);
  assert.doesNotMatch(Object.values(SIGNAL_TIERS).map(x => x.recruiterRule).join(' '), /filter before|nominate|prefer.*referrals/i);
  const print = makeAdmissionsBrief({ ...intake, alias: 'DO-NOT-PRINT', notes: 'DO-NOT-PRINT' });
  assert.match(print.title, /Coaching conversation summary/);
  assert.doesNotMatch(JSON.stringify(print), /DO-NOT-PRINT|start on the next cohort/i);
  const jsx = readFileSync(new URL('../src/components/PrintableBrief.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(jsx, /session\?\.|recruiterNotes|Sourcing channel/);
});
