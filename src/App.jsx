import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  FolderTree,
  Layers3,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  Menu,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { APP_META, PARTNER_FACT_SHEET, TRACK_ORDER } from './data/cropData.js';
import { DEMO_PERSONAS } from './data/demoPersonas.js';
import { assessForRouting, renderOutreach } from './utils/scoringEngine.js';
import { useAssessment } from './context/AssessmentContext.jsx';
import DashboardView from './views/DashboardView.jsx';
import ICPPlaybookView from './views/ICPPlaybookView.jsx';
import ScorerRouterView from './views/ScorerRouterView.jsx';
import LiveAuditionView from './views/LiveAuditionView.jsx';
import SourcingHubView from './views/SourcingHubView.jsx';
import PrintableBrief from './components/PrintableBrief.jsx';
import PartnerPrint from './components/PartnerPrint.jsx';
import ExtensibleTracksModal from './components/ExtensibleTracksModal.jsx';
const nav = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['playbook', 'ICP playbook', BookOpen],
  ['scorer', 'Track-fit scorer', ClipboardList],
  ['audition', 'Live audition', Mic],
  ['sourcing', 'Sourcing hub', FolderTree],
];
const valid = (id) => nav.some(([k]) => k === id);
function currentView() {
  const v = location.hash.slice(2);
  return location.hash.startsWith('#/') && valid(v) ? v : 'dashboard';
}
function Brand() {
  return (
    <div className="brand">
      <span className="brand-symbol">
        <Compass size={27} strokeWidth={1.55} />
      </span>
      <div>
        <strong>Talent Compass</strong>
        <small>Independent alumni prototype</small>
      </div>
    </div>
  );
}
function Navigation({ view, navigate, collapsed = false }) {
  return (
    <nav className="main-nav" aria-label="Workspace views">
      <span className="rail-caption">Workspace</span>
      {nav.map(([id, label, Icon]) => (
        <a
          key={id}
          href={`#/${id}`}
          title={collapsed ? label : undefined}
          aria-label={label}
          aria-current={view === id ? 'page' : undefined}
          className={view === id ? 'nav-active' : ''}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              navigate(id);
            }
          }}
        >
          <Icon size={19} strokeWidth={1.65} />
          <span>{label}</span>
          {view === id && <i />}
        </a>
      ))}
    </nav>
  );
}
function Modal({ opener, title, onClose, children, kind = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    let dialog = ref.current;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, [opener]);
  return (
    <dialog
      className={`modal ${kind}`}
      ref={ref}
      onCancel={onClose}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) {
          let b = ref.current.getBoundingClientRect();
          if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) onClose();
        }
      }}
    >
      <div className="modal-head">
        <h2>{title}</h2>
        <button className="icon-btn" aria-label="Close dialog" onClick={onClose}>
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function App() {
  const { assessment, intake, session, notes, dirty, reset, storageMessage } = useAssessment();
  const [view, setView] = useState(currentView),
    [collapsed, setCollapsed] = useState(false),
    [modal, setModal] = useState(null);
  const [track, setTrack] = useState('sales'),
    [filters, setFilters] = useState({ preset: 'pilot' }),
    [studio, setStudio] = useState({}),
    [printing, setPrinting] = useState(null),
    [shellId, setShellId] = useState(0),
    [announcement, setAnnouncement] = useState('');
  const main = useRef(null),
    opener = useRef(null);
  const demo = DEMO_PERSONAS.find((d) => d.id === assessment.demoId),
    title = nav.find(([id]) => id === view)[1];
  const focusMain = () =>
    requestAnimationFrame(() => {
      main.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  useEffect(() => {
    const sync = () => {
      setView(currentView());
      setPrinting(null);
      setModal(null);
      focusMain();
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    document.title = `${title} · Talent Compass prototype`;
  }, [title]);
  useEffect(() => {
    if (!printing) return;
    const clear = () => setPrinting(null);
    window.addEventListener('afterprint', clear);
    let t = requestAnimationFrame(() => {
      try {
        window.print();
      } catch {
        clear();
        setAnnouncement('Printing is unavailable in this browser.');
      }
    });
    return () => {
      cancelAnimationFrame(t);
      window.removeEventListener('afterprint', clear);
    };
  }, [printing]);
  const navigate = (id, options = {}) => {
    if (!valid(id)) return;
    // Audition evidence is kept per track, so switching tracks never discards ticked boxes.
    if (TRACK_ORDER.includes(options.track)) setTrack(options.track);
    if (id === 'sourcing' && options.signalTier) setFilters({ preset: 'all', signalTier: [options.signalTier] });
    setPrinting(null);
    setModal(null);
    setView(id);
    if (location.hash !== `#/${id}`) location.hash = `/${id}`;
    else focusMain();
  };
  const show = (id, e) => {
    opener.current = e?.currentTarget ?? document.activeElement;
    setModal(id);
  };
  const finishReset = () => {
    if (!reset()) return;
    setStudio({});
    setFilters({ preset: 'pilot' });
    setTrack('sales');
    setPrinting(null);
    setShellId((x) => x + 1);
    setAnnouncement('New anonymous assessment opened.');
    navigate('scorer');
  };
  const newOne = (e) => {
    if (dirty || Object.keys(studio).length) show('reset', e);
    else finishReset();
  };
  const onPrintBrief = () => {
    // Only snapshot the fields that the coaching summary is allowed to use.
    if (assessForRouting(assessment).kind === 'routed') setPrinting({ kind: 'brief', assessment, intake, notes });
  };
  const onPrintPartner = (fields) => {
    if (renderOutreach(PARTNER_FACT_SHEET.id, fields).ready) setPrinting({ kind: 'partner', fields });
  };
  const alias = session.alias.trim();
  const badgeLabel = demo
    ? `Demo · ${alias || demo.alias}`
    : alias
      ? `Assessing · ${alias}`
      : dirty
        ? 'Anonymous draft'
        : 'No active candidate';
  return (
    <>
      <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
        <button className="skip" onClick={() => main.current?.focus()}>
          Skip to workspace
        </button>
        <aside className="rail">
          <Brand />
          <Navigation {...{ view, navigate, collapsed }} />
          <div className="rail-bottom">
            <div className="rail-region">
              <MapPin size={17} />
              <span>
                <b>California</b>
                <small>Bay Area & Los Angeles</small>
              </span>
            </div>
            <button className="collapse ext-open" onClick={(e) => show('tracks', e)} title="How new tracks are added" aria-label="Extensible tracks">
              <Layers3 size={17} />
              <span>Extensible tracks</span>
            </button>
            <button
              className="collapse"
              onClick={() => setCollapsed((x) => !x)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              <span>Collapse sidebar</span>
            </button>
          </div>
        </aside>
        <div className="work-area min-w-0">
          <header className="topbar">
            <button className="mobile-menu icon-btn" aria-label="Open workspace navigation" onClick={(e) => show('menu', e)}>
              <Menu size={18} />
              <span className="mobile-brand">CROP</span>
            </button>
            <span className="crumb">
              Workspace <ChevronRight size={12} />
              <b>{title}</b>
            </span>
            <div className="header-actions shrink-0">
              <button
                className="privacy-pill"
                aria-label={APP_META.privacyBadge}
                title={APP_META.privacyBadge}
                onClick={(e) => show('privacy', e)}
              >
                <ShieldCheck size={15} />
                <span>
                  {APP_META.privacyBadge}
                </span>
              </button>
              <span className="candidate" aria-label={'Active candidate: ' + badgeLabel}>
                <UserRound size={14} />
                {badgeLabel}
              </span>
              <button className="new-btn" onClick={newOne}>
                <Plus size={15} />
                New Assessment
              </button>
            </div>
          </header>
          {storageMessage && (
            <div role="status" className="storage-warn">
              {storageMessage}
            </div>
          )}
          <main id="workspace" tabIndex={-1} ref={main} key={`${shellId}-${view}`} aria-label={title}>
            {view === 'dashboard' ? (
              <DashboardView navigate={navigate} />
            ) : view === 'playbook' ? (
              <ICPPlaybookView {...{ track, setTrack, navigate }} />
            ) : view === 'scorer' ? (
              <ScorerRouterView {...{ navigate, onPrintBrief }} />
            ) : view === 'audition' ? (
              <LiveAuditionView key={assessment.epoch} {...{ track, setTrack, navigate }} />
            ) : (
              <SourcingHubView {...{ filters, setFilters, studio, setStudio, onPrintPartner }} />
            )}
          </main>
          <span className="sr-only" role="status">
            {announcement}
          </span>
        </div>
        {modal === 'menu' && (
          <Modal title="Workspace navigation" opener={opener.current} onClose={() => setModal(null)} kind="mobile-drawer">
            <Brand />
            <Navigation {...{ view, navigate }} />
            <button className="btn" onClick={() => setModal('tracks')}>
              <Layers3 size={16} /> Extensible tracks
            </button>
          </Modal>
        )}
        {modal === 'tracks' && (
          <Modal title="Extensible tracks" opener={opener.current} onClose={() => setModal(null)} kind="modal-wide">
            <ExtensibleTracksModal onClose={() => setModal(null)} />
          </Modal>
        )}
        {modal === 'privacy' && (
          <Modal title="What stays on this device" opener={opener.current} onClose={() => setModal(null)}>
            <p className="notice">
              <LockKeyhole size={17} />
              {APP_META.privacyBadge}
            </p>
            <p>
              This browser keeps one local coaching draft: six scores, readiness checks, release stage, sourcing channel, track interest,
              quick observation tags and ticked audition boxes. Refresh restores the draft when browser storage is available. A running
              timer is not restored.
            </p>
            <p>
              The nickname you type and any typed notes stay in this tab. They are not saved or printed. On refresh, a fictional profile can show its default name again, but it does not restore your edits. Work contact fields stay in the studio until you choose to print or copy its draft. No IDs or case histories belong here, and no
              entry is sent to CROP or to a server.
            </p>
            <p>
              <b>On a shared device:</b> use New Assessment before the next fellow. Anyone using this browser profile may be able to open
              its draft. Printing or copying creates a separate copy you control.
            </p>
            <button className="btn primary" onClick={() => setModal(null)}>
              Back to workspace
            </button>
          </Modal>
        )}
        {modal === 'reset' && (
          <Modal title="Start a new assessment?" opener={opener.current} onClose={() => setModal(null)}>
            <p>
              This clears this browser’s assessment, notes, audition evidence, and unsent outreach fields. A saved PDF or clipboard copy
              will not be removed.
            </p>
            <div className="modal-buttons">
              <button className="btn" autoFocus onClick={() => setModal(null)}>
                Keep current work
              </button>
              <button className="btn primary" onClick={finishReset}>
                Clear and start fresh <ArrowRight size={15} />
              </button>
            </div>
          </Modal>
        )}
      </div>
      <div className="print-root break-words">
        {printing?.kind === 'brief' ? (
          <PrintableBrief assessment={printing.assessment} intake={printing.intake} notes={printing.notes} />
        ) : printing?.kind === 'partner' ? (
          <PartnerPrint fields={printing.fields} />
        ) : (
          <p>
            Choose Print 1-Page Coaching Summary in the scorer or Print 1-Page Partner Fact Sheet in the sourcing hub. No assessment is selected
            for printing.
          </p>
        )}
      </div>
    </>
  );
}
