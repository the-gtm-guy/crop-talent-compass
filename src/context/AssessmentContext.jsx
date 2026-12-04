import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AUDITION_KITS, DIMENSION_ORDER, SOURCING_CHANNELS, TRACK_ORDER } from '../data/cropData.js';
import { DEMO_PERSONAS } from '../data/demoPersonas.js';
import { syncAudition } from '../utils/scoringEngine.js';
import { buildPersonaDraft } from '../utils/personaLoader.js';
import { buildReview, decidedFlags, syncBlocker } from '../utils/auditionSession.js';
import {
  STORAGE_KEY,
  cleanDraft,
  decodeDraft,
  emptyDraft,
  emptyTrackAudition,
  encodeDraft,
  hasAuditionWork,
  hasWork,
  isOfficial,
  noteChoices,
  releaseStage,
} from './draft.js';

/**
 * One active assessment for the whole app.
 *
 * Durable (anonymous, allowlisted, see draft.js): six scores, readiness flags, release stage,
 * sourcing channel id, track interest, observation tags and audition tick boxes.
 * Tab memory only (never written anywhere): the candidate alias and the typed recruiter notes.
 */
const Context = createContext(null);

export const ALIAS_MAX = 24;
export const NOTES_MAX = 600;
const emptySession = () => ({ alias: '', recruiterNotes: '' });
const blocked =
  'Browser storage is unavailable. Work stays in this tab only; refresh may lose changes. If an older draft existed, clear this site’s data before sharing the device.';

function read() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { state: emptyDraft(), raw, message: blocked };
  }
  try {
    return { state: decodeDraft(raw), raw, message: '' };
  } catch {
    return { state: emptyDraft(), raw, message: 'An unreadable draft was not restored. Choose New Assessment to remove it.' };
  }
}

/** Keep only a Counseling safety hold when the observation setting changes. */
function auditionAfterSettingChange(audition, assessment) {
  const hold = audition.counseling?.safetyStopped;
  return hold ? { counseling: { ...emptyTrackAudition(assessment.epoch, 'counseling', assessment.context), safetyStopped: true } } : {};
}

