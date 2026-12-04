// Synthetic routing audit. Run against an extracted app root; this neither reads nor changes any fellow data.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] ?? '.');
const E = await import(pathToFileURL(resolve(root, 'src/utils/scoringEngine.js')));
const D = await import(pathToFileURL(resolve(root, 'src/data/cropData.js')));
const P = await import(pathToFileURL(resolve(root, 'src/utils/personaLoader.js')));
const make = a => Object.fromEntries(D.DIMENSION_ORDER.map((d, i) => [d, a[i]]));
const all5 = make([5, 5, 5, 5, 5, 1]);
const reviewSales = (ticked, options = {}) => E.reviewAudition('sales', { epoch: 0, ticked, segmentsRun: ['SA1', 'SA2', 'SA3', 'SA4', 'SA5'], ...options });
const rollup = (r) => ({ id: r.primary.trackId, score: r.primary.fit, status: r.primary.status, bridges: r.primary.bridges.map(b => `${b.id}:${b.preStart ? 'before' : 'alongside'}`), unverified: r.primary.flags.unverified.map(x => x.id) });
const preview = (scores, sales, preferredTrack = 'sales', other = {}) => rollup(E.calculateTrackFit(scores, { ...other, sales }, { preferredTrack }));
const both = { take2Jump: true, brushOffBounceBack: true };
console.log('Concrete cases, order C / D / S / Cm / R / H:');
console.log('mixed stress [5,5,3,5,5,1]', preview(make([5,5,3,5,5,1]), both));
console.log('mixed stress + feedback [3,5,3,5,5,1]', preview(make([3,5,3,5,5,1]), both));
console.log('no flag evidence [5,5,5,5,3,1]', preview(make([5,5,5,5,3,1]), {}));
console.log('sub-floor digital [5,2,5,5,5,1]', preview(make([5,2,5,5,5,1]), both));
const partial = reviewSales(['SR1.p1','SR1.p3','SR1.p4','SR2.p2','SR2.p3','SR2.p4','SR3.c1','SR4.c1']);
console.log('Sales checklist: both teaching notes marked, no timed recovery, long monologue; scored concerns do not necessarily block:', partial.trackFlags.sales, 'SR3', partial.criteria.SR3.score, 'SR4', partial.criteria.SR4.score);
const qualified = P.buildPersonaDraft('marcus', 11).assessment;
const allFlags = Object.fromEntries(D.TRACK_ORDER.map(id=>[id, Object.fromEntries(Object.keys(D.TRACKS[id].flags).map(f => [f,true]))]));
console.log('Ties, no preference, all probes/checks maxed:', preview(make([5,5,5,5,5,5]), Object.fromEntries(Object.keys(D.TRACKS.sales.flags).map(f=>[f,true])), null, allFlags));
for (const id of ['marcus','elena','devon','carlos','tasha']) console.log('demo', id, rollup(E.assessForRouting(P.buildPersonaDraft(id, 2).assessment).result));
assert.equal(E.assessForRouting({ ...qualified, gate1Cleared: false }).kind, 'practice-only');
assert.equal(E.assessForRouting({ ...qualified, context: 'preReleaseVisit' }).result, null);
assert.equal(E.assessForRouting({ ...qualified, scores: { ...qualified.scores, digital: null } }).result,null);
const c = {cases:0, invalidOrNoRoute:0, salesPrimary:0, salesPrimaryBridgeFree:0, salesPrimaryReady:0, salesPrimaryPendingAudition:0, salesPrimaryReadyStress3:0, salesPrimaryReadyEitherStressOrCoachability3:0, salesPrimaryWithDigital2or3AllowedAlongside:0, failedSalesFlagWithNoBridge:0, failedSalesFlagWithReadyStatus:0, salesReadyWhileFlagUnknown:0, salesReadyWithSkillAt1:0, salesReadyWithRequiredSkillAtOrBelowOldBridgeTrigger:0, salesSortFirstWithPreStartBridgeAndClearAlternative:0};
// Five choices of interest (none + four) and nine pairs for the existing two Sales flags.
// Other tracks' flags are unassessed. If a future patch adds a check, set that extra check met
// for this isolation sweep and run targeted cases with it null / false in the unit suite.
const extraFlags = Object.fromEntries(Object.keys(D.TRACKS.sales.flags).filter(f=>!(f in both)).map(f=>[f,true]));
for(let idx=0;idx<15625;idx++){
 let i=idx; const s=make(D.DIMENSION_ORDER.map(()=>{const v=i%5+1;i=Math.floor(i/5);return v}));
 for (const take2Jump of [null,false,true]) for(const brushOffBounceBack of [null,false,true]) {
   const f={sales:{take2Jump,brushOffBounceBack,...extraFlags}};
   for(const preferredTrack of [null,...D.TRACK_ORDER]) {
    const r=E.calculateTrackFit(s,f,{preferredTrack}); c.cases++;
    if(!r.routed || !r.primary || r.primary.trackId===r.secondary?.trackId) c.invalidOrNoRoute++;
    const fail = Object.values(f.sales).includes(false), track = r.tracks.sales;
    if(fail && !track.bridges.length) c.failedSalesFlagWithNoBridge++;
    if(fail && (track.status==='TRACK_READY'||track.status==='READY_WITH_BRIDGE')) c.failedSalesFlagWithReadyStatus++;
    if(track.status==='TRACK_READY' && Object.values(f.sales).includes(null)) c.salesReadyWhileFlagUnknown++;
    if(track.status==='TRACK_READY' && D.DIMENSION_ORDER.some(d=>D.TRACKS.sales.weights[d]>0 && s[d]===1)) c.salesReadyWithSkillAt1++;
    if(track.status==='TRACK_READY' && (s.coachability<=2 || s.digital<=3 || s.stress<=2 || s.communication<=2 || s.reliability<=2)) c.salesReadyWithRequiredSkillAtOrBelowOldBridgeTrigger++;
    if(r.primary.trackId!=='sales') continue;
    c.salesPrimary++;
    if(!r.primary.bridges.length) c.salesPrimaryBridgeFree++;
    if(r.primary.status==='TRACK_READY') c.salesPrimaryReady++;
    if(r.primary.status==='TRACK_READY' && s.stress===3) c.salesPrimaryReadyStress3++;
    if(r.primary.status==='TRACK_READY' && (s.stress===3||s.coachability===3)) c.salesPrimaryReadyEitherStressOrCoachability3++;
    if(r.primary.status==='READY_PENDING_AUDITION') c.salesPrimaryPendingAudition++;
    if(r.primary.status==='READY_WITH_BRIDGE' && [2,3].includes(s.digital)) c.salesPrimaryWithDigital2or3AllowedAlongside++;
    if(r.primary.bridges.some(b=>b.preStart) && Object.values(r.tracks).some(t=>t.trackId!=='sales'&&t.status==='TRACK_READY')) c.salesSortFirstWithPreStartBridgeAndClearAlternative++;
   }
 }
}
assert.equal(c.cases,703125);
assert.equal(c.invalidOrNoRoute,0);
assert.equal(c.failedSalesFlagWithNoBridge,0);
assert.equal(c.salesReadyWhileFlagUnknown,0);
console.log(JSON.stringify(c,null,2));
