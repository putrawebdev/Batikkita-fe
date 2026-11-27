/** Pembatas bagian bermotif belah ketupat sederhana. */
export default function Ornament({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      <span className="h-2 w-2 rotate-45 bg-sand" />
      <span className="h-2.5 w-2.5 rotate-45 border border-sand" />
      <span className="h-2 w-2 rotate-45 bg-sand" />
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}
