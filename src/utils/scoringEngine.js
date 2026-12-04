/** CROP Talent Compass · Scoring and view selectors. No I/O, persistence or dependencies. */
import { ENGINE_VERSION, DIMENSION_ORDER, DIMENSIONS, BRIDGES, DIMENSION_BRIDGE, TRACK_ORDER, TRACKS,
  ROUTING, STATUS, LIVE_AUDITION_VERSION, SETTINGS, AUDITION_KITS, ICP_TRACKS, SOURCING_CHANNELS,
  ENGINE_KEY_TO_SOURCING_TRACK, PILOT_CHANNEL_IDS, DEMO_PERSONAS, OUTREACH_TEMPLATES, OUTREACH_VARIABLES } from '../data/cropData.js';
export { ENGINE_VERSION, DIMENSION_ORDER, DIMENSIONS, BRIDGES, TRACK_ORDER, TRACKS, ROUTING, STATUS, LIVE_AUDITION_VERSION, SETTINGS };
const Q = 4;
const toPct = (q) => Math.round((q / Q) * 10) / 10;

function validateScores(scores) {
  if (scores === null || typeof scores !== 'object' || Array.isArray(scores)) {
    throw new TypeError('calculateTrackFit: scores must be an object keyed by dimension.');
  }
  const clean = {};
  for (const dim of DIMENSION_ORDER) {
    const v = scores[dim];
    if (!Number.isInteger(v) || v < 1 || v > 5) {
      throw new RangeError(
        `calculateTrackFit: scores.${dim} must be a whole number from 1 to 5 (received ${String(v)}).`
      );
    }
    clean[dim] = v;
  }
  for (const key of Object.keys(scores)) {
    if (!DIMENSION_ORDER.includes(key)) {
      throw new RangeError(`calculateTrackFit: unknown dimension "${key}".`);
    }
  }
  return clean;
}

function validateFlags(trackFlags) {
  if (trackFlags === null || trackFlags === undefined) return {};
  if (typeof trackFlags !== 'object' || Array.isArray(trackFlags)) {
    throw new TypeError('calculateTrackFit: trackFlags must be an object keyed by track.');
  }
  const clean = {};
  for (const trackId of Object.keys(trackFlags)) {
    if (!TRACK_ORDER.includes(trackId)) {
      throw new RangeError(`calculateTrackFit: unknown track "${trackId}" in trackFlags.`);
    }
    const given = trackFlags[trackId];
    if (given === null || given === undefined) continue;
    if (typeof given !== 'object' || Array.isArray(given)) {
      throw new TypeError(`calculateTrackFit: trackFlags.${trackId} must be an object.`);
    }
    clean[trackId] = {};
    for (const flagId of Object.keys(given)) {
      if (!Object.hasOwn(TRACKS[trackId].flags, flagId)) {
        throw new RangeError(`calculateTrackFit: unknown flag "${flagId}" for track "${trackId}".`);
      }
      const v = given[flagId];
      if (v !== true && v !== false && v !== null && v !== undefined) {
        throw new TypeError(
          `calculateTrackFit: trackFlags.${trackId}.${flagId} must be true, false, or null (not yet assessed).`
        );
      }
      clean[trackId][flagId] = v === undefined ? null : v;
    }
  }
  return clean;
}

function makeBridge(id, extra = {}) {
  const b = BRIDGES[id];
  const intensive = extra.intensity === 'intensive';
  return {
    id,
    label: intensive
      ? `Intensive ${b.name} (30-day checkpoints, up to 90 days)`
      : `30-Day ${b.name}`,
    plan: b.plan,
    exit: intensive ? `${b.exit} Re-score every 30 days; talk with the fellow about the next step once they demonstrate the exit task.` : b.exit,
    preStart: false,
    ...extra,
  };
}

/** Top-N coaching priorities for one track: most fit points still on the table. */
function coachingPriorities(scores, trackId, n) {
  const track = TRACKS[trackId];
  const ranked = DIMENSION_ORDER.filter((d) => track.weights[d] > 0)
    .map((d) => ({
      dimension: d,
      label: DIMENSIONS[d].label,
      score: scores[d],
      weight: track.weights[d],
      gapQ: track.weights[d] * (5 - scores[d]),
    }))
    .sort(
      (a, b) =>
        b.gapQ - a.gapQ ||
        a.score - b.score ||
        b.weight - a.weight ||
        DIMENSION_ORDER.indexOf(a.dimension) - DIMENSION_ORDER.indexOf(b.dimension)
    );

  return ranked.slice(0, n).map((r) => {
    const atCeiling = r.gapQ === 0;
    return {
      dimension: r.dimension,
      label: r.label,
      score: r.score,
      trackWeight: r.weight,
      pointsAvailable: toPct(r.gapQ),
      type: atCeiling ? 'stretch' : 'build',
      action: atCeiling
        ? `Already at ceiling. Stretch: co-lead this drill for a newer fellow — ${track.drills[r.dimension]}`
        : track.drills[r.dimension],
    };
  });
}

