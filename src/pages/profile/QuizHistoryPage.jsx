import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import Pagination from '../../components/common/Pagination'
import { Skeleton } from '../../components/common/Skeleton'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { listQuizHistory } from '../../services/accountActivityService'
import { formatDate } from '../../utils/format'

function HistorySkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Memuat riwayat quiz">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="border border-line bg-warm p-5 sm:p-6">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/3" />
          <Skeleton className="mt-5 h-2 w-full" />
        </div>
      ))}
    </div>
  )
}

export default function QuizHistoryPage() {
  usePageTitle('Riwayat Quiz')
  const { params, update } = useUrlFilters()
  const page = Math.max(1, Number(params.get('page') || 1))
  const list = useFetch((signal) => listQuizHistory({ page, per_page: 10 }, signal), [page])

  const attempts = list.data?.data ?? []
  const meta = list.data?.meta

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Quiz</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Riwayat Quiz</h1>
        <p className="mt-4 leading-relaxed">Lihat kembali hasil quiz dan pembahasan untuk mengukur pemahamanmu tentang batik.</p>
      </header>

      <div className="mt-8" aria-live="polite">
        {list.loading && <HistorySkeleton />}
        {list.error && (
          <EmptyState
            title="Riwayat quiz belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={list.reload} className="btn-primary">Coba lagi</button>}
          />
        )}
        {!list.loading && !list.error && attempts.length === 0 && (
          <EmptyState
            title="Belum ada riwayat quiz"
            text="Hasil quiz yang kamu kerjakan saat masuk akan tersimpan di sini."
            action={<Link to="/quiz" className="btn-primary"><i className="fa-solid fa-circle-question" aria-hidden="true" /> Mulai Quiz</Link>}
          />
        )}
        {attempts.length > 0 && (
          <>
            <ol className="space-y-4">
              {attempts.map((attempt) => {
                const score = Number(attempt.score ?? attempt.percentage ?? 0)
                return (
                  <li key={attempt.uuid} className="border border-line bg-warm p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="eyebrow !text-xs">Selesai {formatDate(attempt.completed_at)}</p>
                        <h2 className="mt-2 truncate font-display text-xl font-semibold">{attempt.quiz?.title || 'Quiz BatikKita'}</h2>
                        <p className="mt-2 text-sm text-muted">
                          {attempt.correct_count} dari {attempt.total_questions} jawaban benar
                        </p>
                      </div>
                      <div className="flex items-center gap-4 sm:shrink-0">
                        <div className="text-right">
                          <p className="font-display text-3xl font-bold text-sogan">{score}<span className="text-base text-muted">/100</span></p>
                          <p className="text-xs text-muted">Skor</p>
                        </div>
                        <Link to={`/quiz/result/${attempt.uuid}`} className="btn-outline !min-h-[44px] !px-4 !py-2 !text-sm">
                          Pembahasan <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                    <div className="mt-5 h-2 overflow-hidden bg-cream" role="progressbar" aria-label={`Skor ${score} dari 100`} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
                      <div className={`h-full ${score >= 80 ? 'bg-[#6B7A4B]' : score >= 60 ? 'bg-java' : 'bg-terracotta'}`} style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
                    </div>
                  </li>
                )
              })}
            </ol>
            <Pagination
              page={meta?.current_page ?? 1}
              lastPage={meta?.last_page ?? 1}
              onChange={(nextPage) => {
                update({ page: nextPage })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
