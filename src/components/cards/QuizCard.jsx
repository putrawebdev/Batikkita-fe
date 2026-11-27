import { Link } from 'react-router-dom'

const ICONS = {
  'sejarah-batik': 'fa-landmark',
  'filosofi-motif': 'fa-lightbulb',
  'batik-jawa-tengah': 'fa-map-location-dot',
  'jenis-batik': 'fa-layer-group',
  'proses-membatik': 'fa-fill-drip',
}

export const DIFFICULTY = {
  mudah: { label: 'Mudah', className: 'bg-[#6B7A4B]/15 text-[#3F5A3A]' },
  sedang: { label: 'Sedang', className: 'bg-sand/40 text-sogan' },
  sulit: { label: 'Sulit', className: 'bg-[#B03A2E]/15 text-[#7A2219]' },
}

export default function QuizCard({ quiz }) {
  const level = DIFFICULTY[quiz.difficulty] ?? DIFFICULTY.mudah

  return (
    <article className="group flex flex-col border border-line bg-warm p-6 transition-shadow duration-300 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-12 w-12 items-center justify-center bg-cream text-xl text-terracotta">
          <i className={`fa-solid ${ICONS[quiz.category?.slug] ?? 'fa-circle-question'}`} aria-hidden="true" />
        </span>
        <span className={`px-2.5 py-1 text-xs font-semibold ${level.className}`}>{level.label}</span>
      </div>

      <p className="eyebrow mt-5 !text-xs">{quiz.category?.name}</p>
      <h2 className="mt-1 font-display text-xl leading-snug">{quiz.title}</h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{quiz.description}</p>

      <ul className="mt-4 flex gap-5 text-sm text-ink">
        <li><i className="fa-regular fa-circle-question mr-1.5 text-terracotta" aria-hidden="true" />{quiz.questions_count} soal</li>
        <li><i className="fa-regular fa-clock mr-1.5 text-terracotta" aria-hidden="true" />&plusmn;{quiz.estimated_minutes} menit</li>
      </ul>

      <Link to={`/quiz/${quiz.slug}/play`} className="btn-primary mt-5 w-full">
        Mulai Quiz <i className="fa-solid fa-arrow-right text-xs transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </article>
  )
}
