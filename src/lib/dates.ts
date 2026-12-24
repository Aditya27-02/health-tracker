/** Dates are local calendar days written as YYYY-MM-DD. */
export type Day = string

const pad = (n: number) => String(n).padStart(2, '0')

export function dayOf(d: Date): Day {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function utc(day: Day): number {
  const [y, m, d] = day.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function addDays(day: Day, n: number): Day {
  return new Date(utc(day) + n * 86_400_000).toISOString().slice(0, 10)
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((utc(to) - utc(from)) / 86_400_000)
}

/** 0 = Monday … 6 = Sunday */
export function weekday(day: Day): number {
  return (new Date(utc(day)).getUTCDay() + 6) % 7
}

export function weekStart(day: Day): Day {
  return addDays(day, -weekday(day))
}

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const t = utc(value)
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === value
}

export function formatDay(day: Day): string {
  return new Date(utc(day)).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
