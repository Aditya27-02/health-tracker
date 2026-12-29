import { addDays, type Day, weekday, weekStart } from './dates.ts'
import type { AppState, ConsistencyGoal, ExerciseGoal, Goal, Plan, Unit, VolumeGoal } from './types.ts'

/** Smallest amount worth asking for or changing, per unit. */
export const STEP: Record<Unit, number> = { reps: 1, km: 0.1, min: 1 }

const EPS = 1e-6
const MAX_GAP_DAYS = 60
const FORECAST_DAYS = 365 * 5

export function roundTo(value: number, unit: Unit): number {
  const inv = Math.round(1 / STEP[unit])
  return Math.max(STEP[unit], Math.round(value * inv + EPS) / inv)
}

/** Tidy float noise from adding amounts such as 0.1 + 0.2. */
export const tidy = (n: number) => Math.round(n * 100) / 100

/** The most a target may climb from one active day to the next. */
function climb(level: number, unit: Unit, push: boolean): number {
  return Math.max(level * 0.02, STEP[unit] / 4) * (push ? 2 : 1)
}

function ease(level: number, from: number, unit: Unit): number {
  const floor = Math.max(STEP[unit], from / 2)
  return Math.max(Math.min(level, floor), level - Math.max(level * 0.07, STEP[unit]))
}

export function doneOn(state: AppState, day: Day, exerciseId: string): number {
  let sum = 0
  for (const l of state.logs) if (l.day === day && l.exerciseId === exerciseId) sum += l.amount
  return tidy(sum)
}

/** Total logged from `from` up to but not including `before`. */
export function totalBetween(state: AppState, exerciseId: string, from: Day, before: Day): number {
  let sum = 0
  for (const l of state.logs) {
    if (l.exerciseId === exerciseId && l.day >= from && l.day < before) sum += l.amount
  }
  return tidy(sum)
}

export function bestDay(state: AppState, exerciseId: string, from: Day): number {
  const byDay = new Map<Day, number>()
  for (const l of state.logs) {
    if (l.exerciseId === exerciseId && l.day >= from) byDay.set(l.day, (byDay.get(l.day) ?? 0) + l.amount)
  }
  return tidy(Math.max(0, ...byDay.values()))
}

const isActive = (state: AppState, day: Day) => state.activeDays[weekday(day)]

/** Active days from `from` to `to`, both included; never less than 1. */
export function activeDaysLeft(state: AppState, from: Day, to: Day): number {
  let n = 0
  for (let d = from; d <= to; d = addDays(d, 1)) if (isActive(state, d)) n++
  return Math.max(1, n)
}

export function goalExercises(goal: Goal): Record<string, number> {
  return goal.type === 'exercise' || goal.type === 'volume' ? { [goal.exerciseId]: goal.from } : goal.exercises
}

export const trackKey = (goal: Goal, exerciseId: string) => `${goal.id}:${exerciseId}`

function lastTrack(state: AppState, key: string, before: Day): { day: Day; level: number } | null {
  let found: Day | null = null
  for (const d of Object.keys(state.plans)) {
    if (d < before && key in state.plans[d].tracks && (!found || d > found)) found = d
  }
  return found === null ? null : { day: found, level: state.plans[found].tracks[key] }
}

/** A week counts a day once any one of the goal's exercises met its minimum. */
export function consistencyDays(state: AppState, goal: Goal, monday: Day, before: Day): number {
  let n = 0
  for (let d = monday; d < before && d < addDays(monday, 7); d = addDays(d, 1)) {
    const plan = state.plans[d]
    const won = Object.keys(goalExercises(goal)).some((id) => {
      const track = plan?.tracks[trackKey(goal, id)]
      const unit = state.exercises.find((e) => e.id === id)?.unit ?? 'reps'
      const done = doneOn(state, d, id)
      return done > 0 && done >= (track === undefined ? 0 : roundTo(track, unit)) - EPS
    })
    if (won) n++
  }
  return n
}

const activeCount = (state: AppState) => state.activeDays.filter(Boolean).length

