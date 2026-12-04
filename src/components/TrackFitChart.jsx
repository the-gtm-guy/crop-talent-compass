import React, { useState } from 'react';

const DEFAULT_THRESHOLDS = [
  { value: 72, label: 'Fit reference', tone: 'signal' },
  { value: 50, label: 'Bridge floor', tone: 'amber' },
];

const TONE = {
  signal: {
    line: 'border-signal',
    text: 'text-emerald-700',
    swatch: 'bg-signal',
    stroke: '#059669',
  },
  amber: { line: 'border-amber', text: 'text-amber-800', swatch: 'bg-amber', stroke: '#D97706' },
  ink: { line: 'border-ink', text: 'text-ink', swatch: 'bg-ink', stroke: '#1E293B' },
};

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function clampPct(value) {
  return Math.min(100, Math.max(0, value));
}

function cleanValue(value) {
  return isNumber(value) ? clampPct(value) : null;
}

function cleanRange(range) {
  if (!range || typeof range !== 'object') return null;
  if (!isNumber(range.min) || !isNumber(range.max)) return null;
  const lo = clampPct(Math.min(range.min, range.max));
  const hi = clampPct(Math.max(range.min, range.max));
  return { min: lo, max: hi };
}

function formatNumber(value) {
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '');
}

function formatPct(value) {
  return `${formatNumber(value)}%`;
}

