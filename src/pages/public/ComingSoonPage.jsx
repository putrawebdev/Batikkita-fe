import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import { usePageTitle } from '../../hooks/usePageTitle'

/** Penampung untuk halaman yang dibangun pada tahap berikutnya. */
export default function ComingSoonPage({ title, text }) {
  usePageTitle(title)
  return (
    <div className="container-page">
      <EmptyState
        title={title}
        text={text || 'Halaman ini sedang disiapkan dan akan hadir pada tahap pengembangan berikutnya.'}
        action={<Link to="/" className="btn-outline">Kembali ke Beranda</Link>}
      />
    </div>
  )
}
