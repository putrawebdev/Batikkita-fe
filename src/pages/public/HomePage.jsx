import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import MotifCard from '../../components/cards/MotifCard'
import MaterialCard from '../../components/cards/MaterialCard'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listMotifs } from '../../services/motifService'
import { listMaterials } from '../../services/academyService'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
}
const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-80px' }, variants: fadeUp }

const FEATURES = [
  { to: '/batik', icon: 'fa-compass', title: 'Jelajah Batik', text: 'Temukan ragam motif Nusantara' },
  { to: '/academy', icon: 'fa-graduation-cap', title: 'Batik Academy', text: 'Pelajari sejarah, filosofi, dan budaya' },
  { to: '/tutorial', icon: 'fa-book-open', title: 'Tutorial Membatik', text: 'Ikuti langkah lengkap membuat batik' },
  { to: '/coloring-studio', icon: 'fa-palette', title: 'Coloring Studio', text: 'Berkreasi mewarnai motif batik' },
  { to: '/quiz', icon: 'fa-circle-question', title: 'Batik Quiz', text: 'Uji pengetahuanmu tentang batik' },
]

const STEPS = [
  { icon: 'fa-pencil', title: 'Membuat Pola', text: 'Motif digambar tipis di atas kain mori sebagai panduan.' },
  { icon: 'fa-pen-nib', title: 'Mencanting', text: 'Malam cair ditorehkan dengan canting mengikuti pola.' },
  { icon: 'fa-fill-drip', title: 'Memberi Warna', text: 'Kain dicelup warna; bagian bermalam tetap terlindung.' },
  { icon: 'fa-water', title: 'Melorod', text: 'Malam dihilangkan dengan air panas hingga motif tampak.' },
]