export function AssessmentProvider({ children }) {
  const [initial] = useState(read);
  const [state, setState] = useState(initial.state);
  const [session, setSession] = useState(() => {
    const demo = DEMO_PERSONAS.find((p) => p.id === initial.state.assessment.demoId);
    return demo ? { ...emptySession(), alias: demo.alias } : emptySession();
  });
  const [storageMessage, setMessage] = useState(initial.message);
  const model = useRef(initial.state);
  const last = useRef(initial.raw);
  const writable = useRef(true);

  const apply = useCallback((s) => {
    model.current = s;
    setState(s);
  }, []);

  const adopt = useCallback(() => {
    const got = read();
    const previous = model.current.assessment;
    const next = got.raw === null ? emptyDraft(previous.epoch + 1) : got.state;
    last.current = got.raw;
    apply(next);
    // Another tab may edit this same assessment. Keep local text unless the assessment was replaced.
    if (got.message || previous.epoch !== next.assessment.epoch || previous.demoId !== next.assessment.demoId) {
      const demo = DEMO_PERSONAS.find((p) => p.id === next.assessment.demoId);
      setSession({ ...emptySession(), alias: demo?.alias ?? '' });
    }
    setMessage(got.message || 'Another tab changed this browser’s draft. The current draft is now shown.');
  }, [apply]);

  useEffect(() => {
    function updated(e) {
      if ((e.key === STORAGE_KEY || e.key === null) && e.storageArea === window.localStorage) adopt();
    }
    window.addEventListener('storage', updated);
    return () => window.removeEventListener('storage', updated);
  }, [adopt]);

  // Compare before writing: a stale tab must not resurrect a cleared draft.
  const update = useCallback(
    (fn, force = false) => {
      const prev = model.current;
      const changed = fn(prev);
      if (prev === changed && !force) return true;
      // Use the same evidence rules for in-memory routes and restored drafts.
      const next = cleanDraft(changed);
      const raw = encodeDraft(next);
      try {
        const disk = window.localStorage.getItem(STORAGE_KEY);
        if (disk !== last.current) {
          adopt();
          return false;
        }
        if (force || raw !== last.current) {
          if (raw === null) window.localStorage.removeItem(STORAGE_KEY);
          else window.localStorage.setItem(STORAGE_KEY, raw);
          last.current = raw;
        }
        if (!writable.current || force) setMessage('');
        writable.current = true;
      } catch {
        writable.current = false;
        setMessage(blocked);
      }
      apply(next);
      return true;
    },
    [apply, adopt],
  );

  const actions = useMemo(() => {
    const patch = (fn, officialOnly = false) =>
      update((s) => (officialOnly && !isOfficial(s.assessment) ? s : { ...s, assessment: fn(s.assessment) }));

    /** Changing where or whether the fellow is cleared resets audition evidence gathered under the old setting. */
    const changeSetting = (nextAssessment, nextIntake) => {
      const s = model.current;
      const changes = nextAssessment.context !== s.assessment.context || nextAssessment.gate1Cleared !== s.assessment.gate1Cleared;
      const evidence = TRACK_ORDER.some((t) => hasAuditionWork(s.audition[t]) && !(t === 'counseling' && onlySafetyHold(s.audition[t])));
      if (changes && evidence && !window.confirm('Changing this setting clears work-sample checks and observations for that setting. Continue?')) return false;
      return update((cur) => ({
        ...cur,
        assessment: nextAssessment,
        intake: nextIntake ?? cur.intake,
        audition: changes ? auditionAfterSettingChange(cur.audition, nextAssessment) : cur.audition,
      }));
    };

    return {
      reset() {
        const ok = update((s) => emptyDraft(s.assessment.epoch + 1), true);
        if (ok) setSession(emptySession());
        return ok;
      },
      loadDemo(id) {
        const persona = DEMO_PERSONAS.find((p) => p.id === id);
        if (!persona) return false;
        const cur = model.current;
        // Switching between fictional profiles is instant. Only a real in-progress assessment asks first.
        if (hasWork(cur) && !cur.assessment.demoId && !window.confirm('Replace this assessment and its audition with a fictional demo?')) return false;
        const built = buildPersonaDraft(id, cur.assessment.epoch + 1);
        const { session: demoSession, ...draft } = built;
        const ok = update(() => draft, true);
        if (ok) setSession({ ...demoSession });
        return ok;
      },

      // Tab memory only.
      setAlias: (v) => setSession((s) => ({ ...s, alias: String(v ?? '').slice(0, ALIAS_MAX) })),
      setRecruiterNotes: (v) => setSession((s) => ({ ...s, recruiterNotes: String(v ?? '').slice(0, NOTES_MAX) })),

      // Session setup.
      setClearance(v) {
        if (typeof v !== 'boolean') return false;
        const a = model.current.assessment;
        return a.gate1Cleared === v ? true : changeSetting({ ...a, gate1Cleared: v });
      },
      setReleaseStage(id) {
        const stage = releaseStage(id);
        if (id !== null && !stage) return false;
        const s = model.current;
        const context = stage ? stage.context : 'intake';
        return changeSetting({ ...s.assessment, context }, { ...s.intake, releaseStage: stage ? stage.id : null });
      },
      setChannel: (id) =>
        (id === null || SOURCING_CHANNELS.some((c) => c.id === id)) &&
        update((s) => (s.intake.channelId === id ? s : { ...s, intake: { ...s.intake, channelId: id } })),
      setPreference: (v) => (v === null || TRACK_ORDER.includes(v)) && patch((a) => ({ ...a, preferredTrack: v })),

      // Gate 2 scoring. Only recorded for a cleared intake assessment.
      setScore: (k, v) =>
        DIMENSION_ORDER.includes(k) &&
        (v === null || (Number.isInteger(v) && v >= 1 && v <= 5)) &&
        patch((a) => ({ ...a, scores: { ...a.scores, [k]: v } }), true),
      toggleNote: (k) =>
        noteChoices.some((n) => n.id === k) &&
        update((s) => ({ ...s, notes: s.notes.includes(k) ? s.notes.filter((n) => n !== k) : [...s.notes, k] })),

      // Live audition evidence, one record per track.
      updateAudition(trackId, fn) {
        if (!Object.hasOwn(AUDITION_KITS, trackId)) return false;
        return update((s) => {
          const current = s.audition[trackId] ?? emptyTrackAudition(s.assessment.epoch, trackId, s.assessment.context);
          const next = fn(current);
          if (next === current) return s;
          // Any change after a sync means the scorer no longer matches the boxes.
          return { ...s, audition: { ...s.audition, [trackId]: { ...next, epoch: s.assessment.epoch, synced: false } } };
        });
      },
      clearAudition(trackId) {
        return update((s) => {
          if (!s.audition[trackId]) return s;
          const { [trackId]: removed, ...rest } = s.audition;
          return {
            ...s,
            audition: removed.safetyStopped
              ? { ...rest, [trackId]: { ...emptyTrackAudition(s.assessment.epoch, trackId, s.assessment.context), safetyStopped: true } }
              : rest,
          };
        });
      },
      /** One click from the console: score the ticked boxes and send the decided checks to the scorer. */
      syncAuditionToScorer(trackId) {
        const s = model.current;
        const evidence = s.audition[trackId];
        const why = syncBlocker(s.assessment, trackId, evidence);
        if (why) return { ok: false, message: why };
        const review = buildReview(trackId, evidence);
        let assessment;
        try {
          assessment = syncAudition(s.assessment, review);
        } catch (err) {
          return { ok: false, message: err.message };
        }
        const ok = update((cur) => ({
          ...cur,
          assessment,
          audition: { ...cur.audition, [trackId]: { ...cur.audition[trackId], synced: true } },
        }));
        return ok
          ? { ok: true, flags: decidedFlags(review), review }
          : { ok: false, message: 'Another tab changed this draft. Check the boxes and sync again.' };
      },
    };
  }, [update]);

  const value = {
    ...state,
    session,
    noteChoices,
    storageMessage,
    official: isOfficial(state.assessment),
    dirty: hasWork(state) || last.current !== null || !!session.alias || !!session.recruiterNotes,
    ...actions,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

function onlySafetyHold(d) {
  return !!d?.safetyStopped && !hasAuditionWork({ ...d, safetyStopped: false });
}

export function useAssessment() {
  const x = useContext(Context);
  if (!x) throw Error('AssessmentProvider is required');
  return x;
}
