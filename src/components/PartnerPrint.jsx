import React from 'react';
import { PARTNER_FACT_SHEET } from '../data/cropData.js';
import { renderOutreach } from '../utils/scoringEngine.js';
import '../views/sourcing.css';

/** Emphasize only literal headings from the authorized source. Never parse entered text as markup. */
export function OutreachBody({ template, body }) {
  const original = template.body.split('\n\n');
  const sheet = template.id === PARTNER_FACT_SHEET.id;
  return <div className="crop-outreach-body">{body.split('\n\n').map((paragraph, index) => {
    if (sheet && index === 0) {
      const [title, ...metadata] = paragraph.split('\n');
      return <header key={index} className="crop-sheet-heading"><h3>{title}</h3><p>{metadata.join('\n')}</p></header>;
    }
    const label = /^\*\*([^*\[\]]+)\*\*/.exec(original[index] || '');
    const emphasized = label && paragraph.startsWith(label[0]);
    return <p key={index} className={sheet && index === original.length - 1 ? 'crop-sheet-contact' : undefined}>
      {emphasized ? <><strong>{label[1]}</strong>{paragraph.slice(label[0].length)}</> : paragraph}
    </p>;
  })}</div>;
}

/** This print target has no access to the assessment, directory, template selection or notes. */
export default function PartnerPrint({ fields = {} }) {
  const sheet = renderOutreach(PARTNER_FACT_SHEET.id, fields || {});
  if (!sheet.ready) return <p className="crop-partner-print">Complete all six valid partner fact sheet fields before printing.</p>;
  return <article className="crop-partner-print" aria-label={PARTNER_FACT_SHEET.title}>
    <div className="crop-sheet-mast"><b>Talent Compass</b><span>Independent practice sheet · not an official CROP document</span></div>
    <OutreachBody template={PARTNER_FACT_SHEET} body={sheet.body} />
  </article>;
}
