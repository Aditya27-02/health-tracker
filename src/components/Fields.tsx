import type { ReactNode } from 'react'

export function NumberField(props: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  suffix?: string
  whole?: boolean
}) {
  return (
    <div className="field">
      <label htmlFor={props.id}>{props.label}</label>
      <div className="with-suffix">
        <input
          id={props.id}
          type="text"
          inputMode={props.whole ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
        />
        {props.suffix && <span>{props.suffix}</span>}
      </div>
    </div>
  )
}

export function Choices<T extends string | number>(props: {
  legend: string
  name: string
  value: T
  options: { value: T; label: ReactNode }[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="choices">
      <legend>{props.legend}</legend>
      <div>
        {props.options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={props.name} checked={o.value === props.value} onChange={() => props.onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function DayPicker({ days, onChange }: { days: boolean[]; onChange: (days: boolean[]) => void }) {
  return (
    <fieldset className="choices days">
      <legend>Active days</legend>
      <div>
        {NAMES.map((name, i) => (
          <label key={name}>
            <input
              type="checkbox"
              aria-label={name}
              checked={days[i]}
              onChange={() => {
                const next = days.map((d, k) => (k === i ? !d : d))
                if (next.some(Boolean)) onChange(next)
              }}
            />
            <span aria-hidden="true">{name.slice(0, 2)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
