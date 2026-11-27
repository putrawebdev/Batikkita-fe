import { useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Pagination from '../../components/common/Pagination'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { listAdminGallery, moderateArtwork } from '../../services/adminService'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'

export default function AdminGalleryPage() {
  usePageTitle('Admin · Gallery Moderation')
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const visibility = params.get('visibility') || ''
  const page = Math.max(1, Number(params.get('page') || 1))
  const [search, setSearch] = useSearchInput(q, (value) => update({ q: value, page: 1 }))
  const list = useFetch((signal) => listAdminGallery({ q, visibility, page, per_page: 12 }, signal), [q, visibility, page])
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const artworks = list.data?.data ?? []
  const meta = list.data?.meta

  async function moderate(item, action) {
    if (action === 'delete' && !window.confirm(`Hapus karya "${item.title}" secara permanen?`)) return
    setBusyId(item.id)
    setError('')
    try {
      const updated = await moderateArtwork(item.id, action)
      if (selected?.id === item.id) setSelected(null)
      if (updated && selected?.id === item.id) setSelected(updated)
      list.reload()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <header className="mb-6">
        <p className="eyebrow">Admin · Moderasi</p>
        <h1 className="mt-2 text-3xl font-bold">Gallery Moderation</h1>
        <p className="mt-2 text-sm text-muted">Tinjau karya yang dibagikan pengguna ke galeri publik.</p>
      </header>
      {error && <p role="alert" className="mb-4 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{error}</p>}
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div className="relative"><label htmlFor="gallery-search" className="sr-only">Cari karya</label><i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" /><input id="gallery-search" value={search} onChange={(event) => setSearch(event.target.value)} className="field pl-11" placeholder="Cari judul atau kreator..." /></div>
        <select aria-label="Filter moderasi" value={visibility} onChange={(event) => update({ visibility: event.target.value, page: 1 })} className="field"><option value="">Semua karya</option><option value="visible">Tampil di galeri</option><option value="hidden">Disembunyikan</option></select>
      </div>
      {list.loading && <CardGridSkeleton count={8} />}
      {list.error && <EmptyState title="Galeri belum dapat dimuat" text="Periksa koneksi atau hak akses akun admin." action={<button onClick={list.reload} className="btn-primary">Coba lagi</button>} />}
      {!list.loading && !list.error && artworks.length === 0 && <EmptyState title="Belum ada karya untuk ditinjau" text="Karya yang dipublikasikan pengguna akan muncul di sini." />}
      {artworks.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {artworks.map((item) => <article key={item.id} className="overflow-hidden border border-line bg-warm">
          <button type="button" onClick={() => setSelected(item)} className="block aspect-[4/3] w-full overflow-hidden bg-white text-left">
            <ImageWithFallback src={item.image} alt={`Pratinjau karya ${item.title}`} label={item.title} className="h-full w-full object-contain" />
          </button>
          <div className="p-4">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="truncate font-display text-lg font-semibold">{item.title}</h2><p className="mt-1 truncate text-sm text-muted">{item.creator?.name} · {formatDate(item.created_at)}</p><p className="truncate text-xs text-muted">{item.creator?.email}</p></div>
              <span className={`shrink-0 border px-2 py-1 text-xs ${item.is_hidden ? 'border-[#B03A2E]/30 text-[#8F2D22]' : 'border-[#6B7A4B]/30 text-[#3F5A3A]'}`}>{item.is_hidden ? 'Disembunyikan' : 'Publik'}</span></div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setSelected(item)} className="btn-outline !min-h-[40px] !px-3 !py-2 !text-sm">Pratinjau</button>
              <button type="button" disabled={busyId === item.id} onClick={() => moderate(item, item.is_hidden ? 'unhide' : 'hide')} className="btn !min-h-[40px] !px-3 !py-2 !text-sm text-java hover:bg-cream">{item.is_hidden ? 'Tampilkan' : 'Sembunyikan'}</button>
              <button type="button" disabled={busyId === item.id} onClick={() => moderate(item, 'delete')} className="btn !min-h-[40px] !px-3 !py-2 !text-sm text-[#B03A2E] hover:bg-[#B03A2E]/5">Hapus</button>
            </div>
          </div>
        </article>)}
      </div>}
      <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(nextPage) => update({ page: nextPage })} />

      {selected && <div role="dialog" aria-modal="true" aria-labelledby="moderation-preview-heading" className="fixed inset-0 z-50 flex items-center justify-center bg-sogan/80 p-4" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
        <div className="max-h-[90vh] w-full max-w-4xl overflow-auto border border-line bg-warm p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4"><div><p className="eyebrow !text-xs">Pratinjau karya</p><h2 id="moderation-preview-heading" className="mt-1 text-xl font-semibold">{selected.title}</h2></div><button type="button" onClick={() => setSelected(null)} className="h-10 w-10 text-muted hover:bg-cream" aria-label="Tutup pratinjau"><i className="fa-solid fa-xmark" /></button></div>
          <div className="max-h-[65vh] overflow-hidden border border-line bg-white"><ImageWithFallback src={selected.image} alt={`Karya ${selected.title}`} label={selected.title} className="max-h-[65vh] w-full object-contain" /></div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><p className="text-muted">Kreator: <strong className="text-sogan">{selected.creator?.name}</strong> · {selected.creator?.email}</p><p className="text-muted">{formatDate(selected.created_at)}</p></div>
        </div>
      </div>}
    </div>
  )
}