function evaluateTrack(trackId, scores, flags) {
  const track = TRACKS[trackId];

  // Weighted base fit: Σ weight × (score − 1) / 4, kept as quarter points.
  let baseQ = 0;
  for (const dim of DIMENSION_ORDER) baseQ += track.weights[dim] * (scores[dim] - 1);

  // Audition flags.
  const passed = [];
  const failed = [];
  const unverified = [];
  let flagQ = 0;
  const bridges = [];
  const seen = new Set();
  const addBridge = (id, extra) => {
    if (seen.has(id)) return;
    seen.add(id);
    bridges.push(makeBridge(id, extra));
  };

  // Dimension-triggered bridges, heaviest-weighted dimension first.
  const triggerDims = Object.keys(track.bridgeTriggers)
    .filter((d) => scores[d] <= track.bridgeTriggers[d])
    .sort(
      (a, b) =>
        track.weights[b] - track.weights[a] ||
        DIMENSION_ORDER.indexOf(a) - DIMENSION_ORDER.indexOf(b)
    );
  for (const d of triggerDims) {
    const bridgeId = (track.bridgeOverrides && track.bridgeOverrides[d]) || DIMENSION_BRIDGE[d];
    addBridge(bridgeId, {
      trigger: `${DIMENSIONS[d].label} scored ${scores[d]}`,
      intensity: scores[d] <= ROUTING.INTENSIVE_SCORE ? 'intensive' : 'standard',
      preStart: scores[d] <= (track.preStartScores?.[d] ?? ROUTING.INTENSIVE_SCORE),
    });
  }

  for (const flagId of Object.keys(track.flags)) {
    const def = track.flags[flagId];
    const value = flags[flagId] === undefined ? null : flags[flagId];
    if (value === true) {
      passed.push({ id: flagId, label: def.label });
      flagQ += ROUTING.FLAG_POINTS * Q;
    } else if (value === false) {
      failed.push({ id: flagId, label: def.label });
      const failPoints = def.failPoints === undefined ? ROUTING.FLAG_POINTS : def.failPoints;
      const alreadyCounted = ROUTING.NO_DOUBLE_PENALTY && seen.has(def.bridge);
      if (!alreadyCounted) flagQ -= failPoints * Q;
      const preStart = def.preStart !== false;
      if (seen.has(def.bridge)) {
        // Same bridge already attached by a low score: keep it once, but a failed
        // pre-start audition still means the bridge comes before the track.
        if (preStart) bridges.find((b) => b.id === def.bridge).preStart = true;
      } else {
        addBridge(def.bridge, { trigger: `${def.label} not yet met`, intensity: 'standard', preStart });
      }
    } else {
      unverified.push({ id: flagId, label: def.label, verify: def.pass });
    }
  }

  const fitQ = Math.max(0, Math.min(100 * Q, baseQ + flagQ));

  // Signature = sum of scores on the track's two heaviest dimensions (tie-break only).
  const signature = DIMENSION_ORDER.slice()
    .sort((a, b) => track.weights[b] - track.weights[a] || DIMENSION_ORDER.indexOf(a) - DIMENSION_ORDER.indexOf(b))
    .slice(0, 2)
    .reduce((sum, d) => sum + scores[d], 0);

  const priorities = coachingPriorities(scores, trackId, 2);

  // Status. No status is a rejection.
  let status;
  if (fitQ < ROUTING.BRIDGE_FLOOR * Q) {
    status = STATUS.FOUNDATION_FIRST;
    bridges.unshift(
      makeBridge('FOUNDATION', {
        trigger: `Best current fit is below ${ROUTING.BRIDGE_FLOOR}%`,
        intensity: 'standard',
        focus: priorities.map((p) => p.dimension),
      })
    );
  } else if (fitQ < ROUTING.READY_THRESHOLD * Q) {
    status = STATUS.BRIDGE_TO_TRACK;
    if (bridges.length === 0) {
      bridges.push(
        makeBridge('TARGETED_SPRINT', {
          trigger: `Fit is between ${ROUTING.BRIDGE_FLOOR}% and ${ROUTING.READY_THRESHOLD}%`,
          intensity: 'standard',
          focus: priorities.map((p) => p.dimension),
        })
      );
    }
  } else if (bridges.some((b) => b.preStart)) {
    // A focused skill floor or an observed work-sample concern can call for
    // practice first even when the weighted score is high.
    status = STATUS.BRIDGE_TO_TRACK;
  } else if (bridges.length > 0) {
    status = STATUS.READY_WITH_BRIDGE;
  } else if (unverified.length > 0) {
    status = STATUS.READY_PENDING_AUDITION;
  } else {
    status = STATUS.TRACK_READY;
  }

  const startTiming = {
    [STATUS.TRACK_READY]: 'next-cohort',
    [STATUS.READY_PENDING_AUDITION]: 'after-audition',
    [STATUS.READY_WITH_BRIDGE]: 'alongside-bridge',
    [STATUS.BRIDGE_TO_TRACK]: 'after-bridge',
    [STATUS.FOUNDATION_FIRST]: 'after-foundation',
  }[status];

  let badge;
  const more = bridges.length > 1 ? ` (+${bridges.length - 1} more)` : '';
  if (status === STATUS.TRACK_READY) badge = 'Coaching option — evidence checked';
  else if (status === STATUS.READY_PENDING_AUDITION) badge = 'Explore — work sample still needed';
  else if (status === STATUS.FOUNDATION_FIRST) badge = '30-Day Foundation Bridge first — lean track kept open';
  else badge = `Recommended with ${bridges[0].label}${more}`;

  return {
    trackId,
    label: track.label,
    baseFit: toPct(baseQ),
    flagAdjustment: toPct(flagQ),
    fit: toPct(fitQ),
    status,
    startTiming,
    badge,
    bridges,
    flags: { passed, failed, unverified },
    auditionPending: unverified.length > 0,
    coachingPriorities: priorities,
    _fitQ: fitQ,
    _signature: signature,
  };
}

