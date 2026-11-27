import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/** Pembatas rute. admin=true hanya untuk role admin. */
export default function ProtectedRoute({ admin = false }) {
  const { user, loading, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted" role="status">
        <i className="fa-solid fa-circle-notch fa-spin mr-3" aria-hidden="true" /> Memuat...
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (admin && !isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}
