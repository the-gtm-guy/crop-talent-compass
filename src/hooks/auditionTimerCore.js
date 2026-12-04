// Pure audition stage-timer core. No imports, no I/O, no timers.
// All time-dependent reducer actions carry an explicit `now` in milliseconds.

export const SALES_TWO_TAKE_STAGES = Object.freeze([
  Object.freeze({ id: 'take1', label: 'Take 1 · mock call', seconds: 180 }),
  Object.freeze({ id: 'coaching', label: 'Coaching notes', seconds: 120 }),
  Object.freeze({ id: 'take2', label: 'Take 2 · same call', seconds: 180 }),
]);

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function normalizeStages(stages) {
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new TypeError('normalizeStages: stages must be a non-empty array.');
  }
  const seen = new Set();
  const clean = stages.map((stage, index) => {
    const id = stage && typeof stage === 'object' ? stage.id : undefined;
    if (typeof id !== 'string' || id.length === 0) {
      throw new RangeError(`normalizeStages: stage at index ${index} is missing a valid id.`);
    }
    if (seen.has(id)) {
      throw new RangeError(`normalizeStages: duplicate stage id "${id}".`);
    }
    seen.add(id);
    const seconds = stage.seconds;
    if (!isFiniteNumber(seconds) || seconds <= 0) {
      throw new RangeError(
        `normalizeStages: stage "${id}" must have seconds as a finite number > 0.`,
      );
    }
    return Object.freeze({ id, label: stage.label, seconds });
  });
  return Object.freeze(clean);
}

export function stagesFromSegments(segments) {
  if (!Array.isArray(segments)) {
    throw new TypeError('stagesFromSegments: segments must be an array.');
  }
  const mapped = segments.map((segment) => {
    const durationMinutes =
      segment && typeof segment === 'object' ? segment.durationMinutes : undefined;
    return {
      id: segment && typeof segment === 'object' ? segment.id : undefined,
      label: segment && typeof segment === 'object' ? segment.label : undefined,
      seconds: isFiniteNumber(durationMinutes) ? Math.round(durationMinutes * 60) : NaN,
    };
  });
  return normalizeStages(mapped);
}

export function createTimerState(stages) {
  const clean = normalizeStages(stages);
  return {
    stages: clean,
    index: 0,
    status: 'idle',
    remainingMs: clean[0].seconds * 1000,
    deadline: null,
    started: [],
  };
}

function durationMs(state, index) {
  return state.stages[index].seconds * 1000;
}

function addStarted(started, id) {
  return started.includes(id) ? started : [...started, id];
}

function statusWhenNotRunning(state) {
  return state.started.length > 0 ? 'paused' : 'idle';
}

function restartCurrentStage(state, now) {
  const full = durationMs(state, state.index);
  if (state.status === 'running') {
    return { ...state, remainingMs: full, deadline: now + full };
  }
  if (state.status === 'idle') {
    return { ...state, remainingMs: full, deadline: null };
  }
  return { ...state, status: 'paused', remainingMs: full, deadline: null };
}

