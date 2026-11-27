import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Modal from '../../components/common/Modal'
import { Skeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getQuiz, submitQuiz } from '../../services/quizService'
import { getErrorMessage } from '../../utils/errors'
import { addGuestAttempt } from '../../utils/guestAttempts'
import NotFoundPage from '../public/NotFoundPage'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuizPlayPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: quiz, loading, error, reload } = useFetch((signal) => getQuiz(slug, signal), [slug])
  usePageTitle(quiz?.title || 'Quiz')

  const storeKey = `bk-quiz-${slug}`
  const [answers, setAnswers] = useState({}) // { idSoal: idPilihan }
  const [index, setIndex] = useState(0)
  const [restored, setRestored] = useState(false)
  const [warn, setWarn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const heading = useRef(null)
  const firstRender = useRef(true)

  const questions = quiz?.questions ?? []
  const total = questions.length
  const unanswered = useMemo(() => questions.filter((q) => !answers[q.id]), [questions, answers])
  const answeredCount = total - unanswered.length

  // Pulihkan jawaban bila halaman dimuat ulang di tengah pengerjaan
  useEffect(() => {
    if (!quiz) return
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) || 'null')
      if (saved) {
        const valid = {}
        quiz.questions.forEach((q) => {
          const picked = saved.answers?.[q.id]
          if (q.options.some((o) => o.id === picked)) valid[q.id] = picked
        })
        setAnswers(valid)
        setIndex(Math.min(Math.max(0, Number(saved.index) || 0), quiz.questions.length - 1))
      }
    } catch {
      /* data tersimpan rusak: mulai dari awal */
    }
    setRestored(true)
  }, [quiz, storeKey])

  useEffect(() => {
    if (!restored) return
    try {
      sessionStorage.setItem(storeKey, JSON.stringify({ answers, index }))
    } catch {
      /* abaikan */
    }
  }, [answers, index, restored, storeKey])

  // Pindahkan fokus ke judul soal saat berpindah soal (untuk pembaca layar)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    heading.current?.focus()
  }, [index])

  // Peringatan bila menutup tab saat sudah ada jawaban
  useEffect(() => {
    if (!answeredCount || busy) return
    const onBefore = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [answeredCount, busy])

  async function submit() {
    setWarn(false)
    setSubmitError('')
    setBusy(true)
    try {
      const payload = questions.map((q) => ({ question_id: q.id, option_id: answers[q.id] ?? null }))
      const attempt = await submitQuiz(slug, payload)
      try { sessionStorage.removeItem(storeKey) } catch { /* abaikan */ }
      if (!user) addGuestAttempt(attempt.uuid)
      navigate(`/quiz/result/${attempt.uuid}`, { replace: true, state: { attempt } })
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Jawaban gagal dikirim. Coba lagi.'))
      setBusy(false)
    }
  }

  function onSubmitClick() {
    if (unanswered.length) setWarn(true)
    else submit()
  }

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Quiz tidak ditemukan" text="Quiz ini tidak tersedia atau belum dipublikasikan." />
  }
  if (error) {
    return (
      <div className="container-page">
        <EmptyState
          title="Quiz belum dapat dimuat"
          text="Periksa koneksi atau pastikan server backend berjalan."
          action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>}
        />
      </div>
    )
  }
  if (loading || !quiz) {
    return (
      <div className="container-page max-w-3xl py-12" role="status" aria-label="Memuat">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="mt-4 h-2 w-full" />
        <Skeleton className="mt-10 h-10 w-3/4" />
        <div className="mt-8 space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      </div>
    )
  }
  if (total === 0) {
    return (
      <div className="container-page">
        <EmptyState title="Quiz belum memiliki soal" action={<Link to="/quiz" className="btn-outline">Kembali ke daftar quiz</Link>} />
      </div>
    )
  }

  const q = questions[index]
  const isLast = index === total - 1
  const missing = unanswered.map((u) => questions.indexOf(u) + 1)

  return (
    <div className="container-page max-w-3xl py-8 lg:py-12">
      <div className="flex items-center justify-between gap-4 text-sm text-muted">
        <Link to="/quiz" className="inline-flex min-h-[44px] items-center gap-2 hover:text-java">
          <i className="fa-solid fa-arrow-left" aria-hidden="true" /> Keluar
        </Link>
        <span className="truncate font-medium text-sogan">{quiz.title}</span>
        <span className="whitespace-nowrap">Soal {index + 1} dari {total}</span>
      </div>

      <div
        className="mt-2 h-2 bg-line"
        role="progressbar"
        aria-label="Kemajuan pengerjaan"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        aria-valuetext={`${answeredCount} dari ${total} soal terjawab`}
      >
        <div className="h-2 bg-java transition-all duration-300" style={{ width: `${(answeredCount / total) * 100}%` }} />
      </div>

      {/* Navigasi nomor soal */}
      <ol className="mt-4 flex flex-wrap gap-2" aria-label="Nomor soal">
        {questions.map((item, i) => {
          const done = !!answers[item.id]
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? 'step' : undefined}
                aria-label={`Soal ${i + 1}, ${done ? 'sudah dijawab' : 'belum dijawab'}`}
                className={`h-10 w-10 border text-sm font-medium transition-colors ${
                  i === index ? 'border-terracotta bg-terracotta text-warm'
                    : done ? 'border-java bg-java/10 text-java'
                      : 'border-line bg-warm text-muted hover:border-java'
                }`}
              >
                {i + 1}
              </button>
            </li>
          )
        })}
      </ol>

      <AnimatePresence mode="wait">
        <motion.fieldset
          key={q.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.2 }}
          className="mt-8 min-w-0 border-0 p-0"
        >
          <legend className="w-full">
            <span className="eyebrow !text-xs">Soal {index + 1}</span>
            <h1 ref={heading} tabIndex={-1} className="mt-2 text-2xl font-semibold leading-snug outline-none sm:text-3xl">
              {q.question}
            </h1>
          </legend>

          {q.image && (
            <div className="mt-5 max-h-72 overflow-hidden border border-line bg-warm">
              <ImageWithFallback src={q.image} alt={`Gambar untuk soal ${index + 1}`} label="Gambar soal" className="h-full max-h-72 w-full object-contain" />
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {q.options.map((o, i) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-center gap-4 border border-line bg-warm px-4 py-4 text-base transition-colors hover:border-java has-[:checked]:border-2 has-[:checked]:border-java has-[:checked]:bg-[#F4E2C4] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta"
              >
                <input
                  type="radio"
                  name={`soal-${q.id}`}
                  value={o.id}
                  checked={answers[q.id] === o.id}
                  onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                  className="peer sr-only"
                />
                <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-java text-sm font-semibold text-java peer-checked:bg-java peer-checked:text-warm">
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{o.text}</span>
                <i className="fa-solid fa-circle-check hidden text-java peer-checked:inline" aria-hidden="true" />
              </label>
            ))}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      {submitError && (
        <div role="alert" className="mt-6 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{submitError}</div>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setIndex((i) => i - 1)} disabled={index === 0 || busy} className="btn-outline">
          <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" /> Sebelumnya
        </button>
        {isLast ? (
          <button type="button" onClick={onSubmitClick} disabled={busy} className="btn-primary">
            {busy ? (<><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Mengirim...</>) : 'Kirim Jawaban'}
          </button>
        ) : (
          <button type="button" onClick={() => setIndex((i) => i + 1)} className="btn-primary">
            Selanjutnya <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
          </button>
        )}
      </div>
      <p className="mt-4 text-sm text-muted">Kunci jawaban baru ditampilkan setelah kamu mengirim jawaban.</p>

      <Modal open={warn} onClose={() => setWarn(false)} title="Masih ada soal yang belum dijawab">
        <p className="mt-3 text-sm leading-relaxed">
          Soal nomor <strong>{missing.join(', ')}</strong> belum dijawab. Soal yang kosong dihitung salah.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={submit} className="btn-outline">Kirim tetap</button>
          <button type="button" data-autofocus onClick={() => { setWarn(false); setIndex(questions.indexOf(unanswered[0])) }} className="btn-primary">
            Periksa soal
          </button>
        </div>
      </Modal>
    </div>
  )
}
