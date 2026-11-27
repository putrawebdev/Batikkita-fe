import { Outlet } from 'react-router-dom'

/** Layar penuh tanpa navbar dan footer untuk area kerja Coloring Studio. */
export default function StudioLayout() {
  return (
    <div className="h-dvh overflow-hidden bg-cream">
      <Outlet />
    </div>
  )
}
