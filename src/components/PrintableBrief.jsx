import React from 'react';
import { BRIDGES, DIMENSION_ORDER, ROUTING, TRACK_ORDER } from '../data/cropData.js';
import { makeAdmissionsBrief } from '../utils/scoringEngine.js';
import { noteChoices, releaseStage } from '../context/draft.js';
import { DIMENSION_SHORT, TRACK_NAMES, bridgeTiming, statusLabel, timingLabel, todayLabel } from '../utils/labels.js';

/** One-page coaching summary. Free text, names and referral source never render here. */
const CADENCE = 'Re-score every 30 days; talk with the fellow about the next step once they demonstrate the exit task.';
const BRIDGE_GROUPS = ['Start here', 'Before the track starts', 'Bridge period', 'Runs alongside the start'];

function groupBridges(brief) {
  const groups = new Map();
  for (const b of brief.bridges) {
    const g = bridgeTiming(b, brief.primary.startTiming);
    groups.set(g, [...(groups.get(g) || []), b]);
  }
  return BRIDGE_GROUPS.filter((g) => groups.has(g)).map((g) => [g, groups.get(g)]);
}

const H2 = ({ children }) => (
  <h2 className="mb-[2pt] border-b border-black pb-[1pt] text-[7.5pt] font-bold uppercase tracking-[0.08em]">{children}</h2>
);

function FitRow({ label, value, primary, secondary }) {
  return (
    <div className="flex items-center gap-[6pt]">
      <span className="w-[2.3in] shrink-0 truncate">
        {label}
        {primary ? ' (primary)' : secondary ? ' (secondary)' : ''}
      </span>
      <span className="relative h-[7pt] flex-1 border border-black">
        <span
          className="absolute inset-y-0 left-0"
          style={{ width: `${value}%`, background: primary ? '#059669' : secondary ? '#1E293B' : '#94A3B8' }}
        />
        {[ROUTING.BRIDGE_FLOOR, ROUTING.READY_THRESHOLD].map((t) => (
          <span key={t} className="absolute -bottom-[2pt] -top-[2pt] w-0 border-l border-dashed border-black" style={{ left: `${t}%` }} />
        ))}
      </span>
      <span className="w-[0.5in] shrink-0 text-right tabular-nums">{value}%</span>
    </div>
  );
}

