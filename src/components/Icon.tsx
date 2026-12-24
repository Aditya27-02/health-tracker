const FIGURES: Record<string, { x: number; y: number; d: string }> = {
  pushups: { x: 19.5, y: 8.5, d: 'M16.5 11 4 17.5M15 12v6M2 20.5h20' },
  pullups: { x: 12, y: 7, d: 'M3 2.5h18M8 2.5v5.5l4 3 4-3V2.5M12 11v6M12 17l-2.5 5M12 17l2.5 5' },
  situps: { x: 5.5, y: 7, d: 'M6.5 11 10 18.5l5-6.5 3.5 6.5M7 12l6 1M2 20.5h20' },
  squats: { x: 10, y: 4.5, d: 'M9.5 8.5 7.5 14.5h7L13 20.5h3.5M9.5 9.5l8 .5' },
  walking: { x: 13, y: 4, d: 'M12.5 8 11.5 14l3.5 3 .5 4.5M11.5 14 9.5 18l-3 3M12.5 9l3.5 3.5M12.5 9 8.5 12' },
  jogging: { x: 14, y: 4, d: 'M13 8l-2 6 4 2.5-.5 5M11 14l-2 3.5H5M13 9l3 3h3M13 9 9 9.5 8 12.5' },
  running: { x: 15.5, y: 4, d: 'M13.5 8 10.5 13.5l4.5 2.5-1.5 5.5M10.5 13.5 8 17H3.5M13.5 8l3.5 4 3.5-1M13.5 8 9 7.5 6.5 11' },
}

export function Figure({ id, size = 38 }: { id: string; size?: number }) {
  const f = FIGURES[id]
  return (
    <svg className="figure" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {f ? (
        <>
          <circle cx={f.x} cy={f.y} r="1.9" />
          <path d={f.d} />
        </>
      ) : (
        <path d="M4 8v8M7.5 6v12M7.5 12h9M16.5 6v12M20 8v8" />
      )}
    </svg>
  )
}

const LINES = {
  check: 'M5 12.5 10 17.5 19.5 7',
  today: 'M3 20 10 6l4 7 2-3 5 10z',
  goals: 'M6 21V4M6 4h12l-3 4.5L18 13H6',
  setup: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5',
  books: 'M6 3h9l4 4v14H6zM14.5 3v5H19M9.5 12.5h6M9.5 16.5h6',
  back: 'M14.5 5l-7 7 7 7',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
}

export function Line({ name, size = 24 }: { name: keyof typeof LINES; size?: number }) {
  return (
    <svg className="line" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={LINES[name]} />
    </svg>
  )
}
