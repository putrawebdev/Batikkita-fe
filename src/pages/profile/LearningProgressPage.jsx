import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getLearningProgress } from '../../services/accountActivityService'
import { formatDate } from '../../utils/format'

function MaterialProgressCard({ material }) {
  return (
    <article className="flex gap-4 border border-line bg-warm p-4 sm:p-5">
      <Link to={`/academy/${material.slug}`} className="h-24 w-28 shrink-0 overflow-hidden sm:h-28 sm:w-36">
        <ImageWithFallback
          src={material.cover_image}
          alt={`Sampul materi ${material.title}`}
          label={material.category?.name || 'Academy'}
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <p className="eyebrow !text-[11px]">{material.category?.name || 'Batik Academy'}</p>
        <Link to={`/academy/${material.slug}`} className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug hover:text-terracotta">
          {material.title}
        </Link>
        <p className="mt-auto pt-3 text-xs text-muted">
          <i className="fa-regular fa-clock mr-1" aria-hidden="true" />
          Terakhir dibaca {formatDate(material.last_read_at)}
        </p>
      </div>
      <span className={`hidden h-fit shrink-0 items-center gap-1.5 border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
        material.completed ? 'border-[#6B7A4B]/30 bg-[#6B7A4B]/5 text-[#3F5A3A]' : 'border-line bg-cream text-muted'
      }`}>
        <i className={`fa-solid ${material.completed ? 'fa-circle-check' : 'fa-book-open'}`} aria-hidden="true" />
        {material.completed ? 'Selesai' : 'Dibaca'}
      </span>
    </article>
  )
}

export default function LearningProgressPage() {
  usePageTitle('Progres Belajar')
  const progress = useFetch((signal) => getLearningProgress(signal), [])
  const data = progress.data
  const stats = data?.stats
  const recent = data?.recent ?? []
  const completed = data?.completed ?? []
  const hasActivity = recent.length > 0

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Learn</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Progres Belajar</h1>
        <p className="mt-4 leading-relaxed">Pantau materi yang sudah kamu pelajari dan lanjutkan perjalanan mengenal batik.</p>
      </header>

      {progress.loading && (
        <div className="mt-8 space-y-6" role="status" aria-label="Memuat progres belajar">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}
      {progress.error && (
        <div className="mt-8">
          <EmptyState
            title="Progres belajar belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={progress.reload} className="btn-primary">Coba lagi</button>}
          />
        </div>
      )}
      {!progress.loading && !progress.error && data && (
        <>
          <section className="mt-8 grid gap-5 md:grid-cols-[1.2fr_1fr]" aria-label="Ringkasan progres">
            <div className="relative isolate overflow-hidden bg-java p-6 text-warm sm:p-8">
              <span className="pattern-kawung absolute inset-0 -z-10 opacity-[0.12]" aria-hidden="true" />
              <p className="text-sm font-medium text-cream/85">Progres keseluruhan</p>
              <div className="mt-2 flex items-end gap-3">
                <p className="font-display text-5xl font-bold leading-none">{stats?.percentage ?? 0}%</p>
                <p className="pb-1 text-sm text-cream/85">{stats?.completed_count ?? 0} dari {stats?.total_materials ?? 0} materi selesai</p>
              </div>
              <div className="mt-6 h-2 overflow-hidden bg-warm/25" role="progressbar" aria-label="Progres keseluruhan" aria-valuenow={stats?.percentage ?? 0} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-sand transition-all" style={{ width: `${Math.min(100, Math.max(0, stats?.percentage ?? 0))}%` }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-line bg-warm p-5">
                <i className="fa-solid fa-book-open text-xl text-terracotta" aria-hidden="true" />
                <p className="mt-4 font-display text-3xl font-bold text-sogan">{stats?.total_materials ?? 0}</p>
                <p className="mt-1 text-sm text-muted">Total materi</p>
              </div>
              <div className="border border-line bg-warm p-5">
                <i className="fa-solid fa-circle-check text-xl text-[#6B7A4B]" aria-hidden="true" />
                <p className="mt-4 font-display text-3xl font-bold text-sogan">{stats?.completed_count ?? 0}</p>
                <p className="mt-1 text-sm text-muted">Materi selesai</p>
              </div>
            </div>
          </section>

          {(data.categories ?? []).length > 0 && (
            <section className="mt-10" aria-labelledby="progress-category-heading">
              <h2 id="progress-category-heading" className="text-2xl font-semibold">Progres per Kategori</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.categories.map((category) => {
                  const percentage = category.total ? Math.round((category.completed / category.total) * 100) : 0
                  return (
                    <article key={category.slug} className="border border-line bg-warm p-5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-display text-lg font-semibold">{category.name}</h3>
                        <span className="text-sm font-medium text-muted">{category.completed}/{category.total}</span>
                      </div>
                      <div className="mt-4 h-2 overflow-hidden bg-cream" role="progressbar" aria-label={`Progres ${category.name}`} aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
                        <div className="h-full bg-terracotta" style={{ width: `${percentage}%` }} />
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          <section className="mt-10" aria-labelledby="recent-learning-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow !text-xs">Aktivitas</p>
                <h2 id="recent-learning-heading" className="mt-1 text-2xl font-semibold">Terakhir Dipelajari</h2>
              </div>
              <Link to="/academy" className="text-sm font-medium text-terracotta hover:underline">Jelajahi materi <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" /></Link>
            </div>
            {hasActivity ? (
              <div className="mt-5 space-y-4">{recent.map((material) => <MaterialProgressCard key={material.id} material={material} />)}</div>
            ) : (
              <div className="mt-2 border border-line bg-warm">
                <EmptyState title="Belum ada aktivitas belajar" text="Buka materi Batik Academy untuk mulai mencatat progresmu." action={<Link to="/academy" className="btn-primary">Jelajahi Academy</Link>} />
              </div>
            )}
          </section>

          {completed.length > 0 && (
            <section className="mt-10" aria-labelledby="completed-learning-heading">
              <h2 id="completed-learning-heading" className="text-2xl font-semibold">Materi Selesai</h2>
              <div className="mt-5 space-y-4">{completed.map((material) => <MaterialProgressCard key={material.id} material={material} />)}</div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
