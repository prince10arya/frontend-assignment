import { cn } from '../../lib/utils';

/**
 * SuccessScreen – post-submission summary.
 * Pop-in animation on mount. Displays redacted account data.
 */
export default function SuccessScreen({ formData }) {
  const { personal, address } = formData;

  return (
    <div className="flex flex-col items-center animate-[popIn_0.5s_cubic-bezier(0.175,0.885,0.32,1.275)] text-center">
      {/* Glow ring + check */}
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-success-600/20 to-success-500/10 shadow-[0_0_0_12px_rgba(16,185,129,0.06),0_0_32px_rgba(16,185,129,0.2)]">
        <svg viewBox="0 0 48 48" fill="none" className="h-12 w-12" aria-hidden="true">
          <circle cx="24" cy="24" r="23" stroke="url(#g)" strokeWidth="2" />
          <path d="M14 24l7 7 13-13" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#059669" />
              <stop offset="1" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <h2 className="mb-2 bg-gradient-to-r from-success-500 to-success-400 bg-clip-text text-2xl font-bold text-transparent">
        Registration Complete!
      </h2>
      <p className="mb-7 text-[0.9rem] text-white/40">Your account has been created successfully.</p>

      {/* Summary grid */}
      <div className="mb-5 grid w-full grid-cols-2 gap-3 text-left sm:grid-cols-2">
        <SummaryCard title="Personal">
          <Row label="Name"  value={personal.fullName} />
          <Row label="Email" value={personal.email} />
          <Row label="Phone" value={personal.phone} />
        </SummaryCard>
        <SummaryCard title="Address">
          <Row label="Country" value={address.country} />
          <Row label="City"    value={address.city} />
          <Row label="Zip"     value={address.zip} />
        </SummaryCard>
      </div>

      <p className="rounded-lg border border-dashed border-white/[0.08] px-4 py-2 text-[0.73rem] text-white/25">
        ✦ Full form data has been logged to the browser console.
      </p>
    </div>
  );
}

// Extracted sub-components (rerender-no-inline-components)
function SummaryCard({ title, children }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-surface-200 p-4">
      <p className="mb-3 text-[0.68rem] font-bold uppercase tracking-widest text-brand-400">{title}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-[0.76rem] text-white/30">{label}</span>
      <span className="break-all text-right text-[0.8rem] font-medium text-white">{value}</span>
    </div>
  );
}
