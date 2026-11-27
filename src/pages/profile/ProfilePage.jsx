import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ImageWithFallback from '../../components/common/ImageWithFallback'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { removeProfilePhoto, updatePassword, updateProfile, updateProfilePhoto } from '../../services/profileService'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

const PROFILE_LINKS = [
  { to: '/my-artwork', icon: 'fa-image', label: 'Karya Saya', text: 'Lihat karya batik yang kamu simpan.' },
  { to: '/quiz-history', icon: 'fa-clock-rotate-left', label: 'Riwayat Quiz', text: 'Tinjau hasil kuis yang pernah kamu ikuti.' },
  { to: '/learning-progress', icon: 'fa-chart-line', label: 'Progres Belajar', text: 'Lanjutkan perjalanan belajar batikmu.' },
]

export default function ProfilePage() {
  usePageTitle('Profil Saya')
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '' })
  const [password, setPassword] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [profileErrors, setProfileErrors] = useState({})
  const [passwordErrors, setPasswordErrors] = useState({})
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [photoMessage, setPhotoMessage] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    setForm({ name: user?.name ?? '', email: user?.email ?? '' })
  }, [user?.name, user?.email])

  function setProfileField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
    setProfileErrors((current) => ({ ...current, [key]: undefined }))
    setProfileMessage('')
  }

  function setPasswordField(key, value) {
    setPassword((current) => ({ ...current, [key]: value }))
    setPasswordErrors((current) => ({ ...current, [key]: undefined }))
    setPasswordMessage('')
  }

  async function saveProfile(event) {
    event.preventDefault()
    setBusy('profile')
    setProfileError('')
    setProfileMessage('')
    setProfileErrors({})
    try {
      const updated = await updateProfile(form)
      setUser(updated)
      setProfileMessage('Profil berhasil diperbarui.')
    } catch (error) {
      const fields = getFieldErrors(error)
      setProfileErrors(fields)
      setProfileError(Object.keys(fields).length ? 'Periksa kembali isian yang ditandai.' : getErrorMessage(error))
    } finally {
      setBusy('')
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setBusy('password')
    setPasswordError('')
    setPasswordMessage('')
    setPasswordErrors({})
    try {
      const response = await updatePassword(password)
      setPassword({ current_password: '', password: '', password_confirmation: '' })
      setPasswordMessage(response.message || 'Kata sandi berhasil diubah.')
    } catch (error) {
      const fields = getFieldErrors(error)
      setPasswordErrors(fields)
      setPasswordError(Object.keys(fields).length ? 'Periksa kembali isian yang ditandai.' : getErrorMessage(error))
    } finally {
      setBusy('')
    }
  }

  async function changePhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPhotoError('')
    setPhotoMessage('')
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 2 MB.')
      return
    }

    setBusy('photo')
    try {
      setUser(await updateProfilePhoto(file))
      setPhotoMessage('Foto profil berhasil diperbarui.')
    } catch (error) {
      setPhotoError(getFieldErrors(error).photo || getErrorMessage(error, 'Foto tidak dapat diunggah. Gunakan JPG, PNG, atau WebP (maks. 2 MB).'))
    } finally {
      setBusy('')
    }
  }

  async function deletePhoto() {
    setBusy('photo')
    setPhotoError('')
    setPhotoMessage('')
    try {
      setUser(await removeProfilePhoto())
      setPhotoMessage('Foto profil berhasil dihapus.')
    } catch (error) {
      setPhotoError(getErrorMessage(error))
    } finally {
      setBusy('')
    }
  }

  const input = (id, label, type, value, onChange, error, autoComplete) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field"
      />
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-[#B03A2E]">{error}</p>}
    </div>
  )

  return (
    <div className="container-page py-10 lg:py-14">
      <header className="mb-8">
        <p className="eyebrow">Akun Saya</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-5xl">Profil Saya</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted">Kelola informasi akun dan preferensi keamananmu di BatikKita.</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          <section className="border border-line bg-warm p-6 text-center">
            <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-cream">
              <ImageWithFallback
                src={user?.profile_image}
                alt={`Foto profil ${user?.name || 'pengguna'}`}
                label={user?.name?.charAt(0)?.toUpperCase() || 'BK'}
                className="h-full w-full object-cover"
              />
            </div>
            <h2 className="mt-4 text-2xl font-semibold">{user?.name}</h2>
            <p className="mt-1 break-all text-sm text-muted">{user?.email}</p>
            <span className="mt-4 inline-flex items-center gap-2 border border-line bg-cream px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-java">
              <i className="fa-solid fa-user" aria-hidden="true" />
              {user?.role === 'admin' ? 'Administrator' : 'Anggota'}
            </span>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <label className={`btn-outline !min-h-[40px] !px-3 !py-2 !text-sm ${busy === 'photo' ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}>
                <i className={`fa-solid ${busy === 'photo' ? 'fa-circle-notch fa-spin' : 'fa-camera'}`} aria-hidden="true" />
                Ganti foto
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto} className="sr-only" disabled={busy === 'photo'} />
              </label>
              {user?.profile_image && (
                <button type="button" onClick={deletePhoto} disabled={busy === 'photo'} className="btn !min-h-[40px] !px-3 !py-2 !text-sm text-terracotta hover:bg-cream">
                  Hapus foto
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-muted">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
            {(photoError || photoMessage) && (
              <p className={`mt-3 text-sm ${photoError ? 'text-[#B03A2E]' : 'text-java'}`} role={photoError ? 'alert' : 'status'}>
                {photoError || photoMessage}
              </p>
            )}
          </section>

          <nav className="border border-line bg-warm p-5" aria-label="Halaman akun">
            <p className="eyebrow">Aktivitas</p>
            <div className="mt-3 divide-y divide-line">
              {PROFILE_LINKS.map((item) => (
                <Link key={item.to} to={item.to} className="group flex gap-3 py-4 first:pt-2 last:pb-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-terracotta transition-colors group-hover:bg-java group-hover:text-warm">
                    <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-medium text-sogan">{item.label}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{item.text}</span>
                  </span>
                </Link>
              ))}
            </div>
          </nav>
        </aside>

        <div className="space-y-6">
          <section className="border border-line bg-warm p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-cream text-terracotta">
                <i className="fa-solid fa-address-card" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold">Informasi Akun</h2>
                <p className="mt-1 text-sm text-muted">Pastikan nama dan emailmu selalu terbaru.</p>
              </div>
            </div>
            {profileError && <p role="alert" className="mt-5 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{profileError}</p>}
            {profileMessage && <p role="status" className="mt-5 border border-java/30 bg-java/5 px-4 py-3 text-sm text-java">{profileMessage}</p>}
            <form onSubmit={saveProfile} noValidate className="mt-6 space-y-5">
              {input('profile-name', 'Nama lengkap', 'text', form.name, (value) => setProfileField('name', value), profileErrors.name, 'name')}
              {input('profile-email', 'Alamat email', 'email', form.email, (value) => setProfileField('email', value), profileErrors.email, 'email')}
              <div className="pt-1">
                <button type="submit" disabled={busy !== ''} className="btn-primary">
                  {busy === 'profile' ? <><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Menyimpan...</> : 'Simpan perubahan'}
                </button>
              </div>
            </form>
          </section>

          <section className="border border-line bg-warm p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-cream text-terracotta">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl font-semibold">Keamanan</h2>
                <p className="mt-1 text-sm text-muted">Gunakan kata sandi yang kuat dan tidak mudah ditebak.</p>
              </div>
            </div>
            {passwordError && <p role="alert" className="mt-5 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{passwordError}</p>}
            {passwordMessage && <p role="status" className="mt-5 border border-java/30 bg-java/5 px-4 py-3 text-sm text-java">{passwordMessage}</p>}
            <form onSubmit={savePassword} noValidate className="mt-6 space-y-5">
              {input('current-password', 'Kata sandi saat ini', 'password', password.current_password, (value) => setPasswordField('current_password', value), passwordErrors.current_password, 'current-password')}
              {input('new-password', 'Kata sandi baru', 'password', password.password, (value) => setPasswordField('password', value), passwordErrors.password, 'new-password')}
              {input('confirm-password', 'Konfirmasi kata sandi baru', 'password', password.password_confirmation, (value) => setPasswordField('password_confirmation', value), passwordErrors.password_confirmation, 'new-password')}
              <div className="pt-1">
                <button type="submit" disabled={busy !== ''} className="btn-dark">
                  {busy === 'password' ? <><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Memproses...</> : 'Ubah kata sandi'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
