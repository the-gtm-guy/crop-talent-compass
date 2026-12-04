import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SALES_TWO_TAKE_STAGES,
  stagesFromSegments,
  normalizeStages,
  createTimerState,
  timerReducer,
  selectTimer,
  formatClock,
} from '../src/hooks/auditionTimerCore.js';

const STAGES = [
  { id: 'a', label: 'Stage A', seconds: 60 },
  { id: 'b', label: 'Stage B', seconds: 120 },
  { id: 'c', label: 'Stage C', seconds: 30 },
];
const fresh = () => createTimerState(STAGES);
const playAt = (state, now) => timerReducer(state, { type: 'play', now });

test('SALES_TWO_TAKE_STAGES is the frozen two-take sales sequence', () => {
  assert.deepEqual(
    SALES_TWO_TAKE_STAGES.map((s) => [s.id, s.label, s.seconds]),
    [
      ['take1', 'Take 1 · mock call', 180],
      ['coaching', 'Coaching notes', 120],
      ['take2', 'Take 2 · same call', 180],
    ],
  );
  assert.ok(Object.isFrozen(SALES_TWO_TAKE_STAGES));
  assert.ok(SALES_TWO_TAKE_STAGES.every((s) => Object.isFrozen(s)));
});

test('createTimerState starts idle on stage 0 with full time', () => {
  const s = fresh();
  assert.equal(s.index, 0);
  assert.equal(s.status, 'idle');
  assert.equal(s.remainingMs, 60000);
  assert.equal(s.deadline, null);
  assert.deepEqual(s.started, []);
  assert.ok(Object.isFrozen(s.stages));
});

test('play from idle runs with deadline = now + remaining and records start', () => {
  const s = playAt(fresh(), 1000);
  assert.equal(s.status, 'running');
  assert.equal(s.deadline, 61000);
  assert.equal(s.remainingMs, 60000);
  assert.deepEqual(s.started, ['a']);
});

test('pause keeps remaining time exact', () => {
  let s = playAt(fresh(), 1000);
  s = timerReducer(s, { type: 'pause', now: 21500 });
  assert.equal(s.status, 'paused');
  assert.equal(s.remainingMs, 39500);
  assert.equal(s.deadline, null);
});

test('resume after pause keeps remaining time exact', () => {
  let s = playAt(fresh(), 1000);
  s = timerReducer(s, { type: 'pause', now: 21500 });
  s = timerReducer(s, { type: 'play', now: 90000 });
  assert.equal(s.status, 'running');
  assert.equal(s.deadline, 129500);
  assert.equal(selectTimer(s, 90000).remainingMs, 39500);
  assert.equal(selectTimer(s, 100000).remainingMs, 29500);
});

test('double play returns the same object', () => {
  const s = playAt(fresh(), 0);
  assert.equal(timerReducer(s, { type: 'play', now: 5000 }), s);
});

test('pause when paused or idle returns the same object', () => {
  const idle = fresh();
  assert.equal(timerReducer(idle, { type: 'pause', now: 1 }), idle);
  const paused = timerReducer(playAt(fresh(), 0), { type: 'pause', now: 100 });
  assert.equal(timerReducer(paused, { type: 'pause', now: 200 }), paused);
});

test('play from expired or finished is a no-op (same object)', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'tick', now: 60000 });
  assert.equal(s.status, 'expired');
  assert.equal(timerReducer(s, { type: 'play', now: 61000 }), s);
  const done = timerReducer(playAt(fresh(), 0), { type: 'goTo', index: 2, now: 0 });
  const finished = timerReducer(
    timerReducer(done, { type: 'play', now: 0 }),
    { type: 'next', now: 0 },
  );
  assert.equal(finished.status, 'finished');
  assert.equal(timerReducer(finished, { type: 'play', now: 1 }), finished);
});

test('tick before the deadline returns the same object', () => {
  const s = playAt(fresh(), 1000);
  assert.equal(timerReducer(s, { type: 'tick', now: 60999 }), s);
});

test('tick at the deadline expires in place', () => {
  const s = timerReducer(playAt(fresh(), 1000), { type: 'tick', now: 61000 });
  assert.equal(s.status, 'expired');
  assert.equal(s.remainingMs, 0);
  assert.equal(s.deadline, null);
});

test('expiry never advances the stage by itself', () => {
  const s = timerReducer(playAt(fresh(), 0), { type: 'tick', now: 999999 });
  assert.equal(s.status, 'expired');
  assert.equal(s.index, 0);
  assert.deepEqual(s.started, ['a']);
  assert.equal(timerReducer(s, { type: 'tick', now: 1000000 }), s);
});

