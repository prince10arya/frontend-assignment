import { useReducer, useCallback } from 'react';

// ─── Initial State ─────────────────────────────────────────────────────────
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

// ─── Reducer (no mutation, no redundant state) ──────────────────────────────
function formReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.step]: {
            ...state.formData[action.step],
            [action.field]: action.value,
          },
        },
        // Clear only the touched field's error immediately
        errors: {
          ...state.errors,
          [action.step]: {
            ...(state.errors[action.step] ?? {}),
            [action.field]: '',
          },
        },
      };

    case 'SET_ERRORS':
      return {
        ...state,
        errors: { ...state.errors, [action.step]: action.errors },
      };

    case 'NEXT_STEP':
      return { ...state, currentStep: state.currentStep + 1 };

    case 'PREV_STEP':
      return { ...state, currentStep: state.currentStep - 1 };

    case 'SUBMIT':
      return { ...state, submitted: true };

    default:
      return state;
  }
}

// ─── Hook ───────────────────────────────────────────────────────────────────
export function useFormState() {
  const [state, dispatch] = useReducer(formReducer, initialState);

  // useCallback keeps references stable → avoids unnecessary child re-renders
  const updateField = useCallback(
    (step, field, value) => dispatch({ type: 'UPDATE_FIELD', step, field, value }),
    []
  );
  const setErrors  = useCallback((step, errors) => dispatch({ type: 'SET_ERRORS', step, errors }), []);
  const goNext     = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const goBack     = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const submitForm = useCallback(() => dispatch({ type: 'SUBMIT' }), []);

  return { state, updateField, setErrors, goNext, goBack, submitForm };
}
