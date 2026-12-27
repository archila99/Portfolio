/** Formats a YYYY-MM value as "January 2026". */
export function formatMonth(value: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}-01T00:00:00Z`))
}

export function formatPeriod(start: string, end?: string): string {
  return `${formatMonth(start)} to ${end ? formatMonth(end) : 'present'}`
}
