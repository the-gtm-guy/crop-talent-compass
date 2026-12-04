// Validates a Live Audition Kit against SCHEMA.md and the engine/playbook keys.
import { TRACKS, BRIDGES, DIMENSION_ORDER, ENGINE_VERSION } from '../../src/utils/scoringEngine.js';
import { ICP_TRACKS } from '../../src/data/cropData.js';

const PREFIX = { sales: 'S', cs: 'C', counseling: 'K', trades: 'T' };
const JARGON = /\b(leverage|synergy|stakeholders?|bandwidth|kpis?|deliverables?|circle back|value prop(osition)?|best practices?|pain points?|alignment|move the needle|touch base)\b/i;
const FAIR_CHANCE = /\b(convictions?|convicted|felon(y|ies)?|what (were|was) you (in|locked up) for|your (crime|case|charges?|record)|criminal history|diagnos(is|ed|es)|medical condition|medications? (are|do) you)\b/i;

/** Every object id across all kits must be unique (the app keys UI state by id). */
export function duplicateIds(kits) {
  const seen = new Map();
  const walk = (o, where) => {
    if (Array.isArray(o)) return o.forEach((x) => walk(x, where));
    if (o && typeof o === 'object') {
      if (typeof o.id === 'string') seen.set(o.id, [...(seen.get(o.id) || []), where]);
      for (const v of Object.values(o)) walk(v, where);
    }
  };
  for (const [t, k] of Object.entries(kits)) walk(k, t);
  return [...seen].filter(([, w]) => w.length > 1).map(([id, w]) => `${id} (${w.join(', ')})`);
}