function compareTracks(a, b) {
  return (
    b._fitQ - a._fitQ ||
    a.bridges.length - b.bridges.length ||
    b.flags.passed.length - a.flags.passed.length ||
    b._signature - a._signature ||
    ROUTING.TIE_BREAK_ORDER.indexOf(a.trackId) - ROUTING.TIE_BREAK_ORDER.indexOf(b.trackId)
  );
}

function publicTrack(t) {
  const { _fitQ, _signature, ...rest } = t;
  return rest;
}

/* ------------------------------------------------------------------ */
/* 6. Public API                                                       */
/* ------------------------------------------------------------------ */

/**
 * Score a fellow against all four Skilled 4 Life tracks.
 *
 * @param {Object} scores  Whole numbers 1–5 for each of: coachability, digital,
 *   stress, communication, reliability, handsOn.
 * @param {Object} [trackFlags]  Optional audition flags per track. Each flag is
 *   true (met), false (not yet met), or null/omitted (not yet assessed), e.g.
 *   { sales: { take2Jump: true, brushOffBounceBack: null }, trades: { cleanMvrVehicle: false } }
 * @param {Object} [options]
 * @param {string} [options.preferredTrack]  The fellow's own stated first choice.
 *   Used only to settle a close call (within 5 points of the top fit).
 * @returns {Object} Fit % for all four tracks, primary and secondary routes,
 *   bridge flags, top 3 strengths, top 2 coaching priorities. Always a route.
 */
