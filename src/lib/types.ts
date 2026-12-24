import type { Day } from './dates.ts'

export type Unit = 'reps' | 'km' | 'min'

export interface Exercise {
  id: string
  name: string
  unit: Unit
  /** What the owner says they can comfortably do in a day now. */
  level: number
  /** Removed exercises stay here so their history keeps its name. */
  removed: boolean
}

interface GoalBase {
  id: string
  start: Day
}

/** Reach an amount in one day, e.g. 50 push-ups. */
export interface ExerciseGoal extends GoalBase {
  type: 'exercise'
  exerciseId: string
  target: number
  from: number
  by: Day
  push: boolean
}

/** Add up to a total by a date, e.g. 60 km. */
export interface VolumeGoal extends GoalBase {
  type: 'volume'
  exerciseId: string
  target: number
  from: number
  by: Day
  push: boolean
}

/** Be active a number of days each week. */
export interface ConsistencyGoal extends GoalBase {
  type: 'consistency'
  daysPerWeek: number
  /** Starting level of each included exercise. */
  exercises: Record<string, number>
}

/** Reach a body weight by a date, with steady exercise in support. */
export interface BodyGoal extends GoalBase {
  type: 'body'
  startKg: number
  targetKg: number
  by: Day
  exercises: Record<string, number>
}

export type Goal = ExerciseGoal | VolumeGoal | ConsistencyGoal | BodyGoal

export interface Log {
  id: string
  day: Day
  exerciseId: string
  amount: number
  at: number
}

export interface Weight {
  day: Day
  kg: number
}

/** The targets handed out for one day, kept so that history never shifts. */
export interface Plan {
  rest: boolean
  /** Unrounded level for each goal and exercise, keyed `goalId:exerciseId`. */
  tracks: Record<string, number>
  /** What was asked for, per exercise. */
  targets: Record<string, number>
}

export interface AppState {
  version: 1
  ready: boolean
  /** Monday first. */
  activeDays: boolean[]
  exercises: Exercise[]
  goals: Goal[]
  logs: Log[]
  weights: Weight[]
  plans: Record<Day, Plan>
}
