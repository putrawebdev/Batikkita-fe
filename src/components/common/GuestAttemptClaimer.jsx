import { useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { claimAttempt } from '../../services/quizService'
import { clearGuestAttempts, getGuestAttempts } from '../../utils/guestAttempts'

/** Tanpa tampilan. Setelah pengguna masuk, hasil quiz tamu ditautkan ke riwayat akunnya. */
export default function GuestAttemptClaimer() {
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return
    const pending = getGuestAttempts()
    if (!pending.length) return
    clearGuestAttempts()
    pending.forEach((uuid) => claimAttempt(uuid).catch(() => {}))
  }, [user])

  return null
}
