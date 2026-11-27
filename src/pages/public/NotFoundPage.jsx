import { Link } from 'react-router-dom'
import EmptyState from '../../components/common/EmptyState'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function NotFoundPage({ title = 'Halaman tidak ditemukan', text = 'Alamat yang kamu tuju tidak tersedia atau sudah dipindahkan.' }) {
  usePageTitle('Tidak ditemukan')
  return (
    <div className="container-page">
      <EmptyState title={title} text={text} action={<Link to="/" className="btn-primary">Kembali ke Beranda</Link>} />
    </div>
  )
}