export function calculateTrackFit(scores, trackFlags = {}, options = {}) {
  const s = validateScores(scores);
  const f = validateFlags(trackFlags);
  const preferred = options && options.preferredTrack != null ? options.preferredTrack : null;
  if (preferred !== null && !TRACK_ORDER.includes(preferred)) {
    throw new RangeError(`calculateTrackFit: unknown preferredTrack "${String(preferred)}".`);
  }

  const evaluated = TRACK_ORDER.map((id) => evaluateTrack(id, s, f[id] || {}));
  const ranked = evaluated.slice().sort(compareTracks);

  // Close call: anything within the band of the top fit.
  const topQ = ranked[0]._fitQ;
  const inBand = ranked.filter((t) => topQ - t._fitQ <= ROUTING.CLOSE_CALL_BAND * Q);
  const closeCall = inBand.length > 1;
  const practiceFirst = (track) => [STATUS.BRIDGE_TO_TRACK, STATUS.FOUNDATION_FIRST].includes(track.status);
  const readyAlternative = inBand.find((track) => track.status === STATUS.TRACK_READY);
  const timingDistinction = !!readyAlternative && practiceFirst(ranked[0]);
  if (timingDistinction) {
    ranked.splice(ranked.indexOf(readyAlternative), 1);
    ranked.unshift(readyAlternative);
  }

  // The fellow's stated preference settles a close call. It never overrides a clear gap.
  let preferenceApplied = false;
  if (closeCall && preferred !== null && ranked[0].trackId !== preferred) {
    const idx = ranked.findIndex((t) => t.trackId === preferred);
    if (idx > 0 && topQ - ranked[idx]._fitQ <= ROUTING.CLOSE_CALL_BAND * Q &&
      !(readyAlternative && practiceFirst(ranked[idx]))) {
      const [chosen] = ranked.splice(idx, 1);
      ranked.unshift(chosen);
      preferenceApplied = true;
    }
  }

  // Foundation rule: when no track has reached the floor, nobody is starting a
  // track yet, so the lean track is the fellow's own stated choice. The Day-30
  // re-score decides the track; motivation is what carries a bridge.
  let foundationPreference = false;
  if (
    !preferenceApplied &&
    preferred !== null &&
    ranked[0]._fitQ < ROUTING.BRIDGE_FLOOR * Q &&
    ranked[0].trackId !== preferred
  ) {
    const idx = ranked.findIndex((t) => t.trackId === preferred);
    const [chosen] = ranked.splice(idx, 1);
    ranked.unshift(chosen);
    preferenceApplied = true;
    foundationPreference = true;
  }

  const primary = ranked[0];
  const secondary = ranked[1];
  const decidedBy = preferenceApplied
    ? 'fellow-preference'
    : timingDistinction
      ? 'evidence-timing'
    : topQ === ranked[1]._fitQ && primary._fitQ === topQ
      ? 'tie-break'
      : 'score';
  const preferredTrack = preferred === null ? null : evaluated.find((t) => t.trackId === preferred);

  // Top 3 strengths: highest scores first; ties go to what the primary track weights most.
  const strengths = DIMENSION_ORDER.slice()
    .sort(
      (a, b) =>
        s[b] - s[a] ||
        TRACKS[primary.trackId].weights[b] - TRACKS[primary.trackId].weights[a] ||
        DIMENSION_ORDER.indexOf(a) - DIMENSION_ORDER.indexOf(b)
    )
    .slice(0, 3)
    .map((d) => ({
      dimension: d,
      label: DIMENSIONS[d].label,
      score: s[d],
      level: s[d] >= 4 ? 'strength' : s[d] === 3 ? 'solid base' : 'starting point',
      primaryTrackWeight: TRACKS[primary.trackId].weights[d],
    }));

  const fit = {};
  const tracks = {};
  for (const t of evaluated) {
    fit[t.trackId] = t.fit;
    tracks[t.trackId] = publicTrack(t);
  }

  let closeCallNote = null;
  if (foundationPreference) {
    closeCallNote = `No track is at ${ROUTING.BRIDGE_FLOOR}% yet, so the lean track follows the fellow's stated first choice. Review progress and confirm the fellow’s choice at Day 30.`;
  } else if (closeCall) {
    const names = inBand.map((t) => t.label).join(', ');
    closeCallNote = timingDistinction
      ? `Two ways forward: discuss ${primary.label} with the fellow now. The other practice-first option stays open.`
      : preferenceApplied
      ? `Close call between ${names}. This coaching suggestion follows the fellow’s stated first choice.`
      : preferred !== null && primary.trackId === preferred
        ? `Close call between ${names}. The top fit matches the fellow's stated first choice.`
        : decidedBy === 'tie-break'
          ? `Exact tie between ${names}. The order shown is provisional: do not confirm until the fellow chooses or an audition is run.`
          : `Close call between ${names}. Ask the fellow which they want and run that track's 10-minute audition before confirming.`;
  }

  const steps = [];
  if (primary.status === STATUS.TRACK_READY) {
    steps.push(`Discuss ${primary.label} with the fellow. Confirm their choice, availability and timing with CROP staff.`);
  } else if (primary.status === STATUS.READY_PENDING_AUDITION) {
    steps.push(`Explore ${primary.label} with the fellow. Complete the missing work-sample checks before discussing a start with CROP staff.`);
  } else if (primary.status === STATUS.READY_WITH_BRIDGE) {
    steps.push(`Discuss ${primary.label} and the practice plan. If the fellow chooses it and CROP confirms a start, offer concurrent support.`);
  } else if (primary.status === STATUS.BRIDGE_TO_TRACK) {
    steps.push(`Agree on the practice plan. Review progress at Day 30 and revisit ${primary.label} with the fellow and CROP staff.`);
  } else {
    steps.push(
      `Begin the 30-Day Foundation Bridge with ${primary.label} as the lean track and ${secondary.label} as the alternate; re-score at Day 30.`
    );
  }
  for (const b of primary.bridges) steps.push(`${b.label}: ${b.plan} Exit when: ${b.exit}`);
  for (const p of primary.coachingPriorities) steps.push(`Coach ${p.label} (${p.score}/5): ${p.action}`);
  for (const u of primary.flags.unverified) steps.push(`Verify ${u.label}: ${u.verify}`);
  steps.push(`Keep ${secondary.label} open as another option (${secondary.fit}% fit).`);
  if (preferredTrack && preferredTrack.trackId !== primary.trackId) {
    const path = preferredTrack.bridges.length
      ? preferredTrack.bridges.map((b) => b.label).join(' + ')
      : 'its 10-minute audition';
    steps.push(
      `Keep the fellow’s first choice, ${preferredTrack.label}, open. Discuss ${path} and review progress at Day 30.`
    );
  }

  return {
    engineVersion: ENGINE_VERSION,
    scores: s,
    fit,
    ranking: ranked.map((t) => t.trackId),
    primary: publicTrack(primary),
    secondary: publicTrack(secondary),
    closeCall,
    closeCallNote,
    decidedBy,
    preferenceApplied,
    preferred: preferredTrack ? publicTrack(preferredTrack) : null,
    bridgeFlags: primary.bridges,
    strengths,
    coachingPriorities: primary.coachingPriorities,
    coachingPlan: steps,
    tracks,
    routed: true,
  };
}


