import React from 'react';

/**
 * A small, safe renderer for the kit materials in cropData.js (headings, bold, italics,
 * lists with one nested level, block quotes and simple tables). It builds React elements
 * directly; nothing is ever injected as HTML.
 */
function inline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*\n]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    if (/^`[^`]+`$/.test(part))
      return (
        <code key={i} className="rounded bg-slate-100 px-1 text-[0.92em]">
          {part.slice(1, -1)}
        </code>
      );
    return part;
  });
}

function parse(source) {
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
    para = [];
  };
  const last = () => blocks[blocks.length - 1];
  for (const raw of String(source ?? '').split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) {
      flush();
      blocks.push({ type: 'break' });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const item = /^(\s*)(\d+\.|[-*])\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: 'h', level: heading[1].length, text: heading[2] });
    } else if (/^>\s?/.test(line)) {
      flush();
      const text = line.replace(/^>\s?/, '');
      if (last()?.type === 'quote') last().lines.push(text);
      else blocks.push({ type: 'quote', lines: [text] });
    } else if (/^\|.*\|\s*$/.test(line)) {
      flush();
      if (/^\|[\s:|-]+\|\s*$/.test(line)) continue; // header separator row
      const cells = line
        .slice(1, line.lastIndexOf('|'))
        .split('|')
        .map((c) => c.trim());
      if (last()?.type === 'table') last().rows.push(cells);
      else blocks.push({ type: 'table', rows: [cells] });
    } else if (item) {
      flush();
      const nested = item[1].length >= 2;
      const ordered = /\d/.test(item[2]);
      const entry = { text: item[3], children: [] };
      const list = last()?.type === 'list' ? last() : null;
      if (nested && list && list.items.length) {
        list.items[list.items.length - 1].children.push(entry);
      } else if (list && list.ordered === ordered) {
        list.items.push(entry);
      } else {
        blocks.push({ type: 'list', ordered, start: ordered ? parseInt(item[2], 10) : undefined, items: [entry] });
      }
    } else {
      para.push(line.trim());
    }
  }
  flush();
  // A blank line only matters as a separator; drop the markers.
  return blocks.filter((b) => b.type !== 'break');
}

function List({ ordered, start, items }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag start={ordered ? start : undefined} className={`${ordered ? 'list-decimal' : 'list-disc'} space-y-1 pl-5`}>
      {items.map((it, i) => (
        <li key={i}>
          {inline(it.text)}
          {it.children.length > 0 && (
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {it.children.map((c, j) => (
                <li key={j}>{inline(c.text)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </Tag>
  );
}

export default function MiniMarkdown({ source, className = '' }) {
  return (
    <div className={`space-y-2 text-sm leading-relaxed text-slate-700 ${className}`}>
      {parse(source).map((b, i) => {
        if (b.type === 'h') {
          return b.level === 1 ? (
            <p key={i} className="font-display text-lg leading-snug text-ink">
              {inline(b.text)}
            </p>
          ) : (
            <p key={i} className="pt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              {inline(b.text)}
            </p>
          );
        }
        if (b.type === 'quote') {
          return (
            <blockquote key={i} className="border-l-4 border-slate-300 bg-slate-50 px-3 py-2 text-ink">
              {b.lines.map((l, j) => (
                <p key={j}>{inline(l)}</p>
              ))}
            </blockquote>
          );
        }
        if (b.type === 'table') {
          return (
            <div key={i} className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[0.82rem]">
                <tbody>
                  {b.rows.map((row, r) => (
                    <tr key={r} className="border-b border-rule last:border-0">
                      {row.map((cell, c) => (
                        <td key={c} className="px-2 py-1 align-top">
                          {inline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (b.type === 'list') return <List key={i} ordered={b.ordered} start={b.start} items={b.items} />;
        return <p key={i}>{inline(b.text)}</p>;
      })}
    </div>
  );
}
