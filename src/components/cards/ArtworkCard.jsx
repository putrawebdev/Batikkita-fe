import { Link } from 'react-router-dom'
import { formatDate } from '../../utils/format'
import ImageWithFallback from '../common/ImageWithFallback'

export function Avatar({ creator, size = 'h-8 w-8' }) {
  if (creator?.profile_image) {
    return <img src={creator.profile_image} alt="" className={`${size} shrink-0 object-cover`} />
  }
  return (
    <span className={`${size} flex shrink-0 items-center justify-center bg-java text-xs font-semibold text-warm`} aria-hidden="true">
      {creator?.name?.charAt(0).toUpperCase() || '?'}
    </span>
  )
}

export default function ArtworkCard({ artwork }) {
  return (
    <Link to={`/gallery/${artwork.id}`} className="group block border border-line bg-warm transition-shadow duration-300 hover:shadow-lg">
      <div className="aspect-square overflow-hidden bg-white">
        <ImageWithFallback
          src={artwork.image}
          alt={`Karya ${artwork.title}`}
          label={artwork.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="truncate font-display text-lg">{artwork.title}</h3>
        <div className="mt-2 flex items-center gap-2 text-sm text-muted">
          <Avatar creator={artwork.creator} />
          <span className="min-w-0 flex-1 truncate">{artwork.creator?.name}</span>
        </div>
        <p className="mt-2 text-xs text-muted">{formatDate(artwork.created_at)}</p>
      </div>
    </Link>
  )
}
