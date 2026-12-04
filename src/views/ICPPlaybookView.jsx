import React, { useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowDown, ArrowRight, BookOpen, Check, ChevronDown,
  Compass, Flag, Headphones, HeartHandshake, ListChecks, MessagesSquare,
  Search, Signpost, Telescope, Wrench, X,
} from 'lucide-react';
import {
  BRIDGES, DIMENSIONS, ICP_TRACKS, RESEARCH_FOUNDATION, ROUTING, TRACK_ORDER, TRACKS,
} from '../data/cropData.js';
import { searchTranslator } from '../utils/scoringEngine.js';
import { TRACK_SHORT } from '../utils/labels.js';
import './playbook.css';

// Short index labels only. The guide, checks and practice plans come from the handoff.
const TABS = {
  sales: { short: 'Software Sales', icon: MessagesSquare },
  cs: { short: 'Customer Success', icon: Headphones },
  counseling: { short: 'Counseling', icon: HeartHandshake },
  trades: { short: 'Skilled Trades', icon: Wrench },
};
// A track appears here once its ICP_TRACKS guide exists, so a new scoring track never shows a blank tab.
const PLAYBOOK_TRACKS = TRACK_ORDER.filter((id) => ICP_TRACKS[id]);
const SECTIONS = [
  ['indicators', 'Indicators'], ['signals', 'Field signals'], ['translator', 'Translator'],
  ['bridges', 'Bridge plans'], ['coach', 'Coach reference'],
];
const MODES = [
  { id: 'green', short: 'Green', title: 'Green flags: observed evidence', icon: Check },
  { id: 'amber', short: 'Amber', title: 'Recruiter Trap: False Positives', icon: AlertTriangle },
  { id: 'red', short: 'Red', title: 'Red flags: practice needed', icon: Flag },
];
const pad = (n) => String(n).padStart(2, '0');

// Keep fragment URLs reserved for the app router. Move keyboard focus as well as the viewport.
function visit(id, open = false) {
  const target = document.getElementById(id);
  if (!target) return;
  if (open) target.open = true;
  const focusTarget = target.tagName === 'DETAILS' ? target.querySelector('summary') : target;
  focusTarget?.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}

