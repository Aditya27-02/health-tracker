import type { Exercise, Unit } from './types.ts'

export const UNIT_LABEL: Record<Unit, string> = { reps: 'reps', km: 'km', min: 'min' }

type Preset = Omit<Exercise, 'removed'> & { timed?: boolean }

/** `timed` exercises can be counted in distance or in minutes. */
export const PRESETS: Preset[] = [
  { id: 'pushups', name: 'Push-ups', unit: 'reps', level: 10 },
  { id: 'pullups', name: 'Pull-ups', unit: 'reps', level: 3 },
  { id: 'situps', name: 'Sit-ups', unit: 'reps', level: 15 },
  { id: 'squats', name: 'Squats', unit: 'reps', level: 15 },
  { id: 'walking', name: 'Walking', unit: 'km', level: 2, timed: true },
  { id: 'jogging', name: 'Jogging', unit: 'km', level: 1, timed: true },
  { id: 'running', name: 'Running', unit: 'km', level: 1, timed: true },
]

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

// Digits with at most one comma or point.
const AMOUNT = /^(\d+([.,]\d*)?|[.,]\d+)$/
// "1,000" or "1.000": the separator may mean thousands.
const GROUPED = /^[1-9]\d{0,2}[.,]\d{3}$/
const joined = (typed: string) => typed.replace(/[.,]/, '')
const decimal = (typed: string) => Math.round(Number(typed.replace(',', '.')) * 100) / 100

/**
 * Accepts "2.5" and "2,5", and reads "1,000" reps as a thousand. Returns null
 * for anything that is not a usable amount, or could mean two amounts.
 */
export function parseAmount(text: string, unit?: Unit): number | null {
  const typed = text.trim()
  const grouped = GROUPED.test(typed)
  if (!AMOUNT.test(typed) || (grouped && unit !== 'reps')) return null
  const n = Number(grouped ? joined(typed) : typed.replace(',', '.'))
  if (n >= 100_000) return null
  if (unit === 'reps' && !Number.isInteger(n)) return null
  const r = Math.round(n * 100) / 100
  return r > 0 ? r : null
}

/** What to say when an amount could mean two things, such as "1,234" km. */
export function unclearAmount(text: string, unit?: Unit): string | null {
  const typed = text.trim()
  if (unit === 'reps' || !GROUPED.test(typed)) return null
  return `${typed} can mean two things. Type ${joined(typed)} or ${decimal(typed)}.`
}
