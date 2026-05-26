import { useCallback } from 'react';
import { useFormState } from './hooks/useFormState';
import {
  validatePersonal,
  validateAddress,
  validateAccount,
  validateAll,
} from './utils/validators';

import StepIndicator from './components/StepIndicator/StepIndicator';
import NavControls   from './components/NavControls/NavControls';
import PersonalStep  from './components/steps/PersonalStep';
import AddressStep   from './components/steps/AddressStep';
import AccountStep   from './components/steps/AccountStep';
import SuccessScreen from './components/SuccessScreen/SuccessScreen';

const TOTAL_STEPS = 3;

// Map step number → validator (no mutation, no redundant lookups)
const VALIDATORS = {
  1: (fd) => validatePersonal(fd.personal),
  2: (fd) => validateAddress(fd.address),
  3: (fd) => validateAccount(fd.account),
};
const STEP_KEYS = { 1: 'personal', 2: 'address', 3: 'account' };

export default function App() {
  const { state, updateField, setErrors, goNext, goBack, submitForm } = useFormState();
  const { currentStep, formData, errors, submitted } = state;

  // Stable callback — won't cause child re-renders (useCallback / rerender-functional-setstate)
  const handleChange = useCallback(
    (step, field, value) => updateField(step, field, value),
    [updateField]
  );

  // Validate current step before advancing
  const handleNext = useCallback(() => {
    const key = STEP_KEYS[currentStep];
    const { errors: stepErrors, isValid } = VALIDATORS[currentStep](formData);
    if (!isValid) { setErrors(key, stepErrors); return; }
    goNext();
  }, [currentStep, formData, setErrors, goNext]);

  // Final submission guard
  const handleSubmit = useCallback(() => {
    const { isValid, errors: allErrors } = validateAll(formData);
    if (!isValid) {
      Object.entries(allErrors).forEach(([step, errs]) => setErrors(step, errs));
      return;
    }
    console.log('✅ Registration submitted:', {
      currentStep,
      formData: {
        personal: { ...formData.personal },
        address:  { ...formData.address  },
        account:  { ...formData.account  },
      },
      errors: {},
    });
    submitForm();
  }, [formData, currentStep, setErrors, submitForm]);

  // Render active step — conditional render with ternary (rendering-conditional-render rule)
  const renderStep = () => {
    switch (currentStep) {
      case 1: return (
        <PersonalStep
          data={formData.personal}
          errors={errors.personal ?? {}}
          onChange={(field, value) => handleChange('personal', field, value)}
        />
      );
      case 2: return (
        <AddressStep
          data={formData.address}
          errors={errors.address ?? {}}
          onChange={(field, value) => handleChange('address', field, value)}
        />
      );
      case 3: return (
        <AccountStep
          data={formData.account}
          errors={errors.account ?? {}}
          onChange={(field, value) => handleChange('account', field, value)}
        />
      );
      default: return null;
    }
  };

  // ── Success view ───────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <main
        aria-label="Registration complete"
        className="w-full max-w-[520px] rounded-3xl border border-white/[0.06] bg-surface-50 p-10 shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_30px_rgba(108,99,255,0.12)] animate-[cardIn_0.45s_cubic-bezier(0.16,1,0.3,1)]"
      >
        <div className="mb-7 text-center">
          <span className="bg-gradient-to-br from-brand-500 to-brand-400 bg-clip-text text-2xl text-transparent" aria-hidden="true">✦</span>
        </div>
        <SuccessScreen formData={formData} />
      </main>
    );
  }

  // ── Multi-step form view ───────────────────────────────────────────────────
  return (
    <main
      aria-label="Registration form"
      className="w-full max-w-[520px] rounded-3xl border border-white/[0.06] bg-surface-50 p-10 shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_30px_rgba(108,99,255,0.12)] animate-[cardIn_0.45s_cubic-bezier(0.16,1,0.3,1)]"
    >
      {/* Card header */}
      <div className="mb-7 text-center">
        <span className="bg-gradient-to-br from-brand-500 to-brand-400 bg-clip-text text-2xl text-transparent" aria-hidden="true">✦</span>
        <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight text-white">Create Account</h1>
        <p className="mt-1.5 text-[0.875rem] text-white/40">Fill in the details below to get started.</p>
      </div>

      <StepIndicator currentStep={currentStep} />

      <form
        noValidate
        onSubmit={(e) => { e.preventDefault(); handleNext(); }}
        aria-label={`Step ${currentStep} of ${TOTAL_STEPS}`}
      >
        {/* key forces remount + stepIn animation on step change */}
        <div key={currentStep} className="animate-[stepIn_0.3s_ease]">
          {renderStep()}
        </div>

        <NavControls
          currentStep={currentStep}
          totalSteps={TOTAL_STEPS}
          onBack={goBack}
          onNext={handleNext}
          onSubmit={handleSubmit}
        />
      </form>
    </main>
  );
}