function TabBar({ current, onChange, prefix }) {
  const refs = useRef({});
  const handleKeys = (event, index) => {
    const last = PLAYBOOK_TRACKS.length - 1;
    const next = { ArrowRight: (index + 1) % (last + 1), ArrowLeft: (index + last) % (last + 1), Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const id = PLAYBOOK_TRACKS[next];
    onChange(id);
    refs.current[id]?.focus();
  };
  return (
    <div className="pb-tabs" role="tablist" aria-label="Career tracks">
      {PLAYBOOK_TRACKS.map((id, i) => {
        const { short, icon: Icon } = TABS[id] ?? { short: TRACK_SHORT[id], icon: BookOpen };
        return <button type="button" key={id} id={`${prefix}-tab-${id}`} role="tab"
          aria-selected={id === current} aria-controls={`${prefix}-panel-${id}`}
          tabIndex={id === current ? 0 : -1} ref={(node) => { refs.current[id] = node; }}
          onKeyDown={(e) => handleKeys(e, i)} onClick={() => onChange(id)}>
          <Icon size={18} aria-hidden="true" /><span>{short}</span>
        </button>;
      })}
    </div>
  );
}

function Profile({ guide, openAudition }) {
  return <section className="pb-profile" aria-label="Track profile">
    <div className="pb-profile-copy">
      <span className="pb-kicker"><i aria-hidden="true" />Track profile <span aria-hidden="true">/</span> {pad(PLAYBOOK_TRACKS.indexOf(guide.trackId) + 1)}</span>
      <h2>{guide.label}</h2>
      <p className="pb-oneliner">{guide.oneLiner}</p>
      <p className="pb-portrait">{guide.icp.join(' ')}</p>
    </div>
    <aside className="pb-question" aria-label="Field question">
      <div className="pb-chartlines" aria-hidden="true" />
      <span className="pb-kicker"><Compass size={17} aria-hidden="true" />The field question</span>
      <p>{guide.predictiveQuestion}</p>
      <button type="button" className="pb-audition" onClick={openAudition}>Open the practice task <ArrowRight size={16} aria-hidden="true" /></button>
    </aside>
  </section>;
}

function SectionHeading({ id, n, title, intro }) {
  return <div className="pb-heading">
    <div className="pb-headingline"><span className="pb-folio" aria-hidden="true">{pad(n)}</span><h2 className="section-title" id={id} tabIndex={-1}>{title}</h2></div>
    {intro && <p>{intro}</p>}
  </div>;
}

function Caret() { return <ChevronDown className="pb-caret" size={16} aria-hidden="true" />; }
function Indicators({ guide, id }) {
  return <section aria-labelledby={id}>
    <SectionHeading id={id} n={1} title="What to observe" intro="Open an indicator for the probe to use and the behavior it helps you see." />
    <div className="pb-sheet pb-indicators">
      {guide.indicators.map((ind, i) => {
        const flags = [ind.flag].flat().filter(Boolean);
        return <details className="pb-disclosure" key={ind.id} open={i === 0}>
          <summary><span className="pb-ind-id">{ind.id}</span><span className="pb-summary-title">{ind.name}</span><Caret /></summary>
          <div className="pb-answer">
            <span className="pb-caption"><Telescope size={15} aria-hidden="true" />Observation probe</span><p>{ind.observe}</p>
            <span className="pb-caption">Why it matters</span><p>{ind.predicts}</p>
            <div className="pb-chips" aria-label="Related dimensions">{ind.dimensions.map(d => <span key={d}>{DIMENSIONS[d].label}</span>)}</div>
            {flags.length > 0 && <p className="pb-small"><b>Audition check:</b> {flags.map(f => TRACKS[guide.trackId].flags[f].label).join(' · ')}</p>}
          </div>
        </details>;
      })}
    </div>
  </section>;
}

function FieldSignals({ guide, id, prefix }) {
  const [mode, setMode] = useState('amber');
  const current = MODES.find(m => m.id === mode);
  return <section aria-labelledby={id}>
    <SectionHeading id={id} n={2} title="Field signals" intro="Separate what you saw from what you still need to test." />
    <div className={`pb-signals pb-mode-${mode}`}>
      <div role="group" aria-label="Signal type" className="pb-mode-select">
        {MODES.map(({ id: key, short, title, icon: Icon }) => <button type="button" key={key}
          aria-pressed={mode === key} aria-label={`${short}: ${title}`} onClick={() => setMode(key)}>
          <Icon size={15} aria-hidden="true" />{short}
        </button>)}
      </div>
      <div className="pb-signal-intro">
        <div className="pb-kicker">{mode === 'green' ? 'Green · Build on this' : mode === 'red' ? 'Red · Offer a next step' : 'Amber · Verify the impression'}</div>
        <h3>{current.title}</h3>
        <p>{mode === 'amber' ? guide.topFalsePositive : mode === 'green' ? 'Look for a repeatable action, not a credential or a first impression.' : 'A gap is a reason to practice, not to close a track. Open a named bridge for its plan.'}</p>
      </div>
      {mode === 'amber' && <div className="pb-signal-rows">
        {guide.falsePositiveDecoder.map((item, i) => <details key={item.looksLike} className="pb-disclosure" open={i === 0}>
          <summary><span className="pb-summary-title">{guide.flagTable.falsePositive[i]}</span><Caret /></summary>
          <div className="pb-answer"><span className="pb-caption">Why it can mislead</span><p>{item.whyItFools}</p>
            <div className="pb-test"><strong>Test it</strong><p>{item.test}</p></div>
          </div>
        </details>)}
      </div>}
      {mode === 'green' && <ul className="pb-signal-list">{guide.flagTable.green.map(line => <li key={line}><Check size={16} aria-hidden="true" /><span>{line}</span></li>)}</ul>}
      {mode === 'red' && <ul className="pb-signal-list">{guide.flagTable.red.map(row => <li key={row.text}><Flag size={16} aria-hidden="true" /><div>{row.text}
        {row.bridgeId && <button type="button" className="pb-textbtn" onClick={() => visit(`${prefix}-bridge-${row.bridgeId}`, true)}>{BRIDGES[row.bridgeId].name}<ArrowDown size={13} aria-hidden="true" /></button>}
        {row.note && <p className="pb-small">{row.note}</p>}
      </div></li>)}</ul>}
    </div>
  </section>;
}

const BATCH = 4;
function Translator({ track, id, prefix }) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all');
  const [limit, setLimit] = useState(BATCH);
  const input = useRef(null);
  const matches = useMemo(() => (scope === 'all' ? PLAYBOOK_TRACKS.flatMap((t) => searchTranslator(query, t)) : searchTranslator(query, track)), [query, scope, track]);
  const changeQuery = (text) => { setQuery(text); setLimit(BATCH); };
  const changeScope = (value) => { setScope(value); setLimit(BATCH); };
  const clear = () => { changeQuery(''); input.current?.focus(); };
  return <section className="pb-translator" aria-labelledby={id}>
    <SectionHeading id={id} n={3} title="Lived-experience translator" intro="Start with work the fellow has done. Verify the skill with a question, not a program name." />
    <div className="pb-searchbox">
      <div className="pb-searchcontrols">
        <div><label className="pb-field-label" htmlFor={`${prefix}-search`}>Search experiences or skills</label>
          <div className="pb-inputwrap"><Search size={17} aria-hidden="true" /><input id={`${prefix}-search`} ref={input} type="search" value={query} autoComplete="off" spellCheck={false} onChange={e => changeQuery(e.target.value)} placeholder="e.g. OMCP, Defy, CALPIA…" />
            {query && <button type="button" className="pb-clear" aria-label="Clear translator search" onClick={clear}><X size={15} aria-hidden="true" /></button>}
          </div>
        </div>
        <div><label className="pb-field-label" htmlFor={`${prefix}-scope`}>Search scope</label><select id={`${prefix}-scope`} value={scope} onChange={e => changeScope(e.target.value)}>
          <option value="all">All four tracks</option><option value="current">This track · {TABS[track].short}</option>
        </select></div>
      </div>
      <div className="pb-results-bar"><span className="pb-kicker">Experience index</span><span role="status" aria-live="polite" aria-atomic="true">{matches.length} {matches.length === 1 ? 'match' : 'matches'}{matches.length > limit ? ` · showing ${limit}` : ''}</span></div>
      {matches.length === 0 ? <div className="pb-empty"><Search size={24} aria-hidden="true" /><h3>No matching experiences</h3><p>Try a program acronym, a shorter phrase, or a skill such as listening.</p>
        <div className="pb-empty-actions">{query && <button type="button" className="pb-secondary" onClick={clear}>Clear search</button>}{scope === 'current' && <button type="button" className="pb-secondary" onClick={() => changeScope('all')}>Search all tracks</button>}</div>
      </div> : <div className="pb-results">
        <table className="pb-table" aria-label="Lived-experience translations"><thead><tr>{['Experience & track','Demonstrated skill','Verification question','Caution'].map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{matches.slice(0,limit).map(row=><tr key={row.id}><th scope="row" tabIndex={-1}><span className="pb-result-track">{TABS[row.trackId].short}</span><br/>{row.experience}</th><td>{row.built}</td><td>{row.verify}</td><td>{row.caution}</td></tr>)}</tbody></table>
        {matches.slice(0, limit).map((row, i) => <details key={row.id} className="pb-disclosure pb-experience" open={i === 0}>
          <summary><span className="pb-result-track">{TABS[row.trackId].short}</span><span className="pb-summary-title">{row.experience}</span><Caret /></summary>
          <dl className="pb-translation-body"><div><dt>Demonstrated skill</dt><dd>{row.built}</dd></div><div><dt>Verification question</dt><dd>{row.verify}</dd></div><div><dt>Caution</dt><dd>{row.caution}</dd></div></dl>
        </details>)}
      </div>}
      {limit < matches.length && <button type="button" className="pb-more" onClick={() => {
        const firstNew = limit; setLimit(limit + BATCH);
        requestAnimationFrame(() => { const wrap=document.getElementById(id)?.closest('section'); const tbl=wrap?.querySelector('.pb-table'); const selector=tbl?.getBoundingClientRect().width ? '.pb-table tbody th' : '.pb-experience summary'; wrap?.querySelectorAll(selector)[firstNew]?.focus(); });
      }}>Show {Math.min(BATCH, matches.length - limit)} more experiences <ArrowDown size={15} aria-hidden="true" /></button>}
    </div>
  </section>;
}

function BridgePlans({ guide, id, prefix }) {
  // Group repeated bridge names (e.g. regular and intensive Digital Agility), retaining every trigger.
  const groups = new Map();
  for (const t of guide.bridgeTriggers) {
    if (!groups.has(t.bridgeId)) groups.set(t.bridgeId, []);
    groups.get(t.bridgeId).push(t);
  }
  if (!groups.has('TARGETED_SPRINT')) groups.set('TARGETED_SPRINT', [{
    condition: `This track’s fit is at least ${ROUTING.BRIDGE_FLOOR} but below ${ROUTING.READY_THRESHOLD}, with no other bridge attached.`,
    route: 'Work on the two coaching priorities for this track.', timing: 'Day-30 re-score',
  }]);
  groups.set('FOUNDATION', [{ condition: `No track has reached ${ROUTING.BRIDGE_FLOOR}% fit yet.`, route: 'Keep a lean track and an alternate open with the fellow.', timing: 'Day-30 re-score' }]);
  return <section aria-labelledby={id}>
    <SectionHeading id={id} n={4} title="Practice bridges" intro="Find the observed starting point, agree on a practice plan, then check for a visible change. Use the scorer for individual start timing." />
    <div className="pb-sheet pb-bridge-list">
      {[...groups].map(([bridgeId, triggers]) => <details key={`${guide.trackId}-${bridgeId}`} id={`${prefix}-bridge-${bridgeId}`} className="pb-disclosure pb-bridge">
        <summary><Signpost size={17} aria-hidden="true" /><span className="pb-summary-title">{BRIDGES[bridgeId].name}</span><Caret /></summary>
        <div className="pb-bridge-body"><div className="pb-criteria"><span className="pb-caption">When to use it</span>
          {triggers.map(t => <div key={t.condition}><b>{t.condition}</b><p>{t.route}</p><span className="pb-time">{t.timing}</span></div>)}
        </div><div className="pb-practice"><span className="pb-caption">Practice plan</span><p>{BRIDGES[bridgeId].plan}</p><span className="pb-caption">Observable exit</span><p>{BRIDGES[bridgeId].exit}</p></div></div>
      </details>)}
    </div>
  </section>;
}

function CoachReference({ guide, id }) {
  return <section aria-label="Separate coach placement reference" className="pb-coach">
    <details className="pb-disclosure" id={id} key={guide.trackId}>
      <summary><BookOpen size={22} aria-hidden="true" /><span><span className="pb-kicker">Coach reference only · Not scored</span><span className="pb-coach-title">Placement checks</span></span><Caret /></summary>
      <div className="pb-coach-body"><p>{RESEARCH_FOUNDATION.use}</p>
        {guide.regionNote && <p><b>Regional planning:</b> {guide.regionNote}</p>}
        {guide.eligibilityNote && <p><b>Certification reference:</b> {guide.eligibilityNote}</p>}
        <dl>{guide.placementChecks.map((row, i) => <div key={i}><dt>{row.condition}</dt><dd>{row.action}</dd></div>)}</dl>
      </div>
    </details>
  </section>;
}

export default function ICPPlaybookView({ track, setTrack, navigate }) {
  const current = PLAYBOOK_TRACKS.includes(track) ? track : PLAYBOOK_TRACKS[0];
  const guide = ICP_TRACKS[current];
  const prefix = `pb-${useId()}`;
  const labelId = (key) => `${prefix}-${key}`;
  return <div className="page crop-playbook">
    <header className="pb-intro">
      <div className="eyebrow pb-kicker"><BookOpen size={15} aria-hidden="true" />Staff review copy</div>
      <h1 className="page-title">Career practice playbook</h1>
      <p className="lede">Explore each track with the fellow. Look for observable behavior, test first impressions, and agree on what to practice next.</p>
    </header>
    <TabBar current={current} onChange={setTrack} prefix={prefix} />
    {PLAYBOOK_TRACKS.filter(t => t !== current).map(t => <div key={t} id={`${prefix}-panel-${t}`} role="tabpanel" aria-labelledby={`${prefix}-tab-${t}`} hidden />)}
    <div className="pb-track-panel" id={`${prefix}-panel-${current}`} role="tabpanel" aria-labelledby={`${prefix}-tab-${current}`}>
      <Profile guide={guide} openAudition={() => navigate('audition', { track: current })} />
      <nav className="pb-index" aria-label="Jump to guide section"><span className="pb-caption"><ListChecks size={15} aria-hidden="true" />In this guide</span>
        {SECTIONS.map(([key, label]) => <button type="button" key={key} onClick={() => visit(labelId(key), key === 'coach')}>{label}<ArrowDown size={12} aria-hidden="true" /></button>)}
      </nav>
      <p className="pb-context">In outreach, explore interests without scoring. Coaching observations start after CROP Admissions confirms intake. {current === 'counseling' && 'No personal history is scored. Counseling is staff tabletop only until clinical and site signoff.'}</p>
      <div className="pb-observation-grid">
        <Indicators key={`i-${current}`} guide={guide} id={labelId('indicators')} />
        <FieldSignals key={`s-${current}`} guide={guide} id={labelId('signals')} prefix={prefix} />
      </div>
      <Translator track={current} id={labelId('translator')} prefix={prefix} />
      <BridgePlans guide={guide} id={labelId('bridges')} prefix={prefix} />
      <CoachReference guide={guide} id={labelId('coach')} />
    </div>
  </div>;
}
