import { useEffect, useState } from 'react'

/** Gambar dengan cadangan bermotif Kawung bila berkas belum ada atau gagal dimuat. */
export default function ImageWithFallback({ src, alt, label, className = '' }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [src])

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-center justify-center overflow-hidden bg-java text-sand ${className}`}
      >
        <span className="pattern-kawung absolute inset-0 opacity-30" aria-hidden="true" />
        <span className="relative px-3 text-center font-display text-lg">{label}</span>
      </div>
    )
  }

  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />
}
