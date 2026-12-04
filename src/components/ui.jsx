import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

/** Join class names, skipping falsy values. */
export const cx = (...parts) => parts.filter(Boolean).join(' ');

/** `frame` replaces the default hairline border, so a caller never has two border colours competing. */
export function Card({ as: Tag = 'section', frame = 'border border-rule', className, children, ...rest }) {
  return (
    <Tag className={cx('rounded-xl bg-paper', frame, className)} {...rest}>
      {children}
    </Tag>
  );
}

const PILL_TONES = {
  ink: 'border-slate-300 bg-slate-100 text-ink',
  signal: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  amber: 'border-amber-300 bg-amber-50 text-amber-900',
  quiet: 'border-rule bg-white text-slate-600',
  solid: 'border-ink bg-ink text-white',
};
export function Pill({ tone = 'quiet', className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold leading-5',
        PILL_TONES[tone] || PILL_TONES.quiet,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Kicker({ icon: Icon, children, className }) {
  return (
    <p className={cx('flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-slate-500', className)}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </p>
  );
}

const BUTTON_VARIANTS = {
  primary: 'border-ink bg-ink text-white hover:bg-slate-700',
  secondary: 'border-slate-300 bg-white text-ink hover:border-slate-500 hover:bg-slate-50',
  signal: 'border-signal bg-signal text-white hover:bg-emerald-700',
  amber: 'border-amber bg-amber text-white hover:bg-amber-700',
};
/** The one button style for the scorer and the audition console: slate navy is the primary action. */
export function Button({ variant = 'secondary', className, children, type = 'button', ...rest }) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-semibold',
        'transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-500 disabled:opacity-100',
        BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.secondary,
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

const SEGMENT_TONES = {
  ink: 'peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white',
  signal: 'peer-checked:border-signal peer-checked:bg-signal peer-checked:text-white',
  amber: 'peer-checked:border-amber peer-checked:bg-amber peer-checked:text-white',
  quiet: 'peer-checked:border-slate-500 peer-checked:bg-slate-200 peer-checked:text-ink',
};

/**
 * A segmented control built on native radio inputs, so arrow keys, form semantics and
 * screen readers work without extra code. `value` is compared by identity (null is allowed).
 */
export function Segmented({ legend, hideLegend = false, options, value, onChange, disabled = false, size = 'md', className, testId }) {
  const name = useId();
  return (
    <fieldset className={cx('min-w-0', className)} disabled={disabled} data-testid={testId}>
      <legend className={hideLegend ? 'sr-only' : 'mb-1.5 text-xs font-semibold text-slate-600'}>{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label key={String(option.value)} className="min-w-0 flex-1" title={option.title}>
            <input
              type="radio"
              className="peer sr-only"
              name={name}
              value={String(option.value)}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span
              className={cx(
                'flex h-full cursor-pointer select-none items-center justify-center rounded-md border border-slate-300 bg-white text-center font-semibold text-slate-700',
                'transition-colors motion-reduce:transition-none hover:border-slate-500',
                'peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#a45e0f]',
                'peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-disabled:hover:border-slate-300',
                size === 'lg' ? 'min-h-[44px] px-2 text-base' : 'min-h-[36px] px-2 py-1 text-xs leading-tight',
                SEGMENT_TONES[option.tone || 'ink'],
              )}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** One toast at a time. Returns [toast, show, dismiss]. */
export function useToast(timeoutMs = 6000) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);
  const show = useCallback(
    (next) => {
      window.clearTimeout(timer.current);
      setToast({ id: Date.now(), tone: 'signal', ...next });
      timer.current = window.setTimeout(() => setToast(null), timeoutMs);
    },
    [timeoutMs],
  );
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [toast, show, dismiss];
}

export function Toast({ toast, onDismiss }) {
  // The live region stays mounted so screen readers announce each new message.
  const good = toast?.tone !== 'amber';
  const Icon = good ? CheckCircle2 : Info;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3" role="status" aria-live="polite">
      {toast && (
        <div
          key={toast.id}
          data-testid="toast"
          className={cx(
            'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border px-4 py-3 shadow-lg',
            good ? 'border-emerald-700 bg-emerald-900 text-white' : 'border-amber-300 bg-amber-50 text-amber-950',
          )}
        >
          <Icon size={20} className="mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">{toast.title}</p>
            {toast.body && <p className={cx('mt-0.5', good ? 'text-emerald-100' : 'text-amber-900')}>{toast.body}</p>}
            {toast.action && (
              <button
                type="button"
                className={cx(
                  'mt-2 rounded border px-2 py-1 text-xs font-semibold',
                  good ? 'border-emerald-300 hover:bg-emerald-800' : 'border-amber-400 hover:bg-amber-100',
                )}
                onClick={() => {
                  toast.action.onClick();
                  onDismiss();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
          <button type="button" aria-label="Dismiss message" className="rounded p-1 hover:bg-black/10" onClick={onDismiss}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
