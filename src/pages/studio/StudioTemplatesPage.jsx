import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listTemplates } from '../../services/coloringService'

export default function StudioTemplatesPage() {
  usePageTitle('Coloring Studio')
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')

  // Jumlah template sedikit, jadi seluruhnya dimuat sekali lalu disaring di sisi klien
  const { data, loading, error, reload } = useFetch((signal) => listTemplates({ per_page: 50 }, signal), [])
  const templates = data?.data ?? []

  const categories = useMemo(() => [...new Set(templates.map((t) => t.category).filter(Boolean))], [templates])
  const shown = templates.filter((t) => {
    const text = `${t.name} ${t.description ?? ''} ${t.motif?.name ?? ''}`.toLowerCase()
    return text.includes(q.trim().toLowerCase()) && (!category || t.category === category)
  })

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Create</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Coloring Studio</h1>
        <p className="mt-4 leading-relaxed">
          Pilih motif, padukan warna, lalu unduh karyamu sebagai gambar PNG.
        </p>
        <p className="mt-3 border-l-2 border-sand pl-3 text-sm text-muted">
          {user
            ? 'Karya yang kamu simpan tersedia di menu Karya Saya dan baru tampil di galeri jika kamu memublikasikannya.'
            : 'Kamu bisa mewarnai dan mengunduh tanpa masuk. Masuk hanya diperlukan untuk menyimpan karya.'}
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <label htmlFor="cari-template" className="sr-only">Cari template</label>
          <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="cari-template" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari template motif..." className="field pl-11" />
        </div>
        {categories.length > 0 && (
          <div className="sm:w-56">
            <label htmlFor="kategori-template" className="sr-only">Kategori</label>
            <select id="kategori-template" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
              <option value="">Semua Kategori</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className="mt-8" aria-live="polite">
        {loading && <CardGridSkeleton count={6} className="grid-cols-2 lg:grid-cols-3" />}

        {error && (
          <EmptyState
            title="Template belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>}
          />
        )}

        {!loading && !error && shown.length === 0 && (
          <EmptyState
            title="Template tidak ditemukan"
            text={templates.length ? 'Coba kata kunci lain.' : 'Belum ada template yang dipublikasikan.'}
          />
        )}

        {shown.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {shown.map((t) => (
              <li key={t.id} className="group flex flex-col border border-line bg-warm transition-shadow hover:shadow-lg">
                <div className="aspect-square overflow-hidden bg-white p-3">
                  <ImageWithFallback
                    src={t.preview_image}
                    alt={`Pratinjau template ${t.name}`}
                    label={t.name}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-display text-lg leading-snug sm:text-xl">{t.name}</h2>
                  {t.motif && <p className="mt-1 text-sm text-muted">Motif: {t.motif.name}</p>}
                  {t.description && <p className="mt-2 line-clamp-2 text-sm">{t.description}</p>}
                  <Link to={`/coloring-studio/${t.id}`} className="btn-primary mt-4 !min-h-[44px] !px-4 !text-sm">
                    <i className="fa-solid fa-palette" aria-hidden="true" /> Mulai Mewarnai
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
