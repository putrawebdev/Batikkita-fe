import { Link, useParams } from 'react-router-dom'
import TutorialCard, { LEVEL } from '../../components/cards/TutorialCard'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Ornament from '../../components/common/Ornament'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getTutorial } from '../../services/tutorialService'
import { toEmbed } from '../../utils/format'
import NotFoundPage from '../public/NotFoundPage'

function ItemList({ title, items, icon }) {
  if (!items?.length) return null
  return (
    <section className="border border-line bg-warm p-6">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-[15px]">
        {items.map((item, i) => (
          <li key={`${item}-${i}`} className="flex items-start gap-3">
            <i className={`fa-solid ${icon} mt-1 text-xs text-terracotta`} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function TutorialDetailPage() {
  const { slug } = useParams()
  const { data: tutorial, loading, error, reload } = useFetch((signal) => getTutorial(slug, signal), [slug])
  usePageTitle(tutorial?.title || 'Tutorial')

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Tutorial tidak ditemukan" text="Tutorial ini tidak tersedia atau belum dipublikasikan." />
  }
  if (error) {
    return (
      <div className="container-page">
        <EmptyState title="Tutorial belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>} />
      </div>
    )
  }
  if (loading || !tutorial) {
    return (
      <div className="container-page py-10" role="status" aria-label="Memuat">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-8 h-12 w-2/3" />
        <Skeleton className="mt-8 aspect-[16/9] w-full max-w-3xl" />
      </div>
    )
  }

  const level = LEVEL[tutorial.difficulty] ?? LEVEL.pemula
  const embed = toEmbed(tutorial.video_url)

  return (
    <div className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/tutorial" className="hover:text-terracotta">Tutorial</Link>
        <i className="fa-solid fa-chevron-right mx-2 text-[10px]" aria-hidden="true" />
        <span className="text-sogan">{tutorial.title}</span>
      </nav>

      <header className="mt-8 max-w-3xl">
        <p className="eyebrow">{tutorial.category}</p>
        <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">{tutorial.title}</h1>
        {tutorial.description && <p className="mt-4 text-lg leading-relaxed">{tutorial.description}</p>}
        <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <span className="text-muted"><i className="fa-regular fa-clock mr-1.5" aria-hidden="true" />{tutorial.duration} menit</span>
          <span className={`px-2.5 py-1 text-xs font-semibold ${level.className}`}>Tingkat: {level.label}</span>
          <span className="text-muted"><i className="fa-solid fa-list-ol mr-1.5" aria-hidden="true" />{tutorial.steps?.length ?? 0} langkah</span>
        </p>
      </header>

      <div className="mt-8 max-w-4xl">
        {embed?.type === 'iframe' && (
          <div className="aspect-video overflow-hidden border border-line bg-sogan">
            <iframe src={embed.src} title={`Video tutorial ${tutorial.title}`} loading="lazy" className="h-full w-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        )}
        {embed?.type === 'video' && (
          <video src={embed.src} controls preload="metadata" className="aspect-video w-full border border-line bg-sogan">
            Peramban kamu tidak mendukung pemutar video.
          </video>
        )}
        {!embed && (
          <div className="aspect-[16/9] overflow-hidden border border-line">
            <ImageWithFallback src={tutorial.cover_image} alt={`Sampul tutorial ${tutorial.title}`} label={tutorial.category} className="h-full w-full object-cover" />
          </div>
        )}
        {!embed && tutorial.video_url && (
          <a href={tutorial.video_url} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4">
            <i className="fa-solid fa-play" aria-hidden="true" /> Tonton video
          </a>
        )}
      </div>

      {(tutorial.tools?.length > 0 || tutorial.materials?.length > 0) && (
        <div className="mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <ItemList title="Alat" items={tutorial.tools} icon="fa-screwdriver-wrench" />
          <ItemList title="Bahan" items={tutorial.materials} icon="fa-box-open" />
        </div>
      )}

      <section className="mt-14 max-w-3xl" aria-labelledby="judul-langkah">
        <h2 id="judul-langkah" className="text-3xl font-semibold">Langkah-langkah</h2>
        <ol className="mt-8 space-y-10">
          {tutorial.steps?.map((step) => (
            <li key={step.id} className="grid grid-cols-[auto_1fr] gap-4 sm:gap-6">
              <span className="flex h-12 w-12 items-center justify-center bg-java font-display text-xl font-bold text-warm" aria-hidden="true">{step.step_number}</span>
              <div>
                <h3 className="font-display text-2xl font-semibold"><span className="sr-only">Langkah {step.step_number}: </span>{step.title}</h3>
                <p className="mt-2 whitespace-pre-line leading-relaxed">{step.description}</p>
                {step.image && (
                  <div className="mt-4 max-w-xl overflow-hidden border border-line">
                    <ImageWithFallback src={step.image} alt={`Ilustrasi langkah ${step.step_number}: ${step.title}`} label={step.title} className="h-auto w-full object-cover" />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {tutorial.related?.length > 0 && (
        <section className="mt-16">
          <Ornament className="mb-8" />
          <h2 className="text-3xl font-semibold">Tutorial Terkait</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">{tutorial.related.map((t) => <TutorialCard key={t.id} tutorial={t} />)}</div>
        </section>
      )}
    </div>
  )
}
