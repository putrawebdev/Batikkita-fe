export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse bg-line/70 ${className}`} />
}

export function CardSkeleton() {
  return (
    <div className="border border-line bg-warm" aria-hidden="true">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-6 w-1/3" />
      </div>
    </div>
  )
}

export function CardGridSkeleton({ count = 8, className = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' }) {
  return (
    <div className={`grid gap-4 sm:gap-6 ${className}`} role="status" aria-label="Memuat">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}
