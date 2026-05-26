import { cn } from '../../lib/utils';
import FormField from '../FormField/FormField';

// Hoisted outside component (rendering-hoist-jsx / rerender-no-inline-components)
const COUNTRIES = [
  'Afghanistan','Argentina','Australia','Brazil','Canada','China',
  'Egypt','France','Germany','India','Indonesia','Italy','Japan',
  'Kenya','Mexico','Netherlands','New Zealand','Nigeria','Pakistan',
  'Philippines','Russia','Saudi Arabia','South Africa','South Korea',
  'Spain','Turkey','United Kingdom','United States','Vietnam',
];

/**
 * Step 2 – Address Information.
 */
export default function AddressStep({ data, errors, onChange }) {
  return (
    <div>
      <h2 className="mb-1 text-[1.1rem] font-semibold text-white">Address Information</h2>
      <p className="mb-5 text-[0.83rem] text-white/35">Where are you based?</p>

      <div className="flex flex-col gap-4">
        {/* Country — styled native select */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="country"
            className="text-[0.75rem] font-semibold uppercase tracking-[0.04em] text-white/50"
          >
            Country
            <span className="ml-0.5 text-danger-500" aria-hidden="true"> *</span>
          </label>

          <div className="relative">
            <select
              id="country"
              value={data.country}
              onChange={(e) => onChange('country', e.target.value)}
              aria-invalid={!!errors.country}
              aria-describedby={errors.country ? 'country-error' : undefined}
              className={cn(
                'w-full cursor-pointer rounded-lg border bg-surface-200 px-4 py-3 pr-10 text-[0.95rem] outline-none',
                'transition-all duration-200 hover:border-white/10',
                'focus:border-brand-500 focus:bg-surface-100 focus:shadow-[0_0_0_3px_rgba(108,99,255,0.18)]',
                data.country ? 'text-white' : 'text-white/20',
                errors.country
                  ? 'border-danger-500/60 shadow-[0_0_0_3px_rgba(239,68,68,0.12)]'
                  : 'border-white/[0.06]'
              )}
            >
              <option value="" disabled>Select a country…</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c} className="bg-surface-100 text-white">{c}</option>
              ))}
            </select>

            {/* Custom chevron */}
            <ChevronIcon />
          </div>

          {errors.country && (
            <p
              id="country-error"
              role="alert"
              key={errors.country}
              className="flex animate-[slideDown_0.2s_ease,shake_0.45s_ease_0.18s] items-center gap-1.5 text-[0.76rem] font-medium text-danger-500"
            >
              <ErrorCircleIcon />
              {errors.country}
            </p>
          )}
        </div>

        <FormField
          id="city"
          label="City"
          value={data.city}
          onChange={(v) => onChange('city', v)}
          error={errors.city}
          placeholder="Your city"
          autoComplete="address-level2"
        />

        <FormField
          id="zip"
          label="Zip Code"
          value={data.zip}
          onChange={(v) => onChange('zip', v)}
          error={errors.zip}
          placeholder="Numeric zip code"
          autoComplete="postal-code"
        />
      </div>
    </div>
  );
}

// Static icons extracted at module scope
function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30"
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ErrorCircleIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
