import { Link, Outlet } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'

export default function AuthLayout() {
  const { site_name, site_tagline } = useSettings()

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex h-44 items-end overflow-hidden bg-sogan p-6 lg:h-auto lg:p-12">
        <img
          src="/images/perempuan-batik.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-60 [filter:sepia(0.55)_saturate(0.8)]"
        />
        <div className="absolute inset-0 bg-sogan/55" aria-hidden="true" />
        <div className="pattern-kawung absolute inset-0 opacity-[0.12]" aria-hidden="true" />
        <div className="relative text-warm">
          <Link to="/" className="font-display text-3xl font-bold lg:text-4xl !text-warm">{site_name}</Link>
          <p className="mt-1 text-sm text-sand lg:text-base">{site_tagline}</p>
          <p className="mt-4 hidden max-w-sm text-sm leading-relaxed text-cream/85 lg:block">
            Jelajahi motif, pelajari filosofinya, dan ciptakan karya batikmu sendiri.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-cream px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
