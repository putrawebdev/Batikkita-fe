import { Link } from 'react-router-dom'
import MaterialCard from '../../components/cards/MaterialCard'
import EmptyState from '../../components/common/EmptyState'
import FilterChips from '../../components/common/FilterChips'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listLearningCategories, listMaterials } from '../../services/academyService'

export default function AcademyPage() {
  usePageTitle('Batik Academy')
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const page = Number(params.get('page') || 1)

  const [search, setSearch] = useSearchInput(q, (v) => update({ q: v, page: 1 }))

  const categories = useFetch((signal) => listLearningCategories(signal), [])
  const list = useFetch((signal) => listMaterials({ q, category, page, per_page: 9 }, signal), [q, category, page])

  const noFilter = !q && !category && page === 1
  const featured = useFetch((signal) => (noFilter ? listMaterials({ featured: 1, per_page: 1 }, signal) : Promise.resolve(null)), [noFilter])
  const feat = noFilter ? featured.data?.data?.[0] : null

  const items = (list.data?.data ?? []).filter((m) => !feat || m.id !== feat.id)
  const meta = list.data?.meta
  const chips = [
    { value: '', label: 'Semua' },
    ...(categories.data ?? []).map((c) => ({ value: c.slug, label: c.name, count: c.materials_count })),
  ]

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Learn</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Batik Academy</h1>
        <p className="mt-4 leading-relaxed">Ruang belajar untuk memahami sejarah, filosofi, jenis, dan proses pembuatan batik.</p>
      </header>

      <div className="mt-8 space-y-4" role="search">
        <div className="relative max-w-xl">
          <label htmlFor="cari-materi" className="sr-only">Cari materi</label>
          <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="cari-materi" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari materi..." className="field pl-11" />
        </div>
        <FilterChips label="Kategori materi" items={chips} value={category} onChange={(v) => update({ category: v, page: 1 })} />
      </div>

      {feat && (
        <Link to={`/academy/${feat.slug}`} className="group mt-10 grid overflow-hidden border border-line bg-warm transition-shadow hover:shadow-lg md:grid-cols-2">
          <div className="aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[280px]">
            <ImageWithFallback src={feat.cover_image} alt={`Sampul materi ${feat.title}`} label={feat.category?.name || 'Academy'} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="eyebrow">Materi unggulan &middot; {feat.category?.name}</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight">{feat.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">{feat.summary}</p>
            <p className="mt-5 text-sm font-medium text-terracotta">
              Baca selengkapnya &middot; {feat.reading_time} menit <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
            </p>
          </div>
        </Link>
      )}

      <div className="mt-10" aria-live="polite">
        {list.loading && <CardGridSkeleton count={6} className="md:grid-cols-2 lg:grid-cols-3" />}
        {list.error && (
          <EmptyState title="Materi belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>} />
        )}
        {!list.loading && !list.error && items.length === 0 && !feat && (
          <EmptyState
            title="Materi tidak ditemukan"
            text={q || category ? 'Coba kata kunci lain atau pilih kategori berbeda.' : 'Belum ada materi yang dipublikasikan.'}
            action={(q || category) && <Link to="/academy" className="btn-outline">Hapus filter</Link>}
          />
        )}
        {items.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map((m) => <MaterialCard key={m.id} material={m} />)}</div>
            <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          </>
        )}
      </div>
    </div>
  )
}
