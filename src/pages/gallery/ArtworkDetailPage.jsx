import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../../components/cards/ArtworkCard'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getGalleryArtwork } from '../../services/galleryService'
import { formatDate } from '../../utils/format'
import NotFoundPage from '../public/NotFoundPage'

export default function ArtworkDetailPage() {
  const { id } = useParams()
  const { data: artwork, loading, error, reload } = useFetch((signal) => getGalleryArtwork(id, signal), [id])
  usePageTitle(artwork?.title || 'Karya')

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Karya tidak ditemukan" text="Karya ini tidak tersedia, sudah ditarik pemiliknya, atau disembunyikan." />
  }
  if (error) {
    return (
      <div className="container-page">
        <EmptyState title="Karya belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>} />
      </div>
    )
  }
  if (loading || !artwork) {
    return (
      <div className="container-page py-10" role="status" aria-label="Memuat">
        <Skeleton className="h-4 w-48" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]"><Skeleton className="aspect-square w-full" /><div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-6 w-1/2" /></div></div>
      </div>
    )
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/gallery" className="hover:text-terracotta">Galeri Karya</Link>
        <i className="fa-solid fa-chevron-right mx-2 text-[10px]" aria-hidden="true" />
        <span className="text-sogan">{artwork.title}</span>
      </nav>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
        <div className="aspect-square overflow-hidden border border-line bg-white">
          <ImageWithFallback src={artwork.image} alt={`Karya ${artwork.title} oleh ${artwork.creator?.name}`} label={artwork.title} className="h-full w-full object-contain" />
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{artwork.title}</h1>
          <div className="mt-6 flex items-center gap-3">
            <Avatar creator={artwork.creator} size="h-11 w-11" />
            <div>
              <p className="text-sm text-muted">Dibuat oleh</p>
              <p className="font-medium text-sogan">{artwork.creator?.name}</p>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted"><i className="fa-regular fa-calendar mr-1.5" aria-hidden="true" />{formatDate(artwork.created_at)}</p>

          {artwork.template && (
            <div className="mt-8 border border-line bg-warm p-6">
              <p className="text-sm text-muted">Template yang dipakai</p>
              <p className="mt-1 font-display text-xl font-semibold">{artwork.template.name}</p>
              <Link to={`/coloring-studio/${artwork.template.id}`} className="btn-primary mt-4">
                <i className="fa-solid fa-palette" aria-hidden="true" /> Warnai template ini
              </Link>
            </div>
          )}

          <Link to="/gallery" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-terracotta hover:underline">
            <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" /> Kembali ke galeri
          </Link>
        </div>
      </div>
    </div>
  )
}
