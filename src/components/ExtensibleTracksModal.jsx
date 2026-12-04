import React from 'react';
import { Check, Layers3, ShieldCheck } from 'lucide-react';
import { AUDITION_KITS, BRIDGES, ICP_TRACKS, SOURCING_CHANNELS, TRACKS, TRACK_ORDER } from '../data/cropData.js';
import { EXAMPLE_TRACK, EXAMPLE_TRACK_ID } from '../data/extensibleTrackExample.js';
import { TRACK_NAMES } from '../utils/labels.js';

/** What each layer of a new track unlocks, in the order a program would add it. */
const LAYERS = [
  {
    key: 'engine',
    where: 'TRACK_ORDER and TRACKS',
    unlocks: 'Scorer, fit chart, ranked coaching options, practice plans and the printed coaching summary. A matching work sample is required for an observed check.',
    effort: 'Minutes. Tested: the engine routes every score combination to a primary track.',
  },
  {
    key: 'icp',
    where: 'ICP_TRACKS',
    unlocks: 'Playbook tab, lived-experience translator and the dashboard track chip.',
    effort: 'A day of field research with coaches. The guide is only as good as the observed behaviors in it.',
  },
  {
    key: 'kit',
    where: 'AUDITION_KITS',
    unlocks: 'The 10-minute live audition tab and Sync to the scorer.',
    effort: 'Days. A scripted audition and rubric need a pilot and the kit validator before live use.',
  },
  {
    key: 'sourcing',
    where: 'ENGINE_KEY_TO_SOURCING_TRACK and channel bestForTracks',
    unlocks: 'The Track pill in the sourcing directory.',
    effort: 'Minutes once the channels that feed the track are named.',
  },
];

const snippet = (id, track) =>
  `// src/data/cropData.js\nexport const TRACK_ORDER = freeze([..., "${id}"]);\n\nexport const TRACKS = freeze({\n  ...,\n  "${id}": ${JSON.stringify(track, null, 2).replace(/\n/g, '\n  ')}\n});`;

export default function ExtensibleTracksModal({ onClose }) {
  const live = TRACK_ORDER.map((id) => ({
    id,
    name: TRACK_NAMES[id],
    guide: Boolean(ICP_TRACKS[id]),
    kit: Boolean(AUDITION_KITS[id]),
  }));
  return (
    <div className="ext-tracks">
      <p className="ext-lede">
        Gate 2 is driven by data. A new prototype practice area starts with a block in <code>src/data/cropData.js</code>, with no change to any screen or to the
        scoring engine. Because this is a static site, publishing the change means one redeploy; on Vercel that is a push.
      </p>

      <section aria-labelledby="ext-today">
        <h3 id="ext-today">
          <Layers3 size={16} aria-hidden="true" /> Today: {TRACK_ORDER.length} tracks, {Object.keys(BRIDGES).length} bridges, {SOURCING_CHANNELS.length} channels
        </h3>
        <ul className="ext-today">
          {live.map((t) => (
            <li key={t.id}>
              <b>{t.name}</b>
              <span>
                <Check size={13} aria-hidden="true" /> scoring
              </span>
              <span>{t.guide ? <Check size={13} aria-hidden="true" /> : '–'} playbook</span>
              <span>{t.kit ? <Check size={13} aria-hidden="true" /> : '–'} audition</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ext-layers">
        <h3 id="ext-layers">What each piece unlocks</h3>
        <p className="ext-note">
          Add them in this order. A track with only the first piece already scores and routes; screens that need the later pieces simply leave
          the track out until they exist.
        </p>
        <div className="ext-table" role="table" aria-label="Pieces of a new track">
          <div role="row" className="ext-row ext-head">
            <span role="columnheader">Add to</span>
            <span role="columnheader">Lights up</span>
            <span role="columnheader">Effort</span>
          </div>
          {LAYERS.map((l) => (
            <div role="row" className="ext-row" key={l.key}>
              <span role="cell">
                <code>{l.where}</code>
              </span>
              <span role="cell">{l.unlocks}</span>
              <span role="cell">{l.effort}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="ext-example">
        <h3 id="ext-example">Example: AI Operations</h3>
        <p className="ext-note">
          This is the real first piece for an AI Operations track. Healthcare Admin follows the same shape with its own weights, flags and
          placement checks. The weights below are placeholders to set with program staff.
        </p>
        <pre className="ext-code" tabIndex={0} aria-label="AI Operations example entry for cropData.js">
          <code>{snippet(EXAMPLE_TRACK_ID, EXAMPLE_TRACK)}</code>
        </pre>
        <ul className="ext-checks">
          <li>
            Weights across the six dimensions must total 100 ({Object.values(EXAMPLE_TRACK.weights).reduce((a, b) => a + b, 0)} here). The
            test suite fails if they do not.
          </li>
          <li>Every flag names an existing bridge, so a “not yet” always leads to a plan and never to a rejection.</li>
          <li>Coachability stays at 15 on every track: it sets when a fellow starts, not which track fits.</li>
        </ul>
      </section>

      <p className="ext-guard">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>
          Every track keeps the same fair-chance design: conviction history is never an input. Employer and licensing checks for a new track,
          such as exclusion lists in healthcare, belong in its placement checks, applied by a coach at placement and never entered here.
        </span>
      </p>
      <div className="modal-buttons">
        <button className="btn primary" onClick={onClose}>
          Back to workspace
        </button>
      </div>
    </div>
  );
}