export default function PrintableBrief({ assessment, intake, notes }) {
  const brief = makeAdmissionsBrief(assessment);
  if (!brief) return null;
  const stage = releaseStage(intake?.releaseStage);
  const tags = noteChoices.filter((n) => notes?.includes(n.id)).map((n) => n.label);
  // Three type sizes keep every possible route on one page. The engine can attach multiple
  // bridges (Counseling, every score at 1, both checks not yet met); that case is in the browser test.
  const load = brief.bridges.length;
  const size = load >= 6 ? 'text-[7.6pt] leading-[1.18]' : load >= 2 ? 'text-[8.2pt] leading-[1.22]' : 'text-[9.4pt] leading-[1.3]';
  const showCadence = brief.bridges.some((b) => b.exit.endsWith(CADENCE));

  return (
    <article
      data-testid="printable-brief"
      aria-label="Coaching conversation summary"
      className={`mx-auto w-full max-w-[7.5in] bg-white font-sans text-black ${size}`}
      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
    >
      <header className="flex items-end justify-between gap-[12pt] border-b-2 border-black pb-[4pt]">
        <div>
          <p className="text-[7.5pt] font-bold uppercase tracking-[0.14em]">Talent Compass · independent prototype</p>
          <h1 className="font-display text-[19pt] leading-none">{brief.title}</h1>
        </div>
        <div className="text-right">
          <p className="text-[11pt] font-bold leading-tight">{brief.label}</p>
          <p>
            {assessment.demoId ? 'Fictional demo, not a fellow record · ' : ''}Prepared {todayLabel()} · Engine v{brief.engineVersion}
          </p>
        </div>
      </header>

      <dl className="mt-[5pt] grid grid-cols-2 gap-x-[10pt] gap-y-[1pt]">
        <div>
          <dt className="text-[7pt] font-bold uppercase tracking-[0.08em]">Release stage</dt>
          <dd>{stage ? stage.label : 'Not recorded'}</dd>
        </div>
        <div>
          <dt className="text-[7pt] font-bold uppercase tracking-[0.08em]">Self-stated track interest</dt>
          <dd>{brief.preferredTrack ? TRACK_NAMES[brief.preferredTrack] : 'Not stated'}</dd>
        </div>
      </dl>

      <div className="mt-[6pt] grid grid-cols-2 gap-[8pt]">
        {[brief.primary, brief.secondary].map((route, i) => (
          <section key={route.trackId} className={`px-[7pt] py-[5pt] ${i === 0 ? 'border-2 border-black' : 'border border-black'}`}>
            <p className="text-[7pt] font-bold uppercase tracking-[0.1em]">
              {i === 0 ? 'First option to discuss' : 'Another option to discuss'}
            </p>
            <p className="flex items-baseline justify-between gap-[6pt]">
              <strong className={`font-display font-normal ${i === 0 ? 'text-[14pt]' : 'text-[12pt]'} leading-tight`}>
                {TRACK_NAMES[route.trackId]}
              </strong>
              <span className="text-[12pt] font-bold tabular-nums">{route.fit}%</span>
            </p>
            <p>
              {statusLabel(route.status)}. {timingLabel(route.startTiming)}.
            </p>
          </section>
        ))}
      </div>

      <p className="mt-[5pt]">
        <strong>Next step. </strong>
        {brief.nextStep}
      </p>
      {brief.closeCall && (
        <p>
          <strong>Decision note. </strong>
          {brief.closeCall}
        </p>
      )}

      <section className="mt-[6pt]">
        <H2>
          Track fit (dashed lines: {ROUTING.BRIDGE_FLOOR}% bridge floor, {ROUTING.READY_THRESHOLD}% fit reference)
        </H2>
        <div className="space-y-[2.5pt]">
          {TRACK_ORDER.map((id) => (
            <FitRow
              key={id}
              label={TRACK_NAMES[id]}
              value={brief.fit[id]}
              primary={id === brief.primary.trackId}
              secondary={id === brief.secondary.trackId}
            />
          ))}
        </div>
        <p className="mt-[3pt]">
          <strong>Six scores (1–5): </strong>
          {DIMENSION_ORDER.map((id) => `${DIMENSION_SHORT[id]} ${brief.scores[id]}`).join(' · ')}
        </p>
      </section>

      <div className="mt-[6pt] grid grid-cols-2 gap-[10pt]">
        <section>
          <H2>Top strengths</H2>
          {brief.strengths.map((s) => (
            <p key={s.label}>
              {s.label}{' '}
              <span className="tabular-nums">
                ({s.score}/5, {s.level})
              </span>
            </p>
          ))}
          <p className="mt-[2pt]">
            <strong>Checks still to verify: </strong>
            {brief.pending.length ? brief.pending.join('; ') : 'none outstanding'}.
          </p>
        </section>
        <section>
          <H2>Coaching gaps</H2>
          {brief.priorities.map((p, i) => (
            <p key={p.label}>
              <strong>
                {i + 1}. {p.label}:{' '}
              </strong>
              {p.action}
            </p>
          ))}
        </section>
      </div>

      <section className="mt-[6pt]">
        <H2>Pre-track bridge plan and exit evidence</H2>
        {brief.bridges.length === 0 && <p>No bridge attached. Follow the next step above.</p>}
        {groupBridges(brief).map(([group, bridges]) => (
          <div key={group}>
            <p className="text-[7pt] font-bold uppercase tracking-[0.08em]">{group}</p>
            {bridges.map((b) => {
              const intensive = b.exit.endsWith(CADENCE);
              const exit = intensive ? b.exit.slice(0, -CADENCE.length).trimEnd() : b.exit;
              return (
                <p key={b.id}>
                  <strong>{intensive ? `Intensive ${BRIDGES[b.id].name}` : b.label}. </strong>
                  {b.plan} <strong>Exit: </strong>
                  {exit}
                </p>
              );
            })}
          </div>
        ))}
        {showCadence && (
          <p>
            <strong>Intensive bridges: </strong>30-day checkpoints, up to 90 days. {CADENCE}
          </p>
        )}
      </section>

      {tags.length > 0 && (
        <section className="mt-[6pt]">
          <H2>Recruiter notes (observed behavior)</H2>
          {tags.length > 0 && <p>{tags.join(' · ')}</p>}
        </section>
      )}

      <footer className="mt-[6pt] border-t border-black pt-[3pt] text-[7.6pt] leading-[1.25]">
        <p>
          <strong>Day-30 checkpoint. </strong>
          {brief.checkpoint}
        </p>
        <p>{brief.disclaimer} Fit is an advisory index, not a probability. Confirm the route with the fellow.</p>
      </footer>
    </article>
  );
}
