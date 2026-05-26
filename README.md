# Multi-Step Registration Form — Edge Cases & Architecture

A detailed breakdown of how every critical edge case and performance requirement is handled in this project.

---

## Table of Contents

1. [Navigating Back Preserves Entered Data](#1-navigating-back-preserves-entered-data)
2. [Errors Disappear When Corrected](#2-errors-disappear-when-corrected)
3. [Confirm Password Mismatch](#3-confirm-password-mismatch)
4. [Submission Blocked If Any Step Is Invalid](#4-submission-blocked-if-any-step-is-invalid)
5. [Avoiding Unnecessary Re-renders](#5-avoiding-unnecessary-re-renders)
6. [Project Structure](#6-project-structure)

---

## 1. Navigating Back Preserves Entered Data

### The Problem
A naive implementation resets form fields when the user presses "Back" because each step component remounts and initialises its own local state.

### How We Solved It

All form data lives in a **single central `useReducer` store** inside `useFormState.js` — never inside individual step components.

```js
// src/hooks/useFormState.js
const initialState = {
  currentStep: 1,
  formData: {
    personal: { fullName: '', email: '', phone: '' },
    address:  { country: '', city: '', zip: '' },
    account:  { password: '', confirmPassword: '' },
  },
  errors: {},
  submitted: false,
};
```

The `goBack` action only changes `currentStep` — it **never touches `formData`**:

```js
case 'PREV_STEP':
  return { ...state, currentStep: state.currentStep - 1 };
  //                 ^^^ formData is untouched ^^^
```

Step components are **purely presentational** — they receive data as props and call `onChange`. They own zero state of their own (except UI-only things like password visibility). So when a step remounts on navigation, it reads the already-stored values from the reducer and renders them immediately.

```jsx
// App.jsx — data flows down, changes flow up
<PersonalStep
  data={formData.personal}       // ← always from the store
  errors={errors.personal ?? {}}
  onChange={(field, value) => handleChange('personal', field, value)}
/>
```

---

## 2. Errors Disappear When Corrected

### The Problem
Once an error fires, it should clear the moment the user fixes the offending field — not wait until they click "Next" again.

### How We Solved It

The `UPDATE_FIELD` reducer action **simultaneously** updates the field value *and* clears that field's error in a single atomic update:

```js
// src/hooks/useFormState.js
case 'UPDATE_FIELD':
  return {
    ...state,
    formData: {
      ...state.formData,
      [action.step]: {
        ...state.formData[action.step],
        [action.field]: action.value,   // ← update value
      },
    },
    errors: {
      ...state.errors,
      [action.step]: {
        ...(state.errors[action.step] ?? {}),
        [action.field]: '',             // ← clear only this field's error
      },
    },
  };
```

**Key design decisions:**
- Only the *changed* field's error is cleared — other field errors on the same step remain visible
- No `useEffect` watching the field value — the clear happens synchronously inside the reducer, so there is no render cycle gap where a stale error flickers

The shake + slide animation on the error element uses a `key` prop set to the error message text. This means React remounts the element (re-triggering the animation) if the user re-submits with the same error string, while the element simply disappears when the error string becomes `''`.

```jsx
// src/components/FormField/FormField.jsx
{error && (
  <p
    key={error}   // ← remounts → replays shake on every new error
    role="alert"
    className="... animate-[slideDown_0.2s_ease,shake_0.45s_ease_0.18s] ..."
  >
    {error}
  </p>
)}
```

---

## 3. Confirm Password Mismatch

### The Problem
Password and confirm-password fields must match. The mismatch must be caught both during step navigation *and* on final submission.

### How We Solved It

The `validateAccount` function in `src/utils/validators.js` performs two independent checks:

```js
// src/utils/validators.js
export function validateAccount({ password, confirmPassword }) {
  const errors = {};

  // 1. Password presence + minimum length
  if (!password)                         errors.password        = 'Password is required.';
  else if (password.length < 8)          errors.password        = 'Password must be at least 8 characters.';

  // 2. Confirm password — checked independently so both errors can show simultaneously
  if (!confirmPassword)                  errors.confirmPassword = 'Please confirm your password.';
  else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';

  return { errors, isValid: !hasErrors(errors) };
}
```

**Why separate checks?**
- Both errors can be surfaced at the same time (e.g. missing password *and* mismatched confirm)
- `confirmPassword` validation only runs the mismatch branch if a value was actually entered — avoids a confusing "passwords do not match" when the confirm field is still empty

This validator is called in two places:

| Where | When |
|---|---|
| `handleNext()` in `App.jsx` | User presses "Next" on Step 3 |
| `validateAll()` → `handleSubmit()` | User presses "Submit" (final guard) |

As soon as the user starts correcting either field, `UPDATE_FIELD` clears that field's error in real-time (see §2).

---

## 4. Submission Blocked If Any Step Is Invalid

### The Problem
A user could theoretically tamper with state or reach the submit button with invalid data in earlier steps.

### How We Solved It — Two-Layer Guard

**Layer 1 — Step gate:** `handleNext()` runs the current step's validator before allowing progression. If validation fails the errors are set and `goNext()` is never called.

```js
// src/App.jsx
const VALIDATORS = {
  1: (fd) => validatePersonal(fd.personal),
  2: (fd) => validateAddress(fd.address),
  3: (fd) => validateAccount(fd.account),
};

const handleNext = useCallback(() => {
  const key = STEP_KEYS[currentStep];
  const { errors: stepErrors, isValid } = VALIDATORS[currentStep](formData);
  if (!isValid) {
    setErrors(key, stepErrors);
    return;           // ← navigation blocked
  }
  goNext();
}, [currentStep, formData, setErrors, goNext]);
```

**Layer 2 — Final submission guard:** Even on Step 3, `handleSubmit()` calls `validateAll()` which re-validates **all three steps** simultaneously before logging or calling `submitForm()`.

```js
// src/App.jsx
const handleSubmit = useCallback(() => {
  const { isValid, errors: allErrors } = validateAll(formData);
  if (!isValid) {
    // Surface errors on whichever steps are still invalid
    Object.entries(allErrors).forEach(([step, errs]) => setErrors(step, errs));
    return;           // ← submission blocked
  }
  console.log('✅ Registration submitted:', { currentStep, formData: { ...formData }, errors: {} });
  submitForm();
}, [formData, currentStep, setErrors, submitForm]);
```

```js
// src/utils/validators.js
export function validateAll(formData) {
  const p = validatePersonal(formData.personal);
  const a = validateAddress(formData.address);
  const c = validateAccount(formData.account);
  return {
    isValid: p.isValid && a.isValid && c.isValid,
    errors: { personal: p.errors, address: a.errors, account: c.errors },
  };
}
```

This double-guard means the form **cannot be submitted with invalid data** regardless of how the user arrived at the submit button.

---

## 5. Avoiding Unnecessary Re-renders

Four concrete techniques are applied:

### 5a. `useCallback` on all dispatch wrappers

Every function exposed by `useFormState` is wrapped in `useCallback` with an empty dependency array. Because `dispatch` from `useReducer` is guaranteed stable by React, these references never change between renders — child components that receive them as props will not re-render unless their *data* props also change.

```js
// src/hooks/useFormState.js
const updateField = useCallback(
  (step, field, value) => dispatch({ type: 'UPDATE_FIELD', step, field, value }),
  []  // ← stable forever
);
```

### 5b. Components defined at module scope (not inside other components)

Sub-components like `EyeToggle`, `StrengthMeter`, `SummaryCard`, `Row`, and all SVG icons are defined **outside** their parent component. If they were defined inside, React would treat them as new component types on every parent render, forcing full unmount/remount.

```js
// src/components/steps/AccountStep.jsx — at MODULE scope, not inside AccountStep()
function EyeToggle({ show, onToggle, label }) { ... }
function StrengthMeter({ strength }) { ... }
function EyeIcon() { ... }
function EyeOffIcon() { ... }
```

### 5c. Derived state during render — no `useEffect`

Password strength is computed **directly during render** from the current `data.password` prop. No `useState` + `useEffect` combination is used, which would add a render cycle and stale-state risk.

```js
// src/components/steps/AccountStep.jsx
// ✅ Derived during render
const strength = data.password ? Math.max(1, getStrength(data.password)) : 0;

// ❌ What we avoided
// const [strength, setStrength] = useState(0);
// useEffect(() => setStrength(getStrength(data.password)), [data.password]);
```

### 5d. No redundant state

The reducer holds exactly what is needed — no mirrored copies, no computed values stored alongside the source. `errors`, `formData`, `currentStep`, and `submitted` are all that exists, and each serves a single purpose.

```
formData    → source of truth for all field values
errors      → per-step, per-field validation messages
currentStep → which step form is on (1–3)
submitted   → controls switching between form view and success view
```

---

## 6. Project Structure

```
src/
├── hooks/
│   └── useFormState.js          # Central useReducer — owns ALL form state
├── utils/
│   └── validators.js            # Pure functions — zero JSX, zero side-effects
├── lib/
│   └── utils.js                 # cn() class-name helper
├── components/
│   ├── StepIndicator/
│   │   └── StepIndicator.jsx    # Presentational — receives currentStep only
│   ├── FormField/
│   │   └── FormField.jsx        # Reusable input with animated error display
│   ├── NavControls/
│   │   └── NavControls.jsx      # Back / Next / Submit — no logic
│   ├── SuccessScreen/
│   │   └── SuccessScreen.jsx    # Post-submission summary view
│   └── steps/
│       ├── PersonalStep.jsx     # Step 1 — Name, Email, Phone
│       ├── AddressStep.jsx      # Step 2 — Country, City, Zip
│       └── AccountStep.jsx      # Step 3 — Password + strength + confirm
├── App.jsx                      # Orchestrator — routing, dispatch, validation triggers
├── main.jsx                     # React root
└── index.css                    # Tailwind v4 entry + custom theme tokens + keyframes
```

### Data Flow

```
useFormState (useReducer)
       │
       ▼
    App.jsx  ──────────────────────────────────────────────────┐
       │  formData / errors / currentStep                      │
       ▼                                                       │
┌──────────────┐   ┌──────────────┐   ┌──────────────┐        │
│ PersonalStep │   │ AddressStep  │   │ AccountStep  │        │
│  (Step 1)    │   │  (Step 2)    │   │  (Step 3)    │        │
└──────┬───────┘   └──────┬───────┘   └──────┬───────┘        │
       │                  │                  │                 │
       └──────── onChange(field, value) ─────┘                 │
                          │                                    │
                          ▼                                    │
               dispatch UPDATE_FIELD                           │
               (updates value + clears error)                  │
                                                               │
       ┌────────────────────────────────────────────────────── ┘
       │ onNext / onBack / onSubmit
       ▼
  validators.js (pure functions, no side-effects)
```

---

## Tech Stack

| Tool | Version | Role |
|---|---|---|
| React | 19 | UI framework (functional components + hooks) |
| Vite | 8 | Dev server + bundler |
| Tailwind CSS | v4 (`@tailwindcss/vite`) | Utility-first styling |
| `useReducer` | built-in | Centralised form state |
| CSS Keyframes | custom (`@theme`) | Shake, slide-down, pop-in animations |