test('next while running starts the next stage running immediately', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'next', now: 10000 });
  assert.equal(s.index, 1);
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 120000);
  assert.equal(s.deadline, 130000);
  assert.deepEqual(s.started, ['a', 'b']);
});

test('next while expired starts the next stage running immediately', () => {
  let s = timerReducer(playAt(fresh(), 0), { type: 'tick', now: 60000 });
  s = timerReducer(s, { type: 'next', now: 70000 });
  assert.equal(s.index, 1);
  assert.equal(s.status, 'running');
  assert.equal(s.deadline, 190000);
  assert.deepEqual(s.started, ['a', 'b']);
});

test('next while paused moves to a paused full stage', () => {
  let s = timerReducer(playAt(fresh(), 0), { type: 'pause', now: 5000 });
  s = timerReducer(s, { type: 'next', now: 6000 });
  assert.equal(s.index, 1);
  assert.equal(s.status, 'paused');
  assert.equal(s.remainingMs, 120000);
  assert.equal(s.deadline, null);
  assert.deepEqual(s.started, ['a']);
});

test('next while idle moves to an idle full stage with nothing started', () => {
  const s = timerReducer(fresh(), { type: 'next', now: 0 });
  assert.equal(s.index, 1);
  assert.equal(s.status, 'idle');
  assert.equal(s.remainingMs, 120000);
  assert.deepEqual(s.started, []);
});

test('next on the last stage finishes; next from finished is a no-op', () => {
  let s = timerReducer(fresh(), { type: 'goTo', index: 2, now: 0 });
  s = timerReducer(s, { type: 'next', now: 100 });
  assert.equal(s.status, 'finished');
  assert.equal(s.index, 2);
  assert.equal(s.remainingMs, 0);
  assert.equal(s.deadline, null);
  assert.equal(timerReducer(s, { type: 'next', now: 200 }), s);
});

test('prev from the middle returns paused with full time', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'next', now: 1000 });
  s = timerReducer(s, { type: 'prev', now: 2000 });
  assert.equal(s.index, 0);
  assert.equal(s.status, 'paused');
  assert.equal(s.remainingMs, 60000);
  assert.equal(s.deadline, null);
});

test('prev from the first stage behaves like restartStage', () => {
  // Paused: rewinds to full, stays paused.
  const paused = timerReducer(playAt(fresh(), 0), { type: 'pause', now: 10000 });
  const rewoundPaused = timerReducer(paused, { type: 'prev', now: 20000 });
  assert.equal(rewoundPaused.index, 0);
  assert.equal(rewoundPaused.status, 'paused');
  assert.equal(rewoundPaused.remainingMs, 60000);
  // Idle: stays idle at full.
  const rewoundIdle = timerReducer(fresh(), { type: 'prev', now: 0 });
  assert.equal(rewoundIdle.status, 'idle');
  assert.equal(rewoundIdle.remainingMs, 60000);
  // Running: like restartStage, it keeps running from full.
  const running = timerReducer(playAt(fresh(), 0), { type: 'prev', now: 10000 });
  assert.equal(running.status, 'running');
  assert.equal(running.remainingMs, 60000);
  assert.equal(running.deadline, 70000);
});

test('prev from finished returns to the last stage, paused and full', () => {
  let s = timerReducer(fresh(), { type: 'goTo', index: 2, now: 0 });
  s = timerReducer(s, { type: 'next', now: 0 });
  assert.equal(s.status, 'finished');
  const back = timerReducer(s, { type: 'prev', now: 5000 });
  assert.equal(back.index, 2);
  assert.equal(back.status, 'paused');
  assert.equal(back.remainingMs, 30000);
  assert.equal(back.deadline, null);
});

test('goTo a valid index jumps paused (or idle) with full time', () => {
  const idleJump = timerReducer(fresh(), { type: 'goTo', index: 1, now: 0 });
  assert.equal(idleJump.index, 1);
  assert.equal(idleJump.status, 'idle');
  assert.equal(idleJump.remainingMs, 120000);
  const running = playAt(fresh(), 0);
  const pausedJump = timerReducer(running, { type: 'goTo', index: 2, now: 5000 });
  assert.equal(pausedJump.index, 2);
  assert.equal(pausedJump.status, 'paused');
  assert.equal(pausedJump.remainingMs, 30000);
  assert.equal(pausedJump.deadline, null);
});

test('goTo an invalid index is a no-op (same object)', () => {
  const s = fresh();
  for (const index of [-1, 3, 1.5, NaN, '1', undefined, null]) {
    assert.equal(timerReducer(s, { type: 'goTo', index, now: 0 }), s, String(index));
  }
});

