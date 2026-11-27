import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: 'fa-chart-pie', end: true },
  { to: '/admin/motifs', label: 'Motif Batik', icon: 'fa-shapes' },
  { to: '/admin/academy', label: 'Academy', icon: 'fa-book-open' },
  { to: '/admin/tutorials', label: 'Tutorial', icon: 'fa-list-check' },
  { to: '/admin/quizzes', label: 'Quiz', icon: 'fa-circle-question' },
  { to: '/admin/templates', label: 'Coloring Templates', icon: 'fa-palette' },
  { to: '/admin/users', label: 'User Management', icon: 'fa-users' },
  { to: '/admin/gallery', label: 'Gallery Moderation', icon: 'fa-images' },
  { to: '/admin/settings', label: 'Settings', icon: 'fa-gear' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-line bg-warm">
        <div className="flex min-h-[68px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center bg-sogan text-sand"><i className="fa-solid fa-spa" aria-hidden="true" /></span>
            <div>
              <p className="font-display text-lg font-bold leading-tight text-sogan">BatikKita</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">{user?.name}</span>
            <a href="/" className="btn-outline !min-h-[40px] !px-3 !py-2 !text-sm"><i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /> Lihat situs</a>
            <button type="button" onClick={handleLogout} className="flex min-h-10 items-center gap-2 px-2 text-sm text-terracotta hover:bg-cream" aria-label="Keluar">
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true" /><span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] lg:flex">
        <aside className="border-b border-line bg-warm lg:min-h-[calc(100vh-68px)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <nav aria-label="Navigasi admin" className="flex gap-1 overflow-x-auto p-3 lg:sticky lg:top-[68px] lg:flex-col lg:overflow-visible lg:p-4">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `flex min-h-11 shrink-0 items-center gap-3 px-3 text-sm font-medium transition-colors ${
                  isActive ? 'bg-sogan text-warm' : 'text-ink hover:bg-cream hover:text-java'
                }`}
              >
                <i className={`fa-solid ${item.icon} w-4 text-center`} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
