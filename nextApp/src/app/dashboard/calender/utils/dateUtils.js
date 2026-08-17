/**
 * Formats a Date object or ISO / date string into a local 'YYYY-MM-DD' string.
 * Avoids UTC timezone conversion shifts that cause events to jump to the next or previous day.
 */
export const formatLocalDateKey = (dateInput) => {
  if (!dateInput) return '';

  // If already in 'YYYY-MM-DD' format, return directly
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return dateInput;
  }

  // If it's a date string with T like '2026-08-11T00:00:00' without timezone, handle gracefully
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(dateInput) && !dateInput.includes('Z') && !dateInput.includes('+') && !dateInput.includes('-')) {
    return dateInput.split('T')[0];
  }

  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Checks if two dates/date strings correspond to the exact same calendar day in local time.
 */
export const isSameDay = (date1, date2) => {
  return formatLocalDateKey(date1) === formatLocalDateKey(date2);
};

/**
 * Checks if a date is today in local time.
 */
export const isTodayDate = (dateInput) => {
  return isSameDay(dateInput, new Date());
};