/** Whether a habit goal asks for more days a week than are active, so it can never be reached. */
export function needsMoreDays(state: AppState, goal: Goal): goal is ConsistencyGoal {
  const count = activeCount(state)
  return goal.type === 'consistency' && count > 0 && goal.daysPerWeek > count
}

/** Lower one habit goal to the number of active days. */
export function lowerToActiveDays(state: AppState, goalId: string, today: Day): AppState {
  const goals = state.goals.map((g) => (g.id === goalId && needsMoreDays(state, g) ? { ...g, daysPerWeek: activeCount(state) } : g))
  return replan({ ...state, goals }, today)
}

/** This goal's level for one exercise on `day`, or null when it asks for nothing. */
function nextLevel(state: AppState, goal: Goal, exerciseId: string, unit: Unit, day: Day): number | null {
  const start = goalExercises(goal)[exerciseId]
  const from = goal.type === 'consistency' ? start / 2 : start
  const prev = lastTrack(state, trackKey(goal, exerciseId), day)
  const push = (goal.type === 'exercise' || goal.type === 'volume') && goal.push

  let level = from
  let up = false
  let bonus = 0
  if (prev) {
    const asked = roundTo(prev.level, unit)
    const done = doneOn(state, prev.day, exerciseId)
    if (done >= asked - EPS) {
      level = prev.level
      up = true
      if (done >= asked * 1.2 - EPS) bonus = climb(level, unit, push)
    } else if (done >= asked / 2) {
      level = prev.level
    } else {
      level = ease(prev.level, from, unit)
    }
  }
  const step = climb(level, unit, push)

  switch (goal.type) {
    case 'exercise': {
      if (up) level += Math.min(step, Math.max(0, goal.target - level) / activeDaysLeft(state, day, goal.by)) + bonus
      return Math.min(level, goal.target)
    }
    case 'volume': {
      const left = goal.target - totalBetween(state, exerciseId, goal.start, day)
      if (left <= EPS) return null
      return Math.min(left / activeDaysLeft(state, day, goal.by), up ? level + step + bonus : level)
    }
    case 'consistency': {
      const monday = weekStart(day)
      if (consistencyDays(state, goal, monday, day) >= goal.daysPerWeek) return null
      return up ? Math.min(Math.max(from, level), level + step) : level
    }
    case 'body':
      return up ? Math.min(Math.max(from * 2, level), level + step / 2) : level
  }
}

export function buildPlan(state: AppState, day: Day): Plan {
  const plan: Plan = { rest: !isActive(state, day), tracks: {}, targets: {} }
  if (plan.rest) return plan
  for (const goal of state.goals) {
    if (goal.start > day) continue
    for (const id of Object.keys(goalExercises(goal))) {
      const ex = state.exercises.find((e) => e.id === id)
      if (!ex || ex.removed) continue
      const level = nextLevel(state, goal, id, ex.unit, day)
      if (level === null) continue
      plan.tracks[trackKey(goal, id)] = level
      let target = roundTo(level, ex.unit)
      if (goal.type === 'volume') {
        // Round the last stretch up, so the total is really reached.
        const left = goal.target - totalBetween(state, id, goal.start, day)
        if (left - target < STEP[ex.unit] - EPS) target = tidy(left)
      }
      // One activity counts for every goal that uses it, so ask for the largest only.
      plan.targets[id] = Math.max(plan.targets[id] ?? 0, target)
    }
  }
  return plan
}

/** Make sure every day up to today has its plan, oldest first, so missed days ease the next ones. */
export function ensurePlans(state: AppState, today: Day): AppState {
  if (!state.ready) return state
  const plans = Object.fromEntries(Object.entries(state.plans).filter(([day]) => day <= today))
  const current = Object.keys(plans).length === Object.keys(state.plans).length ? state : { ...state, plans }
  if (current.plans[today]) return current
  const last = Object.keys(current.plans).reduce((a, b) => (b > a ? b : a), '')
  let day = last && last < today ? addDays(last, 1) : today
  if (day < addDays(today, -MAX_GAP_DAYS)) day = addDays(today, -MAX_GAP_DAYS)
  let next = current
  for (; day <= today; day = addDays(day, 1)) {
    next = { ...next, plans: { ...next.plans, [day]: buildPlan(next, day) } }
  }
  return next
}

