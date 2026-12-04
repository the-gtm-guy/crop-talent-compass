import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  SALES_TWO_TAKE_STAGES,
  createTimerState,
  normalizeStages,
  selectTimer,
  timerReducer,
} from './auditionTimerCore.js';

export { SALES_TWO_TAKE_STAGES, stagesFromSegments, formatClock } from './auditionTimerCore.js';

function resolveStages(input) {
  try {
    return { stages: normalizeStages(input), error: null };
  } catch (error) {
    return { stages: SALES_TWO_TAKE_STAGES, error };
  }
}

function signatureOf(stages) {
  // Content signature per contract: ids and seconds only.
  return JSON.stringify(stages.map((stage) => [stage.id, stage.seconds]));
}

export function useAuditionTimer(inputStages = SALES_TWO_TAKE_STAGES, options = {}) {
  const {
    autoAdvance = false,
    tickMs = 200,
    onStageStart,
    onStageExpire,
    onFinish,
  } = options || {};

  const resolved = resolveStages(inputStages);
  const stagesSignature = signatureOf(resolved.stages);
  const safeTickMs =
    typeof tickMs === 'number' && Number.isFinite(tickMs) && tickMs > 0 ? tickMs : 200;

  const [state, dispatch] = useReducer(timerReducer, resolved.stages, createTimerState);
  const [now, setNow] = useState(() => Date.now());

  const signatureRef = useRef(stagesSignature);
  const invalidLoggedRef = useRef(false);
  const callbacksRef = useRef({ onStageStart, onStageExpire, onFinish });
  const autoAdvanceRef = useRef(autoAdvance);
  const stateRef = useRef(state);
  const notifiedStartedRef = useRef(new Set());
  const previousStatusRef = useRef(state.status);
  const expiredAdvanceHandledRef = useRef(false);

  // Keep refs current. This effect is declared first so later effects in the
  // same commit read the latest callbacks / options / state snapshot.
  useEffect(() => {
    callbacksRef.current = { onStageStart, onStageExpire, onFinish };
    autoAdvanceRef.current = autoAdvance;
    stateRef.current = state;
  });

  // Reload only when the stage content signature genuinely changes, and
  // report an invalid list once per invalid episode (not on every render).
  useEffect(() => {
    if (resolved.error) {
      if (!invalidLoggedRef.current) {
        invalidLoggedRef.current = true;
        console.error(
          'useAuditionTimer: invalid stages supplied; falling back to SALES_TWO_TAKE_STAGES.',
          resolved.error,
        );
      }
    } else {
      invalidLoggedRef.current = false;
    }
    if (signatureRef.current !== stagesSignature) {
      signatureRef.current = stagesSignature;
      dispatch({ type: 'load', stages: resolved.stages });
    }
  });

  // Interval exists only while running. It only prompts a re-render and an
  // expiry check; all maths is deadline/Date.now() based, so a throttled
  // background tab is still correct when it returns.
  useEffect(() => {
    if (state.status !== 'running') return undefined;
    const check = () => {
      const at = Date.now();
      setNow(at);
      dispatch({ type: 'tick', now: at });
    };
    check();
    const id = setInterval(check, safeTickMs);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [state.status, state.deadline, safeTickMs]);

  // Event notifications. Never fired from the reducer. Refs make each event
  // fire exactly once even when React.StrictMode double-invokes effects:
  // the first invocation records the event before invoking the callback.
  useEffect(() => {
    if (state.started.length === 0) {
      notifiedStartedRef.current.clear();
    } else {
      state.started.forEach((stageId) => {
        if (notifiedStartedRef.current.has(stageId)) return;
        notifiedStartedRef.current.add(stageId);
        const index = state.stages.findIndex((stage) => stage.id === stageId);
        if (index >= 0 && callbacksRef.current.onStageStart) {
          callbacksRef.current.onStageStart(state.stages[index], index);
        }
      });
    }

    const previousStatus = previousStatusRef.current;
    const status = state.status;
    const enteredExpired = status === 'expired' && previousStatus !== 'expired';
    const enteredFinished = status === 'finished' && previousStatus !== 'finished';
    if (previousStatus !== status) {
      previousStatusRef.current = status;
    }

    if (enteredExpired && callbacksRef.current.onStageExpire) {
      callbacksRef.current.onStageExpire(state.stages[state.index], state.index);
    }
    if (enteredFinished && callbacksRef.current.onFinish) {
      callbacksRef.current.onFinish();
    }

    if (status !== 'expired') {
      expiredAdvanceHandledRef.current = false;
    } else if (autoAdvanceRef.current && !expiredAdvanceHandledRef.current) {
      expiredAdvanceHandledRef.current = true;
      dispatch({ type: 'next', now: Date.now() });
    }
  });

  const play = useCallback(() => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'play', now: at });
  }, []);

  const pause = useCallback(() => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'pause', now: at });
  }, []);

  const toggle = useCallback(() => {
    const at = Date.now();
    setNow(at);
    if (stateRef.current.status === 'running') {
      dispatch({ type: 'pause', now: at });
    } else {
      dispatch({ type: 'play', now: at });
    }
  }, []);

  const next = useCallback(() => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'next', now: at });
  }, []);

  const prev = useCallback(() => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'prev', now: at });
  }, []);

  const goTo = useCallback((index) => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'goTo', index, now: at });
  }, []);

  const restartStage = useCallback(() => {
    const at = Date.now();
    setNow(at);
    dispatch({ type: 'restartStage', now: at });
  }, []);

  const reset = useCallback(() => {
    setNow(Date.now());
    dispatch({ type: 'reset' });
  }, []);

  const view = selectTimer(state, now);

  return {
    ...view,
    stages: state.stages,
    play,
    pause,
    toggle,
    reset,
    restartStage,
    next,
    prev,
    goTo,
  };
}

export default useAuditionTimer;
