import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import GuestAttemptClaimer from './components/common/GuestAttemptClaimer'
import { router } from './app/router'

export default function App() {
  return (
    // reducedMotion="user": animasi dikurangi otomatis bagi pengguna yang memintanya di sistem
    <MotionConfig reducedMotion="user">
      <SettingsProvider>
        <AuthProvider>
          <GuestAttemptClaimer />
          <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center text-muted" role="status"><i className="fa-solid fa-circle-notch fa-spin mr-3" aria-hidden="true" /> Memuat halaman...</div>}>
            <RouterProvider router={router} />
          </Suspense>
        </AuthProvider>
      </SettingsProvider>
    </MotionConfig>
  )
}