test('restartStage while running keeps running from full', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'restartStage', now: 45000 });
  assert.equal(s.status, 'running');
  assert.equal(s.remainingMs, 60000);
  assert.equal(s.deadline, 105000);
});

test('restartStage while paused, expired or idle', () => {
  const paused = timerReducer(playAt(fresh(), 0), { type: 'pause', now: 45000 });
  const restartedPaused = timerReducer(paused, { type: 'restartStage', now: 50000 });
  assert.equal(restartedPaused.status, 'paused');
  assert.equal(restartedPaused.remainingMs, 60000);
  assert.equal(restartedPaused.deadline, null);

  const expired = timerReducer(playAt(fresh(), 0), { type: 'tick', now: 60000 });
  const restartedExpired = timerReducer(expired, { type: 'restartStage', now: 61000 });
  assert.equal(restartedExpired.status, 'paused');
  assert.equal(restartedExpired.remainingMs, 60000);

  const idleRestart = timerReducer(fresh(), { type: 'restartStage', now: 0 });
  assert.equal(idleRestart.status, 'idle');
  assert.equal(idleRestart.remainingMs, 60000);
});

test('reset returns the whole sequence to idle stage 0', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'next', now: 1000 });
  const reset = timerReducer(s, { type: 'reset' });
  assert.equal(reset.index, 0);
  assert.equal(reset.status, 'idle');
  assert.equal(reset.remainingMs, 60000);
  assert.equal(reset.deadline, null);
  assert.deepEqual(reset.started, []);
});

test('load replaces the stage list with a fresh idle state', () => {
  let s = playAt(fresh(), 0);
  s = timerReducer(s, {
    type: 'load',
    stages: [{ id: 'x', label: 'Only stage', seconds: 45 }],
  });
  assert.equal(s.index, 0);
  assert.equal(s.status, 'idle');
  assert.equal(s.remainingMs, 45000);
  assert.deepEqual(s.started, []);
  assert.deepEqual(s.stages.map((x) => x.id), ['x']);
});

test('unknown actions return the same object', () => {
  const s = fresh();
  assert.equal(timerReducer(s, { type: 'nope', now: 0 }), s);
  assert.equal(timerReducer(s, {}), s);
  assert.equal(timerReducer(s, null), s);
});

test('started has no duplicates and keeps order', () => {
  let s = playAt(fresh(), 0); // start a
  s = timerReducer(s, { type: 'pause', now: 1000 });
  s = timerReducer(s, { type: 'play', now: 2000 }); // resume a: no duplicate
  s = timerReducer(s, { type: 'next', now: 3000 }); // running -> start b
  s = timerReducer(s, { type: 'pause', now: 4000 });
  s = timerReducer(s, { type: 'prev', now: 5000 }); // back to a, paused: no add
  s = timerReducer(s, { type: 'next', now: 6000 }); // to b, paused: no add
  s = timerReducer(s, { type: 'play', now: 7000 }); // resume b: no duplicate
  assert.deepEqual(s.started, ['a', 'b']);
  assert.deepEqual(selectTimer(s, 7000).startedStageIds, ['a', 'b']);
});

test('stageProgress and overallProgress at the start', () => {
  const v = selectTimer(fresh(), 0);
  assert.equal(v.stageProgress, 0);
  assert.equal(v.overallProgress, 0);
  assert.equal(v.elapsedMs, 0);
  assert.equal(v.clock, '1:00');
  assert.equal(v.stage.id, 'a');
  assert.equal(v.stageCount, 3);
  assert.equal(v.isLastStage, false);
});

test('stageProgress and overallProgress mid-stage', () => {
  // Stage A is 60s of 210s total. 30s in: stage 50%, overall 14.3%.
  let s = playAt(fresh(), 0);
  const v = selectTimer(s, 30000);
  assert.equal(v.remainingMs, 30000);
  assert.equal(v.elapsedMs, 30000);
  assert.equal(v.stageProgress, 50);
  assert.equal(v.overallProgress, 14.3);
  assert.equal(v.clock, '0:30');
  // A paused stage reports the same progress independent of `now`.
  s = timerReducer(s, { type: 'pause', now: 30000 });
  assert.equal(selectTimer(s, 999999).stageProgress, 50);
});

test('stageProgress and overallProgress across stages', () => {
  // Move to stage B (120s) and run 60s: stage 50%;
  // overall = (60 completed + 60 elapsed) / 210 = 57.1%.
  let s = playAt(fresh(), 0);
  s = timerReducer(s, { type: 'next', now: 0 });
  const v = selectTimer(s, 60000);
  assert.equal(v.stage.id, 'b');
  assert.equal(v.stageProgress, 50);
  assert.equal(v.overallProgress, 57.1);
  // Expired current stage counts in full for overall progress.
  const expired = timerReducer(s, { type: 'tick', now: 120000 });
  const ev = selectTimer(expired, 120000);
  assert.equal(ev.stageProgress, 100);
  assert.equal(ev.overallProgress, 85.7);
  assert.equal(ev.isExpired, true);
});

