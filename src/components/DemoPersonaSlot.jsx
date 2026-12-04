import React from 'react';
import { FlaskConical } from 'lucide-react';
import { DEMO_PERSONAS } from '../data/demoPersonas.js';
import { useAssessment } from '../context/AssessmentContext.jsx';

/**
 * "Load demo persona" switcher in the scorer's session bar.
 *
 * One pick fills the six scores, readiness checks, release stage, sourcing channel, track
 * interest, observation tags, the audition boxes and the coach note, so the chart, the route
 * cards and the printable brief are all live at once. Profiles are fictional (src/data/demoPersonas.js).
 */
export default function DemoPersonaSlot() {
  const { assessment, loadDemo } = useAssessment();
  const active = DEMO_PERSONAS.find((p) => p.id === assessment.demoId);
  return (
    <div className="block min-w-0" data-testid="demo-slot">
      <label htmlFor="demo-persona" className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <FlaskConical size={13} aria-hidden="true" /> Load demo persona
      </label>
      <select
        id="demo-persona"
        className="w-full rounded-md border border-dashed border-slate-400 bg-white px-2 py-2 text-sm"
        value={active ? active.id : ''}
        onChange={(e) => {
          if (e.target.value) loadDemo(e.target.value);
        }}
      >
        <option value="" disabled>
          Choose a fictional profile…
        </option>
        {DEMO_PERSONAS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.alias} · {p.title}
          </option>
        ))}
      </select>
      {active && (
        <p className="mt-1 text-xs leading-snug text-slate-600" data-testid="demo-blurb">
          <b className="text-slate-800">{active.badge}.</b> {active.background}
        </p>
      )}
    </div>
  );
}
