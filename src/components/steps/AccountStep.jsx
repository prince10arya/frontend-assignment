import { useState } from 'react';
import { cn } from '../../lib/utils';
import FormField from '../FormField/FormField';

/**
 * Step 3 – Account Setup.
 * Local state for password visibility is UI-only (not form business state).
 * Password strength indicator derived during render (rerender-derived-state-no-effect rule).
 */
export default function AccountStep({ data, errors, onChange }) {
  const [showPwd,     setShowPwd]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Derived during render — no useEffect needed.
  // Clamp to min 1 so STRENGTH_META[0] (null sentinel) is never accessed.
  const strength = data.password ? Math.max(1, getStrength(data.password)) : 0;

  return (
    <div>
      <h2 className="mb-1 text-[1.1rem] font-semibold text-white">Account Setup</h2>
      <p className="mb-5 text-[0.83rem] text-white/35">Secure your account with a strong password.</p>

      <div className="flex flex-col gap-4">
        <FormField
          id="password"
          label="Password"
          type={showPwd ? 'text' : 'password'}
          value={data.password}
          onChange={(v) => onChange('password', v)}
          error={errors.password}
          placeholder="Min. 8 characters"
          autoComplete="new-password"
          suffix={<EyeToggle show={showPwd} onToggle={() => setShowPwd((v) => !v)} label="password" />}
        />

        <FormField
          id="confirmPassword"
          label="Confirm Password"
          type={showConfirm ? 'text' : 'password'}
          value={data.confirmPassword}
          onChange={(v) => onChange('confirmPassword', v)}
          error={errors.confirmPassword}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          suffix={<EyeToggle show={showConfirm} onToggle={() => setShowConfirm((v) => !v)} label="confirm password" />}
        />

        {/* Password strength bar — rendered conditionally */}
        {data.password && <StrengthMeter strength={strength} />}
      </div>
    </div>
  );
}

// ── Sub-components (defined outside parent per rerender-no-inline-components) ──

function EyeToggle({ show, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${show ? 'Hide' : 'Show'} ${label}`}
      className="flex items-center text-white/30 transition-colors duration-150 hover:text-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {show ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );
}

const STRENGTH_META = [
  null,
  { label: 'Weak',   bar: 'bg-danger-500',  text: 'text-danger-400'  },
  { label: 'Fair',   bar: 'bg-warning-500', text: 'text-warning-400' },
  { label: 'Good',   bar: 'bg-blue-500',    text: 'text-blue-400'    },
  { label: 'Strong', bar: 'bg-success-500', text: 'text-success-400' },
];

function StrengthMeter({ strength }) {
  const meta = STRENGTH_META[strength];
  return (
    <div className="flex items-center gap-2.5" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((lvl) => (
          <div
            key={lvl}
            className={cn(
              'h-1 flex-1 rounded-full transition-all duration-500',
              strength >= lvl ? meta.bar : 'bg-white/[0.06]'
            )}
          />
        ))}
      </div>
      <span className={cn('min-w-[48px] text-right text-[0.71rem] font-600', meta.text)}>
        {meta.label}
      </span>
    </div>
  );
}

function getStrength(pwd) {
  let s = 0;
  if (pwd.length >= 8)           s++;
  if (/[A-Z]/.test(pwd))        s++;
  if (/[0-9]/.test(pwd))        s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;
  return s;
}

// Static SVG icons at module scope (rendering-hoist-jsx)
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}
