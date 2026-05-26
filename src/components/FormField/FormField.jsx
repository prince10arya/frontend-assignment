import { cn } from '../../lib/utils';

/**
 * FormField – reusable labeled input with animated inline error.
 * Shake animation fires on error mount (animate-[shake] Tailwind v4 custom animation).
 * Purely presentational — zero business logic.
 */
export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  suffix, // optional slot for eye-toggle buttons
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {/* Label */}
      <label
        htmlFor={id}
        className="text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-white/50"
      >
        {label}
        <span className="ml-0.5 text-danger-500" aria-hidden="true"> *</span>
      </label>

      {/* Input row (supports suffix slot for password toggles) */}
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'w-full rounded-lg border bg-surface-200 px-4 py-3 text-[0.95rem] text-white outline-none',
            'placeholder:text-white/20 transition-all duration-200',
            'focus:border-brand-500 focus:bg-surface-100 focus:shadow-[0_0_0_3px_rgba(108,99,255,0.18)]',
            'hover:border-white/10',
            suffix && 'pr-11',
            error
              ? 'border-danger-500/60 shadow-[0_0_0_3px_rgba(239,68,68,0.12)]'
              : 'border-white/[0.06]'
          )}
        />
        {suffix && (
          <div className="absolute right-0 top-0 flex h-full items-center pr-3">
            {suffix}
          </div>
        )}
      </div>

      {/* Error message – slide-down then shake */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          key={error} // remount on each new error to retrigger animation
          className="flex animate-[slideDown_0.2s_ease,shake_0.45s_ease_0.18s] items-center gap-1.5 text-[0.76rem] font-medium text-danger-500"
        >
          <ErrorCircleIcon />
          {error}
        </p>
      )}
    </div>
  );
}

// Static icon extracted outside component (rendering-hoist-jsx rule)
function ErrorCircleIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
