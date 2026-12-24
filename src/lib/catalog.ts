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

/** Accepts "2.5" and "2,5". Returns null for anything that is not a usable amount. */
export function parseAmount(text: string, unit?: Unit): number | null {
  const n = Number(text.trim().replace(',', '.'))
  if (!text.trim() || !Number.isFinite(n) || n <= 0 || n >= 100_000) return null
  if (unit === 'reps' && !Number.isInteger(n)) return null
  const r = Math.round(n * 100) / 100
  return r > 0 ? r : null
}
