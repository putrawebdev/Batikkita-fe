import { useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { Skeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSearchInput } from '../../hooks/useSearchInput'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { getAdminUser, listAdminUsers, updateAdminUser } from '../../services/adminService'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'

export default function AdminUsersPage() {
  usePageTitle('Admin · User Management')
  const { user: admin } = useAuth()
  const { params, update } = useUrlFilters()
  const q = params.get('q') || ''
  const role = params.get('role') || ''
  const status = params.get('status') || ''
  const page = Math.max(1, Number(params.get('page') || 1))
  const [search, setSearch] = useSearchInput(q, (value) => update({ q: value, page: 1 }))
  const list = useFetch((signal) => listAdminUsers({ q, role, status, page, per_page: 15 }, signal), [q, role, status, page])
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const users = list.data?.data ?? []
  const meta = list.data?.meta

  async function showUser(id) {
    setError('')
    setMessage('')
    setBusy(true)
    try {
      setSelected(await getAdminUser(id))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function updateUser(payload) {
    if (!selected) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const updated = await updateAdminUser(selected.id, payload)
      setSelected(updated)
      setMessage('Data pengguna berhasil diperbarui.')
      list.reload()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <header className="mb-6">
        <p className="eyebrow">Admin · Pengguna</p>
        <h1 className="mt-2 text-3xl font-bold">User Management</h1>
        <p className="mt-2 text-sm text-muted">Cari akun, lihat aktivitas, dan atur role atau status pengguna.</p>
      </header>
      {error && <p role="alert" className="mb-4 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{error}</p>}
      {message && <p role="status" className="mb-4 border border-java/30 bg-java/5 px-4 py-3 text-sm text-java">{message}</p>}

      <section className="border border-line bg-warm">
        <div className="grid gap-3 border-b border-line p-4 md:grid-cols-[1fr_170px_170px]">
          <div className="relative"><label htmlFor="user-search" className="sr-only">Cari pengguna</label><i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" /><input id="user-search" value={search} onChange={(event) => setSearch(event.target.value)} className="field pl-11" placeholder="Cari nama atau email..." /></div>
          <select aria-label="Filter role" value={role} onChange={(event) => update({ role: event.target.value, page: 1 })} className="field"><option value="">Semua role</option><option value="user">User</option><option value="admin">Admin</option></select>
          <select aria-label="Filter status" value={status} onChange={(event) => update({ status: event.target.value, page: 1 })} className="field"><option value="">Semua status</option><option value="active">Aktif</option><option value="inactive">Nonaktif</option></select>
        </div>
        <div className="overflow-x-auto">
          {list.loading && <div className="space-y-3 p-4" role="status" aria-label="Memuat pengguna">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>}
          {list.error && <EmptyState title="Pengguna belum dapat dimuat" text="Periksa koneksi atau hak akses akun admin." action={<button onClick={list.reload} className="btn-primary">Coba lagi</button>} />}
          {!list.loading && !list.error && users.length === 0 && <EmptyState title="Pengguna tidak ditemukan" text="Coba ubah kata kunci atau filter." />}
          {users.length > 0 && <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-cream text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3 font-semibold">Pengguna</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Aktivitas</th><th className="px-4 py-3 font-semibold">Bergabung</th><th className="px-4 py-3" /></tr></thead>
            <tbody className="divide-y divide-line">
              {users.map((item) => <tr key={item.id}>
                <td className="px-4 py-3"><p className="font-medium text-sogan">{item.name}{item.id === admin?.id && <span className="ml-2 text-xs text-muted">(Anda)</span>}</p><p className="mt-0.5 text-xs text-muted">{item.email}</p></td>
                <td className="px-4 py-3 capitalize">{item.role}</td>
                <td className="px-4 py-3"><span className={`border px-2 py-1 text-xs ${item.is_active ? 'border-[#6B7A4B]/30 text-[#3F5A3A]' : 'border-[#B03A2E]/30 text-[#8F2D22]'}`}>{item.is_active ? 'Aktif' : 'Nonaktif'}</span></td>
                <td className="px-4 py-3 text-xs text-muted">{item.artworks_count ?? 0} karya · {item.quiz_attempts_count ?? 0} quiz · {item.completed_materials_count ?? 0} materi</td>
                <td className="px-4 py-3 text-xs text-muted">{formatDate(item.created_at)}</td>
                <td className="px-4 py-3"><button type="button" onClick={() => showUser(item.id)} className="font-medium text-terracotta hover:underline">Detail</button></td>
              </tr>)}
            </tbody>
          </table>}
        </div>
        <Pagination page={meta?.current_page ?? 1} lastPage={meta?.last_page ?? 1} onChange={(nextPage) => update({ page: nextPage })} />
      </section>

      {selected && (
        <section className="mt-6 border border-line bg-warm p-5 sm:p-7" aria-labelledby="selected-user-heading">
          <div className="flex items-start justify-between gap-4">
            <div><p className="eyebrow !text-xs">Detail akun</p><h2 id="selected-user-heading" className="mt-1 text-2xl font-semibold">{selected.name}</h2><p className="mt-1 text-sm text-muted">{selected.email}</p></div>
            <button type="button" onClick={() => setSelected(null)} aria-label="Tutup detail pengguna" className="h-10 w-10 text-muted hover:bg-cream"><i className="fa-solid fa-xmark" /></button>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-4">
            <div className="border border-line p-3"><dt className="text-xs text-muted">Terdaftar</dt><dd className="mt-1 font-medium">{formatDate(selected.created_at)}</dd></div>
            <div className="border border-line p-3"><dt className="text-xs text-muted">Karya</dt><dd className="mt-1 font-medium">{selected.artworks_count ?? 0}</dd></div>
            <div className="border border-line p-3"><dt className="text-xs text-muted">Quiz dikerjakan</dt><dd className="mt-1 font-medium">{selected.quiz_attempts_count ?? 0}</dd></div>
            <div className="border border-line p-3"><dt className="text-xs text-muted">Materi selesai</dt><dd className="mt-1 font-medium">{selected.completed_materials_count ?? 0}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="min-w-40"><span className="label">Role</span><select value={selected.role} disabled={selected.id === admin?.id || busy} onChange={(event) => updateUser({ role: event.target.value })} className="field"><option value="user">User</option><option value="admin">Admin</option></select></label>
            <button type="button" disabled={selected.id === admin?.id || busy} onClick={() => updateUser({ is_active: !selected.is_active })} className={selected.is_active ? 'btn-outline' : 'btn-primary'}>
              {busy ? 'Menyimpan...' : selected.is_active ? 'Nonaktifkan akun' : 'Aktifkan akun'}
            </button>
            {selected.id === admin?.id && <p className="w-full text-xs text-muted">Role dan status akun admin yang sedang digunakan tidak dapat diubah.</p>}
          </div>
        </section>
      )}
    </div>
  )
}
