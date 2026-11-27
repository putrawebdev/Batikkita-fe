import { Link, useLocation, useParams } from 'react-router-dom'
import MaterialCard from '../../components/cards/MaterialCard'
import EmptyState from '../../components/common/EmptyState'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import Ornament from '../../components/common/Ornament'
import { Skeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAttempt } from '../../services/quizService'
import NotFoundPage from '../public/NotFoundPage'

export default function QuizResultPage() {
  const { attemptId } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  usePageTitle('Hasil Quiz')

  // Setelah mengirim jawaban, hasil dibawa lewat state sehingga langsung tampil tanpa menunggu
  const passed = location.state?.attempt?.uuid === attemptId ? location.state.attempt : null
  const { data: attempt, loading, error, reload } = useFetch(
    (signal) => (passed ? Promise.resolve(passed) : getAttempt(attemptId, signal)),
    [attemptId],
  )

  if (error?.response?.status === 404) {
    return <NotFoundPage title="Hasil tidak ditemukan" text="Hasil quiz ini tidak tersedia. Kamu bisa mengerjakan quiznya lagi." />
  }
  if (error?.response?.status === 403) {
    return <NotFoundPage title="Hasil ini bukan milikmu" text="Hasil quiz ini tersimpan di akun lain." />
  }
  if (error) {
    return (
      <div className="container-page">
        <EmptyState
          title="Hasil belum dapat dimuat"
          text="Periksa koneksi atau pastikan server backend berjalan."
          action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>}
        />
      </div>
    )
  }
  if (loading || !attempt) {
    return (
      <div className="container-page py-12" role="status" aria-label="Memuat">
        <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
          <Skeleton className="h-96 w-full" />
          <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></div>
        </div>
      </div>
    )
  }

  const { score, correct_count: correct, incorrect_count: incorrect, total_questions: total } = attempt
  const retryTo = attempt.quiz ? `/quiz/${attempt.quiz.slug}/play` : '/quiz'

  return (
    <div className="container-page py-10 lg:py-14">
      <div className="grid items-start gap-8 lg:grid-cols-[420px_1fr] lg:gap-12">
        {/* Kartu skor */}
        <section aria-labelledby="judul-hasil" className="relative overflow-hidden bg-java p-8 text-center text-warm lg:sticky lg:top-24">
          <div className="pattern-kawung pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden="true" />
          <div className="relative">
            <i className="fa-solid fa-trophy text-4xl text-sand" aria-hidden="true" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-sand">{attempt.quiz?.title}</p>
            <h1 id="judul-hasil" className="mt-1 text-4xl font-bold !text-warm">Quiz Selesai!</h1>

            <div className="mt-6 bg-warm px-4 py-5 text-sogan">
              <p className="text-sm text-muted">Skor kamu</p>
              <p className="font-display text-6xl font-bold leading-tight">
                <span aria-label={`${score} dari 100`}>{score} / 100</span>
              </p>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="border border-sand/40 px-3 py-2"><dt className="text-cream/80">Benar</dt><dd className="text-2xl font-semibold">{correct}</dd></div>
              <div className="border border-sand/40 px-3 py-2"><dt className="text-cream/80">Salah</dt><dd className="text-2xl font-semibold">{incorrect}</dd></div>
            </dl>
            <p className="mt-5 leading-relaxed">{correct} dari {total} jawaban benar. {attempt.message}</p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
              <a href="#pembahasan" className="btn-light">Lihat Pembahasan</a>
              <Link to={retryTo} className="btn border-[1.5px] border-warm text-warm hover:bg-warm hover:text-sogan">Ulangi Quiz</Link>
            </div>

            {!user && (
              <p className="mt-5 border-t border-sand/30 pt-4 text-sm text-cream/90">
                Mau hasil ini tersimpan di riwayat?{' '}
                <Link to="/login" state={{ from: location.pathname }} className="font-semibold text-sand underline">Masuk</Link>{' '}atau{' '}
                <Link to="/register" state={{ from: location.pathname }} className="font-semibold text-sand underline">daftar</Link>.
              </p>
            )}
          </div>
        </section>

        {/* Pembahasan */}
        <section id="pembahasan" aria-labelledby="judul-pembahasan" className="scroll-mt-24">
          <h2 id="judul-pembahasan" className="text-3xl font-semibold">Pembahasan</h2>
          <ol className="mt-6 space-y-5">
            {attempt.review?.map((item, i) => (
              <li key={item.question_id} className={`border border-line border-t-4 bg-warm p-5 ${item.is_correct ? 'border-t-[#6B7A4B]' : 'border-t-[#B03A2E]'}`}>
                <p className={`text-sm font-semibold ${item.is_correct ? 'text-[#3F5A3A]' : 'text-[#B03A2E]'}`}>
                  <i className={`fa-solid ${item.is_correct ? 'fa-circle-check' : 'fa-circle-xmark'} mr-1.5`} aria-hidden="true" />
                  Soal {i + 1}: {item.is_correct ? 'Benar' : item.selected_option_id ? 'Salah' : 'Tidak dijawab'}
                </p>
                <h3 className="mt-2 font-sans text-lg font-semibold leading-snug !text-ink">{item.question}</h3>

                {item.image && (
                  <div className="mt-3 max-h-56 overflow-hidden border border-line">
                    <ImageWithFallback src={item.image} alt={`Gambar soal ${i + 1}`} label="Gambar soal" className="max-h-56 w-full object-contain" />
                  </div>
                )}

                <ul className="mt-4 space-y-2">
                  {item.options.map((o) => {
                    const tag = o.is_correct && o.selected ? 'Jawabanmu (benar)' : o.is_correct ? 'Jawaban benar' : o.selected ? 'Jawabanmu' : null
                    return (
                      <li
                        key={o.id}
                        className={`flex items-center justify-between gap-3 border px-4 py-3 text-[15px] ${
                          o.is_correct ? 'border-[#6B7A4B] bg-[#6B7A4B]/10'
                            : o.selected ? 'border-[#B03A2E] bg-[#B03A2E]/10'
                              : 'border-line'
                        }`}
                      >
                        <span>{o.text}</span>
                        {tag && <span className="shrink-0 text-xs font-semibold text-sogan">{tag}</span>}
                      </li>
                    )
                  })}
                </ul>

                {item.explanation && (
                  <p className="mt-4 bg-cream px-4 py-3 text-sm leading-relaxed">
                    <strong className="text-sogan">Penjelasan:</strong> {item.explanation}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {attempt.recommended_materials?.length > 0 && (
        <section className="mt-16" aria-labelledby="judul-saran">
          <Ornament className="mb-8" />
          <h2 id="judul-saran" className="text-3xl font-semibold">Materi yang Disarankan</h2>
          <p className="mt-2 text-muted">Pelajari lebih dalam topik yang baru saja kamu uji.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {attempt.recommended_materials.map((m) => <MaterialCard key={m.id} material={m} />)}
          </div>
        </section>
      )}

      <div className="mt-12 text-center">
        <Link to="/quiz" className="btn-outline">Coba quiz lainnya</Link>
      </div>
    </div>
  )
}
