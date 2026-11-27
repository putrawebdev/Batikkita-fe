import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/navigation/Navbar'
import Footer from '../components/navigation/Footer'
import ScrollToTop from '../components/common/ScrollToTop'

export default function PublicLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-warm focus:px-4 focus:py-2">
        Lewati ke konten
      </a>
      <Navbar />
      {/* Navbar bersifat fixed; halaman selain beranda diberi ruang di atas */}
      <main id="konten" className={`flex-1 ${isHome ? '' : 'pt-[72px]'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
