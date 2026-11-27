import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MotifCard from '../../components/cards/MotifCard'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Ornament from '../../components/common/Ornament'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getMotif } from '../../services/motifService'
import NotFoundPage from './NotFoundPage'

function Section({ title, children }) {
  if (!children) return null
  return (
    <section className="mt-8">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="mt-3 whitespace-pre-line leading-relaxed">{children}</div>
    </section>
  )
}

export default function MotifDetailPage() {
  const { slug } = useParams()
  const { data: motif, loading, error, reload } = useFetch((signal) => getMotif(slug, signal), [slug])
  const [selected, setSelected] = useState(0)
  usePageTitle(motif?.name || 'Detail Motif')

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Motif tidak ditemukan" text="Motif ini tidak tersedia atau belum dipublikasikan." />
  }

  if (error) {
    return (
      <div className="container-page">
        <EmptyState
          title="Motif belum dapat dimuat"
          text="Periksa koneksi atau pastikan server backend berjalan."
          action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>}
        />
      </div>
    )
  }

  if (loading || !motif) {
    return (
      <div className="container-page py-10" role="status" aria-label="Memuat">
        <Skeleton className="h-4 w-56" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    )
  }

  const images = motif.images?.length ? motif.images : [{ id: 'kosong', url: null }]
  const current = images[Math.min(selected, images.length - 1)]

  return (
    <div className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/batik" className="hover:text-terracotta">Jelajah Batik</Link>
        <i className="fa-solid fa-chevron-right mx-2 text-[10px]" aria-hidden="true" />
        <span className="text-sogan">{motif.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        {/* Galeri */}
        <div>
          <div className="aspect-square overflow-hidden border border-line bg-warm">
            <ImageWithFallback src={current.url} alt={`Motif ${motif.name}`} label={motif.name} className="h-full w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3" role="list" aria-label="Foto motif">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  role="listitem"
                  onClick={() => setSelected(i)}
                  aria-label={`Tampilkan foto ${i + 1}`}
                  aria-current={i === selected}
                  className={`h-20 w-20 overflow-hidden border-2 ${i === selected ? 'border-terracotta' : 'border-transparent hover:border-sand'}`}
                >
                  <ImageWithFallback src={img.url} alt="" label="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Informasi */}
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl">{motif.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="bg-sand px-3 py-1 text-sm font-medium text-sogan">{motif.region}</span>
            <span className="bg-line px-3 py-1 text-sm font-medium text-sogan">{motif.category}</span>
          </div>
          {motif.description && <p className="mt-5 text-lg leading-relaxed">{motif.description}</p>}

          <Section title="Sejarah">{motif.history}</Section>
          <Section title="Filosofi dan Makna">{motif.philosophy}</Section>
          <Section title="Ciri Khas">{motif.characteristics}</Section>

          {motif.traditional_colors?.length > 0 && (
            <section className="mt-8">
              <h2 className="text-2xl font-semibold">Warna Tradisional</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {motif.traditional_colors.map((c) => (
                  <li key={c.hex + c.name} className="flex items-center gap-3 border border-line bg-warm p-3">
                    <span className="h-10 w-10 shrink-0 border border-line" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                    <span className="text-sm leading-snug">
                      <strong className="block text-sogan">{c.name}</strong>
                      <span className="text-muted">{c.meaning}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {motif.coloring_template_id && (
            <Link to={`/coloring-studio/${motif.coloring_template_id}`} className="btn-primary mt-10">
              <i className="fa-solid fa-palette" aria-hidden="true" /> Warnai Motif Ini
            </Link>
          )}
        </div>
      </div>

      {motif.related?.length > 0 && (
        <section className="mt-20">
          <Ornament className="mb-10" />
          <h2 className="text-3xl font-semibold">Motif Terkait</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {motif.related.map((m) => <MotifCard key={m.id} motif={m} />)}
          </div>
        </section>
      )}
    </div>
  )
}
