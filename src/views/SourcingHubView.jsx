import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, ClipboardCopy, FileText, KeyRound, Layers, MapPin, Printer, Search, ShieldCheck, Users, X } from 'lucide-react';
import { ENGINE_KEY_TO_SOURCING_TRACK, OUTREACH_TEMPLATES, OUTREACH_VARIABLES, PARTNER_FACT_SHEET, PILOT_CHANNEL_IDS, SIGNAL_TIERS, SOURCING_CATEGORIES, SOURCING_CHANNELS, SOURCING_REGIONS } from '../data/cropData.js';
import { filterSourcingChannels, OUTREACH_LIMITS, renderOutreach } from '../utils/scoringEngine.js';
import { OutreachBody } from '../components/PartnerPrint.jsx';
import { Toast, useToast } from '../components/ui.jsx';
import './sourcing.css';

const EMPTY = Object.freeze({});
const DEFAULT_FILTERS = Object.freeze({ preset: 'pilot' });
const sameLabels = options => options.map(value => [value, value]);
const FACETS = [
  { key: 'signalTier', label: 'Partner setting', options: Object.values(SIGNAL_TIERS).map(t => [t.id, t.shortLabel]) },
  { key: 'region', label: 'Region', options: sameLabels(SOURCING_REGIONS) },
  { key: 'track', label: 'Track', options: Object.entries(ENGINE_KEY_TO_SOURCING_TRACK) },
];
/** Color is a second cue only: every badge also says its tier in words. */
const TIER_STYLE = {
  'High-Signal Track-Specific': { tone: 'signal', Icon: Check },
  'Pre-Release High-Access': { tone: 'access', Icon: KeyRound },
  'High-Volume Broad Intake': { tone: 'volume', Icon: Layers },
};
const TEMPLATE_LABELS = { 'partner-guide': 'Partner fact sheet (one page)' };
const DETAILS = {
  RECRUITER_NAME: ['Recruiter name', 'Recruiter’s work name'],
  COHORT_START_DATE: ['Cohort start date', 'Month day, year'],
  FACILITY_OR_PARTNER_NAME: ['Facility or partner name', 'Referring organization'],
  REGION: ['Region', 'Cohort or partner region'],
  CONTACT_EMAIL: ['Recruiter work email', 'Work email'],
  CONTACT_PHONE: ['Recruiter work phone', 'Work phone with area code'],
};
const CHECKS = [
  ['gate1Cleared', 'Admissions has cleared Gate 1.'],
  ['officialAudition', 'An official post-clearance audition is scheduled (not a practice visit).'],
  ['confirmationAttached', 'I attached the confirmed date, local time and time zone, venue or link, and arrival instructions in the approved messaging tool.'],
];
const reminderId = 'audition-prep';
function chosen(filters, facet) {
  const v = filters[facet.key];
  return (Array.isArray(v) ? v : v ? [v] : []).filter(item => item !== 'All' && item !== '').map(item =>
    facet.key === 'track' ? facet.options.find(([, label]) => label === item)?.[0] || item : item);
}

function PillGroup({ facet, filters, setFilters }) {
  const picked = chosen(filters, facet);
  const set = values => setFilters({ ...filters, [facet.key]: values });
  return <div className="sh-pill-group" role="group" aria-label={facet.label}>
    <span className="sh-pill-label" aria-hidden="true">{facet.label}</span>
    <div className="sh-pills">
      <button type="button" className="sh-pill" aria-pressed={picked.length === 0} onClick={() => set([])}>All</button>
      {facet.options.map(([value, label]) => {
        const tier = facet.key === 'signalTier' ? TIER_STYLE[value] : null;
        return <button type="button" key={value} className={'sh-pill' + (tier ? ` sh-pill-${tier.tone}` : '')} aria-pressed={picked.includes(value)} onClick={() => set([value])}>
          {tier && <i aria-hidden="true" />}{label}
        </button>;
      })}
    </div>
  </div>;
}

