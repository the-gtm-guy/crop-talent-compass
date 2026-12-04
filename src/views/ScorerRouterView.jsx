import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ClipboardCheck,
  Compass,
  ListChecks,
  LockKeyhole,
  MapPin,
  Mic,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Wrench,
} from 'lucide-react';
import { useAssessment, ALIAS_MAX, NOTES_MAX } from '../context/AssessmentContext.jsx';
import { RELEASE_STAGES, releaseStage } from '../context/draft.js';
import {
  AUDITION_KITS,
  BRIDGES,
  DIMENSION_ORDER,
  DIMENSIONS,
  PROBE_MINUTES,
  ROUTING,
  SOURCING_CATEGORIES,
  SOURCING_CHANNELS,
  TRACK_ORDER,
  TRACKS,
} from '../data/cropData.js';
import { assessForRouting } from '../utils/scoringEngine.js';
import { advisoryEvidence, buildReview, fitRanges } from '../utils/auditionSession.js';
import { TRACK_NAMES, TRACK_SHORT, bridgeTiming, statusLabel, timingLabel, todayLabel } from '../utils/labels.js';
import TrackFitChart from '../components/TrackFitChart.jsx';
import DemoPersonaSlot from '../components/DemoPersonaSlot.jsx';
import { Button, Card, Kicker, Pill, Segmented, cx } from '../components/ui.jsx';

const CHART_TRACKS = TRACK_ORDER.map((id) => ({ id, label: TRACK_NAMES[id], short: TRACK_SHORT[id] }));
const CHART_THRESHOLDS = [
  { value: ROUTING.READY_THRESHOLD, label: 'Fit reference', tone: 'signal' },
  { value: ROUTING.BRIDGE_FLOOR, label: 'Bridge floor', tone: 'amber' },
];
const SCORE_OPTIONS = [1, 2, 3, 4, 5].map((n) => ({
  value: n,
  label: String(n),
  title: n === 2 ? 'Between the 1 and 3 descriptions' : n === 4 ? 'Between the 3 and 5 descriptions' : undefined,
}));
const fieldClass = 'w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-2 text-sm text-ink';
const two = (n) => String(n).padStart(2, '0');

// The shell reserves the URL hash for the active view, so in-page jumps use focus + scroll.
function jumpTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}

