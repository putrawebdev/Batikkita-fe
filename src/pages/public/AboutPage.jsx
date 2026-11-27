import { Link } from 'react-router-dom'
import Ornament from '../../components/common/Ornament'
import { useSettings } from '../../context/SettingsContext'
import { usePageTitle } from '../../hooks/usePageTitle'

const MISI = [
  'Menyajikan pengetahuan tentang motif, sejarah, dan filosofi batik secara akurat dan mudah dipahami.',
  'Mengajak pengguna belajar lewat materi, tutorial, kuis, dan praktik mewarnai digital.',
  'Memberi ruang berkarya dan berbagi hasil kreasi batik.',
  'Mendukung pelestarian batik, khususnya warisan budaya Jawa Tengah.',
]

const FITUR = [
  { to: '/batik', icon: 'fa-compass', title: 'Jelajah Batik', text: 'Katalog motif lengkap dengan sejarah, makna, dan warna tradisionalnya.' },
  { to: '/academy', icon: 'fa-graduation-cap', title: 'Batik Academy', text: 'Materi bacaan tentang sejarah, filosofi, jenis, dan pelestarian batik.' },
  { to: '/tutorial', icon: 'fa-book-open', title: 'Tutorial Membatik', text: 'Panduan langkah demi langkah dari alat dan bahan sampai pewarnaan.' },
  { to: '/coloring-studio', icon: 'fa-palette', title: 'Coloring Studio', text: 'Mewarnai motif batik secara digital, lalu simpan atau unduh.' },
  { to: '/quiz', icon: 'fa-circle-question', title: 'Batik Quiz', text: 'Uji pengetahuanmu dan pelajari pembahasan setiap jawaban.' },
]

export default function AboutPage() {
  usePageTitle('Tentang')
  const { site_name, site_tagline, site_description, contact_email } = useSettings()

  return (
    <>
      <section className="relative isolate overflow-hidden bg-sogan">
        <img src="/images/borobudur-fajar.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
        <div className="pattern-kawung absolute inset-0 -z-10 opacity-[0.1]" aria-hidden="true" />
        <div className="container-page py-20 text-center lg:py-28">
          <p className="eyebrow !text-sand">Tentang</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold !text-warm sm:text-5xl lg:text-6xl">Tentang {site_name}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-cream/90">{site_description}</p>
          <p className="mt-3 text-sand">{site_tagline}</p>
        </div>
      </section>

      <div className="container-page">
        <section className="mx-auto max-w-3xl py-16">
          <h2 className="text-3xl font-semibold">Mengapa {site_name}?</h2>
          <p className="mt-4 text-[17px] leading-[1.85]">
            Batik bukan sekadar kain bermotif. Setiap garis dan warnanya menyimpan cerita, doa, dan nilai hidup yang diwariskan lintas generasi.
            Pada 2 Oktober 2009, UNESCO menetapkan batik Indonesia sebagai Warisan Budaya Takbenda. Pengakuan itu juga menjadi tanggung jawab kita bersama untuk terus mengenal dan menjaganya.
          </p>
          <p className="mt-4 text-[17px] leading-[1.85]">
            {site_name} hadir sebagai ruang belajar digital yang membuat batik terasa dekat: dijelajahi lewat motif, dipelajari lewat materi dan tutorial, lalu dirasakan lewat praktik mewarnai sendiri.
          </p>
        </section>

        <Ornament className="mx-auto max-w-3xl" />

        <section className="grid gap-8 py-16 md:grid-cols-2">
          <div className="border border-line bg-warm p-8">
            <p className="eyebrow">Visi</p>
            <p className="mt-3 font-display text-2xl leading-snug text-sogan">
              Menjadi ruang belajar digital yang membuat generasi muda mengenal, mencintai, dan melestarikan batik Indonesia.
            </p>
          </div>
          <div className="border border-line bg-warm p-8">
            <p className="eyebrow">Misi</p>
            <ol className="mt-3 list-decimal space-y-2.5 pl-5 leading-relaxed">
              {MISI.map((m) => <li key={m}>{m}</li>)}
            </ol>
          </div>
        </section>

        <section className="pb-16" aria-labelledby="judul-fitur">
          <h2 id="judul-fitur" className="text-3xl font-semibold">Fitur Utama</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FITUR.map((f) => (
              <Link key={f.to} to={f.to} className="group border border-line bg-warm p-6 transition-shadow hover:shadow-lg">
                <i className={`fa-solid ${f.icon} text-2xl text-terracotta`} aria-hidden="true" />
                <h3 className="mt-3 font-display text-xl">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mb-4 border-t border-line py-12" aria-labelledby="judul-kredit">
          <h2 id="judul-kredit" className="text-2xl font-semibold">Kredit</h2>
          <ul className="mt-4 space-y-2 text-[15px] leading-relaxed text-muted">
            <li>Foto heritage Jawa Tengah: dokumentasi tim {site_name}.</li>
            <li>Template Coloring Studio: pola geometris orisinal yang terinspirasi motif tradisional, bukan salinan karya modern.</li>
            <li>Konten sejarah dan filosofi motif dirangkum dari tradisi tutur dan literatur umum; masukan pembatik dan budayawan sangat kami hargai.</li>
          </ul>
          {contact_email && (
            <p className="mt-5 text-sm">
              Punya masukan? Hubungi kami di <a href={`mailto:${contact_email}`} className="font-medium text-terracotta hover:underline">{contact_email}</a>.
            </p>
          )}
        </section>
      </div>
    </>
  )
}
