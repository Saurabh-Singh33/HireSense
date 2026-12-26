export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function passwordRequirements(password) {
  const bytes = new TextEncoder().encode(password).length;
  return {
    length: password.length >= 8 && bytes <= 72,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password)
  };
}

export function validatePassword(password) {
  const requirements = passwordRequirements(password);
  return Object.values(requirements).every(Boolean);
}

export function getApiErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}
