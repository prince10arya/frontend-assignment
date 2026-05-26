import { cn } from '../../lib/utils';

const STEPS = [
  { number: 1, label: 'Personal' },
  { number: 2, label: 'Address'  },
  { number: 3, label: 'Account'  },
];

/**
 * StepIndicator – purely presentational. Receives only currentStep.
 * No inline component definitions (rerender-no-inline-components rule).
 */
export default function StepIndicator({ currentStep }) {
  return (
    <nav aria-label="Form steps" className="mb-8 text-center">
      <p className="mb-5 text-[0.7rem] font-semibold uppercase tracking-widest text-white/30">
        Step {currentStep} of {STEPS.length}
      </p>

      <div className="flex items-start justify-center">
        {STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.number;
          const isActive    = currentStep === step.number;

          return (
            <div key={step.number} className="flex items-start">
              {/* Connector line */}
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'mt-5 h-0.5 w-14 shrink-0 rounded-full transition-all duration-500',
                    isCompleted ? 'bg-gradient-to-r from-brand-500 to-brand-400' : 'bg-white/[0.06]'
                  )}
                />
              )}

              {/* Circle + label column */}
              <div className="flex flex-col items-center gap-2">
                <div
                  aria-current={isActive ? 'step' : undefined}
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all duration-500',
                    isCompleted && 'border-success-500 bg-success-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.35)]',
                    isActive    && !isCompleted && 'border-brand-500 bg-surface-50 text-brand-500 shadow-[0_0_0_4px_rgba(108,99,255,0.2),0_0_16px_rgba(108,99,255,0.2)]',
                    !isActive   && !isCompleted && 'border-white/[0.06] bg-surface-50 text-white/30'
                  )}
                >
                  {isCompleted ? <CheckIcon /> : <span>{step.number}</span>}
                </div>

                <span
                  className={cn(
                    'text-[0.68rem] font-medium tracking-wide transition-colors duration-300',
                    isActive ? 'text-brand-400' : 'text-white/30'
                  )}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}

// Extracted static JSX per rendering-hoist-jsx rule
function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
      <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