function DirectoryFilters({ filters, setFilters }) {
  const query = filters.query || '';
  const preset = filters.preset;
  const searchId = useId();
  const active = FACETS.some(f => chosen(filters, f).length) || query || filters.includeStatewideInRegion === false;
  return <div className="sh-filters card">
    <div className="sh-filter-top"><span className="sh-micro"><Layers size={16} aria-hidden="true"/>Directory scope</span>
      <div className="sh-switch" role="group" aria-label="Directory scope">
        {[['pilot', `Pilot ${PILOT_CHANNEL_IDS.length}`], ['all', `All ${SOURCING_CHANNELS.length}`]].map(([id, label]) => <button key={id} type="button" aria-pressed={id === preset} onClick={() => setFilters({ ...filters, preset: id })}>{label}</button>)}
      </div>
    </div>
    <p className="sh-aside">The pilot list is a shortcut, not a ranking. Referral source never changes readiness or the coaching offered. No rosters or participant details.</p>
    <label className="sh-sr" htmlFor={searchId}>Search channels</label>
    <div className="sh-search"><Search size={18} aria-hidden="true"/><input id={searchId} type="search" value={query} autoComplete="off" spellCheck={false} placeholder="Search partner settings or suggested contacts" onChange={e => setFilters({ ...filters, query: e.target.value })}/></div>
    <div className="sh-pill-stack">{FACETS.map(f => <PillGroup key={f.key} facet={f} filters={filters} setFilters={setFilters}/>)}</div>
    <label className="sh-check sh-statewide"><input type="checkbox" checked={filters.includeStatewideInRegion !== false} onChange={e => setFilters({ ...filters, includeStatewideInRegion: e.target.checked })}/><span>Include statewide channels when a local region is selected</span></label>
    {active && <button type="button" className="sh-text-button" onClick={() => setFilters({ preset })}>Clear filters</button>}
  </div>;
}

function TierBadge({ tier }) {
  const { tone, Icon } = TIER_STYLE[tier] || TIER_STYLE['High-Signal Track-Specific'];
  return <span className={`sh-tier sh-tier-${tone}`}><Icon size={13} aria-hidden="true"/>{SIGNAL_TIERS[tier]?.shortLabel ?? tier}</span>;
}

function ChannelCard({ channel, onUse, first }) {
  const c = channel;
  return <article className="card sh-channel">
    <div className="sh-card-kicker"><TierBadge tier={c.signalTier}/><span className="sh-location"><MapPin size={14} aria-hidden="true"/>{c.region}</span></div>
    <h3>{c.name}</h3><p className="sh-aside sh-category">{c.category}</p>
    <dl className="sh-gatekeeper"><dt>Suggested contact role · confirm locally</dt><dd>{c.gatekeeperTitle}</dd></dl>
    <div className="sh-tags" aria-label="Practice examples, not track assignments">{c.bestForTracks.map(track => <span key={track} className="sh-tag">{track}</span>)}</div>
    <details className="sh-notes" open={first || undefined}><summary><span><BookOpen size={16} aria-hidden="true"/>Partner notes for staff review</span><ChevronDown size={16} aria-hidden="true"/></summary>
      <dl>{[['Why this setting may be useful', c.whyItWorks], ['Idea for CROP staff to review', c.tacticalApproach], ['Cadence', c.cadence]].map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
    </details>
    <button type="button" className="btn sh-use" onClick={() => onUse(c)}>Use this partner in the studio <ArrowUpRight size={15} aria-hidden="true"/></button>
  </article>;
}

function CopyAction({ output, onCopied }) {
  const [mode, setMode] = useState('idle');
  const area = useRef(null);
  const textId = useId();
  useEffect(() => { if (mode === 'manual') { area.current?.focus(); area.current?.select(); } }, [mode]);
  async function copy() {
    if (!output.ready) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Manual copy required');
      await navigator.clipboard.writeText(output.copyText);
      setMode('copied');
      onCopied?.(output);
    } catch { setMode('manual'); }
  }
  return <div className="sh-copy">
    <button type="button" className="btn primary" onClick={copy} disabled={!output.ready}><ClipboardCopy size={16} aria-hidden="true"/>{mode === 'copied' ? 'Copied' : 'Copy to Clipboard'}</button>
    <span className="sh-copy-status">{mode === 'manual' ? 'Clipboard access is unavailable. Use the manual copy below.' : ''}</span>
    {mode === 'manual' && output.ready && <div className="sh-manual"><label htmlFor={textId}>Manual select-and-copy</label><p>Use Ctrl+C, ⌘C or your device’s Copy command.</p><textarea id={textId} ref={area} readOnly autoComplete="off" spellCheck={false} value={output.copyText} rows={7}/><button type="button" className="btn" onClick={() => { area.current.focus(); area.current.select(); }}>Select all text</button></div>}
  </div>;
}

