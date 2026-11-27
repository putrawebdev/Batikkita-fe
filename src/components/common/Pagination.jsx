export default function Pagination({ page, lastPage, onChange }) {
  if (!lastPage || lastPage <= 1) return null

  const start = Math.max(1, page - 2)
  const end = Math.min(lastPage, page + 2)
  const pages = []
  for (let i = start; i <= end; i++) pages.push(i)

  return (
    <nav aria-label="Navigasi halaman" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="btn-outline !min-h-[44px] !px-4"
      >
        Sebelumnya
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`min-h-[44px] min-w-[44px] border text-sm font-medium transition-colors ${
            p === page ? 'border-java bg-java text-warm' : 'border-line bg-warm text-ink hover:border-java'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page === lastPage}
        onClick={() => onChange(page + 1)}
        className="btn-outline !min-h-[44px] !px-4"
      >
        Berikutnya
      </button>
    </nav>
  )
}
