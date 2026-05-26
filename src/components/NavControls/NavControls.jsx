import { cn } from '../../lib/utils';

/**
 * NavControls – Back / Next / Submit.
 * Pure presentational — all logic lives in App.jsx.
 */
export default function NavControls({ currentStep, totalSteps, onBack, onNext, onSubmit }) {
  const isFirst = currentStep === 1;
  const isLast  = currentStep === totalSteps;

  return (
    <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-6">
      {/* Back — ghost button */}
      {isFirst ? (
        <span /> /* spacer keeps flex layout */
      ) : (
        <button
          id="btn-back"
          type="button"
          onClick={onBack}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-5 py-2.5',
            'text-[0.88rem] font-medium text-white/50 transition-all duration-150',
            'hover:border-white/20 hover:bg-white/[0.04] hover:text-white',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
          )}
        >
          <BackArrow />
          Back
        </button>
      )}

      {/* Next / Submit */}
      {isLast ? (
        <button
          id="btn-submit"
          type="button"
          onClick={onSubmit}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-7 py-2.5',
            'bg-gradient-to-r from-success-600 to-success-500',
            'text-[0.88rem] font-semibold tracking-wide text-white',
            'shadow-[0_4px_16px_rgba(16,185,129,0.28)] transition-all duration-150',
            'hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(16,185,129,0.42)]',
            'active:translate-y-0',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-500'
          )}
        >
          Submit
          <CheckIcon />
        </button>
      ) : (
        <button
          id="btn-next"
          type="button"
          onClick={onNext}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-7 py-2.5',
            'bg-gradient-to-r from-brand-500 to-brand-400',
            'text-[0.88rem] font-semibold tracking-wide text-white',
            'shadow-[0_4px_16px_rgba(108,99,255,0.28)] transition-all duration-150',
            'hover:-translate-y-px hover:shadow-[0_8px_24px_rgba(108,99,255,0.42)]',
            'active:translate-y-0',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
          )}
        >
          Next
          <ForwardArrow />
        </button>
      )}
    </div>
  );
}

// Static icons (rendering-hoist-jsx)
function BackArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function ForwardArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
