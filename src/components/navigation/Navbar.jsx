import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'

const LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/batik', label: 'Jelajah Batik' },
  { to: '/academy', label: 'Academy' },
  { to: '/tutorial', label: 'Tutorial' },
  { to: '/coloring-studio', label: 'Coloring Studio' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/about', label: 'Tentang' },
]

const USER_LINKS = [
  { to: '/profile', label: 'Profil Saya', icon: 'fa-user' },
  { to: '/my-artwork', label: 'Karya Saya', icon: 'fa-image' },
  { to: '/quiz-history', label: 'Riwayat Quiz', icon: 'fa-clock-rotate-left' },
  { to: '/learning-progress', label: 'Progres Belajar', icon: 'fa-chart-line' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAdmin, logout } = useAuth()
  const settings = useSettings()

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const menuRef = useRef(null)

  const isHome = pathname === '/'
  const solid = scrolled || !isHome || open

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setMenu(false)
  }, [pathname])

  useEffect(() => {
    if (!menu) return
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false)
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menu])

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `border-b-2 py-1 text-sm font-medium transition-colors ${
      isActive ? 'border-terracotta text-sogan' : 'border-transparent text-ink hover:text-terracotta'
    }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid ? 'border-b border-line bg-warm/95 backdrop-blur' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2" aria-label={`${settings.site_name}, ke beranda`}>
          {settings.logo_url ? (
            <img src={settings.logo_url} alt="" className="h-9 w-auto" />
          ) : (
            <i className="fa-solid fa-spa text-xl text-terracotta" aria-hidden="true" />
          )}
          <span className="font-display text-2xl font-bold text-sogan">{settings.site_name}</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenu((v) => !v)}
                aria-expanded={menu}
                aria-haspopup="menu"
                className="flex min-h-[44px] items-center gap-2 border border-line bg-warm px-3 text-sm font-medium text-sogan hover:border-java"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-java text-xs font-semibold text-warm">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <i className="fa-solid fa-chevron-down text-[10px]" aria-hidden="true" />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-56 border border-line bg-warm py-2 shadow-lg">
                  {USER_LINKS.map((l) => (
                    <Link key={l.to} to={l.to} role="menuitem" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream">
                      <i className={`fa-solid ${l.icon} w-4 text-terracotta`} aria-hidden="true" /> {l.label}
                    </Link>
                  ))}
                  {isAdmin && (
                    <Link to="/admin" role="menuitem" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream">
                      <i className="fa-solid fa-gauge w-4 text-terracotta" aria-hidden="true" /> Dashboard Admin
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} role="menuitem" className="flex w-full items-center gap-3 border-t border-line px-4 py-2.5 text-left text-sm hover:bg-cream">
                    <i className="fa-solid fa-right-from-bracket w-4 text-terracotta" aria-hidden="true" /> Keluar
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-outline !min-h-[44px] !px-5 !py-2 !text-sm">Masuk</Link>
              <Link to="/register" className="btn-dark !min-h-[44px] !px-5 !py-2 !text-sm">Daftar</Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center text-sogan lg:hidden"
        >
          <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'} text-xl`} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-line bg-warm lg:hidden"
          >
            <nav className="container-page flex flex-col py-3" aria-label="Navigasi seluler">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `border-b border-line/60 py-3 text-[15px] font-medium ${isActive ? 'text-terracotta' : 'text-ink'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              {user ? (
                <>
                  {USER_LINKS.map((l) => (
                    <Link key={l.to} to={l.to} className="border-b border-line/60 py-3 text-[15px] text-ink">{l.label}</Link>
                  ))}
                  {isAdmin && <Link to="/admin" className="border-b border-line/60 py-3 text-[15px] text-ink">Dashboard Admin</Link>}
                  <button type="button" onClick={handleLogout} className="py-3 text-left text-[15px] font-medium text-terracotta">Keluar</button>
                </>
              ) : (
                <div className="flex gap-3 py-4">
                  <Link to="/login" className="btn-outline flex-1">Masuk</Link>
                  <Link to="/register" className="btn-dark flex-1">Daftar</Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
