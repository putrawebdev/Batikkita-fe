import { Link } from 'react-router-dom'
import ArtworkCard from '../../components/cards/ArtworkCard'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listGallery } from '../../services/galleryService'

export default function GalleryPage() {
  usePageTitle('Galeri Karya')
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)

  const [search, setSearch] = useSearchInput(q, (v) => update({ q: v, page: 1 }))
  const list = useFetch((signal) => listGallery({ q, sort, page, per_page: 12 }, signal), [q, sort, page])

  const items = list.data?.data ?? []
  const meta = list.data?.meta

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Create</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Galeri Karya</h1>
        <p className="mt-4 leading-relaxed">Lihat hasil mewarnai batik dari pengguna BatikKita. Hanya karya yang dipublikasikan pemiliknya yang tampil di sini.</p>
      </header>

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_220px]" role="search">
        <div className="relative">
          <label htmlFor="cari-karya" className="sr-only">Cari karya atau kreator</label>
          <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="cari-karya" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari judul atau nama kreator..." className="field pl-11" />
        </div>
        <div>
          <label htmlFor="urut-karya" className="sr-only">Urutkan</label>
          <select id="urut-karya" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value, page: 1 })} className="field">
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
          </select>
        </div>
      </div>

      <div className="mt-8" aria-live="polite">
        {list.loading && <CardGridSkeleton count={8} />}
        {list.error && (
          <EmptyState title="Galeri belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>} />
        )}
        {!list.loading && !list.error && items.length === 0 && (
          <EmptyState
            title={q ? 'Karya tidak ditemukan' : 'Galeri masih kosong'}
            text={q ? 'Coba kata kunci lain.' : 'Jadilah yang pertama membagikan karya batikmu.'}
            action={<Link to="/coloring-studio" className="btn-primary"><i className="fa-solid fa-palette" aria-hidden="true" /> Mulai Mewarnai</Link>}
          />
        )}
        {items.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">{items.map((a) => <ArtworkCard key={a.id} artwork={a} />)}</div>
            <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          </>
        )}
      </div>
    </div>
  )
}
