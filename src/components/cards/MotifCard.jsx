import { Link } from 'react-router-dom'
import ImageWithFallback from '../common/ImageWithFallback'

export default function MotifCard({ motif }) {
  return (
    <Link
      to={`/batik/${motif.slug}`}
      className="group block border border-line bg-warm transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <ImageWithFallback
          src={motif.image}
          alt={`Motif ${motif.name}`}
          label={motif.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg leading-snug sm:text-xl">{motif.name}</h3>
        <p className="mt-1 text-sm text-muted">{motif.region}</p>
        <span className="mt-3 inline-block bg-cream px-2.5 py-1 text-xs font-medium text-java">{motif.category}</span>
        <p className="mt-3 text-sm font-medium text-terracotta">
          Lihat detail{' '}
          <i className="fa-solid fa-arrow-right ml-1 text-xs transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </p>
      </div>
    </Link>
  )
}