export default function HomePage() {
  usePageTitle('')
  const motifs = useFetch((signal) => listMotifs({ featured: 1, per_page: 6 }, signal), [])
  const materials = useFetch((signal) => listMaterials({ featured: 1, per_page: 3 }, signal), [])

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-28 lg:pt-32">
        <div className="pattern-kawung pointer-events-none absolute -left-10 top-16 h-72 w-72 opacity-20" aria-hidden="true" />
        <div className="container-page grid items-center gap-10 pb-24 lg:grid-cols-2 lg:pb-28">
          <motion.div initial="hidden" animate="show" variants={fadeUp}>
            <p className="eyebrow">Discover &middot; Learn &middot; Create</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.15] sm:text-5xl lg:text-[56px]">
              Kenali Budaya,
              <br />
              Pelajari Warisan,
              <br />
              Lestarikan Batik Indonesia.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed sm:text-lg">
              Jelajahi ragam motif, pahami filosofi, pelajari proses pembuatannya, dan ciptakan karya batikmu sendiri.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/batik" className="btn-primary">Jelajahi Batik</Link>
              <Link to="/academy" className="btn-outline">Mulai Belajar</Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="relative"
          >
            <div className="absolute -bottom-4 -right-4 hidden h-full w-full border border-sand sm:block" aria-hidden="true" />
            <div className="relative aspect-[4/3] overflow-hidden bg-sogan lg:aspect-[5/4]">
              <img
                src="/images/stupa-emas.jpg"
                alt="Stupa Candi Borobudur berbalut cahaya senja"
                className="h-full w-full object-cover"
                fetchpriority="high"
              />
              {/* lapisan tipis di tepi kiri agar foto menyatu dengan latar */}
              <div className="absolute inset-0 hidden bg-gradient-to-r from-cream/30 via-transparent to-transparent lg:block" aria-hidden="true" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* NAVIGASI FITUR */}
      <section className="relative z-10 -mt-14 lg:-mt-16" aria-label="Fitur utama">
        <div className="container-page">
          <div className="grid grid-cols-2 border border-line bg-warm shadow-sm md:grid-cols-5">
            {FEATURES.map((f) => (
              <Link key={f.to} to={f.to} className="group border-b border-r border-line p-5 transition-colors last:border-r-0 hover:bg-cream md:border-b-0">
                <i className={`fa-solid ${f.icon} text-2xl text-terracotta`} aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg leading-snug">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MOTIF UNGGULAN */}
      <section className="container-page pt-20">
        <motion.div {...inView} className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Discover</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Motif Unggulan</h2>
          </div>
          <Link to="/batik" className="text-sm font-medium text-terracotta hover:underline">
            Lihat semua motif <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
          </Link>
        </motion.div>

        {motifs.loading && <CardGridSkeleton count={6} className="grid-cols-2 lg:grid-cols-3" />}
        {motifs.error && (
          <p className="border border-line bg-warm p-6 text-muted">
            Motif belum dapat dimuat.{' '}
            <button type="button" onClick={motifs.reload} className="font-medium text-terracotta underline">Coba lagi</button>
          </p>
        )}
        {motifs.data && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {motifs.data.data.map((m) => <MotifCard key={m.id} motif={m} />)}
          </div>
        )}
      </section>

      {/* CERITA BATIK */}
      <section className="mt-24 bg-warm">
        <div className="container-page grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-20">
          <motion.div {...inView} className="relative order-2 lg:order-1">
            <div className="aspect-[4/3] overflow-hidden">
              <img src="/images/borobudur-fajar.jpg" alt="Fajar di atas Candi Borobudur dan hamparan sawah Jawa Tengah" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </motion.div>
          <motion.div {...inView} className="order-1 lg:order-2">
            <p className="eyebrow">Warisan Dunia</p>
            <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Setiap helai batik menyimpan cerita</h2>
            <p className="mt-5 leading-relaxed">
              Batik adalah seni menghias kain dengan menutup bagian tertentu menggunakan malam sebelum dicelup warna. Setiap motif
              membawa makna: doa, harapan, dan nilai hidup yang diwariskan lintas generasi.
            </p>
            <p className="mt-4 leading-relaxed">
              Pada 2 Oktober 2009, UNESCO menetapkan batik Indonesia sebagai Warisan Budaya Takbenda. Kini giliran kita
              mengenal dan menjaganya.
            </p>
            <Link to="/academy" className="btn-primary mt-7">Pelajari sejarahnya</Link>
          </motion.div>
        </div>
      </section>

      {/* PRATINJAU ACADEMY */}
      {materials.data?.data?.length > 0 && (
        <section className="container-page pt-20">
          <motion.div {...inView} className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Learn</p>
              <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Mulai Belajar di Academy</h2>
            </div>
            <Link to="/academy" className="text-sm font-medium text-terracotta hover:underline">
              Semua materi <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
            </Link>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">
            {materials.data.data.map((m) => <MaterialCard key={m.id} material={m} />)}
          </div>
        </section>
      )}

      {/* PROSES MEMBATIK */}
      <section className="container-page pt-20">
        <motion.div {...inView} className="mx-auto mb-10 max-w-2xl text-center">
          <p className="eyebrow">Proses</p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Dari Kain Polos Menjadi Batik</h2>
        </motion.div>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.li key={s.title} {...inView} className="border border-line bg-warm p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center bg-cream text-xl text-terracotta">
                  <i className={`fa-solid ${s.icon}`} aria-hidden="true" />
                </span>
                <span className="font-display text-4xl text-line">{i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-xl">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </motion.li>
          ))}
        </ol>
        <div className="mt-8 text-center">
          <Link to="/tutorial" className="btn-outline">Lihat tutorial lengkap</Link>
        </div>
      </section>

      {/* AJAKAN COLORING STUDIO */}
      <section className="relative mt-24 overflow-hidden bg-sogan">
        <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-[0.1]" aria-hidden="true" />
        <motion.div {...inView} className="container-page relative py-16 text-center lg:py-20">
          <p className="eyebrow !text-sand">Create</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold !text-warm sm:text-4xl lg:text-5xl">Warnai Motif Batikmu Sendiri</h2>
          <p className="mx-auto mt-5 max-w-xl text-cream/85">
            Pilih motif, padukan warna, lalu unduh karyamu. Tanpa perlu masuk untuk mencoba.
          </p>
          <Link to="/coloring-studio" className="btn-light mt-8">Mulai Coloring Studio</Link>
        </motion.div>
      </section>

      {/* AJAKAN QUIZ */}
      <section className="container-page pt-20">
        <motion.div {...inView} className="flex flex-col items-start justify-between gap-6 border border-line bg-warm p-8 sm:flex-row sm:items-center lg:p-10">
          <div className="flex items-start gap-5">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center bg-cream text-2xl text-terracotta sm:flex">
              <i className="fa-solid fa-trophy" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">Seberapa Kenal Kamu dengan Batik?</h2>
              <p className="mt-2 text-muted">Uji pengetahuanmu lewat kuis singkat dan pelajari pembahasannya.</p>
            </div>
          </div>
          <Link to="/quiz" className="btn-primary shrink-0">Mulai Quiz</Link>
        </motion.div>
      </section>
    </>
  )
}
