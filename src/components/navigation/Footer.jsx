import { Link } from 'react-router-dom'
import { useSettings } from '../../context/SettingsContext'

const EXPLORE = [
  { to: '/batik', label: 'Jelajah Batik' },
  { to: '/academy', label: 'Batik Academy' },
  { to: '/tutorial', label: 'Tutorial Membatik' },
  { to: '/gallery', label: 'Galeri Karya' },
]
const PLAY = [
  { to: '/coloring-studio', label: 'Coloring Studio' },
  { to: '/quiz', label: 'Batik Quiz' },
  { to: '/about', label: 'Tentang Kami' },
]

export default function Footer() {
  const s = useSettings()
  const socials = [
    { url: s.instagram_url, icon: 'fa-instagram', label: 'Instagram' },
    { url: s.youtube_url, icon: 'fa-youtube', label: 'YouTube' },
    { url: s.facebook_url, icon: 'fa-facebook', label: 'Facebook' },
    { url: s.tiktok_url, icon: 'fa-tiktok', label: 'TikTok' },
  ].filter((x) => x.url)

  const col = (title, items) => (
    <div>
      <h4 className="font-display text-lg !text-sand">{title}</h4>
      <ul className="mt-4 space-y-2.5 text-sm">
        {items.map((i) => (
          <li key={i.to}>
            <Link to={i.to} className="text-cream/80 transition-colors hover:text-sand">{i.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <footer className="relative mt-20 overflow-hidden bg-sogan text-cream">
      <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true" />
      <div className="container-page relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-2xl font-bold text-warm">{s.site_name}</p>
          <p className="mt-1 text-sm text-sand">{s.site_tagline}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">{s.site_description}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-3">
              {socials.map((x) => (
                <a key={x.label} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={x.label}
                  className="flex h-10 w-10 items-center justify-center border border-sand/40 text-sand transition-colors hover:bg-sand hover:text-sogan">
                  <i className={`fa-brands ${x.icon}`} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
        {col('Jelajahi', EXPLORE)}
        {col('Belajar & Berkreasi', PLAY)}
      </div>
      <div className="relative border-t border-sand/20 py-5 text-center text-sm text-cream/60">
        &copy; {new Date().getFullYear()} {s.site_name}. Melestarikan batik Indonesia.
      </div>
    </footer>
  )
}
