export function isRequired(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

export function isValidEmail(value) {
  if (!value) return true;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function hasMinLength(value, min) {
  return String(value || '').length >= min;
}

export function isSameValue(value, confirmation) {
  return value === confirmation;
}

export function isDateBefore(date, referenceDate) {
  if (!date || !referenceDate) return false;

  return date < referenceDate;
}

export function isEndTimeAfterStartTime(startTime, endTime) {
  if (!startTime || !endTime) return true;

  return endTime > startTime;
}

export function getTodayDateString() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);

  return localDate.toISOString().slice(0, 10);
}