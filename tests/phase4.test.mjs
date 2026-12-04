import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as D from '../src/data/cropData.js';
import * as E from '../src/utils/scoringEngine.js';
const all=id=>D.AUDITION_KITS[id].audition.segments.map(s=>s.id);
const positive=id=>D.AUDITION_KITS[id].rubric.criteria.flatMap(c=>c.positives.map(p=>p.id));
const session=(id,extra={})=>E.reviewAudition(id,{epoch:9,segmentsRun:all(id),ticked:positive(id),...extra});
const sample={RECRUITER_NAME:'Practice Recruiter',COHORT_START_DATE:'February 1, 2027',FACILITY_OR_PARTNER_NAME:'Example Community Campus',REGION:'Bay Area',CONTACT_EMAIL:'recruiter@example.org',CONTACT_PHONE:'(510) 555-0100'};
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const expected=JSON.parse(readFileSync(new URL('./fixtures/source-fingerprints.json',import.meta.url)));

test('Master data retains canonical ICP, channel and outreach values',()=>{
  for(const key of ['ICP_TRACKS','SOURCING_CHANNELS','OUTREACH_TEMPLATES','DIMENSIONS','TRACKS']) assert.equal(digest(D[key]),expected[key],key);
  assert.strictEqual(D.PARTNER_FACT_SHEET,D.OUTREACH_TEMPLATES.find(t=>t.id==='partner-guide'));
});
test('Every audition rubric, question set, stage timing and cue bank is present',()=>{
  for(const t of D.TRACK_ORDER){const k=D.AUDITION_KITS[t];assert.equal(digest({rubric:k.rubric,questions:k.interviewQuestions,cues:k.audition.roleplay,clock:k.audition.segments.map(s=>[s.id,s.durationMinutes])}),expected.kits[t]);}
  assert.equal(D.TRACK_ORDER.reduce((n,t)=>n+D.AUDITION_KITS[t].recruiterPrep.materials.length,0),20);
  assert.deepEqual(D.TM1_TAPE_DIAGRAMS.map(x=>x.inch+x.arrowTick/x.subdivision),[23+5/16,47.75,61.875]);
});
test('Research source is navigable and clearly distinct from the pilot targets',()=>{
  assert.equal(Object.keys(D.RESEARCH_FOUNDATION.matrix).length,11);assert.equal(Object.values(D.RESEARCH_FOUNDATION.tracks).filter(t=>t.sections.length===4).length,4);assert.equal(D.RESEARCH_FOUNDATION.sourceGroups.flatMap(g=>g.links).length,29);
  assert.ok(D.PILOT_KPIS.every(k=>k.kind.includes('Proposed') && k.target && k.definition && k.owner));assert.equal(D.VIEWS.length,5);
});
test('Five synthetic profiles exercise all four tracks and every timing status',()=>{
  const results=D.DEMO_PERSONAS.map(p=>E.assessForRouting(E.loadDemoPersona(p.id,9)).result.primary);
  assert.equal(results.length,5);assert.equal(new Set(results.map(r=>r.trackId)).size,4);assert.equal(new Set(results.map(r=>r.status)).size,5);
  assert.equal(D.SIMULATION_VECTORS.length,15);assert.ok(D.DEMO_PERSONAS.every(p=>p.fictional));
});
test('New assessment and private practice do not generate a fit, even with complete scores',()=>{
  const s=E.newAssessment(10);assert.ok(Object.values(s.scores).every(v=>v===null));assert.equal(E.assessForRouting(s).kind,'practice-only');assert.equal(E.assessForRouting({...s,gate1Cleared:true}).kind,'incomplete');assert.equal(E.makeAdmissionsBrief(s),null);
  const demo=E.loadDemoPersona('P03',9);for(const context of ['inPrison','preReleaseVisit']) assert.equal(E.makeAdmissionsBrief({...demo,context}),null);assert.equal(E.makeAdmissionsBrief({...demo,gate1Cleared:false}),null);
});
test('Sources are immutable; subsequent demos start clean',()=>{const a=E.loadDemoPersona('P02',9);a.scores.digital=5;a.trackFlags.sales.take2Jump=false;const b=E.loadDemoPersona('P02',10);assert.equal(b.scores.digital,1);assert.equal(b.trackFlags.sales.take2Jump,true);assert.throws(()=>{D.DEMO_PERSONAS[0].scores.digital=4},TypeError);});
test('Unknown or skipped evidence is not scored as an audition failure',()=>{const r=E.reviewAudition('sales',{epoch:1});assert.deepEqual(r.segmentsRun,[]);assert.ok(Object.values(r.trackFlags.sales).every(x=>x===null));assert.throws(()=>E.reviewAudition('sales',{}));});
test('Provisional segments are excluded even if the caller marked every segment completed',()=>{
 const a=E.loadDemoPersona('P03',9);for(const t of D.TRACK_ORDER){const r=session(t,{setting:'preReleaseVisit'});assert.ok(r.provisional); for(const id of D.AUDITION_KITS[t].deliveryModes.preReleaseVisit.skipSegments)assert.ok(!r.segmentsRun.includes(id));assert.ok(Object.values(r.trackFlags[t]).every(v=>v===null));assert.throws(()=>E.syncAudition(a,r));}
});
test('Zoom on a computer is required for the CS digital evidence',()=>{assert.equal(session('cs').criteria.CR5.assessed,false);assert.equal(session('cs',{setting:'zoom',onComputer:false}).criteria.CR5.assessed,false);assert.equal(session('cs',{setting:'zoom',onComputer:true}).criteria.CR5.assessed,true);});
test('A fictional peer note may meet the tabletop rubric; peer checks cannot sync',()=>{ const r=session('counseling'); assert.equal(r.trackFlags.counseling.recoveryStability,true); assert.throws(()=>E.syncAudition(E.loadDemoPersona('P02',9), r), /does not sync/); });
test('Sync is idempotent; does not overwrite probe scores, other tracks, or earlier evidence with null',()=>{
 const s=E.loadDemoPersona('P02',9);const r=session('cs');const n=E.syncAudition(s,r);assert.deepEqual(n.scores,s.scores);assert.deepEqual(n.trackFlags.sales,s.trackFlags.sales);assert.notEqual(s.trackFlags,n.trackFlags);assert.ok(!s.trackFlags.cs);assert.deepEqual(E.syncAudition(n,r),n);assert.deepEqual(E.syncAudition(n,session('cs',{notAssessed:D.AUDITION_KITS.cs.rubric.criteria.map(c=>c.id)})).trackFlags,n.trackFlags);
});
test('Sync rejects stale generations and non-intake state',()=>{const s=E.loadDemoPersona('P05',9);assert.throws(()=>E.syncAudition({...s,epoch:10},session('cs')));assert.throws(()=>E.syncAudition({...s,context:'preReleaseVisit'},session('cs')));assert.throws(()=>E.syncAudition({...s,gate1Cleared:false},session('cs')));});
test('Translator matches program, alias, and track dimensions without changing scores',()=>{for(const term of ['CDCR','OMCP','CALPIA','CALCTRA','Defy','Toastmasters'])assert.ok(E.searchTranslator(term).length,term);assert.ok(E.searchTranslator('toastmasters','sales').every(r=>r.trackId==='sales'));assert.equal(E.searchTranslator('nonexistent-example').length,0);});
test('28 complete channels, 20 unique core channels; multidimensional filtering uses OR then AND',()=>{
 assert.equal(E.filterSourcingChannels().length,28);assert.equal(E.filterSourcingChannels({preset:'pilot'}).length,20);assert.equal(new Set(D.PILOT_CHANNEL_IDS).size,20);
 const c=E.filterSourcingChannels({region:['Bay Area','Los Angeles'],includeStatewideInRegion:false,track:['sales','cs'],signalTier:['High-Volume Broad Intake','High-Signal Track-Specific']});assert.ok(c.length);assert.ok(c.every(ch=>ch.region!=='Statewide' && ch.bestForTracks.some(t=>['Software Sales','Customer Success'].includes(t))));assert.equal(E.filterSourcingChannels({query:'no-such-record-example'}).length,0);
});
test('All nine templates merge all six fields, retain subjects and exclude recruiter notes',()=>{
 assert.equal(D.OUTREACH_TEMPLATES.length,9);for(const t of D.OUTREACH_TEMPLATES){const r=E.renderOutreach(t.id,sample,{confirmationAttached:true,gate1Cleared:true,officialAudition:true});assert.ok(r.ready,t.id);for(const value of Object.values(sample))assert.ok(r.copyText.includes(value),`${t.id}: ${value}`);assert.doesNotMatch(r.copyText,/\[[A-Z_]+\]|\*\*/);assert.ok(!r.copyText.includes(t.recruiterNote));}
});
test('Incomplete fields, invalid values or missing confirmation prevent copy',()=>{
 assert.deepEqual(E.renderOutreach('partner-guide').missing,D.OUTREACH_VARIABLES); for(const fields of [{...sample,CONTACT_EMAIL:'not an email'},{...sample,FACILITY_OR_PARTNER_NAME:'A\nB'},{...sample,RECRUITER_NAME:'[REGION]'},{...sample,CONTACT_PHONE:'abc'},{...sample,FACILITY_OR_PARTNER_NAME:'A'.repeat(91)}])assert.equal(E.renderOutreach('partner-guide',fields).copyText,null);
 for(const checks of [{},{confirmationAttached:true},{gate1Cleared:true,officialAudition:true}])assert.equal(E.renderOutreach('audition-prep',sample,checks).copyText,null);
 assert.ok(E.renderOutreach('partner-guide',{...sample,RECRUITER_NAME:'A $& B'}).copyText.includes('A $& B'));
});
test('Print model includes a next action and alternate, not intake PII or arbitrary state',()=>{
 for(const p of D.DEMO_PERSONAS){const s={...E.loadDemoPersona(p.id,3),name:'PRIVATE_INPUT',email:'PRIVATE_INPUT',medical:'PRIVATE_INPUT',notes:'PRIVATE_INPUT'};const b=E.makeAdmissionsBrief(s);assert.ok(b.nextStep && b.checkpoint && b.primary.trackId!==b.secondary.trackId);assert.ok(b.label.includes('Fictional'));assert.ok(!JSON.stringify(b).includes('PRIVATE_INPUT'));}
});
test('Production modules import only the sibling dataset; no browser storage, telemetry, APIs or raw HTML rendering',()=>{for(const file of ['../src/data/cropData.js','../src/utils/scoringEngine.js']){const src=readFileSync(new URL(file,import.meta.url),'utf8');assert.doesNotMatch(src,/\b(?:fetch\s*\(|sendBeacon\s*\(|localStorage\.|sessionStorage\.|indexedDB\.|XMLHttpRequest\s*\(|dangerouslySetInnerHTML|document\.cookie\s*=|console\.log\s*\()/);const imports=[...src.matchAll(/^import\s+[^;]+?from\s*'([^']+)'/gm)].map(m=>m[1]);assert.deepEqual(imports,file.includes('utils')?['../data/cropData.js']:[]);}});
