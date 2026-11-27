import { Link } from 'react-router-dom'
import TutorialCard, { LEVEL } from '../../components/cards/TutorialCard'
import EmptyState from '../../components/common/EmptyState'
import FilterChips from '../../components/common/FilterChips'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getTutorialFilters, listTutorials } from '../../services/tutorialService'

export default function TutorialListPage() {
  usePageTitle('Tutorial Membatik')
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const difficulty = params.get('difficulty') || ''
  const page = Number(params.get('page') || 1)

  const [search, setSearch] = useSearchInput(q, (v) => update({ q: v, page: 1 }))

  const filters = useFetch((signal) => getTutorialFilters(signal), [])
  const list = useFetch((signal) => listTutorials({ q, category, difficulty, page, per_page: 9 }, signal), [q, category, difficulty, page])

  const items = list.data?.data ?? []
  const meta = list.data?.meta
  const hasFilter = q || category || difficulty

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Learn</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Tutorial Membatik</h1>
        <p className="mt-4 leading-relaxed">Pelajari langkah demi langkah membuat batik, dari alat dan bahan hingga teknik pewarnaan.</p>
      </header>

      <div className="mt-8 space-y-4" role="search">
        <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
          <div className="relative">
            <label htmlFor="cari-tutorial" className="sr-only">Cari tutorial</label>
            <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input id="cari-tutorial" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari tutorial..." className="field pl-11" />
          </div>
          <div>
            <label htmlFor="tingkat" className="sr-only">Tingkat kesulitan</label>
            <select id="tingkat" value={difficulty} onChange={(e) => update({ difficulty: e.target.value, page: 1 })} className="field">
              <option value="">Semua Tingkat</option>
              {Object.entries(LEVEL).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
        </div>
        {filters.data?.categories?.length > 0 && (
          <FilterChips
            label="Kategori tutorial"
            items={[{ value: '', label: 'Semua' }, ...filters.data.categories.map((c) => ({ value: c, label: c }))]}
            value={category}
            onChange={(v) => update({ category: v, page: 1 })}
          />
        )}
      </div>

      <div className="mt-8" aria-live="polite">
        {list.loading && <CardGridSkeleton count={6} className="md:grid-cols-2 lg:grid-cols-3" />}
        {list.error && (
          <EmptyState title="Tutorial belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>} />
        )}
        {!list.loading && !list.error && items.length === 0 && (
          <EmptyState
            title="Tutorial tidak ditemukan"
            text={hasFilter ? 'Coba kata kunci lain atau hapus filter yang aktif.' : 'Belum ada tutorial yang dipublikasikan.'}
            action={hasFilter && <Link to="/tutorial" className="btn-outline">Hapus semua filter</Link>}
          />
        )}
        {items.length > 0 && (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{items.map((t) => <TutorialCard key={t.id} tutorial={t} />)}</div>
            <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          </>
        )}
      </div>
    </div>
  )
}
