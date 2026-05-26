// Pure validation functions — all business rules live here, never in JSX.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\d{10}$/;
const ZIP_RE   = /^\d+$/;

const hasErrors = (errs) => Object.values(errs).some(Boolean);

export function validatePersonal({ fullName, email, phone }) {
  const errors = {};
  if (!fullName.trim())               errors.fullName = 'Full name is required.';
  if (!email.trim())                  errors.email    = 'Email is required.';
  else if (!EMAIL_RE.test(email))     errors.email    = 'Enter a valid email address.';
  if (!phone.trim())                  errors.phone    = 'Phone number is required.';
  else if (!PHONE_RE.test(phone))     errors.phone    = 'Phone must be exactly 10 digits.';
  return { errors, isValid: !hasErrors(errors) };
}

export function validateAddress({ country, city, zip }) {
  const errors = {};
  if (!country.trim())              errors.country = 'Country is required.';
  if (!city.trim())                 errors.city    = 'City is required.';
  if (!zip.trim())                  errors.zip     = 'Zip code is required.';
  else if (!ZIP_RE.test(zip))       errors.zip     = 'Zip code must be numeric only.';
  return { errors, isValid: !hasErrors(errors) };
}

export function validateAccount({ password, confirmPassword }) {
  const errors = {};
  if (!password)                          errors.password        = 'Password is required.';
  else if (password.length < 8)           errors.password        = 'Password must be at least 8 characters.';
  if (!confirmPassword)                   errors.confirmPassword = 'Please confirm your password.';
  else if (password !== confirmPassword)  errors.confirmPassword = 'Passwords do not match.';
  return { errors, isValid: !hasErrors(errors) };
}

export function validateAll(formData) {
  const p = validatePersonal(formData.personal);
  const a = validateAddress(formData.address);
  const c = validateAccount(formData.account);
  return {
    isValid: p.isValid && a.isValid && c.isValid,
    errors: { personal: p.errors, address: a.errors, account: c.errors },
  };
}
