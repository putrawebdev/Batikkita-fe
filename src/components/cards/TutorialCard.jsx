import { Link } from 'react-router-dom'
import ImageWithFallback from '../common/ImageWithFallback'

export const LEVEL = {
  pemula: { label: 'Pemula', className: 'bg-[#6B7A4B]/15 text-[#3F5A3A]' },
  menengah: { label: 'Menengah', className: 'bg-sand/40 text-sogan' },
  mahir: { label: 'Mahir', className: 'bg-[#B03A2E]/15 text-[#7A2219]' },
}

export default function TutorialCard({ tutorial }) {
  const level = LEVEL[tutorial.difficulty] ?? LEVEL.pemula

  return (
    <Link
      to={`/tutorial/${tutorial.slug}`}
      className="group flex flex-col border border-line bg-warm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <ImageWithFallback
          src={tutorial.cover_image}
          alt={`Sampul tutorial ${tutorial.title}`}
          label={tutorial.category}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow !text-xs">{tutorial.category}</p>
          <span className={`px-2.5 py-1 text-xs font-semibold ${level.className}`}>{level.label}</span>
        </div>
        <h3 className="mt-2 font-display text-xl leading-snug">{tutorial.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{tutorial.description}</p>
        <p className="mt-auto pt-4 text-sm text-muted">
          <i className="fa-regular fa-clock mr-1.5" aria-hidden="true" />
          {tutorial.duration} menit
        </p>
      </div>
    </Link>
  )
}