function checkboxIndex(kit) {
  const idx = new Map();
  for (const c of kit.rubric.criteria) {
    for (const p of c.positives) idx.set(p.id, { criterionId: c.id, kind: 'positive', box: p });
    for (const p of c.concerns) idx.set(p.id, { criterionId: c.id, kind: 'concern', box: p });
  }
  return idx;
}

/** Score one criterion from a Set of ticked checkbox ids. */
export function scoreCriterion(criterion, ticked) {
  const positives = criterion.positives.filter((p) => ticked.has(p.id));
  const concerns = criterion.concerns.filter((p) => ticked.has(p.id));
  const raw = 1 + positives.length;
  const cap = concerns.length ? Math.min(...concerns.map((c) => c.capsAt)) : 5;
  const score = Math.min(raw, cap);
  return {
    id: criterion.id,
    label: criterion.label,
    measures: criterion.measures,
    assessed: true,
    score,
    rawScore: raw,
    cappedBy: score < raw ? concerns.filter((c) => c.capsAt === cap).map((c) => c.id) : [],
    positivesTicked: positives.map((p) => p.id),
    concernsTicked: concerns.map((p) => p.id),
    anchor: criterion.anchors[String(score)] || null,
  };
}

/**
 * Score a live audition.
 * @param {Object} kit  One kit from AUDITION_KITS.
 * @param {Object} session
 * @param {string[]} [session.ticked]       Checkbox ids the recruiter ticked.
 * @param {string[]|null} [session.segmentsRun]  Segment ids actually run. null = all segments
 *   except the setting's skipSegments.
 * @param {string[]} [session.notAssessed]  Criterion ids the recruiter marked Not Assessed.
 * @param {string} [session.setting]        'inPerson' | 'zoom' | 'preReleaseVisit' (default 'inPerson').
 */