// Wrap an axis label for the radar. Breaks at spaces and after a slash ("Trades/" + "Trucking");
// a single token is only split when it is longer than the line by itself.
function wrapLabel(text, maxChars = 14) {
  const tokens = String(text).match(/[^\s/]+\/?|\//g) || [];
  const lines = [];
  let line = '';
  tokens.forEach((token) => {
    const chunks =
      token.length > maxChars
        ? token.match(new RegExp(`.{1,${maxChars}}`, 'g')) || [token]
        : [token];
    chunks.forEach((chunk) => {
      const glue = line.endsWith('/') ? '' : ' ';
      if (!line) {
        line = chunk;
      } else if (line.length + glue.length + chunk.length <= maxChars) {
        line = `${line}${glue}${chunk}`;
      } else {
        lines.push(line);
        line = chunk;
      }
    });
  });
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [String(text)];
}

export default function TrackFitChart({
  tracks,
  fit = null,
  ranges = null,
  primaryId,
  secondaryId,
  thresholds = DEFAULT_THRESHOLDS,
  notes,
  title = 'Track fit',
  emptyLabel = 'Score all six dimensions to see live fit.',
  defaultView = 'bars',
  showToggle = true,
  frame = true,
  className = '',
} = {}) {
  const initialView = defaultView === 'radar' ? 'radar' : 'bars';
  const [view, setView] = useState(initialView);
  const activeView = showToggle ? view : initialView;

  const trackList = (Array.isArray(tracks) ? tracks : [])
    .filter((track) => track && typeof track === 'object')
    .map((track, index) => ({
      id: typeof track.id === 'string' && track.id ? track.id : `track-${index}`,
      label:
        typeof track.label === 'string' && track.label.trim()
          ? track.label
          : typeof track.id === 'string' && track.id
            ? track.id
            : 'Track',
      short: typeof track.short === 'string' && track.short.trim() ? track.short : undefined,
    }));

  const thresholdList = (Array.isArray(thresholds) ? thresholds : [])
    .filter(
      (threshold) =>
        threshold &&
        typeof threshold === 'object' &&
        isNumber(threshold.value) &&
        threshold.value >= 0 &&
        threshold.value <= 100,
    )
    .map((threshold) => ({
      value: clampPct(threshold.value),
      label:
        typeof threshold.label === 'string' && threshold.label.trim()
          ? threshold.label
          : formatNumber(threshold.value),
      tone: TONE[threshold.tone] ? threshold.tone : 'ink',
    }))
    .sort((a, b) => a.value - b.value);

  const fitFor = (id) => cleanValue(fit && typeof fit === 'object' ? fit[id] : null);
  const rangeFor = (id) => cleanRange(ranges && typeof ranges === 'object' ? ranges[id] : null);
  const noteFor = (id) => {
    const note = notes && typeof notes === 'object' ? notes[id] : undefined;
    return typeof note === 'string' && note.trim() ? note : null;
  };
  const roleFor = (id) => {
    if (primaryId && id === primaryId) return 'Primary';
    if (secondaryId && id === secondaryId) return 'Secondary';
    return null;
  };

  const hasAnyFit = trackList.some((track) => fitFor(track.id) !== null);
  const hasAnyRange = trackList.some(
    (track) => fitFor(track.id) === null && rangeFor(track.id) !== null,
  );
  const showBarsEmpty = trackList.length === 0 || (!hasAnyFit && !hasAnyRange);
  const showRadarEmpty = !hasAnyFit;
  const showEmpty = activeView === 'radar' ? showRadarEmpty : showBarsEmpty;

  // --- Radar geometry -------------------------------------------------------
  const radar = (() => {
    const count = trackList.length;
    const cx = 160;
    const cy = 130;
    const radius = count > 4 ? 66 : 76;
    const polar = (index, pct) => {
      const angle = ((index * 360) / Math.max(count, 1) - 90) * (Math.PI / 180);
      const distance = (radius * clampPct(pct)) / 100;
      return {
        x: cx + Math.cos(angle) * distance,
        y: cy + Math.sin(angle) * distance,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        angle,
      };
    };
    const polygonPoints = (pctForIndex) =>
      trackList
        .map((_, index) => {
          const point = polar(index, pctForIndex(index));
          return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
        })
        .join(' ');
    return { count, cx, cy, radius, polar, polygonPoints };
  })();

  return (
    <figure
      className={`${frame ? 'rounded-lg border border-stone-200 bg-white p-4 sm:p-5' : ''} text-ink ${className}`}
    >
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <span className="min-w-0 font-display text-[17px] font-semibold leading-snug">{title}</span>
        {showToggle ? (
          <div
            role="group"
            aria-label="Chart view"
            className="inline-flex shrink-0 rounded-full border border-stone-300 bg-white p-0.5"
          >
            {[
              ['bars', 'Bars'],
              ['radar', 'Radar'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={activeView === value}
                onClick={() => setView(value)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-1 ${
                  activeView === value
                    ? 'bg-ink text-white'
                    : 'bg-white text-slate-600 hover:bg-stone-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
      </figcaption>

      {activeView === 'bars' ? (
        <div aria-hidden="true" className="mt-4">
          <div className="space-y-5">
            {trackList.map((track, index) => {
              const fitValue = fitFor(track.id);
              const range = fitValue === null ? rangeFor(track.id) : null;
              const role = roleFor(track.id);
              const note = noteFor(track.id);
              const fillClass =
                role === 'Primary' ? 'bg-signal' : role === 'Secondary' ? 'bg-ink' : 'bg-slate-400';
              return (
                <div key={`${track.id}-${index}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="break-words text-sm font-semibold leading-snug">
                          {track.label}
                        </span>
                        {role ? (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                              role === 'Primary'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : 'border-slate-300 bg-slate-100 text-ink'
                            }`}
                          >
                            {role}
                          </span>
                        ) : null}
                      </div>
                      {note ? (
                        <span className="mt-0.5 block break-words text-xs leading-snug text-slate-500">
                          {note}
                        </span>
                      ) : null}
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      {fitValue !== null ? (
                        <span className="text-sm font-semibold">{formatPct(fitValue)}</span>
                      ) : range ? (
                        <span className="text-xs font-semibold text-amber-900 sm:text-sm">
                          {formatNumber(range.min)}–{formatNumber(range.max)}% possible
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400">—</span>
                      )}
                    </div>
                  </div>
                  <div className="relative mt-2 h-3 rounded-full bg-stone-200/80">
                    {range ? (
                      <div
                        className="absolute top-0 h-full rounded-full border border-dashed border-amber bg-amber/15"
                        style={{
                          left: `${range.max === range.min && range.min > 98.5 ? 98.5 : range.min}%`,
                          width: `${Math.max(Math.min(range.max - range.min, 100 - range.min), range.max === range.min ? 1.5 : 0)}%`,
                        }}
                      />
                    ) : null}
                    {fitValue !== null ? (
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${fillClass}`}
                        style={{ width: `${fitValue}%` }}
                      />
                    ) : null}
                    {thresholdList.map((threshold, thresholdIndex) => (
                      <span
                        key={`${threshold.value}-${thresholdIndex}`}
                        className={`pointer-events-none absolute -bottom-1 -top-1 z-10 w-0 border-l border-dashed ${TONE[threshold.tone].line}`}
                        style={{ left: `${threshold.value}%` }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Labelled axis: 0, each threshold value + label, 100. Threshold
              labels are staggered so they stay readable at 280px. */}
          <div
            className="relative mt-4 border-t border-stone-200 text-[10px] leading-[1.1] text-slate-500"
            style={{
              minHeight:
                thresholdList.length > 1 ? '58px' : thresholdList.length === 1 ? '38px' : '20px',
            }}
          >
            <span className="absolute left-0 top-2 tabular-nums">0</span>
            <span className="absolute right-0 top-2 tabular-nums">100</span>
            {thresholdList.map((threshold, thresholdIndex) => {
              const transform =
                threshold.value <= 12
                  ? 'translateX(0)'
                  : threshold.value >= 88
                    ? 'translateX(-100%)'
                    : 'translateX(-50%)';
              const textAlign =
                threshold.value <= 12 ? 'left' : threshold.value >= 88 ? 'right' : 'center';
              return (
                <span
                  key={`${threshold.value}-${thresholdIndex}`}
                  className="absolute top-2 block w-[76px]"
                  style={{
                    left: `${threshold.value}%`,
                    transform,
                    textAlign,
                    marginTop: thresholdIndex % 2 === 1 ? '18px' : '0px',
                  }}
                >
                  <span className={`block font-semibold tabular-nums ${TONE[threshold.tone].text}`}>
                    {formatNumber(threshold.value)}%
                  </span>
                  <span className="block break-words">{threshold.label}</span>
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="mt-2">
          {radar.count > 0 ? (
            <svg viewBox="0 0 320 264" className="h-auto w-full" focusable="false">
              {trackList.map((track, index) => {
                const end = radar.polar(index, 100);
                return (
                  <line
                    key={`axis-${track.id}-${index}`}
                    x1={radar.cx}
                    y1={radar.cy}
                    x2={end.x}
                    y2={end.y}
                    stroke="#E7E5E4"
                    strokeWidth="1"
                  />
                );
              })}
              <polygon
                points={radar.polygonPoints(() => 100)}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="1"
              />
              {thresholdList
                .filter((threshold) => threshold.value > 0)
                .map((threshold, thresholdIndex) => (
                  <polygon
                    key={`ring-${threshold.value}-${thresholdIndex}`}
                    points={radar.polygonPoints(() => threshold.value)}
                    fill="none"
                    stroke={TONE[threshold.tone].stroke}
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                ))}
              {hasAnyFit && radar.count >= 3 ? (
                <polygon
                  points={radar.polygonPoints((index) => fitFor(trackList[index].id) ?? 0)}
                  fill="#059669"
                  fillOpacity="0.18"
                  stroke="#1E293B"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              ) : null}
              {hasAnyFit && radar.count === 2 ? (
                <line
                  x1={radar.polar(0, fitFor(trackList[0].id) ?? 0).x}
                  y1={radar.polar(0, fitFor(trackList[0].id) ?? 0).y}
                  x2={radar.polar(1, fitFor(trackList[1].id) ?? 0).x}
                  y2={radar.polar(1, fitFor(trackList[1].id) ?? 0).y}
                  stroke="#1E293B"
                  strokeWidth="2"
                />
              ) : null}
              {trackList.map((track, index) => {
                const fitValue = fitFor(track.id);
                if (fitValue === null) return null;
                const point = radar.polar(index, fitValue);
                const isPrimary = roleFor(track.id) === 'Primary';
                return (
                  <circle
                    key={`point-${track.id}-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r={isPrimary ? 5 : 3.5}
                    fill={isPrimary ? '#059669' : '#1E293B'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                );
              })}
              {/* Axis labels carry the value, so numbers never collide with the plot or each other. */}
              {trackList.map((track, index) => {
                const direction = radar.polar(index, 100);
                const labelPoint = {
                  x: radar.cx + direction.cos * (radar.radius + 12),
                  y: radar.cy + direction.sin * (radar.radius + 12),
                };
                const anchor =
                  direction.cos > 0.3 ? 'start' : direction.cos < -0.3 ? 'end' : 'middle';
                const fitValue = fitFor(track.id);
                const role = roleFor(track.id);
                const lines = wrapLabel(track.short || track.label);
                const total = lines.length + (fitValue !== null ? 1 : 0) + (role ? 1 : 0);
                let startY = labelPoint.y - ((total - 1) * 12) / 2 + 4;
                if (direction.sin < -0.3) startY = labelPoint.y - (total - 1) * 12 - 2;
                if (direction.sin > 0.3) startY = labelPoint.y + 10;
                return (
                  <text
                    key={`label-${track.id}-${index}`}
                    x={labelPoint.x}
                    y={startY}
                    textAnchor={anchor}
                    className="fill-ink text-[11px] font-semibold"
                  >
                    {lines.map((line, lineIndex) => (
                      <tspan
                        key={`${line}-${lineIndex}`}
                        x={labelPoint.x}
                        dy={lineIndex === 0 ? '0' : '12'}
                      >
                        {line}
                      </tspan>
                    ))}
                    {fitValue !== null ? (
                      <tspan
                        x={labelPoint.x}
                        dy="12"
                        className={`tabular-nums ${role === 'Primary' ? 'fill-emerald-700' : 'fill-slate-600'}`}
                      >
                        {formatPct(fitValue)}
                      </tspan>
                    ) : null}
                    {/* The role is written out so it never depends on colour alone. */}
                    {role ? (
                      <tspan
                        x={labelPoint.x}
                        dy="12"
                        className={`text-[9px] uppercase tracking-wide ${role === 'Primary' ? 'fill-emerald-700' : 'fill-slate-600'}`}
                      >
                        {role}
                      </tspan>
                    ) : null}
                  </text>
                );
              })}
            </svg>
          ) : (
            <div className="flex min-h-[180px] items-center justify-center" />
          )}
          {thresholdList.length > 0 ? (
            <ul className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
              {thresholdList.map((threshold, thresholdIndex) => (
                <li
                  key={`${threshold.value}-${thresholdIndex}`}
                  className="flex items-center gap-1.5"
                >
                  <span
                    className={`inline-block h-0 w-4 border-t border-dashed ${TONE[threshold.tone].line}`}
                  />
                  <span className="tabular-nums">
                    {formatNumber(threshold.value)}% · {threshold.label}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}

      {/* Reserved empty-state slot: same height whether or not it is shown,
          so filling the chart does not shift the layout. */}
      <div className="mt-3 min-h-[1.25rem]">
        {showEmpty ? <p className="text-sm leading-snug text-slate-500">{emptyLabel}</p> : null}
      </div>

      {/* A table ignores width and overflow, so the visually hidden copy sits inside a clipped block.
          Without the wrapper it widens the page on small screens. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Track</th>
              <th scope="col">Fit</th>
              <th scope="col">Role</th>
              <th scope="col">Status note</th>
            </tr>
          </thead>
          <tbody>
            {trackList.map((track, index) => {
              const fitValue = fitFor(track.id);
              const range = fitValue === null ? rangeFor(track.id) : null;
              const role = roleFor(track.id);
              return (
                <tr key={`${track.id}-${index}`}>
                  <th scope="row">{track.label}</th>
                  <td>
                    {fitValue !== null
                      ? formatPct(fitValue)
                      : range
                        ? `${formatNumber(range.min)}–${formatNumber(range.max)}% possible`
                        : 'Not scored'}
                  </td>
                  <td>{role || '—'}</td>
                  <td>{noteFor(track.id) || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