function fieldError(key, value) {
  if (value.trim().length > OUTREACH_LIMITS[key]) return `Use ${OUTREACH_LIMITS[key]} characters or fewer (${value.trim().length} entered). Shorten the value before sharing.`;
  if (/[\r\n\u0000-\u001f\[\]<>]/.test(value)) return 'Remove brackets, angle brackets or control characters.';
  if (key === 'CONTACT_EMAIL') return 'Enter a work email with a complete domain.';
  if (key === 'CONTACT_PHONE') return 'Enter a valid work phone, such as (213) 555-0100.';
  return 'Check this value before sharing.';
}

function Studio({ studio, setStudio, onPrintPartner, titleRef, message, onBack, onCopied }) {
  const selectId = useId(), fieldId = useId();
  const template = OUTREACH_TEMPLATES.find(t => t.id === studio.templateId) || PARTNER_FACT_SHEET;
  const fields = studio.fields || EMPTY, checks = studio.checks || EMPTY;
  const output = renderOutreach(template.id, fields, checks);
  const sheet = template.id === PARTNER_FACT_SHEET.id ? output : renderOutreach(PARTNER_FACT_SHEET.id, fields);
  const isReminder = template.id === reminderId;
  const locked = isReminder && !CHECKS.every(([key]) => checks[key] === true);
  function fieldChange(key, value) {
    setStudio({ ...studio, fields: { ...fields, [key]: value }, checks: {}, ...(key === 'FACILITY_OR_PARTNER_NAME' || key === 'REGION' ? { partnerId: null } : {}) });
  }
  function print() {
    if (sheet.ready && onPrintPartner) onPrintPartner(Object.fromEntries(OUTREACH_VARIABLES.map(k => [k, (fields[k] || '').trim()])));
  }
  return <section className="sh-studio" aria-label="Outreach and partner fact sheet studio">
    <div className="sh-panel-heading"><span className="sh-icon"><FileText size={20} aria-hidden="true"/></span><div><p className="sh-kicker">Prepare materials</p><h2 tabIndex={-1} ref={titleRef}>Outreach & partner fact sheet studio</h2></div></div>
    <p className="sh-privacy"><ShieldCheck size={16} aria-hidden="true"/>Local draft · no sending or external storage</p>
    <p className="sh-aside">Independent prototype. Use fictional partner and contact details for the demo. Do not send or hand out drafts before CROP staff review.</p>
    <p role="status" className="sh-studio-message">{message}</p>
    <div className="sh-studio-grid">
      <div className="card sh-studio-card sh-form-col">
        <section className="sh-step"><h3><span>01</span> Choose a template</h3><label className="sh-label" htmlFor={selectId}>Template · {OUTREACH_TEMPLATES.length} options</label>
          <select id={selectId} value={template.id} onChange={e => setStudio({ ...studio, templateId: e.target.value, checks: {} })}>{OUTREACH_TEMPLATES.map(t => <option key={t.id} value={t.id}>{TEMPLATE_LABELS[t.id] || t.title}</option>)}</select>
          <details className="sh-studio-note"><summary>Recruiter guidance · not copied</summary><p>{template.recruiterNote}</p></details>
        </section>
        <section className="sh-step"><h3><span>02</span> Fill in the details</h3><p className="sh-aside">All six fields are required and shared with the partner fact sheet. The cohort start is not an appointment date.</p>
          <div className="sh-fields">{OUTREACH_VARIABLES.map(key => {
            const [label, hint] = DETAILS[key], invalid = output.invalid.includes(key), id = `${fieldId}-${key}`;
            const value = fields[key] || '';
            return <div className={'sh-field' + (key === 'FACILITY_OR_PARTNER_NAME' ? ' sh-field-wide' : '')} key={key}>
              <label htmlFor={id}>{label} <code>[{key}]</code></label><input id={id} value={value} required type={key === 'CONTACT_PHONE' ? 'tel' : key === 'CONTACT_EMAIL' ? 'email' : 'text'} autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={hint} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-error` : undefined} onChange={e => fieldChange(key, e.target.value)}/>
              {invalid && <small id={`${id}-error`} className="sh-error">{fieldError(key, value)}</small>}
            </div>;
          })}</div>
        </section>
        {isReminder && <fieldset className="sh-reminder"><legend>48-hour reminder checks</legend><p>This reminder is for an official appointment only. The app doesn’t attach or send anything.</p>
          {CHECKS.map(([key, label]) => <label className="sh-check" key={key}><input type="checkbox" checked={checks[key] === true} onChange={e => setStudio({ ...studio, checks: { ...checks, [key]: e.target.checked } })}/><span>{label}</span></label>)}
        </fieldset>}
        <p className="sh-aside sh-footnote">Copies and PDFs are yours to manage. Resetting this session can’t erase a clipboard or saved PDF.</p>
        <button type="button" className="sh-text-button" onClick={onBack}>Back to directory</button>
      </div>
      <div className="sh-preview-col">
        <div className="card sh-studio-card">
          <section className="sh-step sh-step-first"><h3><span>03</span> Live preview</h3>
            <div className="sh-proof"><div className="sh-proof-head"><span>{template.format}</span><span>{output.ready ? <><Check size={13} aria-hidden="true"/> Complete · staff review before use</> : 'Draft preview'}</span></div>
              <h4>{template.title}</h4>{locked ? <p className="sh-aside">Confirm all three reminder checks to unlock this preview.</p> : <>{output.subject && <p className="sh-subject"><b>Subject:</b> {output.subject}</p>}<OutreachBody template={template} body={output.body}/></>}
            </div>
            <p className="sh-validation" role="status">{output.ready ? 'All required details are valid.' : output.blockers.join(' ')}</p>
            <CopyAction key={JSON.stringify([output.id, output.copyText])} output={output} onCopied={onCopied}/>
          </section>
          <section className="sh-print-box"><div className="sh-micro"><Printer size={16} aria-hidden="true"/>Partner fact sheet</div>
            <p>Prints the one-page independent partner guide with these six details, whichever template is selected. Recruiter guidance and assessment information are excluded.</p>
            {template.id !== PARTNER_FACT_SHEET.id && <button className="sh-text-button" type="button" onClick={() => setStudio({ ...studio, templateId: PARTNER_FACT_SHEET.id, checks: {} })}>Preview the fact sheet</button>}
            <button type="button" className="btn primary" disabled={!sheet.ready || !onPrintPartner} onClick={print}><Printer size={16} aria-hidden="true"/>Print 1-Page Partner Fact Sheet</button>
            {!sheet.ready && <small>Complete all six details to unlock printing.</small>}
            <small>Letter, portrait, 100%, ½-inch margins, headers and footers off. If the preview spills, check these settings before saving.</small>
          </section>
        </div>
      </div>
    </div>
  </section>;
}

const TABS = [
  ['directory', 'California Channel Directory', Users],
  ['studio', 'Outreach & Partner Fact Sheet Studio', FileText],
];

/** Controlled by the shell. Only ephemeral interface feedback lives in this view. */
export default function SourcingHubView({ filters = DEFAULT_FILTERS, setFilters, studio = EMPTY, setStudio, onPrintPartner }) {
  const currentFilters = { ...(filters || {}), preset: filters?.preset === 'all' ? 'all' : 'pilot' };
  const currentStudio = studio || EMPTY;
  const channels = filterSourcingChannels(currentFilters);
  const titleRef = useRef(null), panelRef = useRef(null), dlg = useRef(null), cancelRef = useRef(null), tabRefs = useRef({});
  const [tab, setTab] = useState('directory');
  const [pending, setPending] = useState(null), [notice, setNotice] = useState('');
  const [toast, showToast, dismissToast] = useToast(5000);
  const dialogId = useId(), tabsId = useId();
  useEffect(() => { if (pending) { dlg.current?.showModal(); cancelRef.current?.focus(); } }, [pending]);
  function openTab(id, focusPanel) {
    setTab(id);
    if (focusPanel) requestAnimationFrame(() => { titleRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); });
  }
  function onTabKey(e, index) {
    const next = { ArrowRight: (index + 1) % TABS.length, ArrowLeft: (index + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setTab(TABS[next][0]);
    tabRefs.current[TABS[next][0]]?.focus();
  }
  function applyPartner(c) {
    const fields = { ...currentStudio.fields, FACILITY_OR_PARTNER_NAME: c.name, REGION: c.region };
    setStudio({ ...currentStudio, partnerId: c.id, fields, checks: {} });
    setNotice(`Filled partner and region from the directory. ${c.name.length > OUTREACH_LIMITS.FACILITY_OR_PARTNER_NAME ? 'Use a shorter approved partner name before sharing.' : 'Review these values before sharing.'}`);
    openTab('studio', true);
  }
  function usePartner(c) {
    const f = currentStudio.fields || EMPTY;
    if ([['FACILITY_OR_PARTNER_NAME', c.name], ['REGION', c.region]].some(([key, next]) => f[key]?.trim() && f[key] !== next)) setPending(c);
    else applyPartner(c);
  }
  function closeDialog() { dlg.current?.close(); setPending(null); }
  const copied = output => showToast({ title: 'Copied to your clipboard', body: `${output.id === PARTNER_FACT_SHEET.id ? 'Partner fact sheet' : 'Template'} copied. Nothing was sent.` });
  const scopeSize = currentFilters.preset === 'all' ? SOURCING_CHANNELS.length : PILOT_CHANNEL_IDS.length;
  return <div className="page crop-sourcing">
    <header className="sh-page-heading"><p className="eyebrow">Coaching prototype / Partner directory</p><h1 className="page-title">Sourcing hub</h1><p className="lede">Explore where CROP staff might share program information. These are ideas to review, not claims of active partnerships.</p></header>
    <div className="sh-tabs" role="tablist" aria-label="Sourcing hub sections">
      {TABS.map(([id, label, Icon], i) => <button key={id} type="button" role="tab" id={`${tabsId}-${id}`} aria-selected={tab === id} aria-controls={`${tabsId}-panel`} tabIndex={tab === id ? 0 : -1} ref={el => { tabRefs.current[id] = el; }} onClick={() => openTab(id)} onKeyDown={e => onTabKey(e, i)}><Icon size={17} aria-hidden="true"/><span>{label}</span></button>)}
    </div>
    <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`} ref={panelRef} className="sh-panel">
      {tab === 'directory'
        ? <section className="sh-directory" aria-label="California channel directory">
            <div className="sh-panel-heading"><span className="sh-icon"><Users size={20} aria-hidden="true"/></span><div><p className="sh-kicker">Explore channels</p><h2 tabIndex={-1} ref={titleRef}>California channel directory</h2></div></div>
            <DirectoryFilters filters={currentFilters} setFilters={setFilters}/>
            <div className="sh-results" role="status"><strong>{channels.length}</strong> {channels.length === 1 ? 'channel' : 'channels'} <span> / {scopeSize} in this directory</span></div>
            <div className="sh-list">{channels.map((channel, i) => <ChannelCard key={channel.id} channel={channel} onUse={usePartner} first={i === 0}/>)}
              {!channels.length && <div className="card sh-empty"><Search size={24} aria-hidden="true"/><h3>No matching channels</h3><p>Try a broader search or clear your filters. Your studio draft won’t change.</p><button type="button" className="btn" onClick={() => setFilters({ preset: currentFilters.preset })}>Clear filters and show channels</button></div>}
            </div>
          </section>
        : <Studio studio={currentStudio} setStudio={next => { setNotice(''); setStudio(next); }} onPrintPartner={onPrintPartner} titleRef={titleRef} message={notice} onBack={() => openTab('directory', true)} onCopied={copied}/>}
    </div>
    <dialog className="sh-confirm" ref={dlg} aria-labelledby={dialogId} onCancel={() => setPending(null)} onClose={() => setPending(null)}>
      {pending && <><p className="sh-kicker">Outreach studio</p><h2 id={dialogId}>Replace partner and region?</h2><p>Use <b>{pending.name}</b> and <b>{pending.region}</b> instead of the current studio values? The other four fields stay unchanged. Reminder checks will be cleared.</p><div className="sh-dialog-actions"><button ref={cancelRef} type="button" className="btn" onClick={closeDialog}>Keep my draft</button><button type="button" className="btn primary" onClick={() => { const next = pending; closeDialog(); applyPartner(next); }}>Replace partner and region</button></div></>}
    </dialog>
    <Toast toast={toast} onDismiss={dismissToast}/>
  </div>;
}
