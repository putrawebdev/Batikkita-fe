import { PALETTE } from './palette'

/** Kotak warna + pemilih warna kustom. */
export default function ColorPalette({ value, onChange, columns = 'grid-cols-4' }) {
  const current = value.toUpperCase()
  const inPalette = PALETTE.some((c) => c.hex === current)

  return (
    <div>
      <div className={`grid gap-2.5 ${columns}`} role="group" aria-label="Palet warna">
        {PALETTE.map((c) => {
          const active = c.hex === current
          return (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={active}
              onClick={() => onChange(c.hex)}
              className={`aspect-square min-h-[40px] border transition-transform hover:scale-105 ${
                active ? 'border-terracotta outline outline-2 outline-offset-2 outline-terracotta' : 'border-line'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          )
        })}
      </div>

      <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-3 border border-line bg-warm px-3 text-sm font-medium text-java hover:border-java">
        <span
          className={`relative h-7 w-7 shrink-0 overflow-hidden border ${!inPalette ? 'border-terracotta outline outline-2 outline-offset-1 outline-terracotta' : 'border-line'}`}
          style={{ backgroundColor: current }}
        >
          <input
            type="color"
            value={current}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label="Pilih warna kustom"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </span>
        <span className="flex-1">Warna kustom</span>
        <span className="font-mono text-xs text-muted">{current}</span>
      </label>
    </div>
  )
}
