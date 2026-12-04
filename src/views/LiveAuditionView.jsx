import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardList,
  Eye,
  FileText,
  Flag,
  LockKeyhole,
  Mic,
  Pause,
  Play,
  ShieldAlert,
  SkipForward,
  Square,
  Timer,
} from 'lucide-react';
import { AUDITION_KITS, TRACK_ORDER, TRACKS } from '../data/cropData.js';
import { useAssessment } from '../context/AssessmentContext.jsx';
import { applyDelta, deltaBinding, emptyTrackAudition, hasAuditionWork } from '../context/draft.js';
import { auditionMode, buildReview, syncBlocker } from '../utils/auditionSession.js';
import { DIMENSION_SHORT, SETTING_LABELS, TRACK_NAMES, TRACK_SHORT } from '../utils/labels.js';
import { useAuditionTimer, stagesFromSegments } from '../hooks/useAuditionTimer.js';
import MiniMarkdown from '../components/MiniMarkdown.jsx';
import { Button, Card, Kicker, Pill, Segmented, Toast, cx, useToast } from '../components/ui.jsx';

const TAB_LABELS = { sales: 'Sales', cs: 'Customer Success', counseling: 'Counseling/Peer Support', trades: 'Skilled Trades/Trucking' };
// Only tracks that have a published audition kit get a tab.
const AUDITION_TRACKS = TRACK_ORDER.filter((id) => AUDITION_KITS[id]);
const tabLabel = (id) => TAB_LABELS[id] ?? TRACK_SHORT[id];
const BANK_TITLES = {
  sales: 'Objection Bank',
  cs: 'Push-Back Bank',
  counseling: 'Boundary and Safety Moments',
  trades: 'Foreman Lines and Cues',
};
const BASELINE_OPTIONS = [
  { value: 'none', label: 'Not there', tone: 'quiet' },
  { value: 'partly', label: 'Partly', tone: 'quiet' },
  { value: 'there', label: 'Already there', tone: 'quiet' },
];
const TAKE2_OPTIONS = [
  { value: 'none', label: 'Not heard', tone: 'amber' },
  { value: 'faded', label: 'Heard once, then faded', tone: 'amber' },
  { value: 'held', label: 'Inside 30 s and held', tone: 'signal' },
];
const MARK_OPTIONS = [1, 3, 5].map((n) => ({ value: n, label: String(n), tone: 'quiet' }));
const SCENARIO_LABELS = {
  customer: 'Customer',
  product: 'Product',
  problem: 'Problem',
  whatTheyAlreadyTried: 'Already tried',
  peer: 'Peer',
  situation: 'Situation',
  whatTheyWant: 'What they want from the fellow',
};
const WHO = { recruiter: 'Recruiter only', candidate: 'Hand to the fellow', both: 'Fellow and recruiter' };

