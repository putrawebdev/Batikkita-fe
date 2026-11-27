import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import MotifCard from '../../components/cards/MotifCard'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getMotifFilters, listMotifs } from '../../services/motifService'

const SORTS = [
  { value: 'name', label: 'Nama A-Z' },
  { value: '-name', label: 'Nama Z-A' },
  { value: 'newest', label: 'Terbaru' },
]

export default function MotifListPage() {
  usePageTitle('Jelajah Batik')
  const [params, setParams] = useSearchParams()

  const q = params.get('q') || ''
  const region = params.get('region') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'name'
  const page = Number(params.get('page') || 1)

  // Kotak pencarian: tunggu pengguna berhenti mengetik sebelum memuat data
  const [search, setSearch] = useState(q)
  const debounced = useDebounce(search, 400)

  function update(changes) {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => {
      const isDefault = (key === 'page' && value === 1) || (key === 'sort' && value === 'name')
      if (value === '' || value == null || isDefault) next.delete(key)
      else next.set(key, value)
    })
    setParams(next, { replace: true })
  }

  useEffect(() => {
    if (debounced !== q) update({ q: debounced, page: 1 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  useEffect(() => setSearch(q), [q])

  const query = useMemo(() => ({ q, region, category, sort, page, per_page: 12 }), [q, region, category, sort, page])
  const filters = useFetch((signal) => getMotifFilters(signal), [])
  const list = useFetch((signal) => listMotifs(query, signal), [JSON.stringify(query)])

  const hasFilter = q || region || category
  const items = list.data?.data ?? []
  const meta = list.data?.meta

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Discover</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Jelajah Motif Batik</h1>
        <p className="mt-4 leading-relaxed">
          Temukan beragam motif batik dari Jawa Tengah dan berbagai daerah Nusantara beserta makna di baliknya.
        </p>
      </header>

      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_200px_200px_200px]" role="search">
        <div className="relative">
          <label htmlFor="cari" className="sr-only">Cari motif batik</label>
          <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="cari" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari motif batik..." className="field pl-11" />
        </div>
        <div>
          <label htmlFor="daerah" className="sr-only">Daerah</label>
          <select id="daerah" value={region} onChange={(e) => update({ region: e.target.value, page: 1 })} className="field">
            <option value="">Semua Daerah</option>
            {filters.data?.regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="kategori" className="sr-only">Kategori</label>
          <select id="kategori" value={category} onChange={(e) => update({ category: e.target.value, page: 1 })} className="field">
            <option value="">Semua Kategori</option>
            {filters.data?.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="urut" className="sr-only">Urutkan</label>
          <select id="urut" value={sort} onChange={(e) => update({ sort: e.target.value, page: 1 })} className="field">
            {SORTS.map((s) => <option key={s.value} value={s.value}>Urutkan: {s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-8" aria-live="polite">
        {list.loading && <CardGridSkeleton count={8} />}

        {list.error && (
          <EmptyState
            title="Motif belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>}
          />
        )}

        {!list.loading && !list.error && items.length === 0 && (
          <EmptyState
            title="Motif tidak ditemukan"
            text={hasFilter ? 'Coba kata kunci lain atau hapus filter yang aktif.' : 'Belum ada motif yang dipublikasikan.'}
            action={hasFilter && (
              <Link to="/batik" className="btn-outline" onClick={() => setSearch('')}>Hapus semua filter</Link>
            )}
          />
        )}

        {!list.loading && items.length > 0 && (
          <>
            <p className="mb-4 text-sm text-muted">{meta?.total} motif ditemukan</p>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => <MotifCard key={m.id} motif={m} />)}
            </div>
            <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          </>
        )}
      </div>
    </div>
  )
}
