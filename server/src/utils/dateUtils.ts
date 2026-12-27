/**
 * Formats a Date into YYYY-MM-DD in the given IANA timezone (defaults to UTC).
 */
export const toLocalDateString = (date: Date, timezone = 'UTC'): string => {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
};

/**
 * Parses YYYY-MM-DD into a UTC midnight Date object.
 */
export const parseDateOnly = (dateStr: string): Date => {
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
};

export const addDaysUTC = (date: Date, days: number): Date => {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
};

export const formatDateUTC = (date: Date): string => date.toISOString().slice(0, 10);