const minutesLabel = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return s ? `${m}:${String(s).padStart(2, '0')}` : `${m}:00`;
};
const elapsedLabel = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};
const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
// Some kit lines already carry their own quotation marks; show those as written.
const quoted = (line) => (/^["“]/.test(line) ? line : `“${line}”`);
// Kit prose sometimes names an engine key (take2Jump); show the check's plain label instead.
const plain = (text, track) =>
  Object.entries(TRACKS[track].flags).reduce(
    (out, [id, flag]) => out.replace(new RegExp(`\\b${id}\\b`, 'g'), `the ${flag.label} check`),
    String(text),
  );

const skippedSegments = (kit, setting) => (setting === 'preReleaseVisit' ? kit.deliveryModes.preReleaseVisit.skipSegments : []);
function stagesFor(kit, setting) {
  const skip = skippedSegments(kit, setting);
  return stagesFromSegments(kit.audition.segments.filter((s) => !skip.includes(s.id)));
}

/** Role-play cues, with the "what good looks like" guidance attached where the kit provides it. */
function buildBank(kit) {
  const ts = kit.audition.trackSpecific;
  const byLine = new Map((ts.objections ?? []).map((o) => [o.line, o.whatGoodLooksLike]));
  if (kit.trackId === 'sales') byLine.set('Please don’t contact me again. Thanks.', 'Thank Dee, end the call and record no follow-up.');
  const byCue = new Map([...(ts.boundaryMoments ?? []), ...(ts.escalationTriggers ?? [])].map((m) => [m.cueId, m.correctMove]));
  const cues = kit.audition.roleplay.cues.map((c) => ({ ...c, good: byCue.get(c.id) ?? byLine.get(c.line) ?? null }));
  const headline = cues.filter((c) => c.good);
  return headline.length ? { headline, other: cues.filter((c) => !c.good) } : { headline: cues, other: [] };
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */
function Fold({ title, tag, children, defaultOpen = false, tone = 'plain', testId }) {
  return (
    <details
      open={defaultOpen || undefined}
      data-testid={testId}
      className={cx('group rounded-lg border bg-white', tone === 'amber' ? 'border-amber-300' : 'border-rule')}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">{title}</span>
        <span className="flex shrink-0 items-center gap-2">
          {tag}
          <ChevronDown size={16} className="transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
        </span>
      </summary>
      <div className="border-t border-rule px-3 py-2.5 text-sm text-slate-700">{children}</div>
    </details>
  );
}

function Bullets({ items, className }) {
  return (
    <ul className={cx('list-disc space-y-1 pl-5', className)}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

function TrackTabs({ track, setTrack, audition }) {
  const refs = useRef({});
  const onKey = (e) => {
    const i = AUDITION_TRACKS.indexOf(track);
    const next =
      e.key === 'ArrowRight'
        ? (i + 1) % AUDITION_TRACKS.length
        : e.key === 'ArrowLeft'
          ? (i + AUDITION_TRACKS.length - 1) % AUDITION_TRACKS.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? AUDITION_TRACKS.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setTrack(AUDITION_TRACKS[next]);
    refs.current[AUDITION_TRACKS[next]]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Audition track"
      className="flex flex-wrap gap-1.5 border-b border-rule pb-2"
      onKeyDown={onKey}
      data-testid="track-tabs"
    >
      {AUDITION_TRACKS.map((t) => {
        const selected = t === track;
        const d = audition[t];
        return (
          <button
            key={t}
            ref={(el) => {
              refs.current[t] = el;
            }}
            type="button"
            role="tab"
            id={`audition-tab-${t}`}
            aria-selected={selected}
            aria-controls="audition-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => setTrack(t)}
            className={cx(
              'inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold',
              selected ? 'border-ink bg-ink text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500',
            )}
          >
            {tabLabel(t)}
            {d?.synced ? (
              <Check size={14} aria-label="synced to scorer" />
            ) : hasAuditionWork(d) ? (
              <span
                className={cx('h-1.5 w-1.5 rounded-full', selected ? 'bg-white' : 'bg-amber')}
                aria-label="boxes ticked, not synced"
                role="img"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Left: stage timer                                                   */
/* ------------------------------------------------------------------ */
function StageTimer({ timer, kit, segmentsRun, onToggleRun, onPlay, onNext }) {
  const segment = kit.audition.segments.find((s) => s.id === timer.stage.id);
  const statusText = {
    idle: 'Ready',
    running: 'Running',
    paused: 'Paused',
    expired: 'Time. Wrap up, then press Next stage.',
    finished: 'Audition complete',
  }[timer.status];
  const percent = Math.round(timer.stageProgress);
  return (
    <div className="space-y-3">
      {/* The clock stays in view while the recruiter scrolls the script and the boxes. */}
      <div
        data-testid="stage-timer"
        className={cx(
          'sticky top-2 z-20 rounded-xl border-2 bg-paper p-3 shadow-sm sm:p-4',
          timer.isExpired ? 'border-amber' : 'border-ink',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Kicker icon={Timer}>
              Stage {timer.stageIndex + 1} of {timer.stageCount}
            </Kicker>
            <p className="truncate text-sm font-bold text-ink" data-testid="stage-label">
              {timer.stage.label}
            </p>
          </div>
          <p
            className={cx('font-display text-5xl leading-none tabular-nums sm:text-6xl', timer.isExpired ? 'text-amber-900' : 'text-ink')}
            data-testid="clock"
            role="timer"
            aria-label={`${timer.clock} left in ${timer.stage.label}`}
          >
            {timer.clock}
          </p>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-label="Stage progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div
              className={cx(
                'h-full rounded-full transition-[width] duration-200 ease-linear motion-reduce:transition-none',
                timer.isExpired ? 'bg-amber' : 'bg-ink',
              )}
              style={{ width: `${timer.stageProgress}%` }}
            />
          </div>
          <span className="w-9 text-right text-[0.7rem] tabular-nums text-slate-500" data-testid="stage-percent">
            {percent}%
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600" aria-live="polite" data-testid="timer-status">
          {statusText}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {timer.isRunning ? (
            <Button variant="primary" className="flex-1" onClick={timer.pause} data-testid="timer-pause">
              <Pause size={16} aria-hidden="true" /> Pause
            </Button>
          ) : (
            <Button
              variant="primary"
              className="flex-1"
              onClick={onPlay}
              disabled={timer.isExpired || timer.isFinished}
              data-testid="timer-play"
            >
              <Play size={16} aria-hidden="true" /> {timer.status === 'paused' ? 'Resume' : 'Play'}
            </Button>
          )}
          <Button className="flex-1" onClick={onNext} disabled={timer.isFinished} data-testid="timer-next">
            <SkipForward size={16} aria-hidden="true" /> {timer.isLastStage ? 'Finish' : 'Next stage'}
          </Button>
          <Button onClick={timer.reset} data-testid="timer-reset">
            <Square size={14} aria-hidden="true" /> Reset
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between gap-2">
          <Kicker icon={ClipboardList}>Run of show · {kit.audition.totalMinutes} minutes</Kicker>
          <span className="text-[0.7rem] tabular-nums text-slate-500">Audition {Math.round(timer.overallProgress)}%</span>
        </div>
        <ol className="mt-2 space-y-1" data-testid="stage-list">
          {timer.stages.map((stage, i) => {
            const current = i === timer.stageIndex && !timer.isFinished;
            const ran = segmentsRun.includes(stage.id);
            return (
              <li
                key={stage.id}
                className={cx(
                  'flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm',
                  current ? 'border-ink bg-slate-100' : 'border-transparent',
                )}
              >
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  onClick={() => timer.goTo(i)}
                  aria-current={current ? 'step' : undefined}
                >
                  <span
                    className={cx(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.65rem] font-bold',
                      current ? 'bg-ink text-white' : 'bg-slate-200 text-slate-700',
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink">{stage.label}</span>
                  <span className="shrink-0 text-xs tabular-nums text-slate-500">{minutesLabel(stage.seconds)}</span>
                </button>
                <label
                  className="flex shrink-0 cursor-pointer items-center gap-1 text-[0.7rem] text-slate-600"
                  title="Check only after completing the exercise. Leave skipped or cut-short stages unchecked."
                >
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 accent-emerald-700"
                    checked={ran}
                    onChange={() => onToggleRun(stage.id)}
                    data-testid={`ran-${stage.id}`}
                  />
                  Ran
                </label>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-[0.72rem] text-slate-500">
          Mark each exercise complete only after it was done. The timer never marks work complete.
        </p>
      </Card>

      {segment && !timer.isFinished && (
        <Card className="p-4" data-testid="stage-script">
          <Kicker icon={Mic}>Stage script · {segment.clock}</Kicker>
          <h3 className="mt-1 font-display text-lg leading-snug text-ink">{segment.label}</h3>
          <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Say</p>
          <div className="mt-1 space-y-1.5">
            {segment.recruiterSays.map((line, i) => (
              <p key={i} className="rounded-md border-l-4 border-ink bg-slate-50 px-3 py-1.5 text-sm text-ink">
                {quoted(line)}
              </p>
            ))}
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">Do</p>
          <Bullets className="mt-1 text-sm text-slate-700" items={segment.recruiterDoes} />
          <p className="mt-3 text-sm text-slate-700">
            <strong className="font-semibold text-ink">The fellow: </strong>
            {segment.candidateTask}
          </p>
        </Card>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Left: product brief / scenario                                      */
/* ------------------------------------------------------------------ */
function ScenarioCard({ kit, setting, briefOpen }) {
  const ts = kit.audition.trackSpecific;
  const rp = kit.audition.roleplay;
  const materials = kit.recruiterPrep.materials;
  const brief = materials.find((m) => m.id === ts.productBriefMaterialId);
  const delivery = kit.deliveryModes[setting] ?? kit.deliveryModes.inPerson;
  return (
    <Card className="p-4" aria-labelledby="scenario-title" data-testid="scenario-card">
      <Kicker icon={FileText}>{brief ? 'Product brief and scenario' : 'Scenario'}</Kicker>
      <h3 id="scenario-title" className="mt-1 font-display text-lg leading-snug text-ink">
        {kit.audition.name}
      </h3>
      <p className="mt-1.5 text-sm text-slate-700">{kit.audition.overview}</p>

      <div className="mt-3 rounded-lg border border-rule bg-white p-3 text-sm">
        <p className="font-semibold text-ink">You play: {rp.characterName}</p>
        <p className="mt-1 text-slate-700">{rp.characterBrief}</p>
        <p className="mt-1 text-slate-600">
          <strong className="font-semibold">Tone: </strong>
          {rp.emotionalTone}
        </p>
      </div>

      {ts.scenario && (
        <dl className="mt-3 space-y-1.5 text-sm">
          {Object.entries(ts.scenario)
            .filter(([key]) => SCENARIO_LABELS[key])
            .map(([key, text]) => (
              <div key={key}>
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">{SCENARIO_LABELS[key]}</dt>
                <dd className="text-slate-700">{text}</dd>
              </div>
            ))}
        </dl>
      )}
      {ts.troubleshooting && <p className="mt-3 text-sm text-slate-700">{ts.troubleshooting.situation}</p>}
      {ts.boundary && (
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          <strong className="font-semibold">The line the fellow has to hold. </strong>
          {ts.boundary}
        </p>
      )}

      <div className="mt-3 space-y-2">
        {brief && (
          <Fold title={brief.title} tag={<Pill>{WHO[brief.forWhom]}</Pill>} defaultOpen={briefOpen} testId="product-brief">
            <MiniMarkdown source={brief.content} />
          </Fold>
        )}
        {ts.scenario?.hiddenFacts && (
          <Fold title="Hidden facts: reveal only when asked" tag={<Pill tone="amber">Recruiter only</Pill>}>
            <Bullets items={ts.scenario.hiddenFacts} />
          </Fold>
        )}
        {ts.followUpEmail && (
          <Fold title={`Follow-up email task · ${ts.followUpEmail.minutes} minutes`}>
            <p>{ts.followUpEmail.prompt}</p>
            <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Must include</p>
            <Bullets className="mt-1" items={ts.followUpEmail.mustInclude} />
          </Fold>
        )}
        {ts.measurementTasks && (
          <Fold title="Measurement tasks and answer key" tag={<Pill tone="amber">Recruiter only</Pill>}>
            <ul className="space-y-2">
              {ts.measurementTasks.map((m) => (
                <li key={m.id}>
                  <p className="font-semibold text-ink">{m.task}</p>
                  <p>
                    <strong className="font-semibold">Answer: </strong>
                    {m.answer}
                  </p>
                  <p className="text-slate-600">{m.toleranceOrPass}</p>
                </li>
              ))}
            </ul>
          </Fold>
        )}
        {ts.troubleshooting && (
          <Fold title="Safety scenario: what to do next" tag={<Pill tone="amber">Recruiter only</Pill>}>
            <ol className="list-decimal space-y-1 pl-5">
              {ts.troubleshooting.correctOrder.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </Fold>
        )}
        {ts.safetySteps && (
          <Fold title="Stop-and-ask situations and the right move">
            <ul className="space-y-2">
              {ts.safetySteps.map((s) => (
                <li key={s.id}>
                  <p className="font-semibold text-ink">{s.situation}</p>
                  <p>{s.correctMove}</p>
                </li>
              ))}
            </ul>
          </Fold>
        )}
        {ts.readinessCheck && (
          <Fold title="Readiness check: how to ask, what never to ask" tone="amber">
            <ul className="space-y-2.5">
              {ts.readinessCheck.map((r) => (
                <li key={r.id}>
                  <p className="font-semibold text-ink">{r.item}</p>
                  <p>
                    <strong className="font-semibold">Ask: </strong>
                    {r.howToAsk}
                  </p>
                  <p className="text-amber-900">
                    <strong className="font-semibold">Never ask: </strong>
                    {r.neverAsk}
                  </p>
                </li>
              ))}
            </ul>
          </Fold>
        )}
        <Fold title={`Printable materials (${materials.length})`} testId="materials">
          <div className="space-y-2">
            {materials.map((m) => (
              <Fold
                key={m.id}
                title={`${m.id} · ${m.title}`}
                tag={<Pill tone={m.forWhom === 'recruiter' ? 'amber' : 'quiet'}>{WHO[m.forWhom]}</Pill>}
              >
                <MiniMarkdown source={m.content} />
              </Fold>
            ))}
          </div>
        </Fold>
        <Fold title={`Setup: ${SETTING_LABELS[setting]}`}>
          <p>{delivery.setup}</p>
          <Bullets className="mt-2" items={delivery.adaptations} />
          {delivery.note && <p className="mt-2 text-slate-600">{delivery.note}</p>}
        </Fold>
        <Fold title="How to open the session (read aloud)">
          <p>{kit.framingScript}</p>
        </Fold>
        <Fold title="Safety and dignity rules">
          <Bullets items={kit.audition.safetyAndDignity} />
        </Fold>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Left: clickable objection bank                                      */
/* ------------------------------------------------------------------ */
function BankItem({ cue, track, marks, onMark, onUndo }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={cx('rounded-lg border bg-white', marks.length ? 'border-emerald-300' : 'border-rule')}>
      <button
        type="button"
        data-testid={`cue-${cue.id}`}
        aria-expanded={open || marks.length > 0}
        className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left"
        onClick={() => {
          setOpen(true);
          onMark(cue.id);
        }}
      >
        <span
          className={cx(
            'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border',
            marks.length ? 'border-signal bg-signal text-white' : 'border-slate-400 text-transparent',
          )}
        >
          <Check size={12} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">{quoted(cue.line)}</span>
          <span className="mt-0.5 block text-xs text-slate-500">{cue.when}</span>
        </span>
      </button>
      {(open || marks.length > 0) && (
        <div className="space-y-1.5 border-t border-rule px-3 py-2.5 text-[0.82rem] leading-snug text-slate-700">
          {marks.length > 0 && (
            <p className="flex flex-wrap items-center gap-1.5">
              {marks.map((m, i) => (
                <Pill key={i} tone="signal">
                  Said · {m.stage} at {m.at}
                </Pill>
              ))}
              <button
                type="button"
                className="text-xs font-semibold text-slate-600 underline-offset-2 hover:underline"
                onClick={() => onUndo(cue.id)}
              >
                Undo
              </button>
            </p>
          )}
          <p>
            <strong className="font-semibold text-ink">Why this line: </strong>
            {plain(cue.purpose, track)}
          </p>
          {cue.good && (
            <p>
              <strong className="font-semibold text-emerald-800">What good looks like: </strong>
              {cue.good}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function ObjectionBank({ kit, track, marks, onMark, onUndo }) {
  const bank = useMemo(() => buildBank(kit), [kit]);
  return (
    <Card className="p-4" aria-labelledby="bank-title" data-testid="objection-bank">
      <Kicker icon={Flag}>{(BANK_TITLES[track] ?? 'Cue bank')}</Kicker>
      <h3 id="bank-title" className="mt-1 font-display text-lg leading-snug text-ink">
        Tap a line as you say it
      </h3>
      <p className="mt-1 text-xs text-slate-600">
        Tapping logs the stage and the clock, and opens what to listen for. Same lines, same tone, for every fellow.
      </p>
      <ul className="mt-3 space-y-2">
        {bank.headline.map((cue) => (
          <BankItem key={cue.id} cue={cue} track={track} marks={marks[cue.id] ?? []} onMark={onMark} onUndo={onUndo} />
        ))}
      </ul>
      {bank.other.length > 0 && (
        <div className="mt-3">
          <Fold title={`More lines and cues (${bank.other.length})`}>
            <ul className="space-y-2">
              {bank.other.map((cue) => (
                <BankItem key={cue.id} cue={cue} track={track} marks={marks[cue.id] ?? []} onMark={onMark} onUndo={onUndo} />
              ))}
            </ul>
          </Fold>
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Right: behavioral questions                                         */
/* ------------------------------------------------------------------ */
function Questions({ kit, track, marks, onMark, disabled }) {
  return (
    <Card className="p-4" aria-labelledby="questions-title" data-testid="questions">
      <Kicker icon={Mic}>Behavioral questions</Kicker>
      <h3 id="questions-title" className="mt-1 font-display text-lg leading-snug text-ink">
        Five questions before the clock starts
      </h3>
      <div className="mt-3 space-y-2">
        {kit.interviewQuestions.map((q, i) => (
          <Fold
            key={q.id}
            testId={`question-${q.id}`}
            title={
              <span>
                <span className="mr-1.5 text-slate-500">Q{i + 1}</span>
                {q.question}
              </span>
            }
            tag={marks[q.id] ? <Pill tone="ink">Sounded like {marks[q.id]}</Pill> : null}
          >
            <p className="flex flex-wrap gap-1.5">
              {q.dimensions.map((d) => (
                <Pill key={d}>{DIMENSION_SHORT[d]}</Pill>
              ))}
              {q.flag && <Pill tone="signal">Previews: {TRACKS[track].flags[q.flag].label}</Pill>}
            </p>
            <p className="mt-2">
              <strong className="font-semibold text-ink">Why we ask: </strong>
              {q.whyWeAsk}
            </p>
            <p className="mt-1.5">
              <strong className="font-semibold text-ink">Follow-up: </strong>
              {q.followUpProbe}
            </p>
            <details className="group/anchors mt-2 rounded-md border border-rule" data-testid={`anchors-${q.id}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 [&::-webkit-details-marker]:hidden">
                1 / 3 / 5 scoring anchors
                <ChevronDown
                  size={14}
                  className="transition-transform group-open/anchors:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <div className="grid gap-2 border-t border-rule p-2.5 xl:grid-cols-3">
                {[1, 3, 5].map((n) => (
                  <div
                    key={n}
                    className={cx(
                      'rounded-md border p-2 text-[0.8rem] leading-snug',
                      marks[q.id] === n ? 'border-ink bg-slate-100' : 'border-rule bg-white',
                    )}
                  >
                    <p className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                      <span className="grid h-5 w-5 place-items-center rounded bg-slate-200 text-[0.7rem]">{n}</span>
                      Sounds like a {n}
                    </p>
                    <p className="italic text-slate-700">{q.answerExamples[n].soundsLike}</p>
                    <Bullets className="mt-1.5 text-slate-600" items={q.answerExamples[n].tells} />
                  </div>
                ))}
              </div>
            </details>
            <p className="mt-2 rounded-md border border-amber-300 bg-amber-50 p-2.5 text-amber-950">
              <strong className="font-semibold">False-positive watch. </strong>
              {q.falsePositiveWatch}
            </p>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              <Segmented
                className="w-40"
                legend="Their answer sounded like (your note only, not scored)"
                options={MARK_OPTIONS}
                value={marks[q.id]}
                onChange={(v) => onMark(q.id, v)}
                disabled={disabled}
                testId={`mark-${q.id}`}
              />
              {marks[q.id] && (
                <button
                  type="button"
                  className="pb-2 text-xs font-semibold text-slate-600 underline-offset-2 hover:underline"
                  onClick={() => onMark(q.id, null)}
                >
                  Clear
                </button>
              )}
            </div>
          </Fold>
        ))}
      </div>
      <p className="mt-2 text-[0.72rem] text-slate-500">
        Answer notes are for you. The six official scores always come from the Gate 2 probes in the scorer.
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Right: Take 1 vs Take 2 coachability delta (kits with coaching notes) */
/* ------------------------------------------------------------------ */
function DeltaSelector({ kit, bind, evidence, review, onBaseline, onTake2, disabled }) {
  const ts = kit.audition.trackSpecific;
  const result = review.criteria[bind.criterionId];
  const flag = review.flags.take2Jump;
  const levels = bind.notes.map((n) => evidence.delta.take2[n.id]);
  const held = levels.filter((l) => l === 'held').length;
  const decided = levels.every(Boolean);
  const summary = !decided
    ? 'Pick what you heard on Take 2 for both notes.'
    : held === bind.notes.length
      ? 'Clear jump: both notes landed inside 30 seconds and held.'
      : held > 0
        ? 'Partial change: one note landed, one did not.'
        : levels.some((l) => l === 'faded')
          ? 'A note surfaced, then faded.'
          : 'No change yet between the takes.';
  return (
    <Card className="p-4" aria-labelledby="delta-title" data-testid="delta-selector">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <Kicker icon={Eye}>Coachability delta</Kicker>
          <h3 id="delta-title" className="mt-1 font-display text-lg leading-snug text-ink">
            Take 1 vs. Take 2
          </h3>
        </div>
        <Pill tone={flag.value === true ? 'signal' : flag.value === false ? 'amber' : 'quiet'}>
          {result.assessed ? `${result.score}/5 · ` : ''}
          {flag.value === true ? 'Take-2 Jump met' : flag.value === false ? 'Take-2 Jump not yet' : 'Not assessed yet'}
        </Pill>
      </div>
      <p className="mt-1.5 text-sm text-slate-700">{plain(ts.deltaRule, kit.trackId)}</p>
      <div className="mt-3 space-y-3">
        {bind.notes.map((note, i) => (
          <div key={note.id} className="rounded-lg border border-rule bg-white p-3" data-testid={`delta-${note.id}`}>
            <p className="text-sm font-semibold text-ink">
              Note {i + 1}: <span className="font-normal">“{note.note}”</span>
            </p>
            <p className="mt-1 text-[0.8rem] leading-snug text-slate-600">
              <strong className="font-semibold">Counts on Take 2 when: </strong>
              {note.looksLike}
            </p>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              <Segmented
                legend="Take 1 baseline (not scored)"
                options={BASELINE_OPTIONS}
                value={evidence.delta.baseline[note.id]}
                onChange={(v) => onBaseline(note.id, v)}
                disabled={disabled}
                testId={`baseline-${note.id}`}
              />
              <Segmented
                legend="Take 2 (scored)"
                options={TAKE2_OPTIONS}
                value={evidence.delta.take2[note.id]}
                onChange={(v) => onTake2(note.id, v)}
                disabled={disabled}
                testId={`take2-${note.id}`}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold text-ink" data-testid="delta-summary">
        {summary}
      </p>
      {!result.assessed && (
        <p className="mt-1 text-xs text-amber-900">Log both baseline and second attempts. If both behaviors were already present, use a fresh comparable coaching rep; do not mark a change you did not see.</p>
      )}
      <div className="mt-3">
        <Fold title="What to jot down during Take 1 (baseline only)">
          <Bullets items={ts.take1BaselineChecks} />
        </Fold>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Right: live audition checkboxes                                     */
/* ------------------------------------------------------------------ */
function CheckRow({ box, checked, onChange, concern, locked, disabled }) {
  return (
    <label
      className={cx(
        'flex items-start gap-2.5 rounded-md border px-2.5 py-2 text-[0.82rem] leading-snug',
        locked || disabled ? 'cursor-default' : 'cursor-pointer',
        checked
          ? concern
            ? 'border-amber bg-amber-50 text-amber-950'
            : 'border-signal bg-emerald-50 text-emerald-950'
          : 'border-rule bg-white text-slate-700',
      )}
    >
      <input
        type="checkbox"
        className={cx('mt-0.5 h-4 w-4 shrink-0', concern ? 'accent-amber-600' : 'accent-emerald-700')}
        data-testid={`box-${box.id}`}
        checked={checked}
        disabled={locked || disabled}
        onChange={onChange}
      />
      <span className="min-w-0">
        {box.text}
        {concern && <span className="ml-1 whitespace-nowrap text-xs font-semibold">(caps the score at {box.capsAt})</span>}
        {locked && <span className="ml-1 text-xs italic text-slate-500">Set by the Take 1 vs. Take 2 selector.</span>}
      </span>
    </label>
  );
}

function CriterionCard({ criterion, kit, track, evidence, review, current, controlled, onTick, onNotAssessed, onMarkRun, disabled }) {
  const result = review.criteria[criterion.id];
  const missing = criterion.segmentIds.filter((id) => !evidence.segmentsRun.includes(id));
  // Two reasons a criterion cannot count in this session: its stage is left out of a pre-release
  // visit, or (Customer Success typing) the fellow is not at a computer on Zoom.
  const notHere = criterion.segmentIds.some((id) => skippedSegments(kit, evidence.setting).includes(id));
  const gated = !!criterion.assessOnlyWhen && !(evidence.setting === 'zoom' && evidence.onComputer);
  const skipped = evidence.notAssessed.includes(criterion.id) || notHere || gated;
  const stageName = (id) => kit.audition.segments.find((s) => s.id === id)?.label ?? id;
  const flag = criterion.measures.flag;
  return (
    <article
      className={cx('rounded-lg border bg-white p-3', current ? 'border-ink' : 'border-rule')}
      data-testid={`criterion-${criterion.id}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-ink">{criterion.label}</h4>
          <p className="mt-1 flex flex-wrap gap-1.5">
            {current && <Pill tone="solid">Watch now</Pill>}
            {criterion.measures.dimension && <Pill>{DIMENSION_SHORT[criterion.measures.dimension]}</Pill>}
            {flag && <Pill tone="signal">Decides: {TRACKS[track].flags[flag].label}</Pill>}
          </p>
        </div>
        <span
          className={cx(
            'shrink-0 rounded-md px-2 py-1 text-sm font-bold tabular-nums',
            result.assessed ? 'bg-ink text-white' : 'bg-slate-100 text-slate-600',
          )}
          data-testid={`score-${criterion.id}`}
        >
          {result.assessed ? `${result.score}/5` : 'Not assessed'}
        </span>
      </div>
      {criterion.assessOnlyWhen && <p className="mt-1.5 text-xs text-slate-600">{criterion.assessOnlyWhen}</p>}
      {notHere && (
        <p className="mt-2 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700">
          Left out of a pre-release visit. Run it at intake after Gate 1.
        </p>
      )}
      {!result.assessed && !skipped && missing.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700">
          <span className="min-w-0 flex-1">
            Counts once {missing.map((id) => `“${stageName(id)}”`).join(' and ')} {missing.length > 1 ? 'have' : 'has'} run.
          </span>
          <button
            type="button"
            className="font-semibold text-ink underline underline-offset-2"
            onClick={() => onMarkRun(missing)}
            disabled={disabled}
          >
            Mark as run
          </button>
        </p>
      )}
      <div className="mt-2 space-y-1.5">
        {criterion.positives.map((box) => (
          <CheckRow
            key={box.id}
            box={box}
            checked={evidence.ticked.includes(box.id)}
            locked={controlled.includes(box.id)}
            disabled={disabled || skipped}
            onChange={() => onTick(box.id)}
          />
        ))}
        {criterion.concerns.map((box) => (
          <CheckRow
            key={box.id}
            box={box}
            concern
            checked={evidence.ticked.includes(box.id)}
            locked={controlled.includes(box.id)}
            disabled={disabled || skipped}
            onChange={() => onTick(box.id)}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <details className="min-w-0 flex-1">
          <summary className="cursor-pointer font-semibold">What 1 / 3 / 5 looks like</summary>
          <dl className="mt-1.5 space-y-1">
            {[1, 3, 5].map((n) => (
              <div key={n}>
                <dt className="inline font-bold text-ink">{n}: </dt>
                <dd className="inline">{criterion.anchors[n]}</dd>
              </div>
            ))}
          </dl>
        </details>
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 self-start">
          <input
            type="checkbox"
            className="h-3.5 w-3.5"
            checked={skipped}
            disabled={disabled || notHere || gated}
            onChange={() => onNotAssessed(criterion.id)}
          />
          Could not assess
        </label>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Right: result and sync                                              */
/* ------------------------------------------------------------------ */
function ResultCard({ kit, track, review, evidence, mode, blocker, onSync, onClear, navigate }) {
  const flags = Object.entries(review.flags);
  const stageName = (id) => kit.audition.segments.find((s) => s.id === id)?.label ?? id;
  // The engine explains an undecided check with segment ids; say it with the stage names instead.
  const waitingOn = (flagId) => {
    const criterion = kit.rubric.criteria.find((c) => c.id === kit.rubric.flagRules[flagId].criterionId);
    if (evidence.notAssessed.includes(criterion.id)) return null;
    const missing = criterion.segmentIds.filter((id) => !evidence.segmentsRun.includes(id));
    if (missing.some((id) => skippedSegments(kit, evidence.setting).includes(id))) return 'This check is not run at a pre-release visit.';
    return missing.length ? `Waiting on: ${missing.map((id) => `“${stageName(id)}”`).join(' and ')}.` : null;
  };
  return (
    <Card frame="border-2 border-ink" className="p-4" aria-labelledby="result-title" data-testid="result-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="result-title" className="font-display text-lg text-ink">
          {TRACK_SHORT[track]} readiness checks
        </h3>
        <Pill tone={mode.mode === 'official' ? 'signal' : mode.mode === 'provisional' ? 'ink' : 'quiet'}>{mode.label}</Pill>
      </div>
      <ul className="mt-2 space-y-2">
        {flags.map(([id, f]) => (
          <li key={id} className="text-sm" data-testid={`flag-result-${id}`}>
            <p className="flex items-start gap-2">
              <span
                className={cx(
                  'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] font-bold',
                  f.value === true ? 'bg-signal text-white' : f.value === false ? 'bg-amber text-white' : 'bg-slate-200 text-slate-600',
                )}
                aria-hidden="true"
              >
                {f.value === true ? '✓' : f.value === false ? '!' : '?'}
              </span>
              <span className="min-w-0">
                <strong className="font-semibold text-ink">{f.value === null ? `${f.label}: not assessed yet` : f.display}</strong>
                <span className="block text-xs text-slate-600">{f.value === null ? (waitingOn(id) ?? f.reason) : f.reason}</span>
              </span>
            </p>
            {f.sayItThisWay && (
              <details className="ml-7 mt-1 text-xs text-slate-700">
                <summary className="cursor-pointer font-semibold">Say it this way</summary>
                <p className="mt-1 rounded-md bg-slate-50 p-2 italic">“{f.sayItThisWay}”</p>
              </details>
            )}
          </li>
        ))}
      </ul>
      {review.provisionalNote && <p className="mt-2 text-xs text-slate-600">{review.provisionalNote}</p>}

      <button
        type="button"
        data-testid="sync-button"
        disabled={!!blocker || evidence.synced}
        onClick={onSync}
        className={cx(
          'mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold',
          blocker || evidence.synced ? 'border border-slate-300 bg-slate-100 text-slate-500' : 'bg-signal text-white hover:bg-emerald-700',
        )}
      >
        {evidence.synced ? (
          <>
            <Check size={17} aria-hidden="true" /> Synced to Gate 2 Scorer
          </>
        ) : (
          <>
            <ArrowRight size={17} aria-hidden="true" /> Sync observed checks to the scorer
          </>
        )}
      </button>
      <p className="mt-1.5 text-xs text-slate-600" data-testid="sync-hint">
        {evidence.synced
          ? 'The scorer matches these boxes. Editing the work sample removes its previous checks until it is synced again.'
          : blocker
            ? blocker
            : 'Replaces the previous work-sample record for this area. Any part not observed stays unchecked. The six probe scores do not change.'}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2 text-xs">
        <button
          type="button"
          className="inline-flex items-center gap-1 font-semibold text-ink underline-offset-2 hover:underline"
          onClick={() => navigate('scorer')}
        >
          <ArrowLeft size={13} aria-hidden="true" /> Back to the scorer
        </button>
        <button
          type="button"
          className="font-semibold text-slate-600 underline-offset-2 hover:underline"
          onClick={onClear}
          data-testid="clear-audition"
        >
          Clear this track’s boxes
        </button>
      </div>
      <details className="mt-2 text-xs text-slate-600">
        <summary className="cursor-pointer font-semibold">Never do</summary>
        <Bullets className="mt-1" items={kit.debrief.neverDo} />
      </details>
    </Card>
  );
}

function SafetyHold({ kit, onContinue }) {
  const support = kit.recruiterPrep.materials.find((m) => m.id === 'KM5');
  return (
    <Card frame="border-2 border-amber" className="mt-5 p-5" role="alert" data-testid="safety-hold">
      <Kicker icon={ShieldAlert} className="text-amber-900">
        Role-play stopped
      </Kicker>
      <h3 className="mt-1 font-display text-2xl text-ink">You paused the staff rehearsal.</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-800">{kit.audition.trackSpecific.safetyStop}</p>
      {support && (
        <div className="mt-3 rounded-lg border border-rule bg-white p-3">
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{support.title}</p>
          <MiniMarkdown source={support.content} />
        </div>
      )}
      <p className="mt-3 text-sm text-slate-700">
        Do not score unfinished work. Take a break or end the tabletop without penalty. New Assessment clears this hold.
      </p>
      <Button className="mt-3" onClick={onContinue}>
        Continue only if everyone wants to
      </Button>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */
export default function LiveAuditionView({ track, setTrack, navigate }) {
  const { assessment, audition, session, updateAudition, clearAudition, syncAuditionToScorer } = useAssessment();
  const kit = AUDITION_KITS[track];
  const stored = audition[track];
  const evidence = useMemo(
    () => stored ?? emptyTrackAudition(assessment.epoch, track, assessment.context),
    [stored, assessment.epoch, assessment.context, track],
  );
  const mode = auditionMode(assessment, track);
  const review = useMemo(() => buildReview(track, evidence), [track, evidence]);
  const bind = useMemo(() => deltaBinding(kit), [kit]);
  const stages = useMemo(() => stagesFor(kit, evidence.setting), [kit, evidence.setting]);
  const blocker = syncBlocker(assessment, track, stored);
  const [toast, showToast, dismissToast] = useToast();
  const [said, setSaid] = useState({}); // live aid only: which lines were said, per assessment and track
  const saidKey = `${assessment.epoch}:${track}`;

  const edit = useCallback((fn) => updateAudition(track, fn), [updateAudition, track]);
  // A clock starting or expiring is not evidence that a stage was completed.
  const timer = useAuditionTimer(stages);
  const onPlay = timer.play;
  const onNext = timer.next;
  const currentCriteria = kit.audition.segments.find((s) => s.id === timer.stage.id)?.rubricCriteria ?? [];
  const locked = evidence.safetyStopped;

  const onTick = (id) => edit((d) => ({ ...d, ticked: toggleIn(d.ticked, id) }));
  const onNotAssessed = (id) => edit((d) => ({ ...d, notAssessed: toggleIn(d.notAssessed, id) }));
  const markRun = (ids) => edit((d) => ({ ...d, segmentsRun: [...new Set([...d.segmentsRun, ...ids])] }));
  const onToggleRun = (id) => edit((d) => ({ ...d, segmentsRun: toggleIn(d.segmentsRun, id) }));
  const onMarkAnswer = (qid, n) =>
    edit((d) => {
      const { [qid]: _removed, ...rest } = d.marks;
      return { ...d, marks: n ? { ...rest, [qid]: n } : rest };
    });
  const onBaseline = (noteId, level) => edit((d) => ({ ...d, delta: { ...d.delta, baseline: { ...d.delta.baseline, [noteId]: level } } }));
  const onTake2 = (noteId, level) =>
    edit((d) => {
      const take2 = { ...d.delta.take2, [noteId]: level };
      return { ...d, delta: { ...d.delta, take2 }, ticked: applyDelta(kit, d.ticked, take2) };
    });
  const onSetting = (setting) => edit((d) => ({ ...d, setting, onComputer: setting === 'zoom' ? d.onComputer : false }));

  const onMarkCue = (cueId) =>
    setSaid((all) => {
      const mine = all[saidKey] ?? {};
      const entry = { stage: timer.stage.label, at: elapsedLabel(timer.elapsedMs) };
      return { ...all, [saidKey]: { ...mine, [cueId]: [...(mine[cueId] ?? []), entry] } };
    });
  const onUndoCue = (cueId) =>
    setSaid((all) => {
      const mine = all[saidKey] ?? {};
      return { ...all, [saidKey]: { ...mine, [cueId]: (mine[cueId] ?? []).slice(0, -1) } };
    });

  const onSync = () => {
    const res = syncAuditionToScorer(track);
    if (res.ok) {
      showToast({
        title: `${TRACK_SHORT[track]} audition synced to the Gate 2 Scorer`,
        body: `${res.flags.map((f) => `${f.label}: ${f.value ? 'met' : 'not yet'}`).join(' · ')}. The six probe scores were not changed.`,
        action: { label: 'Open the scorer', onClick: () => navigate('scorer') },
      });
    } else {
      showToast({ tone: 'amber', title: 'Not synced', body: res.message });
    }
  };
  const onClear = () => {
    if (hasAuditionWork(stored) && !window.confirm(`Clear every ${TRACK_SHORT[track]} box and answer note for this assessment?`)) return;
    clearAudition(track);
    setSaid((all) => ({ ...all, [saidKey]: {} }));
    timer.reset();
  };
  const onSafetyStop = () => {
    timer.reset();
    edit((d) => ({ ...d, safetyStopped: true }));
  };
  // The kit never restarts the safety line the same day, so its criterion (KR4) is set aside.
  const onSafetyContinue = () =>
    edit((d) => ({ ...d, safetyStopped: false, notAssessed: d.notAssessed.includes('KR4') ? d.notAssessed : [...d.notAssessed, 'KR4'] }));

  const settingOptions = (mode.mode === 'provisional' ? ['preReleaseVisit'] : ['inPerson', 'zoom']).map((s) => ({
    value: s,
    label: SETTING_LABELS[s],
  }));
  const candidate = session.alias.trim() || (assessment.demoId ? 'Fictional demo' : 'Anonymous assessment');

  return (
    <div className="page" data-testid="audition-view">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">
            Gate 2 <span aria-hidden="true">/</span> 10-minute work sample
          </p>
          <h1 className="page-title !text-ink">Live Audition Console</h1>
          <p className="lede max-w-[62ch]">
            Run the clock, read the script, tick what you see. One click sends the readiness checks to the scorer.
          </p>
        </div>
        <p className="text-right text-xs text-slate-500">
          Auditioning
          <strong className="block text-sm text-ink" data-testid="audition-candidate">
            {candidate}
          </strong>
        </p>
      </header>

      <TrackTabs track={track} setTrack={setTrack} audition={audition} />

      <div
        className={cx(
          'mt-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border p-3 sm:p-4',
          mode.mode === 'official' ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300 bg-white',
        )}
        data-testid="mode-banner"
      >
        <div className="flex min-w-0 flex-1 basis-64 items-start gap-2.5 text-sm">
          {mode.mode === 'official' ? (
            <Check size={18} className="mt-0.5 text-emerald-800" aria-hidden="true" />
          ) : (
            <LockKeyhole size={18} className="mt-0.5 text-slate-600" aria-hidden="true" />
          )}
          <p className="min-w-0">
            <strong className="font-semibold text-ink">{mode.label}. </strong>
            <span className="text-slate-700">{mode.reason}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Segmented
            className="w-56"
            legend="Setting"
            options={settingOptions}
            value={evidence.setting}
            onChange={onSetting}
            disabled={locked || mode.mode === 'provisional'}
            testId="setting"
          />
          {track === 'cs' && evidence.setting === 'zoom' && (
            <label className="flex cursor-pointer items-center gap-2 pb-2 text-xs text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={evidence.onComputer}
                onChange={(e) => edit((d) => ({ ...d, onComputer: e.target.checked }))}
                data-testid="on-computer"
              />
              Fellow is typing on a computer
            </label>
          )}
        </div>
      </div>

      {locked ? (
        <SafetyHold kit={kit} onContinue={onSafetyContinue} />
      ) : (
        <div
          id="audition-panel"
          role="tabpanel"
          aria-labelledby={`audition-tab-${track}`}
          className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-start"
        >
          <div className="min-w-0 space-y-5">
            <StageTimer
              timer={timer}
              kit={kit}
              segmentsRun={evidence.segmentsRun}
              onToggleRun={onToggleRun}
              onPlay={onPlay}
              onNext={onNext}
            />
            {track === 'counseling' && (
              <div className="rounded-xl border-2 border-amber bg-amber-50 p-4" data-testid="safety-stop">
                <p className="flex items-center gap-2 text-sm font-bold text-amber-950">
                  <ShieldAlert size={18} aria-hidden="true" /> Safety stop
                </p>
                <p className="mt-1 text-sm text-amber-950">
                  Frozen or silent for ten seconds, tears, shaking, “this is too close”, or they ask to stop: end the role-play at once.
                  Nothing is scored.
                </p>
                <Button variant="amber" className="mt-2" onClick={onSafetyStop} data-testid="safety-stop-button">
                  Stop the role-play now
                </Button>
              </div>
            )}
            {/* The brief is open while the fellow reads it (stage 1), then folds away so the objection bank is in reach. */}
            <ScenarioCard kit={kit} setting={evidence.setting} briefOpen={timer.stageIndex === 0 && !timer.isFinished} />
            <ObjectionBank key={saidKey} kit={kit} track={track} marks={said[saidKey] ?? {}} onMark={onMarkCue} onUndo={onUndoCue} />
          </div>

          <div className="min-w-0 space-y-5">
            <Questions key={`q-${saidKey}`} kit={kit} track={track} marks={evidence.marks} onMark={onMarkAnswer} />
            {bind && <DeltaSelector kit={kit} bind={bind} evidence={evidence} review={review} onBaseline={onBaseline} onTake2={onTake2} />}
            <Card className="p-4" aria-labelledby="boxes-title" data-testid="checkboxes">
              <Kicker icon={ClipboardList}>Live audition checkboxes</Kicker>
              <h3 id="boxes-title" className="mt-1 font-display text-lg leading-snug text-ink">
                Tick only what you saw or heard
              </h3>
              <p className="mt-1 text-xs text-slate-600">{kit.rubric.scoringRule}</p>
              <div className="mt-3 space-y-3">
                {kit.rubric.criteria.map((criterion) => (
                  <CriterionCard
                    key={criterion.id}
                    criterion={criterion}
                    kit={kit}
                    track={track}
                    evidence={evidence}
                    review={review}
                    current={currentCriteria.includes(criterion.id) && !timer.isFinished}
                    controlled={bind && bind.criterionId === criterion.id ? bind.controlled : []}
                    onTick={onTick}
                    onNotAssessed={onNotAssessed}
                    onMarkRun={markRun}
                  />
                ))}
              </div>
            </Card>
            <ResultCard
              kit={kit}
              track={track}
              review={review}
              evidence={evidence}
              mode={mode}
              blocker={blocker}
              onSync={onSync}
              onClear={onClear}
              navigate={navigate}
            />
          </div>
        </div>
      )}
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