/** Work today's targets out again after goals, exercises or yesterday's log change. */
export function replan(state: AppState, today: Day): AppState {
  const plans = { ...state.plans }
  delete plans[today]
  return ensurePlans({ ...state, plans }, today)
}

/** Share of today's targets that is done, 0 to 1; null when nothing is asked. */
export function dayProgress(state: AppState, day: Day): number | null {
  const targets = Object.entries(state.plans[day]?.targets ?? {})
  if (!targets.length) return null
  const sum = targets.reduce((s, [id, t]) => s + Math.min(1, doneOn(state, day, id) / t), 0)
  return sum >= targets.length - EPS ? 1 : sum / targets.length
}

export function stagesDone(state: AppState): number {
  return Object.keys(state.plans).filter((d) => dayProgress(state, d) === 1).length
}

export function goalReached(state: AppState, goal: Goal, today: Day): boolean {
  switch (goal.type) {
    case 'exercise':
      return bestDay(state, goal.exerciseId, goal.start) >= goal.target - EPS
    case 'volume':
      return totalBetween(state, goal.exerciseId, goal.start, addDays(today, 1)) >= goal.target - EPS
    case 'consistency':
      return consistencyDays(state, goal, weekStart(today), addDays(today, 1)) >= goal.daysPerWeek
    case 'body': {
      const kg = latestWeight(state, goal.start) ?? goal.startKg
      return goal.targetKg <= goal.startKg ? kg <= goal.targetKg : kg >= goal.targetKg
    }
  }
}

export function latestWeight(state: AppState, from: Day = ''): number | null {
  let found: { day: Day; kg: number } | null = null
  for (const w of state.weights) if (w.day >= from && (!found || w.day > found.day)) found = w
  return found?.kg ?? null
}

/** The day this goal is reached if every coming target is met; null if out of sight. */
export function forecast(state: AppState, goal: ExerciseGoal | VolumeGoal, today: Day): Day | null {
  const unit = state.exercises.find((e) => e.id === goal.exerciseId)?.unit ?? 'reps'
  const planned = state.plans[today]?.tracks[trackKey(goal, goal.exerciseId)]
  let level =
    planned ??
    nextLevel(state, goal, goal.exerciseId, unit, today) ??
    lastTrack(state, trackKey(goal, goal.exerciseId), today)?.level ??
    goal.from
  let left = goal.target - totalBetween(state, goal.exerciseId, goal.start, today)
  let days = activeDaysLeft(state, today, goal.by)
  let first = true
  for (let i = 0, d = today; i < FORECAST_DAYS; i++, d = addDays(d, 1)) {
    if (!isActive(state, d)) continue
    if (!first) {
      const step = climb(level, unit, goal.push)
      level =
        goal.type === 'exercise'
          ? level + Math.min(step, Math.max(0, goal.target - level) / days)
          : Math.min(left / days, level + step)
    }
    if (goal.type === 'exercise') {
      if (roundTo(level, unit) >= goal.target - EPS) return d
    } else {
      const done = i === 0 ? doneOn(state, today, goal.exerciseId) : 0
      left -= Math.max(done, roundTo(level, unit))
      if (left < STEP[unit] - EPS) return d
    }
    first = false
    days = Math.max(1, days - 1)
  }
  return null
}

/** Quick-add amounts that suit the size of the target. */
export function quickAdds(unit: Unit, size: number): [number, number] {
  if (unit === 'km') return [0.5, 1]
  return size < 10 ? [1, 5] : [5, 10]
}

export function remaining(state: AppState, day: Day, exerciseId: string): number {
  return tidy(Math.max(0, (state.plans[day]?.targets[exerciseId] ?? 0) - doneOn(state, day, exerciseId)))
}
