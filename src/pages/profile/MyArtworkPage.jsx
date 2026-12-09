import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { listMyArtworks } from '../../services/accountActivityService'
import { formatDate } from '../../utils/format'

export default function MyArtworkPage() {
  usePageTitle('Karya Saya')
  const { params, update } = useUrlFilters()
  const page = Math.max(1, Number(params.get('page') || 1))
  const list = useFetch(
    (signal) => listMyArtworks({ page, per_page: 12 }, signal),
    [page],
  )

  const artworks = list.data?.data ?? []
  const meta = list.data?.meta

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Create</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Karya Saya</h1>
        <p className="mt-4 leading-relaxed">Semua hasil mewarnai batikmu tersimpan di sini. Karya privat hanya bisa dilihat olehmu.</p>
      </header>

      <div className="mt-8" aria-live="polite">
        {list.loading && <CardGridSkeleton count={8} />}
        {list.error && (
          <EmptyState
            title="Karya belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>}
          />
        )}
        {!list.loading && !list.error && artworks.length === 0 && (
          <EmptyState
            title="Kamu belum punya karya"
            text="Mulai mewarnai motif batik dan hasilnya akan muncul di sini."
            action={<Link to="/coloring-studio" className="btn-primary"><i className="fa-solid fa-palette" aria-hidden="true" /> Mulai Mewarnai</Link>}
          />
        )}
        {artworks.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {artworks.map((artwork) => (
                  <article key={artwork.id} className="overflow-hidden border border-line bg-warm">
                    <div className="aspect-square overflow-hidden bg-white">
                      <ImageWithFallback
                        src={artwork.image}
                        alt={`Karya ${artwork.title}`}
                        label={artwork.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h2 className="truncate font-display text-lg font-semibold">{artwork.title}</h2>
                      <p className="mt-1 text-xs text-muted">Diperbarui {formatDate(artwork.updated_at)}</p>
                      <span className="mt-3 inline-flex items-center gap-1.5 border border-line bg-cream px-2.5 py-1 text-xs font-medium text-muted">
                        <i className="fa-solid fa-lock" aria-hidden="true" />
                        Privat
                      </span>
                    </div>
                  </article>
              ))}
            </div>
            <Pagination
              page={meta?.current_page ?? 1}
              lastPage={meta?.last_page ?? 1}
              onChange={(nextPage) => {
                update({ page: nextPage })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
