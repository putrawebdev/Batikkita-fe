import { Link } from 'react-router-dom'
import ImageWithFallback from '../common/ImageWithFallback'

export default function MaterialCard({ material }) {
  return (
    <Link
      to={`/academy/${material.slug}`}
      className="group flex flex-col border border-line bg-warm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="aspect-[16/10] overflow-hidden">
        <ImageWithFallback
          src={material.cover_image}
          alt={`Sampul materi ${material.title}`}
          label={material.category?.name || 'Academy'}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow !text-xs">{material.category?.name}</p>
        <h3 className="mt-2 font-display text-xl leading-snug">{material.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{material.summary}</p>
        <p className="mt-auto pt-4 text-sm text-muted">
          <i className="fa-regular fa-clock mr-1.5" aria-hidden="true" />
          {material.reading_time} menit baca
        </p>
      </div>
    </Link>
  )
}