function Field({ label, hint, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[0.7rem] leading-snug text-slate-500">{hint}</span>}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Top bar: who, where they are in release, how they reached CROP      */
/* ------------------------------------------------------------------ */
function SessionBar({ demoSlot }) {
  const { assessment, intake, session, setAlias, setReleaseStage, setChannel, setPreference, setClearance } = useAssessment();
  const stage = releaseStage(intake.releaseStage);
  const channel = SOURCING_CHANNELS.find((c) => c.id === intake.channelId);
  return (
    <Card className="p-4 sm:p-5" aria-labelledby="scorer-session-title" data-testid="session-bar">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Kicker icon={ShieldCheck}>Session setup</Kicker>
          <h2 id="scorer-session-title" className="mt-1 font-display text-xl text-ink">
            Who you are assessing, and where they are
          </h2>
        </div>
        <label
          className={cx(
            'flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2',
            assessment.gate1Cleared ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300 bg-white',
          )}
        >
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 accent-emerald-700"
            data-testid="gate1-toggle"
            checked={assessment.gate1Cleared === true}
            onChange={(e) => setClearance(e.target.checked)}
          />
          <span className="text-sm leading-tight">
            <strong className="block text-ink">Gate 1 cleared by Admissions</strong>
            <span className="text-xs text-slate-600">Eligibility, housing and reentry fit are theirs to decide.</span>
          </span>
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Field label="Made-up nickname (optional)" hint="Use a fictional nickname. It is not saved or printed.">
          <input
            type="text"
            className={fieldClass}
            data-testid="alias-input"
            value={session.alias}
            maxLength={ALIAS_MAX}
            autoComplete="off"
            placeholder="e.g. Marcus"
            onChange={(e) => setAlias(e.target.value)}
          />
        </Field>
        <Field label="Release stage">
          <select
            className={fieldClass}
            data-testid="stage-select"
            value={intake.releaseStage || ''}
            onChange={(e) => setReleaseStage(e.target.value || null)}
          >
            <option value="">Select a stage…</option>
            {RELEASE_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sourcing channel">
          <select
            className={fieldClass}
            data-testid="channel-select"
            value={intake.channelId || ''}
            onChange={(e) => setChannel(e.target.value || null)}
          >
            <option value="">Not recorded</option>
            {SOURCING_CATEGORIES.map((category) => (
              <optgroup key={category} label={category}>
                {SOURCING_CHANNELS.filter((c) => c.category === category).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Self-stated track interest">
          <select
            className={fieldClass}
            data-testid="interest-select"
            value={assessment.preferredTrack || ''}
            onChange={(e) => setPreference(e.target.value || null)}
          >
            <option value="">Not stated yet</option>
            {TRACK_ORDER.map((t) => (
              <option key={t} value={t}>
                {TRACK_NAMES[t]}
              </option>
            ))}
          </select>
        </Field>
        <div className="min-w-0 sm:col-span-2 xl:col-span-1">{demoSlot ?? <DemoPersonaSlot />}</div>
      </div>

      {(stage || channel) && (
        <div className="mt-4 space-y-2 border-t border-rule pt-3 text-sm text-slate-700">
          {stage && (
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <Pill tone={stage.context === 'intake' ? 'signal' : 'ink'}>{stage.label}</Pill>
              <span className="min-w-0">{stage.rule}</span>
            </p>
          )}
          {channel && (
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1" data-testid="channel-tier">
              <span className="min-w-0">Referral source never changes the score or the coaching offered.</span>
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Left column: six probes, readiness toggles, notes                   */
/* ------------------------------------------------------------------ */
function ProbeCard({ id, index, official, value, setScore, evidence }) {
  const dim = DIMENSIONS[id];
  const minutes = PROBE_MINUTES.find((p) => p.dimension === id)?.minutes;
  const between = value === 2 ? 'Between the 1 and 3 descriptions.' : value === 4 ? 'Between the 3 and 5 descriptions.' : null;
  return (
    <Card as="article" className="p-4 sm:p-5" aria-labelledby={`probe-${id}`} data-testid={`probe-${id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Kicker>
            Dimension {two(index + 1)}{' '}
            <span className="font-medium normal-case tracking-normal">
              · {minutes === 0 ? 'observed throughout' : `${minutes} min probe`}
            </span>
          </Kicker>
          <h3 id={`probe-${id}`} tabIndex={-1} className="mt-1 font-display text-lg leading-snug text-ink">
            {dim.label}
          </h3>
        </div>
        {official && value != null ? (
          <Pill tone="solid">
            <Check size={12} aria-hidden="true" /> {value}/5
          </Pill>
        ) : (
          <Pill>{official ? 'Unscored' : 'Reference'}</Pill>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-700">
        <span className="font-semibold text-ink">Probe: </span>
        {dim.probe}
      </p>

      <div className="mt-3 flex items-end gap-2">
        <Segmented
          className="flex-1"
          legend={`Score for ${dim.label}`}
          hideLegend
          size="lg"
          options={SCORE_OPTIONS}
          value={official ? (value ?? undefined) : undefined}
          onChange={(v) => setScore(id, v)}
          disabled={!official}
          testId={`score-${id}`}
        />
        {official && value != null && (
          <button
            type="button"
            className="mb-0.5 rounded px-2 py-2 text-xs font-semibold text-slate-600 underline-offset-2 hover:underline"
            onClick={() => setScore(id, null)}
          >
            Clear
          </button>
        )}
      </div>

      {/* The behavioral anchors sit directly under the buttons they describe. */}
      <dl className="mt-2 grid gap-2 sm:grid-cols-3">
        {[1, 3, 5].map((n) => {
          const exact = official && value === n;
          const near = official && value != null && Math.abs(value - n) === 1;
          return (
            <div
              key={n}
              className={cx(
                'rounded-md border p-2.5 text-[0.8rem] leading-snug',
                exact
                  ? 'border-ink bg-slate-100 text-ink'
                  : near
                    ? 'border-slate-400 bg-white text-slate-700'
                    : 'border-rule bg-white text-slate-600',
              )}
            >
              <dt className="mb-1 flex items-center gap-1.5 font-bold text-ink">
                <span className={cx('grid h-5 w-5 place-items-center rounded text-[0.7rem]', exact ? 'bg-ink text-white' : 'bg-slate-200')}>
                  {n}
                </span>
                {n === 1 ? 'Looks like a 1' : n === 3 ? 'Looks like a 3' : 'Looks like a 5'}
              </dt>
              <dd>{dim.anchors[n]}</dd>
            </div>
          );
        })}
      </dl>
      {between && official && <p className="mt-1.5 text-xs text-slate-600">{between}</p>}
      {dim.scale && (
        <p className="mt-1.5 text-xs text-slate-600">
          {Object.entries(dim.scale)
            .map(([n, text]) => `A ${n} is ${text}`)
            .join(' · ')}
        </p>
      )}
      {dim.note && <p className="mt-1.5 text-xs italic text-slate-600">{dim.note}</p>}
      {official && evidence?.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-700" data-testid={`advisory-${id}`}>
          <Mic size={13} aria-hidden="true" />
          <span>
            Live audition evidence (advisory): {evidence.map((e) => `${TRACK_SHORT[e.trackId]} suggests ${e.suggested}/5`).join(' · ')}.
            {value != null && evidence.some((e) => Math.abs(e.suggested - value) >= 2) && (
              <strong className="font-semibold text-amber-900"> Two or more apart from your score: re-check the probe.</strong>
            )}
          </span>
        </p>
      )}
    </Card>
  );
}

function ReadinessEvidence({ assessment, audition, official, defaultTrack, navigate }) {
  const [track, setTrack] = useState(defaultTrack);
  const flags = TRACKS[track].flags;
  const review = useMemo(() => (audition[track]?.synced ? buildReview(track, audition[track]) : null), [audition, track]);
  return (
    <Card className="p-4 sm:p-5" aria-labelledby="readiness-title" data-testid="readiness">
      <Kicker icon={ListChecks}>Track-specific readiness</Kicker>
      <h2 id="readiness-title" className="mt-1 font-display text-xl text-ink">
        Work-sample evidence
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Only a completed, synced work sample can record these checks. Missing evidence stays unchecked; an observed gap starts a practice plan.
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Readiness track">
        {TRACK_ORDER.map((t) => {
          const assessed = Object.values(assessment.trackFlags[t] || {}).filter((v) => v !== null && v !== undefined).length;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={track === t}
              onClick={() => setTrack(t)}
              className={cx(
                'rounded-md border px-2.5 py-1.5 text-xs font-semibold',
                track === t ? 'border-ink bg-ink text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500',
              )}
            >
              {TRACK_SHORT[t]}
              {official && assessed > 0 && <span className="ml-1 font-normal opacity-80">· {assessed}/{Object.keys(TRACKS[t].flags).length}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {Object.entries(flags).map(([key, flag]) => {
          const value = official ? (assessment.trackFlags[track]?.[key] ?? null) : null;
          const fromAudition = official && review && review.flags[key]?.value !== null && review.flags[key]?.value === value;
          return (
            <article key={`${track}-${key}`} className="rounded-lg border border-rule bg-white p-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-ink">{flag.label}</h3>
                {fromAudition && <Pill tone="signal">Synced from live audition</Pill>}
              </div>
              <p className="mt-1 text-[0.8rem] leading-snug text-slate-600">{flag.pass}</p>
              <p className="mt-2 text-sm font-semibold" data-testid={`flag-${track}-${key}`}>
                {value === true ? 'Observed' : value === false ? 'Practice needed' : 'Not checked'}
              </p>
              <p className="mt-1.5 text-[0.72rem] text-slate-500">“Not yet” attaches the 30-Day {BRIDGES[flag.bridge].name}.</p>
            </article>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="min-w-0 flex-1">
          Do not ask for records, health details or personal stories. Share what you saw; offer a fresh practice round.
        </span>
        {AUDITION_KITS[track] && (
          <Button onClick={() => navigate('audition', { track })}>
            <Mic size={15} aria-hidden="true" /> Open the {TRACK_SHORT[track]} work sample
          </Button>
        )}
      </div>
    </Card>
  );
}

function RecruiterNotes() {
  const { notes, noteChoices, toggleNote, session, setRecruiterNotes } = useAssessment();
  return (
    <Card className="p-4 sm:p-5" aria-labelledby="notes-title" data-testid="notes">
      <Kicker icon={ClipboardCheck}>Recruiter notes</Kicker>
      <h2 id="notes-title" className="mt-1 font-display text-xl text-ink">
        What you saw, in behaviors
      </h2>
      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-slate-600">Quick tags (saved with the anonymous draft)</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {noteChoices.map((n) => (
            <label key={n.id} className="cursor-pointer">
              <input type="checkbox" className="peer sr-only" checked={notes.includes(n.id)} onChange={() => toggleNote(n.id)} />
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#a45e0f]">
                {n.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Temporary coaching notes (not printed)</span>
        <textarea
          className={cx(fieldClass, 'min-h-[96px] resize-y leading-relaxed')}
          data-testid="notes-input"
          value={session.recruiterNotes}
          maxLength={NOTES_MAX}
          placeholder="Observed behavior only: what they did, said back, or changed on the second try."
          onChange={(e) => setRecruiterNotes(e.target.value)}
        />
      </label>
      <p className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[0.72rem] text-slate-500">
        <span className="flex min-w-0 items-center gap-1">
          <ShieldCheck size={13} aria-hidden="true" /> Typed notes stay in this tab. They are not saved or printed. No names,
          IDs, record or health details.
        </span>
        <span className="tabular-nums">
          {session.recruiterNotes.length}/{NOTES_MAX}
        </span>
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Right column: live routing                                          */
/* ------------------------------------------------------------------ */
function RouteCard({ track, kind, navigate, nextStep }) {
  const primary = kind === 'primary';
  return (
    <Card
      as="article"
      data-testid={`${kind}-card`}
      frame={primary ? 'border-2 border-signal' : 'border border-slate-300'}
      className="overflow-hidden"
      aria-labelledby={`${kind}-track-name`}
    >
      <div className={cx('flex items-center justify-between gap-2 px-4 py-2', primary ? 'bg-signal text-white' : 'bg-slate-100 text-ink')}>
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em]">
          {primary ? 'First option to discuss' : 'Another option to discuss'}
        </p>
        {primary ? <Compass size={16} aria-hidden="true" /> : null}
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 id={`${kind}-track-name`} className={cx('font-display leading-tight text-ink', primary ? 'text-2xl' : 'text-lg')}>
            {TRACK_NAMES[track.trackId]}
          </h3>
          <p className="mt-1 text-sm font-semibold text-ink">{statusLabel(track.status)}</p>
          <p className="text-sm text-slate-600">{timingLabel(track.startTiming)}</p>
        </div>
        <p className={cx('shrink-0 text-right font-display tabular-nums text-ink', primary ? 'text-4xl' : 'text-2xl')}>
          {track.fit}
          <span className="text-base">%</span>
          <span className="block font-sans text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">fit index</span>
        </p>
      </div>
      {primary && nextStep && (
        <p className="mx-4 mb-3 flex gap-2 rounded-md bg-emerald-50 p-2.5 text-sm text-emerald-950">
          <MapPin size={16} className="mt-0.5" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Next step. </strong>
            {nextStep}
          </span>
        </p>
      )}
      {!primary && track.bridges.length > 0 && (
        <p className="mx-4 mb-3 text-xs text-slate-600">Would start with: {track.bridges.map((b) => b.label).join(' + ')}.</p>
      )}
      {AUDITION_KITS[track.trackId] && (
        <div className="border-t border-rule px-4 py-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline-offset-2 hover:underline"
            onClick={() => navigate('audition', { track: track.trackId })}
          >
            Open the {TRACK_SHORT[track.trackId]} work sample <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      )}
    </Card>
  );
}

function BridgeAlerts({ result }) {
  if (!result.bridgeFlags.length) return null;
  return (
    <section aria-labelledby="bridge-title" data-testid="bridge-alerts" className="rounded-xl border-2 border-amber bg-amber-50 p-4">
      <h3 id="bridge-title" className="flex items-center gap-2 text-sm font-bold text-amber-950">
        <ShieldAlert size={18} className="text-amber" aria-hidden="true" />
        Practice {result.bridgeFlags.length === 1 ? 'Alert' : 'Alerts'}
        <Pill tone="amber">{result.bridgeFlags.length}</Pill>
      </h3>
      <p className="mt-1 text-xs text-amber-900">A bridge is a route, not a rejection. Use the exit task to review progress together, not to promise a start date.</p>
      <ul className="mt-3 space-y-2.5">
        {result.bridgeFlags.map((b) => (
          <li key={b.id} className="rounded-lg border border-amber-300 bg-white p-3 text-sm text-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-ink">{b.label}</strong>
              <Pill tone="amber">{bridgeTiming(b, result.primary.startTiming)}</Pill>
            </div>
            <dl className="mt-1.5 space-y-1 text-[0.82rem] leading-snug">
              <div>
                <dt className="inline font-semibold">Why: </dt>
                <dd className="inline">{b.trigger}.</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Practice: </dt>
                <dd className="inline">{b.plan}</dd>
              </div>
              <div>
                <dt className="inline font-semibold">Exit evidence: </dt>
                <dd className="inline">{b.exit}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StrengthsAndGaps({ result }) {
  return (
    <Card className="p-4" aria-labelledby="strengths-title" data-testid="strengths-gaps">
      <h3 id="strengths-title" className="sr-only">
        Top strengths and coaching gaps
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div>
          <Kicker icon={Sprout} className="text-emerald-800">
            Top strengths
          </Kicker>
          <ul className="mt-2 space-y-1.5 text-sm">
            {result.strengths.map((s) => (
              <li key={s.dimension} className="flex items-baseline justify-between gap-2 border-b border-rule pb-1.5 last:border-0">
                <span className="min-w-0 text-ink">{s.label}</span>
                <span className="shrink-0 text-xs tabular-nums text-slate-600">
                  {s.score}/5 · {s.level}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Kicker icon={Wrench} className="text-amber-900">
            Coaching gaps
          </Kicker>
          <ol className="mt-2 space-y-2 text-sm">
            {result.coachingPriorities.map((p) => (
              <li key={p.dimension}>
                <p className="flex items-baseline justify-between gap-2 text-ink">
                  <strong className="min-w-0 font-semibold">{p.label}</strong>
                  <span className="shrink-0 text-xs tabular-nums text-slate-600">
                    {p.score}/5{p.pointsAvailable > 0 ? ` · up to +${p.pointsAvailable} pts` : ''}
                  </span>
                </p>
                <p className="text-[0.82rem] leading-snug text-slate-700">{p.action}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}

function LockedPanel({ assessment, stage }) {
  const text =
    assessment.context === 'inPrison'
      ? 'In-prison in-reach is for translation evidence and track interest. Use the ICP playbook translator; do not score or promise a track before Gate 1.'
      : assessment.context === 'preReleaseVisit'
        ? 'A pre-release visit can run a provisional 10-minute audition and set pre-work for the next visit. Scores and routes are recorded at intake, after Gate 1.'
        : 'Tick “Gate 1 cleared by Admissions” once Admissions has confirmed the fellow. Until then the six rubrics below are a reference, and nothing is scored.';
  return (
    <Card frame="border border-slate-300" className="flex gap-3 p-4" data-testid="locked-panel">
      <LockKeyhole size={22} className="mt-0.5 text-slate-600" aria-hidden="true" />
      <div className="text-sm">
        <p className="font-bold text-ink">
          {stage && stage.context !== 'intake' ? `${stage.label}: scoring is not open yet` : 'Scoring opens after Gate 1'}
        </p>
        <p className="mt-1 text-slate-700">{text}</p>
      </div>
    </Card>
  );
}

function RoutingPanel({ route, ranges, assessment, stage, navigate, onPrintBrief }) {
  const { result } = route;
  const scored = DIMENSION_ORDER.length - (route.missing?.length ?? (result ? 0 : DIMENSION_ORDER.length));
  const notes = result ? Object.fromEntries(TRACK_ORDER.map((t) => [t, statusLabel(result.tracks[t].status)])) : undefined;
  return (
    <div className="space-y-4" id="routing-panel" tabIndex={-1} aria-label="Live routing">
      <Card className="p-4" data-testid="fit-chart">
        <TrackFitChart
          frame={false}
          title="Live track fit"
          tracks={CHART_TRACKS}
          fit={result ? result.fit : null}
          ranges={ranges}
          primaryId={result?.primary.trackId}
          secondaryId={result?.secondary.trackId}
          thresholds={CHART_THRESHOLDS}
          notes={notes}
          emptyLabel={
            route.kind === 'practice-only'
              ? 'Fit appears once Gate 1 is cleared and the six dimensions are scored at intake.'
              : 'Score all six dimensions to see live fit. A possible range appears once three are left.'
          }
        />
        {route.kind === 'incomplete' && (
          <div className="mt-3 border-t border-rule pt-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span data-testid="progress-count">
                {scored} of {DIMENSION_ORDER.length} dimensions scored
              </span>
              <span>{ranges ? 'Possible range shown' : 'Keep going'}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
              <div
                className="h-full rounded-full bg-ink transition-[width] motion-reduce:transition-none"
                style={{ width: `${(scored / DIMENSION_ORDER.length) * 100}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {route.missing.map((dim) => (
                <button
                  key={dim}
                  type="button"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 hover:border-slate-500"
                  onClick={() => jumpTo(`probe-${dim}`)}
                >
                  {DIMENSIONS[dim].label} <ArrowDown size={12} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {route.kind === 'practice-only' && <LockedPanel assessment={assessment} stage={stage} />}

      {result && (
        <>
          <RouteCard track={result.primary} kind="primary" navigate={navigate} nextStep={result.coachingPlan[0]} />
          <RouteCard track={result.secondary} kind="secondary" navigate={navigate} />
          {result.closeCallNote && (
            <p className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800" data-testid="close-call">
              <strong className="font-semibold text-ink">Decision note. </strong>
              {result.closeCallNote}
            </p>
          )}
          <BridgeAlerts result={result} />
          <StrengthsAndGaps result={result} />
          {result.primary.flags.unverified.length > 0 && (
            <Card className="p-4" data-testid="pending-checks">
              <Kicker icon={ListChecks}>Still to verify for {TRACK_SHORT[result.primary.trackId]}</Kicker>
              <ul className="mt-2 space-y-1.5 text-[0.82rem] leading-snug text-slate-700">
                {result.primary.flags.unverified.map((f) => (
                  <li key={f.id}>
                    <strong className="font-semibold text-ink">{f.label}. </strong>
                    {f.verify}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {result.preferred && result.preferred.trackId !== result.primary.trackId && (
            <p className="rounded-lg border border-rule bg-white p-3 text-sm text-slate-700">
              {result.coachingPlan[result.coachingPlan.length - 1]}
            </p>
          )}
        </>
      )}

      <div className="rounded-xl border border-rule bg-white p-4">
        <button
          type="button"
          data-testid="print-brief"
          disabled={!result}
          onClick={onPrintBrief}
          className={cx(
            'flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold',
            result ? 'bg-ink text-white hover:bg-slate-700' : 'border border-slate-300 bg-slate-100 text-slate-500',
          )}
        >
          <Printer size={17} aria-hidden="true" /> Print 1-Page Coaching Summary
        </button>
        <p className="mt-2 text-center text-[0.72rem] text-slate-500">
          {result ? 'Letter, portrait, 100% scale, headers off. Choose “Save as PDF” to export.' : 'Available once a route is shown.'}
        </p>
      </div>
      <p className="px-1 text-[0.72rem] leading-snug text-slate-500">
        {assessment.demoId ? 'Fictional demonstration. ' : ''}Fit is an advisory index, not a probability and not an admission, housing or
        employment decision. Confirm the route with the fellow.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */
export default function ScorerRouterView({ navigate, onPrintBrief, demoSlot }) {
  const { assessment, intake, audition, official, setScore } = useAssessment();
  const route = useMemo(() => assessForRouting(assessment), [assessment]);
  const ranges = useMemo(() => fitRanges(assessment), [assessment]);
  const advisory = useMemo(() => advisoryEvidence(audition), [audition]);
  const stage = releaseStage(intake.releaseStage);
  const result = route.result;
  const announce =
    route.kind === 'routed'
      ? `First coaching option: ${TRACK_NAMES[result.primary.trackId]}, fit index ${result.primary.fit}, ${statusLabel(result.primary.status)}. Another option: ${TRACK_NAMES[result.secondary.trackId]}.`
      : route.kind === 'incomplete'
        ? `${route.missing.length} of ${DIMENSION_ORDER.length} dimensions left to score.`
        : 'Scoring is not open for this session.';

  return (
    <div className="page" data-testid="scorer-view">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">
            Gate 2 <span aria-hidden="true">/</span> Track-fit assessment
          </p>
          <h1 className="page-title !text-ink">Career practice &amp; coaching</h1>
          <p className="lede max-w-[62ch]">
            Compare practice areas using six observations. Let the fellow choose what to explore next and confirm availability with CROP staff.
          </p>
        </div>
        <p className="text-right text-xs text-slate-500">
          Session date
          <strong className="block text-sm text-ink">{todayLabel()}</strong>
        </p>
      </header>

      <SessionBar demoSlot={demoSlot} />
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 space-y-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl text-ink">Six universal dimensions</h2>
            <p className="text-xs text-slate-500">Use 2 or 4 for behavior between the descriptions.</p>
          </div>
          {!official && (
            <p
              className="flex items-start gap-2 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700"
              data-testid="reference-note"
            >
              <LockKeyhole size={16} className="mt-0.5" aria-hidden="true" />
              <span>Reference mode. The score buttons unlock for a post-release intake once Gate 1 is cleared.</span>
            </p>
          )}
          {DIMENSION_ORDER.map((d, i) => (
            <ProbeCard
              key={d}
              id={d}
              index={i}
              official={official}
              value={assessment.scores[d]}
              setScore={setScore}
              evidence={advisory[d]}
            />
          ))}
          <ReadinessEvidence
            key={assessment.epoch}
            assessment={assessment}
            audition={audition}
            official={official}
            defaultTrack={assessment.preferredTrack || result?.primary.trackId || TRACK_ORDER[0]}
            navigate={navigate}
          />
          <RecruiterNotes />
        </div>

        <aside
          className="min-w-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pb-2 lg:pr-1"
          aria-label="Recommended route"
        >
          <RoutingPanel
            route={route}
            ranges={ranges}
            assessment={assessment}
            stage={stage}
            navigate={navigate}
            onPrintBrief={onPrintBrief}
          />
        </aside>
      </div>

      {/* Small screens: the route sits below the rubrics, so keep the live answer in reach. */}
      <div className="sticky bottom-2 z-10 mt-4 lg:hidden">
        <button
          type="button"
          data-testid="mobile-route-bar"
          onClick={() => jumpTo('routing-panel')}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-ink bg-ink px-4 py-2.5 text-left text-sm text-white shadow-lg"
        >
          <span className="min-w-0 truncate">
            {result
              ? `Primary: ${TRACK_SHORT[result.primary.trackId]} · ${result.primary.fit}%`
              : route.kind === 'incomplete'
                ? `${DIMENSION_ORDER.length - route.missing.length} of ${DIMENSION_ORDER.length} scored`
                : 'Scoring not open yet'}
          </span>
          <span className="flex shrink-0 items-center gap-1 font-semibold">
            Route <ArrowDown size={15} aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
}