export function timerReducer(state, action) {
  if (!state || !action || typeof action.type !== 'string') return state;

  switch (action.type) {
    case 'play': {
      if (state.status !== 'idle' && state.status !== 'paused') return state;
      const currentId = state.stages[state.index].id;
      return {
        ...state,
        status: 'running',
        deadline: action.now + state.remainingMs,
        started: addStarted(state.started, currentId),
      };
    }

    case 'pause': {
      if (state.status !== 'running') return state;
      return {
        ...state,
        status: 'paused',
        remainingMs: Math.max(0, state.deadline - action.now),
        deadline: null,
      };
    }

    case 'tick': {
      if (state.status !== 'running' || state.deadline === null) return state;
      if (action.now < state.deadline) return state;
      return { ...state, status: 'expired', remainingMs: 0, deadline: null };
    }

    case 'next': {
      if (state.status === 'finished') return state;
      const isLast = state.index >= state.stages.length - 1;
      if (isLast) {
        return { ...state, status: 'finished', remainingMs: 0, deadline: null };
      }
      const nextIndex = state.index + 1;
      const full = durationMs(state, nextIndex);
      if (state.status === 'running' || state.status === 'expired') {
        return {
          ...state,
          index: nextIndex,
          status: 'running',
          remainingMs: full,
          deadline: action.now + full,
          started: addStarted(state.started, state.stages[nextIndex].id),
        };
      }
      return {
        ...state,
        index: nextIndex,
        status: statusWhenNotRunning(state),
        remainingMs: full,
        deadline: null,
      };
    }

    case 'prev': {
      if (state.status === 'finished') {
        const lastIndex = state.stages.length - 1;
        return {
          ...state,
          index: lastIndex,
          status: 'paused',
          remainingMs: durationMs(state, lastIndex),
          deadline: null,
        };
      }
      // On the first stage this behaves exactly like restartStage:
      // a running timer keeps running from full, idle stays idle.
      if (state.index <= 0) {
        return restartCurrentStage(state, action.now);
      }
      const prevIndex = state.index - 1;
      return {
        ...state,
        index: prevIndex,
        status: statusWhenNotRunning(state),
        remainingMs: durationMs(state, prevIndex),
        deadline: null,
      };
    }

    case 'goTo': {
      if (
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= state.stages.length
      ) {
        return state;
      }
      return {
        ...state,
        index: action.index,
        status: statusWhenNotRunning(state),
        remainingMs: durationMs(state, action.index),
        deadline: null,
      };
    }

    case 'restartStage': {
      return restartCurrentStage(state, action.now);
    }

    case 'reset': {
      return createTimerState(state.stages);
    }

    case 'load': {
      return createTimerState(action.stages);
    }

    default:
      return state;
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundOne(value) {
  const rounded = Math.round(value * 10) / 10;
  return rounded === 0 ? 0 : rounded;
}

export function formatClock(ms) {
  if (!isFiniteNumber(ms) || ms <= 0) return '0:00';
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function selectTimer(state, now) {
  const stages = state.stages;
  const stageIndex = state.index;
  const stage = stages[stageIndex];
  const stageCount = stages.length;
  const isLastStage = stageIndex >= stageCount - 1;
  const status = state.status;
  const isRunning = status === 'running';
  const isExpired = status === 'expired';
  const isFinished = status === 'finished';

  if (!stage) {
    return {
      stage,
      stageIndex,
      stageCount,
      isLastStage,
      status,
      isRunning,
      isExpired,
      isFinished,
      durationMs: 0,
      remainingMs: 0,
      elapsedMs: 0,
      clock: '0:00',
      stageProgress: isFinished ? 100 : 0,
      overallProgress: isFinished ? 100 : 0,
      startedStageIds: [...(state.started || [])],
    };
  }

  const duration = stage.seconds * 1000;

  let remainingMs;
  if (isFinished) {
    remainingMs = 0;
  } else if (isRunning && isFiniteNumber(state.deadline) && isFiniteNumber(now)) {
    remainingMs = clamp(state.deadline - now, 0, duration);
  } else {
    remainingMs = clamp(isFiniteNumber(state.remainingMs) ? state.remainingMs : duration, 0, duration);
  }

  const elapsedMs = clamp(duration - remainingMs, 0, duration);

  const stageProgress = isFinished
    ? 100
    : roundOne(duration > 0 ? (elapsedMs / duration) * 100 : 0);

  let overallProgress;
  if (isFinished) {
    overallProgress = 100;
  } else {
    const totalMs = stages.reduce((sum, item) => sum + item.seconds * 1000, 0);
    const beforeMs = stages
      .slice(0, stageIndex)
      .reduce((sum, item) => sum + item.seconds * 1000, 0);
    overallProgress = roundOne(totalMs > 0 ? ((beforeMs + elapsedMs) / totalMs) * 100 : 0);
  }

  return {
    stage,
    stageIndex,
    stageCount,
    isLastStage,
    status,
    isRunning,
    isExpired,
    isFinished,
    durationMs: duration,
    remainingMs,
    elapsedMs,
    clock: formatClock(remainingMs),
    stageProgress,
    overallProgress,
    startedStageIds: [...state.started],
  };
}
