import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import MaterialCard from '../../components/cards/MaterialCard'
import MotifCard from '../../components/cards/MotifCard'
import QuizCard from '../../components/cards/QuizCard'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Ornament from '../../components/common/Ornament'
import { Skeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getMaterial, updateProgress } from '../../services/academyService'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'
import { prepareArticle } from '../../utils/html'
import NotFoundPage from '../public/NotFoundPage'

export default function MaterialDetailPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { data: material, loading, error, reload } = useFetch((signal) => getMaterial(slug, signal), [slug])
  usePageTitle(material?.title || 'Materi')

  const article = useMemo(() => prepareArticle(material?.content), [material])

  // Progres belajar (khusus login): membuka materi mencatat "terakhir dibaca" dan mengembalikan status selesai
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    setDone(false)
    setNote('')
    if (!user || !material) return
    let active = true
    updateProgress(slug).then((p) => active && setDone(!!p.completed)).catch(() => {})
    return () => { active = false }
  }, [user, material, slug])

  async function toggle() {
    setBusy(true)
    setNote('')
    try {
      const p = await updateProgress(slug, { completed: !done })
      setDone(!!p.completed)
      setNote(p.completed ? 'Materi ditandai selesai.' : 'Tanda selesai dibatalkan.')
    } catch (err) {
      setNote(getErrorMessage(err, 'Gagal menyimpan progres.'))
    } finally {
      setBusy(false)
    }
  }

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Materi tidak ditemukan" text="Materi ini tidak tersedia atau belum dipublikasikan." />
  }
  if (error) {
    return (
      <div className="container-page">
        <EmptyState title="Materi belum dapat dimuat" text="Periksa koneksi atau pastikan server backend berjalan." action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>} />
      </div>
    )
  }
  if (loading || !material) {
    return (
      <div className="container-page max-w-3xl py-10" role="status" aria-label="Memuat">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="mt-8 h-12 w-3/4" />
        <Skeleton className="mt-4 h-5 w-full" />
        <Skeleton className="mt-8 aspect-[16/9] w-full" />
        <div className="mt-8 space-y-3">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div>
      </div>
    )
  }

  const showToc = article.toc.length >= 2

  return (
    <div className="container-page py-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link to="/academy" className="hover:text-terracotta">Academy</Link>
        {material.category && (<><i className="fa-solid fa-chevron-right mx-2 text-[10px]" aria-hidden="true" /><Link to={`/academy?category=${material.category.slug}`} className="hover:text-terracotta">{material.category.name}</Link></>)}
        <i className="fa-solid fa-chevron-right mx-2 text-[10px]" aria-hidden="true" />
        <span className="text-sogan">{material.title}</span>
      </nav>

      <div className={`mt-8 grid gap-10 ${showToc ? 'lg:grid-cols-[minmax(0,720px)_260px] lg:justify-center' : ''}`}>
        <article className={showToc ? '' : 'mx-auto w-full max-w-3xl'}>
          <header>
            <p className="eyebrow">{material.category?.name}</p>
            <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">{material.title}</h1>
            {material.summary && <p className="mt-4 text-lg leading-relaxed text-muted">{material.summary}</p>}
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span><i className="fa-regular fa-clock mr-1.5" aria-hidden="true" />{material.reading_time} menit baca</span>
              <span><i className="fa-regular fa-calendar mr-1.5" aria-hidden="true" />{formatDate(material.created_at)}</span>
            </p>
          </header>

          <div className="mt-8 aspect-[16/9] overflow-hidden border border-line">
            <ImageWithFallback src={material.cover_image} alt={`Sampul materi ${material.title}`} label={material.category?.name || 'Academy'} className="h-full w-full object-cover" />
          </div>

          <div className="prose-batik mt-8" dangerouslySetInnerHTML={{ __html: article.html }} />

          {/* Progres belajar */}
          <section aria-label="Progres belajar" className="mt-12 border border-line bg-warm p-6">
            {user ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">{done ? 'Kamu sudah menyelesaikan materi ini.' : 'Sudah selesai membaca?'}</p>
                <button type="button" onClick={toggle} disabled={busy} aria-pressed={done} className={done ? 'btn-outline' : 'btn-primary'}>
                  <i className={`fa-solid ${done ? 'fa-circle-check' : 'fa-check'}`} aria-hidden="true" /> {done ? 'Selesai' : 'Tandai selesai'}
                </button>
              </div>
            ) : (
              <p className="text-sm text-muted">
                <Link to="/login" state={{ from: `/academy/${slug}` }} className="font-medium text-terracotta hover:underline">Masuk</Link> untuk menandai materi selesai dan melacak progres belajarmu.
              </p>
            )}
            <p role="status" aria-live="polite" className="mt-2 text-sm text-sogan">{note}</p>
          </section>
        </article>

        {showToc && (
          <aside className="hidden lg:block" aria-label="Daftar isi">
            <nav className="sticky top-24 border-l-2 border-line pl-5">
              <h2 className="!font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Daftar isi</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {article.toc.map((t) => (
                  <li key={t.id} className={t.level === 3 ? 'pl-4' : ''}>
                    <a href={`#${t.id}`} className="text-ink hover:text-terracotta">{t.text}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>

      {material.motifs?.length > 0 && (
        <section className="mt-16">
          <Ornament className="mb-8" />
          <h2 className="text-3xl font-semibold">Motif Terkait</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">{material.motifs.map((m) => <MotifCard key={m.id} motif={m} />)}</div>
        </section>
      )}

      {material.related_quizzes?.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl font-semibold">Uji Pemahamanmu</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{material.related_quizzes.map((q) => <QuizCard key={q.id} quiz={q} />)}</div>
        </section>
      )}

      {material.related?.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl font-semibold">Materi Lainnya</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">{material.related.map((m) => <MaterialCard key={m.id} material={m} />)}</div>
        </section>
      )}
    </div>
  )
}
