import { useState } from 'react'
import EmptyState from '../../components/common/EmptyState'
import QuizCard, { DIFFICULTY } from '../../components/cards/QuizCard'
import { CardGridSkeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listQuizzes } from '../../services/quizService'

export default function QuizCatalogPage() {
  usePageTitle('Batik Quiz')
  const { user } = useAuth()
  const [level, setLevel] = useState('')
  const { data, loading, error, reload } = useFetch((signal) => listQuizzes({}, signal), [])

  const quizzes = (data ?? []).filter((q) => !level || q.difficulty === level)

  return (
    <div className="container-page py-12 lg:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Quiz</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Batik Quiz</h1>
        <p className="mt-4 leading-relaxed">Uji pengetahuanmu tentang batik lewat kuis singkat, lalu pelajari pembahasan setiap jawaban.</p>
        <p className="mt-3 border-l-2 border-sand pl-3 text-sm text-muted">
          {user ? 'Hasil kuis yang kamu kerjakan tersimpan di Riwayat Quiz.' : 'Kamu bisa mengerjakan tanpa masuk. Masuk agar hasilnya tersimpan di riwayat.'}
        </p>
      </header>

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter tingkat kesulitan">
        {[['', 'Semua'], ...Object.entries(DIFFICULTY).map(([k, v]) => [k, v.label])].map(([value, label]) => (
          <button
            key={value || 'semua'}
            type="button"
            onClick={() => setLevel(value)}
            aria-pressed={level === value}
            className={`min-h-[44px] border px-5 text-sm font-medium transition-colors ${
              level === value ? 'border-java bg-java text-warm' : 'border-line bg-warm text-ink hover:border-java'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8" aria-live="polite">
        {loading && <CardGridSkeleton count={5} className="md:grid-cols-2 lg:grid-cols-3" />}
        {error && (
          <EmptyState
            title="Quiz belum dapat dimuat"
            text="Periksa koneksi atau pastikan server backend berjalan."
            action={<button type="button" onClick={reload} className="btn-primary">Coba lagi</button>}
          />
        )}
        {!loading && !error && quizzes.length === 0 && (
          <EmptyState title="Belum ada quiz" text={level ? 'Tidak ada quiz pada tingkat ini. Coba tingkat lain.' : 'Quiz akan segera hadir.'} />
        )}
        {quizzes.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((q) => <QuizCard key={q.id} quiz={q} />)}
          </div>
        )}
      </div>
    </div>
  )
}