export function scoreAudition(kit, session = {}) {
  const { ticked = [], segmentsRun = null, notAssessed = [], setting = 'inPerson' } = session;
  if (!kit || !kit.rubric || !TRACKS[kit.trackId]) throw new TypeError('scoreAudition: unknown kit.');
  if (!SETTINGS.includes(setting)) throw new RangeError(`scoreAudition: unknown setting "${setting}".`);

  const idx = checkboxIndex(kit);
  for (const id of ticked) if (!idx.has(id)) throw new RangeError(`scoreAudition: unknown checkbox "${id}" for ${kit.kitId}.`);
  const critIds = new Set(kit.rubric.criteria.map((c) => c.id));
  for (const id of notAssessed) if (!critIds.has(id)) throw new RangeError(`scoreAudition: unknown criterion "${id}".`);
  const segIds = kit.audition.segments.map((s) => s.id);
  const skip = setting === 'preReleaseVisit' ? kit.deliveryModes.preReleaseVisit.skipSegments : [];
  const ran = new Set(segmentsRun === null ? segIds.filter((s) => !skip.includes(s)) : segmentsRun);
  for (const s of ran) if (!segIds.includes(s)) throw new RangeError(`scoreAudition: unknown segment "${s}".`);

  const tickedSet = new Set(ticked);
  const criteria = {};
  for (const c of kit.rubric.criteria) {
    const missingSegments = c.segmentIds.filter((s) => !ran.has(s));
    if (notAssessed.includes(c.id) || missingSegments.length) {
      criteria[c.id] = {
        id: c.id,
        label: c.label,
        measures: c.measures,
        assessed: false,
        score: null,
        reason: notAssessed.includes(c.id) ? 'Marked Not Assessed' : `Segment not run: ${missingSegments.join(', ')}`,
      };
    } else {
      criteria[c.id] = scoreCriterion(c, tickedSet);
    }
  }

  const provisional = setting === 'preReleaseVisit';
  const flags = {};
  for (const [flagId, rule] of Object.entries(kit.rubric.flagRules)) {
    const r = criteria[rule.criterionId];
    const bridge = { id: rule.bridge, name: BRIDGES[rule.bridge].name };
    let value;
    let reason;
    if (r.assessed && rule.nullIfUnchecked && rule.nullIfUnchecked.some((id) => !tickedSet.has(id))) {
      value = null;
      reason = rule.nullReason;
    } else {
      const checks = [rule, ...(rule.alsoNeeds ?? [])].map((check) => {
        const observed = criteria[check.criterionId];
        return { observed, met: observed.assessed
          ? observed.score >= check.minScore && check.requiredChecks.every((id) => tickedSet.has(id))
          : null };
      });
      const notYet = checks.find((c) => c.met === false);
      const pending = checks.find((c) => c.met === null);
      value = notYet ? false : pending ? null : true;
      reason = notYet ? `${notYet.observed.label}: the required behavior was not observed.`
        : pending ? `${pending.observed.label}: not yet observed in a completed exercise.`
        : 'All required work-sample steps were observed.';
    }
    flags[flagId] = {
      value,
      label: TRACKS[kit.trackId].flags[flagId].label,
      display: value === true ? rule.metLabel : value === false ? rule.notYetLabel : 'Not yet assessed: confirm with the 10-minute audition',
      reason,
      bridge: value === false ? bridge : null,
      sayItThisWay: value === null ? null : kit.debrief.sayItThisWay[flagId][value ? 'met' : 'notYet'],
    };
  }

  // Advisory dimension evidence: mean of assessed criterion scores per dimension.
  const dimensionEvidence = {};
  for (const d of DIMENSION_ORDER) {
    const rs = Object.values(criteria).filter((c) => c.assessed && c.measures.dimension === d);
    if (!rs.length) continue;
    const mean = rs.reduce((a, c) => a + c.score, 0) / rs.length;
    dimensionEvidence[d] = {
      criteria: rs.map((c) => ({ id: c.id, score: c.score })),
      suggested: Math.round(mean),
      note: 'Advisory. Compare with the Gate 2 probe score; re-check the probe if they differ by 2 or more.',
    };
  }

  const trackFlags = {
    [kit.trackId]: Object.fromEntries(Object.entries(flags).map(([f, v]) => [f, provisional ? null : v.value])),
  };

  return {
    liveAuditionVersion: LIVE_AUDITION_VERSION,
    kitId: kit.kitId,
    trackId: kit.trackId,
    setting,
    provisional,
    provisionalNote: provisional
      ? 'Pre-release visit: practice notes only. Flags are not entered into Talent Compass until the audition is re-run at intake after Gate 1.'
      : null,
    segmentsRun: segIds.filter((s) => ran.has(s)),
    criteria,
    flags,
    trackFlags,
    dimensionEvidence,
  };
}

/**
 * Combine non-provisional audition results into one trackFlags object for
 * calculateTrackFit. Later results for the same track replace earlier ones
 * (a re-audition after a bridge supersedes the first run). A null in a later
 * result never erases an earlier true/false.
 */
export function mergeTrackFlags(...results) {
  const out = {};
  for (const r of results.flat()) {
    if (!r || r.provisional) continue;
    out[r.trackId] = out[r.trackId] || {};
    for (const [f, v] of Object.entries(r.trackFlags[r.trackId])) {
      if (v !== null || !(f in out[r.trackId])) out[r.trackId][f] = v;
    }
  }
  return out;
}


