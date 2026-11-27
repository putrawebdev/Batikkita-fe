import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAdminDashboard } from '../../services/adminService'
import { formatDate } from '../../utils/format'

const STAT_LABELS = [
  ['users', 'Total pengguna', 'fa-users'],
  ['motifs', 'Motif batik', 'fa-shapes'],
  ['materials', 'Materi Academy', 'fa-book-open'],
  ['tutorials', 'Tutorial', 'fa-list-check'],
  ['quizzes', 'Quiz', 'fa-circle-question'],
  ['templates', 'Coloring templates', 'fa-palette'],
  ['artworks', 'Total karya', 'fa-images'],
]

function ActivityChart({ data }) {
  const max = Math.max(1, ...data.flatMap((day) => [day.registrations, day.quiz_attempts, day.artworks]))
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-4 text-xs text-muted">
        {[['registrations', 'Pendaftar', 'bg-terracotta'], ['quiz_attempts', 'Quiz', 'bg-java'], ['artworks', 'Karya', 'bg-[#6B7A4B]']].map(([key, label, color]) => (
          <span key={key} className="inline-flex items-center gap-2"><i className={`h-2.5 w-2.5 ${color}`} />{label}</span>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-7 gap-2 sm:gap-4">
        {data.map((day) => (
          <div key={day.date} className="flex min-w-0 flex-col items-center">
            <div className="flex h-36 w-full items-end justify-center gap-0.5 border-b border-line sm:gap-1">
              {[
                ['registrations', 'bg-terracotta'],
                ['quiz_attempts', 'bg-java'],
                ['artworks', 'bg-[#6B7A4B]'],
              ].map(([key, color]) => (
                <div
                  key={key}
                  title={`${key === 'registrations' ? 'Pendaftar' : key === 'quiz_attempts' ? 'Quiz' : 'Karya'}: ${day[key]}`}
                  className={`w-2.5 min-h-0 ${color} sm:w-4`}
                  style={{ height: `${day[key] ? Math.max(5, (day[key] / max) * 100) : 0}%` }}
                />
              ))}
            </div>
            <span className="mt-2 text-[10px] text-muted sm:text-xs">{new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${day.date}T00:00:00`))}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  usePageTitle('Admin Overview')
  const dashboard = useFetch((signal) => getAdminDashboard(signal), [])
  const data = dashboard.data

  return (
    <div>
      <header className="mb-7">
        <p className="eyebrow">Admin Panel</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Overview</h1>
        <p className="mt-2 text-sm text-muted">Ringkasan aktivitas dan konten BatikKita.</p>
      </header>

      {dashboard.loading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Memuat dashboard">
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-28 w-full" />)}
        </div>
      )}
      {dashboard.error && (
        <EmptyState title="Dashboard belum dapat dimuat" text="Pastikan akun memiliki akses admin dan server backend berjalan." action={<button onClick={dashboard.reload} className="btn-primary">Coba lagi</button>} />
      )}
      {!dashboard.loading && !dashboard.error && data && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Statistik utama">
            {STAT_LABELS.map(([key, label, icon]) => (
              <article key={key} className="flex items-center gap-4 border border-line bg-warm p-5">
                <span className="flex h-12 w-12 items-center justify-center bg-cream text-xl text-terracotta"><i className={`fa-solid ${icon}`} aria-hidden="true" /></span>
                <div><p className="text-sm text-muted">{label}</p><p className="mt-1 font-display text-3xl font-bold text-sogan">{data.stats?.[key] ?? 0}</p></div>
              </article>
            ))}
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <article className="border border-line bg-warm p-5 sm:p-6">
              <div><h2 className="text-xl font-semibold">Aktivitas Pengguna</h2><p className="mt-1 text-sm text-muted">Aktivitas 7 hari terakhir</p></div>
              <ActivityChart data={data.activity ?? []} />
            </article>
            <article className="border border-line bg-warm p-5 sm:p-6">
              <h2 className="text-xl font-semibold">Statistik Konten</h2>
              <div className="mt-4 space-y-4">
                {Object.entries(data.content ?? {}).map(([type, counts]) => {
                  const total = (counts.published || 0) + (counts.draft || 0)
                  const published = total ? (counts.published / total) * 100 : 0
                  return (
                    <div key={type}>
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="capitalize text-sogan">{type === 'materials' ? 'Academy' : type}</span>
                        <span className="text-muted">{counts.published} terbit · {counts.draft} draft</span>
                      </div>
                      <div className="mt-2 flex h-2 overflow-hidden bg-cream"><span className="bg-java" style={{ width: `${published}%` }} /><span className="bg-sand" style={{ width: `${100 - published}%` }} /></div>
                    </div>
                  )
                })}
              </div>
            </article>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-3">
            <RecentList title="Pengguna Terbaru" items={data.recent?.users ?? []} render={(item) => (
              <><span className="font-medium text-sogan">{item.name}</span><span className="block text-xs text-muted">{formatDate(item.created_at)}</span></>
            )} />
            <RecentList title="Karya Terbaru" items={data.recent?.artworks ?? []} render={(item) => (
              <><span className="font-medium text-sogan">{item.title}</span><span className="block text-xs text-muted">{item.creator || 'Pengguna'} · {formatDate(item.created_at)}</span></>
            )} />
            <RecentList title="Pembaruan Konten" items={data.recent?.content_updates ?? []} render={(item) => (
              <><span className="font-medium text-sogan">{item.title}</span><span className="block text-xs text-muted capitalize">{item.type} · {item.status} · {formatDate(item.updated_at)}</span></>
            )} />
          </section>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/admin/motifs" className="btn-dark"><i className="fa-solid fa-plus" aria-hidden="true" /> Kelola Konten</Link>
            <Link to="/admin/users" className="btn-outline"><i className="fa-solid fa-users" aria-hidden="true" /> Pengguna</Link>
          </div>
        </>
      )}
    </div>
  )
}

function RecentList({ title, items, render }) {
  return (
    <article className="border border-line bg-warm p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {items.length ? (
        <ul className="mt-3 divide-y divide-line">
          {items.map((item, index) => <li key={item.id ?? item.title + index} className="py-3 first:pt-1">{render(item)}</li>)}
        </ul>
      ) : <p className="mt-4 text-sm text-muted">Belum ada aktivitas.</p>}
    </article>
  )
}
