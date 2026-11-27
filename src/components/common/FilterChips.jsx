/** Deretan tombol filter. items: [{ value, label, count? }] */
export default function FilterChips({ items, value, onChange, label }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.value || 'semua'}
          type="button"
          onClick={() => onChange(item.value)}
          aria-pressed={value === item.value}
          className={`min-h-[44px] border px-4 text-sm font-medium transition-colors ${
            value === item.value ? 'border-java bg-java text-warm' : 'border-line bg-warm text-ink hover:border-java'
          }`}
        >
          {item.label}
          {item.count != null && <span className="ml-1.5 opacity-70">({item.count})</span>}
        </button>
      ))}
    </div>
  )
}