// App boundary: the math kernel intentionally knows nothing about a person or Gate 1.
export function newAssessment(epoch = 0) {
  if (!Number.isSafeInteger(epoch) || epoch < 0) throw new RangeError('Use a nonnegative assessment generation.');
  return { epoch, gate1Cleared: false, context: 'intake', demoId: null, preferredTrack: null,
    scores: Object.fromEntries(DIMENSION_ORDER.map(id => [id, null])), trackFlags: {} };
}
export function loadDemoPersona(id, epoch) {
  const p = DEMO_PERSONAS.find(d => d.id === id);
  if (!p) throw new RangeError('Unknown demo profile.');
  return { ...newAssessment(epoch), demoId: id, gate1Cleared: true, preferredTrack: p.preferredTrack,
    scores: { ...p.scores }, trackFlags: Object.fromEntries(Object.entries(p.trackFlags).map(([t,f]) => [t,{...f}])) };
}
export function assessForRouting(state) {
  if (state.gate1Cleared !== true || state.context !== 'intake') return { kind: 'practice-only', result: null };
  const missing = DIMENSION_ORDER.filter(k => state.scores?.[k] == null);
  if (missing.length) return { kind: 'incomplete', missing, result: null };
  return { kind: 'routed', result: calculateTrackFit(state.scores, state.trackFlags, {preferredTrack:state.preferredTrack}) };
}
/** Run at review. Start with segmentsRun: []; time expiring is not evidence of completion.
 * epoch is captured at audition start, not read from current state at Sync time. */