test('a finished timer reports 100 for both progresses', () => {
  let s = timerReducer(fresh(), { type: 'goTo', index: 2, now: 0 });
  s = timerReducer(s, { type: 'next', now: 0 });
  const v = selectTimer(s, 123456);
  assert.equal(v.isFinished, true);
  assert.equal(v.stageProgress, 100);
  assert.equal(v.overallProgress, 100);
  assert.equal(v.remainingMs, 0);
  assert.equal(v.clock, '0:00');
});

test('selectTimer clamps a running stage past its deadline to zero', () => {
  const s = playAt(fresh(), 0);
  const v = selectTimer(s, 999999);
  assert.equal(v.remainingMs, 0);
  assert.equal(v.elapsedMs, 60000);
  assert.equal(v.stageProgress, 100);
  assert.equal(v.isRunning, true); // still running until tick is dispatched
});

test('stagesFromSegments converts fractional minutes to seconds', () => {
  const stages = stagesFromSegments([
    { id: 's1', label: 'Two and a half', durationMinutes: 2.5 },
    { id: 's2', label: 'Ninety seconds', durationMinutes: 1.5 },
    { id: 's3', label: 'Three', durationMinutes: 3 },
  ]);
  assert.deepEqual(
    stages.map((s) => [s.id, s.seconds]),
    [
      ['s1', 150],
      ['s2', 90],
      ['s3', 180],
    ],
  );
  assert.ok(Object.isFrozen(stages));
  const state = createTimerState(stages);
  assert.equal(state.remainingMs, 150000);
});

test('formatClock rounds up and never zero-pads minutes', () => {
  assert.equal(formatClock(179999), '3:00');
  assert.equal(formatClock(180000), '3:00');
  assert.equal(formatClock(179000), '2:59');
  assert.equal(formatClock(61000), '1:01');
  assert.equal(formatClock(60001), '1:01');
  assert.equal(formatClock(60000), '1:00');
  assert.equal(formatClock(59999), '1:00');
  assert.equal(formatClock(1000), '0:01');
  assert.equal(formatClock(1), '0:01');
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(-1), '0:00');
  assert.equal(formatClock(NaN), '0:00');
  assert.equal(formatClock(600000), '10:00');
});

test('normalizeStages returns a frozen validated copy', () => {
  const input = [{ id: 'a', label: 'A', seconds: 10 }];
  const clean = normalizeStages(input);
  assert.notEqual(clean, input);
  assert.notEqual(clean[0], input[0]);
  assert.deepEqual(clean, input);
  assert.ok(Object.isFrozen(clean));
  assert.ok(Object.isFrozen(clean[0]));
  input[0].seconds = 99; // mutating the input does not affect the copy
  assert.equal(clean[0].seconds, 10);
});

test('normalizeStages throws TypeError for a non-array or empty array', () => {
  assert.throws(() => normalizeStages(undefined), TypeError);
  assert.throws(() => normalizeStages(null), TypeError);
  assert.throws(() => normalizeStages('a'), TypeError);
  assert.throws(() => normalizeStages({}), TypeError);
  assert.throws(() => normalizeStages([]), TypeError);
  assert.throws(() => createTimerState([]), TypeError);
  assert.throws(() => stagesFromSegments('nope'), TypeError);
});

test('normalizeStages throws RangeError for missing or duplicate ids', () => {
  assert.throws(() => normalizeStages([{ label: 'A', seconds: 10 }]), RangeError);
  assert.throws(() => normalizeStages([{ id: '', label: 'A', seconds: 10 }]), RangeError);
  assert.throws(() => normalizeStages([{ id: 7, label: 'A', seconds: 10 }]), RangeError);
  assert.throws(() => normalizeStages([null]), RangeError);
  assert.throws(
    () =>
      normalizeStages([
        { id: 'a', label: 'A', seconds: 10 },
        { id: 'a', label: 'Again', seconds: 5 },
      ]),
    RangeError,
  );
});

test('normalizeStages throws RangeError for seconds that is not a finite number > 0', () => {
  for (const seconds of [0, -5, NaN, Infinity, -Infinity, '60', undefined, null]) {
    assert.throws(
      () => normalizeStages([{ id: 'a', label: 'A', seconds }]),
      RangeError,
      String(seconds),
    );
  }
  assert.throws(
    () => stagesFromSegments([{ id: 'a', label: 'A', durationMinutes: 0 }]),
    RangeError,
  );
});