export function validateKit(kit, trackId) {
  const e = [];
  const P = PREFIX[trackId];
  const req = (cond, msg) => { if (!cond) e.push(msg); };
  const str = (v) => typeof v === 'string' && v.trim().length > 0;
  const arr = (v, min = 1) => Array.isArray(v) && v.length >= min;
  const track = TRACKS[trackId];
  if (!track) return [`unknown trackId ${trackId}`];
  const flagIds = Object.keys(track.flags);
  const indicatorIds = new Set(ICP_TRACKS[trackId].indicators.map((i) => i.id));

  req(kit.schemaVersion === '1.0.0', 'schemaVersion must be "1.0.0"');
  req(kit.kitId === `${trackId}-live-audition`, `kitId must be "${trackId}-live-audition"`);
  req(kit.trackId === trackId, 'trackId mismatch');
  req(kit.trackLabel === track.label, `trackLabel must be "${track.label}"`);
  req(kit.engineCompat === ENGINE_VERSION, `engineCompat must be "${ENGINE_VERSION}"`);
  for (const k of ['version', 'title', 'purpose', 'framingScript']) req(str(kit[k]), `${k} required`);

  // decides
  req(kit.decides && JSON.stringify([...(kit.decides.flags || [])].sort()) === JSON.stringify([...flagIds].sort()), `decides.flags must be ${flagIds}`);
  req(arr(kit.decides?.dimensionEvidence), 'decides.dimensionEvidence required');
  for (const d of kit.decides?.dimensionEvidence || []) req(DIMENSION_ORDER.includes(d), `bad dimension ${d}`);

  // prep
  const prep = kit.recruiterPrep || {};
  req(typeof prep.timeToPrepMinutes === 'number', 'recruiterPrep.timeToPrepMinutes number');
  req(str(prep.noBackgroundNeeded), 'recruiterPrep.noBackgroundNeeded');
  req(arr(prep.materials), 'recruiterPrep.materials');
  req(arr(prep.setup), 'recruiterPrep.setup');
  const materialIds = new Set();
  for (const m of prep.materials || []) {
    req(new RegExp(`^${P}M\\d+$`).test(m.id), `material id ${m.id}`);
    materialIds.add(m.id);
    req(['print', 'read-aloud', 'screen'].includes(m.format), `material ${m.id} format`);
    req(['candidate', 'recruiter', 'both'].includes(m.forWhom), `material ${m.id} forWhom`);
    req(str(m.title) && str(m.content), `material ${m.id} title/content`);
  }

  // delivery modes
  const dm = kit.deliveryModes || {};
  for (const mode of ['inPerson', 'zoom', 'preReleaseVisit']) {
    req(dm[mode] && str(dm[mode].setup) && arr(dm[mode].adaptations), `deliveryModes.${mode} needs setup + adaptations`);
  }
  req(dm.preReleaseVisit?.provisionalOnly === true, 'preReleaseVisit.provisionalOnly must be true');
  req(Array.isArray(dm.preReleaseVisit?.skipSegments), 'preReleaseVisit.skipSegments array');
  req(str(dm.preReleaseVisit?.note), 'preReleaseVisit.note');

  // questions
  const qs = kit.interviewQuestions || [];
  req(qs.length === 5, 'exactly 5 interviewQuestions');
  const coveredIndicators = new Set();
  qs.forEach((q, i) => {
    const id = `${P}Q${i + 1}`;
    req(q.id === id, `question ${i} id must be ${id}`);
    req(arr(q.indicatorIds), `${id} indicatorIds`);
    for (const ind of q.indicatorIds || []) { req(indicatorIds.has(ind), `${id} bad indicator ${ind}`); coveredIndicators.add(ind); }
    req(arr(q.dimensions), `${id} dimensions`);
    for (const d of q.dimensions || []) req(DIMENSION_ORDER.includes(d), `${id} bad dimension ${d}`);
    req(q.flag === null || flagIds.includes(q.flag), `${id} flag must be null or a track flag`);
    req(str(q.question), `${id} question`);
    if (str(q.question)) {
      req(!JARGON.test(q.question), `${id} question contains jargon: ${q.question.match(JARGON)?.[0]}`);
      req(!FAIR_CHANCE.test(q.question), `${id} question breaks fair-chance rule`);
      req(q.question.split(/\s+/).length <= 45, `${id} question longer than 45 words`);
    }
    for (const k of ['whyWeAsk', 'followUpProbe', 'falsePositiveWatch']) req(str(q[k]), `${id} ${k}`);
    if (str(q.followUpProbe)) req(!FAIR_CHANCE.test(q.followUpProbe), `${id} followUpProbe breaks fair-chance rule`);
    for (const s of ['1', '3', '5']) {
      const a = q.answerExamples?.[s];
      req(a && str(a.soundsLike) && arr(a.tells), `${id} answerExamples.${s} needs soundsLike + tells`);
    }
  });

  // audition
  const au = kit.audition || {};
  req(au.totalMinutes === 10, 'audition.totalMinutes must be 10');
  req(str(au.name) && str(au.overview), 'audition name/overview');
  const segs = au.segments || [];
  req(segs.length >= 3, 'at least 3 segments');
  const segIds = new Set();
  let total = 0;
  segs.forEach((s, i) => {
    const id = `${P}A${i + 1}`;
    req(s.id === id, `segment ${i} id must be ${id}`);
    segIds.add(s.id);
    req(typeof s.durationMinutes === 'number' && s.durationMinutes > 0, `${id} durationMinutes`);
    total += s.durationMinutes || 0;
    req(str(s.label) && str(s.clock) && str(s.candidateTask), `${id} label/clock/candidateTask`);
    req(arr(s.recruiterSays) && Array.isArray(s.recruiterDoes) && Array.isArray(s.rubricCriteria), `${id} recruiterSays/recruiterDoes/rubricCriteria`);
    for (const line of s.recruiterSays || []) req(!FAIR_CHANCE.test(line), `${id} recruiterSays breaks fair-chance rule: "${line.slice(0, 60)}"`);
  });
  req(Math.abs(total - 10) < 1e-9, `segment durations sum to ${total}, must be 10`);
  for (const s of dm.preReleaseVisit?.skipSegments || []) req(segIds.has(s), `skipSegments unknown ${s}`);
  const rp = au.roleplay || {};
  req(str(rp.characterName) && str(rp.characterBrief) && str(rp.emotionalTone) && arr(rp.cues), 'roleplay fields');
  (rp.cues || []).forEach((c, i) => {
    req(c.id === `${P}X${i + 1}`, `cue ${i} id must be ${P}X${i + 1}`);
    req(str(c.when) && str(c.line) && str(c.purpose), `cue ${c.id} fields`);
    if (str(c.line)) req(!FAIR_CHANCE.test(c.line), `cue ${c.id} breaks fair-chance rule`);
  });
  req(arr(au.safetyAndDignity), 'safetyAndDignity');

  // trackSpecific
  const ts = au.trackSpecific || {};
  if (trackId === 'sales') {
    req(materialIds.has(ts.productBriefMaterialId), 'sales productBriefMaterialId must reference a material');
    req(Array.isArray(ts.objections) && ts.objections.length === 3, 'sales: exactly 3 objections');
    for (const o of ts.objections || []) req(str(o.id) && str(o.line) && str(o.whatGoodLooksLike), 'objection fields');
    req(Array.isArray(ts.coachingAdjustments) && ts.coachingAdjustments.length === 2, 'sales: exactly 2 coachingAdjustments');
    for (const c of ts.coachingAdjustments || []) req(str(c.id) && str(c.note) && str(c.whatChangeLooksLike), 'coachingAdjustment fields');
    req(str(ts.deltaRule), 'sales deltaRule');
    req(arr(ts.take1BaselineChecks), 'sales take1BaselineChecks');
  } else if (trackId === 'cs') {
    const sc = ts.scenario || {};
    req(['customer', 'product', 'problem', 'whatTheyAlreadyTried'].every((k) => str(sc[k])) && arr(sc.hiddenFacts), 'cs scenario fields');
    req(str(ts.boundary), 'cs boundary');
    req(str(ts.followUpEmail?.prompt) && typeof ts.followUpEmail?.minutes === 'number', 'cs followUpEmail prompt/minutes');
    req(Array.isArray(ts.followUpEmail?.mustInclude) && ts.followUpEmail.mustInclude.length === 3, 'cs followUpEmail.mustInclude exactly 3');
  } else if (trackId === 'counseling') {
    const sc = ts.scenario || {};
    req(str(sc.peer) && str(sc.situation) && str(sc.whatTheyWant), 'counseling scenario fields');
    for (const k of ['escalationTriggers', 'boundaryMoments']) {
      req(arr(ts[k]), `counseling ${k}`);
      for (const x of ts[k] || []) req(str(x.id) && str(x.line) && str(x.correctMove), `counseling ${k} item fields`);
    }
    req(str(ts.safetyStop), 'counseling safetyStop');
  } else if (trackId === 'trades') {
    req(arr(ts.measurementTasks), 'trades measurementTasks');
    for (const m of ts.measurementTasks || []) req(str(m.id) && str(m.task) && str(m.answer) && str(m.toleranceOrPass), 'measurementTask fields');
    req(arr(ts.safetySteps), 'trades safetySteps');
    for (const s of ts.safetySteps || []) req(str(s.id) && str(s.situation) && str(s.correctMove), 'safetyStep fields');
    req(str(ts.troubleshooting?.situation) && arr(ts.troubleshooting?.steps) && arr(ts.troubleshooting?.correctOrder), 'trades troubleshooting');
    req(arr(ts.readinessCheck, 3), 'trades readinessCheck (>=3)');
    const rcFlags = new Set();
    for (const r of ts.readinessCheck || []) {
      req(str(r.id) && str(r.item) && str(r.howToAsk) && str(r.neverAsk), 'readinessCheck fields');
      req(r.flag === null || flagIds.includes(r.flag), `readinessCheck ${r.id} flag`);
      if (r.flag) rcFlags.add(r.flag);
      if (str(r.howToAsk)) req(!FAIR_CHANCE.test(r.howToAsk), `readinessCheck ${r.id} howToAsk breaks fair-chance rule`);
    }
    for (const f of flagIds) req(rcFlags.has(f), `readinessCheck must cover flag ${f}`);
  }

  // rubric
  const rb = kit.rubric || {};
  req(rb.scoringMethod === 'checkbox-count', 'rubric.scoringMethod must be "checkbox-count"');
  req(str(rb.scoringRule) && str(rb.unassessedRule), 'rubric scoringRule/unassessedRule');
  const crit = rb.criteria || [];
  req(crit.length >= 4 && crit.length <= 6, 'rubric needs 4–6 criteria');
  const critById = {};
  const segCritRefs = new Set(segs.flatMap((s) => s.rubricCriteria || []));
  crit.forEach((c, i) => {
    const id = `${P}R${i + 1}`;
    req(c.id === id, `criterion ${i} id must be ${id}`);
    critById[c.id] = c;
    const m = c.measures || {};
    req(m.dimension !== undefined && m.flag !== undefined, `${id} measures needs dimension + flag keys`);
    req(m.dimension === null || DIMENSION_ORDER.includes(m.dimension), `${id} bad dimension`);
    req(m.flag === null || flagIds.includes(m.flag), `${id} bad flag`);
    req(m.dimension !== null || m.flag !== null, `${id} must measure a dimension or a flag`);
    req(arr(c.segmentIds) && c.segmentIds.every((s) => segIds.has(s)), `${id} segmentIds must reference segments`);
    req(segCritRefs.has(id), `${id} is not listed in any segment.rubricCriteria`);
    req(Array.isArray(c.positives) && c.positives.length === 4, `${id} needs exactly 4 positives`);
    (c.positives || []).forEach((p, j) => req(p.id === `${id}.p${j + 1}` && str(p.text), `${id} positive ${j} id/text`));
    req(Array.isArray(c.concerns) && c.concerns.length >= 1 && c.concerns.length <= 3, `${id} needs 1–3 concerns`);
    (c.concerns || []).forEach((p, j) => req(p.id === `${id}.c${j + 1}` && str(p.text) && [1, 2, 3, 4].includes(p.capsAt), `${id} concern ${j} id/text/capsAt`));
    for (const s of ['1', '3', '5']) req(str(c.anchors?.[s]), `${id} anchors.${s}`);
  });
  for (const s of segs) for (const r of s.rubricCriteria || []) req(critById[r], `segment ${s.id} references unknown criterion ${r}`);
  const dimsMeasured = new Set(crit.map((c) => c.measures?.dimension).filter(Boolean));
  for (const d of kit.decides?.dimensionEvidence || []) req(dimsMeasured.has(d), `dimensionEvidence ${d} has no criterion`);
  for (const f of flagIds) {
    const r = rb.flagRules?.[f];
    req(r, `flagRules.${f} missing`);
    if (!r) continue;
    const c = critById[r.criterionId];
    req(c, `flagRules.${f}.criterionId unknown`);
    req(c && c.measures?.flag === f, `flagRules.${f} criterion must have measures.flag = ${f}`);
    req([3, 4, 5].includes(r.minScore), `flagRules.${f}.minScore 3–5`);
    req(Array.isArray(r.requiredChecks) && r.requiredChecks.every((id) => c?.positives?.some((p) => p.id === id)), `flagRules.${f}.requiredChecks must be positives of ${r.criterionId}`);
    if (r.alsoNeeds !== undefined) {
      req(Array.isArray(r.alsoNeeds), `flagRules.${f}.alsoNeeds must be an array`);
      for (const extra of Array.isArray(r.alsoNeeds) ? r.alsoNeeds : []) {
        const linked = critById[extra.criterionId];
        req(linked && [3, 4, 5].includes(extra.minScore), `flagRules.${f} linked criterion or minimum is invalid`);
        req(Array.isArray(extra.requiredChecks) && extra.requiredChecks.length &&
          extra.requiredChecks.every((id) => linked?.positives.some((p) => p.id === id)), `flagRules.${f} linked checks invalid`);
      }
    }
    req(r.bridge === track.flags[f].bridge && BRIDGES[r.bridge], `flagRules.${f}.bridge must be ${track.flags[f].bridge}`);
    req(str(r.metLabel) && str(r.notYetLabel), `flagRules.${f} labels`);
    if (r.nullIfUnchecked !== undefined) {
      req(Array.isArray(r.nullIfUnchecked) && r.nullIfUnchecked.every((id) => c?.positives?.some((p) => p.id === id)), `flagRules.${f}.nullIfUnchecked must be positives of ${r.criterionId}`);
      req(str(r.nullReason), `flagRules.${f}.nullReason required with nullIfUnchecked`);
    }
  }
  for (const c of crit) if (c.assessOnlyWhen !== undefined) req(str(c.assessOnlyWhen), `${c.id}.assessOnlyWhen must be a string`);
  // trackSpecific list items: ids must carry the track prefix
  for (const [key, v] of Object.entries(ts)) if (Array.isArray(v)) for (const x of v) if (x && typeof x === 'object') req(typeof x.id === 'string' && x.id.startsWith(P), `trackSpecific.${key} id ${x?.id} must start with ${P}`);

  // debrief
  const db = kit.debrief || {};
  for (const f of flagIds) req(str(db.sayItThisWay?.[f]?.met) && str(db.sayItThisWay?.[f]?.notYet), `debrief.sayItThisWay.${f} met/notYet`);
  req(arr(db.recordInApp) && arr(db.neverDo), 'debrief recordInApp/neverDo');

  // global language checks
  const all = JSON.stringify(kit);
  req(!/\b(reject(ed|ion)?|disqualif(y|ied)|not a fit|fail(ed)? the candidate)\b/i.test(all.replace(/never (reject|disqualif)\w*/gi, '').replace(/no (reject|disqualif)\w*/gi, '')), 'kit uses rejection language (use "not yet" + bridge)');
  return e;
}