export function reviewAudition(trackId, session) {
  if (!Object.hasOwn(AUDITION_KITS, trackId)) throw new RangeError('Unknown audition track.');
  if (!session || !Number.isSafeInteger(session.epoch) || session.epoch < 0) throw new RangeError('Missing assessment generation.');
  if (session.segmentsRun != null && !Array.isArray(session.segmentsRun)) throw new TypeError('Use a list of completed segment ids.');
  const kit = AUDITION_KITS[trackId]; const setting = session.setting ?? 'inPerson';
  const skip = setting === 'preReleaseVisit' ? kit.deliveryModes.preReleaseVisit.skipSegments : [];
  const segmentsRun = (session.segmentsRun ?? []).filter(id => !skip.includes(id));
  const notAssessed = new Set(session.notAssessed ?? []);
  if (trackId === 'cs' && !(setting === 'zoom' && session.onComputer === true)) notAssessed.add('CR5');
  return { ...scoreAudition(kit, {...session, setting, segmentsRun, notAssessed:[...notAssessed]}), epoch:session.epoch };
}
export function syncAudition(state, review) {
  if (!review || state.epoch !== review.epoch) throw new Error('Assessment changed. Run this audition for the current assessment.');
  if (state.context !== 'intake' || state.gate1Cleared !== true || review.provisional || review.setting === 'preReleaseVisit') throw new Error('Practice only: sync requires a post-Gate-1 intake audition.');
  const t = review.trackId;
  if (!TRACK_ORDER.includes(t)) throw new RangeError('Unknown audition track.');
  if (t === 'counseling') throw new Error('Peer-support rehearsal does not sync.');
  const evidence = validateFlags(review.trackFlags)[t] ?? {};
  const trackFlags = {...state.trackFlags, [t]:{...state.trackFlags[t]}};
  for (const [flag,value] of Object.entries(evidence)) if (value !== null || !(flag in trackFlags[t])) trackFlags[t][flag] = value;
  return { ...state, trackFlags }; // Never replaces the six probe scores.
}
const values = v => (Array.isArray(v) ? v : v == null ? [] : [v]).filter(i => i !== 'All' && i !== '');
const normalize = text => String(text ?? '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
/** OR within each facet, AND across facets. A local region can explicitly include statewide channels. */
export function filterSourcingChannels({category,signalTier,region,track,includeStatewideInRegion=true,query='',preset='all'}={}) {
  const cats=values(category), tiers=values(signalTier), regions=values(region), tracks=values(track).map(t => ENGINE_KEY_TO_SOURCING_TRACK[t] || t);
  const terms=normalize(query).split(/\s+/).filter(Boolean);
  if (!['all','pilot'].includes(preset)) throw new RangeError('Unknown directory preset.');
  return SOURCING_CHANNELS.filter(c => (preset==='all' || PILOT_CHANNEL_IDS.includes(c.id)) &&
    (!cats.length || cats.includes(c.category)) && (!tiers.length || tiers.includes(c.signalTier)) &&
    (!regions.length || regions.includes(c.region) || (includeStatewideInRegion && c.region==='Statewide')) &&
    (!tracks.length || tracks.some(t => c.bestForTracks.includes(t))) && terms.every(w => normalize(Object.values(c).flat().join(' ')).includes(w)));
}
export function searchTranslator(query='', track=null) {
  if (track && !TRACK_ORDER.includes(track)) throw new RangeError('Unknown playbook track.');
  const terms=normalize(query).split(/\s+/).filter(Boolean).map(w=>w==='calctra'?'calpia':w);
  return (track ? [track] : TRACK_ORDER).flatMap(trackId => ICP_TRACKS[trackId].translation.map((row,index) => ({...row, trackId, id:`${trackId}-translation-${index+1}`})))
    .filter(row => { const hay=normalize([row.experience,row.built,row.verify,row.caution,TRACKS[row.trackId].label,...row.dimensions.map(d => DIMENSIONS[d].label)].join(' '));return terms.every(w => hay.includes(w)); });
}
// The variables describe the recruiter, partner and cohort, never a candidate.
export const OUTREACH_LIMITS = Object.freeze({RECRUITER_NAME:60,COHORT_START_DATE:32,FACILITY_OR_PARTNER_NAME:90,REGION:50,CONTACT_EMAIL:90,CONTACT_PHONE:35});
export function renderOutreach(templateId, fields={}, checks={}) {
  const template=OUTREACH_TEMPLATES.find(t => t.id === templateId);
  if (!template) throw new RangeError('Unknown outreach template.');
  const clean={}, missing=[], invalid=[];
  for (const key of OUTREACH_VARIABLES) {
    const value=typeof fields[key]==='string'?fields[key].trim():''; clean[key]=value;
    if (!value) { missing.push(key); continue; }
    if (value.length>OUTREACH_LIMITS[key] || /[\r\n\u0000-\u001f\[\]<>]/.test(value) ||
      (key==='CONTACT_EMAIL' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
      (key==='CONTACT_PHONE' && !/^[+\d][\d\s().xext+\-]{5,34}$/i.test(value) && !/^\([\d]{3}\)[\d\s.\-]{7,18}$/.test(value))) invalid.push(key);
  }
  const fill=s=>s==null?null:s.replace(/\[([A-Z_]+)\]/g,(token,k)=>clean[k]||token);
  const blockers=[];
  if(missing.length) blockers.push('Complete all six fields.');
  if(invalid.length) blockers.push('Correct the highlighted fields.');
  if(templateId==='audition-prep' && !(checks.gate1Cleared===true && checks.confirmationAttached===true && checks.officialAudition===true)) blockers.push('Confirm official post-Gate-1 audition and attach its date, local time/zone, venue or link, and arrival instructions in your approved messaging tool.');
  const subject=fill(template.subject), body=fill(template.body); const ready=!blockers.length;
  // Strip author emphasis before substitution; never interpret entered values as HTML or markdown.
  const plain=fill(template.body.replace(/\*\*(.*?)\*\*/gs,'$1'));
  return { id:templateId,subject,body,missing,invalid,blockers,ready,copyText:ready?(subject?`Subject: ${subject}\n\n${plain}`:plain):null };
}
/** Whitelisted print model. No raw script, narrative, gate paperwork, contact fields or health/record details. */
export function makeAdmissionsBrief(state) {
  const {result:r}=assessForRouting(state); if (!r) return null;
  const summarize=t=>({trackId:t.trackId,label:t.label,fit:t.fit,status:t.status,startTiming:t.startTiming});
  return { title:'Coaching conversation summary', label:state.demoId?'Fictional demo — not a fellow record':'Local coaching draft',engineVersion:r.engineVersion,
    preferredTrack:state.preferredTrack,primary:summarize(r.primary),secondary:summarize(r.secondary),fit:{...r.fit},scores:{...r.scores},
    strengths:r.strengths.map(s=>({label:s.label,score:s.score,level:s.level})),priorities:r.coachingPriorities.map(p=>({label:p.label,action:p.action})),
    bridges:r.primary.bridges.map(b=>({id:b.id,label:b.label,plan:b.plan,exit:b.exit,preStart:b.preStart})),
    pending:r.primary.flags.unverified.map(f=>f.label),nextStep:r.coachingPlan[0],closeCall:r.closeCallNote,
    checkpoint:'Coach and fellow review progress at Day 30; verify outstanding audition checks before confirmation.',disclaimer:'Not an Admissions record, job clearance or offer. The fellow and CROP staff confirm any next step.' };
}

export default calculateTrackFit;
