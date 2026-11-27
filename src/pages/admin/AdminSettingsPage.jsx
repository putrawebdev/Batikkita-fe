import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { updatePassword, updateProfile } from '../../services/profileService'
import { getAdminSettings, removeAdminLogo, saveAdminLogo, saveAdminSettings } from '../../services/adminService'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

const BRAND_FIELDS = [
  ['site_name', 'Nama website', 'text'],
  ['site_tagline', 'Tagline', 'text'],
  ['site_description', 'Deskripsi website', 'textarea'],
  ['contact_email', 'Email kontak', 'email'],
  ['instagram_url', 'Instagram URL', 'url'],
  ['youtube_url', 'YouTube URL', 'url'],
  ['facebook_url', 'Facebook URL', 'url'],
  ['tiktok_url', 'TikTok URL', 'url'],
]

export default function AdminSettingsPage() {
  usePageTitle('Admin · Settings')
  const { user, setUser } = useAuth()
  const settingsContext = useSettings()
  const settings = useFetch((signal) => getAdminSettings(signal), [])
  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '' })
  const [password, setPassword] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [branding, setBranding] = useState({})
  const [busy, setBusy] = useState('')
  const [errors, setErrors] = useState({})
  const [alerts, setAlerts] = useState({})
  const [logoFile, setLogoFile] = useState(null)

  useEffect(() => {
    setProfile({ name: user?.name ?? '', email: user?.email ?? '' })
  }, [user?.name, user?.email])

  useEffect(() => {
    if (settings.data) setBranding(Object.fromEntries(BRAND_FIELDS.map(([key]) => [key, settings.data[key] ?? ''])))
  }, [settings.data])

  async function submitProfile(event) {
    event.preventDefault()
    setBusy('profile')
    setErrors({})
    setAlerts((current) => ({ ...current, profile: '' }))
    try {
      const updated = await updateProfile(profile)
      setUser(updated)
      setAlerts((current) => ({ ...current, profile: 'Profil admin berhasil diperbarui.' }))
    } catch (error) {
      setErrors(getFieldErrors(error))
      setAlerts((current) => ({ ...current, profile: getErrorMessage(error) }))
    } finally {
      setBusy('')
    }
  }

  async function submitPassword(event) {
    event.preventDefault()
    setBusy('password')
    setErrors({})
    setAlerts((current) => ({ ...current, password: '' }))
    try {
      const response = await updatePassword(password)
      setPassword({ current_password: '', password: '', password_confirmation: '' })
      setAlerts((current) => ({ ...current, password: response.message || 'Kata sandi berhasil diubah.' }))
    } catch (error) {
      setErrors(getFieldErrors(error))
      setAlerts((current) => ({ ...current, password: getErrorMessage(error) }))
    } finally {
      setBusy('')
    }
  }

  async function submitBranding(event) {
    event.preventDefault()
    setBusy('branding')
    setErrors({})
    setAlerts((current) => ({ ...current, branding: '' }))
    try {
      const updated = await saveAdminSettings(branding)
      settingsContext.updateSettings(updated)
      setBranding(Object.fromEntries(BRAND_FIELDS.map(([key]) => [key, updated[key] ?? ''])))
      setAlerts((current) => ({ ...current, branding: 'Pengaturan website berhasil disimpan.' }))
    } catch (error) {
      setErrors(getFieldErrors(error))
      setAlerts((current) => ({ ...current, branding: getErrorMessage(error) }))
    } finally {
      setBusy('')
    }
  }

  async function uploadLogo(event) {
    event.preventDefault()
    if (!logoFile) return
    setBusy('logo')
    setAlerts((current) => ({ ...current, logo: '' }))
    try {
      const updated = await saveAdminLogo(logoFile)
      settingsContext.updateSettings(updated)
      setLogoFile(null)
      settings.reload()
      setAlerts((current) => ({ ...current, logo: 'Logo website berhasil diperbarui.' }))
    } catch (error) {
      setAlerts((current) => ({ ...current, logo: getFieldErrors(error).logo || getErrorMessage(error) }))
    } finally {
      setBusy('')
    }
  }

  async function deleteLogo() {
    setBusy('logo')
    setAlerts((current) => ({ ...current, logo: '' }))
    try {
      const updated = await removeAdminLogo()
      settingsContext.updateSettings(updated)
      settings.reload()
      setAlerts((current) => ({ ...current, logo: 'Logo website berhasil dihapus.' }))
    } catch (error) {
      setAlerts((current) => ({ ...current, logo: getErrorMessage(error) }))
    } finally {
      setBusy('')
    }
  }

  const profileInput = (key, label, type, autoComplete) => (
    <div>
      <label htmlFor={`admin-${key}`} className="label">{label}</label>
      <input id={`admin-${key}`} type={type} autoComplete={autoComplete} value={profile[key]} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} className="field" />
      {errors[key] && <p className="mt-1 text-sm text-[#B03A2E]">{errors[key]}</p>}
    </div>
  )

  const passwordInput = (key, label, autoComplete) => (
    <div>
      <label htmlFor={`admin-${key}`} className="label">{label}</label>
      <input id={`admin-${key}`} type="password" autoComplete={autoComplete} value={password[key]} onChange={(event) => setPassword((current) => ({ ...current, [key]: event.target.value }))} className="field" />
      {errors[key] && <p className="mt-1 text-sm text-[#B03A2E]">{errors[key]}</p>}
    </div>
  )

  return (
    <div>
      <header className="mb-6">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-2 text-3xl font-bold">Settings</h1>
        <p className="mt-2 text-sm text-muted">Kelola profil admin, keamanan, dan identitas website.</p>
      </header>

      <div className="space-y-6">
        <section className="border border-line bg-warm p-5 sm:p-7">
          <div className="mb-5"><h2 className="text-xl font-semibold">Profil Admin</h2><p className="mt-1 text-sm text-muted">Informasi akun administrator yang sedang masuk.</p></div>
          {alerts.profile && <p role="status" className={`mb-4 border px-4 py-3 text-sm ${errors.name || errors.email ? 'border-[#B03A2E]/40 bg-[#B03A2E]/10 text-[#7A2219]' : 'border-java/30 bg-java/5 text-java'}`}>{alerts.profile}</p>}
          <form onSubmit={submitProfile} className="grid gap-4 md:grid-cols-2">
            {profileInput('name', 'Nama', 'text', 'name')}
            {profileInput('email', 'Email', 'email', 'email')}
            <div className="md:col-span-2"><button disabled={busy !== ''} className="btn-primary">{busy === 'profile' ? 'Menyimpan...' : 'Simpan profil'}</button></div>
          </form>
        </section>

        <section className="border border-line bg-warm p-5 sm:p-7">
          <div className="mb-5"><h2 className="text-xl font-semibold">Ubah Kata Sandi</h2><p className="mt-1 text-sm text-muted">Konfirmasi kata sandi saat ini untuk melanjutkan.</p></div>
          {alerts.password && <p role="status" className={`mb-4 border px-4 py-3 text-sm ${errors.password || errors.current_password ? 'border-[#B03A2E]/40 bg-[#B03A2E]/10 text-[#7A2219]' : 'border-java/30 bg-java/5 text-java'}`}>{alerts.password}</p>}
          <form onSubmit={submitPassword} className="grid gap-4 md:grid-cols-2">
            {passwordInput('current_password', 'Kata sandi saat ini', 'current-password')}
            {passwordInput('password', 'Kata sandi baru', 'new-password')}
            {passwordInput('password_confirmation', 'Konfirmasi kata sandi baru', 'new-password')}
            <div className="self-end"><button disabled={busy !== ''} className="btn-dark">{busy === 'password' ? 'Memproses...' : 'Ubah kata sandi'}</button></div>
          </form>
        </section>

        <section className="border border-line bg-warm p-5 sm:p-7">
          <div className="mb-5"><h2 className="text-xl font-semibold">Branding Website</h2><p className="mt-1 text-sm text-muted">Perubahan nama dan logo akan langsung terlihat di situs.</p></div>
          {settings.loading && <div role="status" className="space-y-3"><span className="sr-only">Memuat pengaturan</span><div className="h-10 animate-pulse bg-line/70" /><div className="h-24 animate-pulse bg-line/70" /></div>}
          {settings.error && <p role="alert" className="mb-4 text-sm text-[#B03A2E]">Pengaturan tidak dapat dimuat. <button type="button" onClick={settings.reload} className="font-semibold underline">Coba lagi</button></p>}
          {!settings.loading && !settings.error && <>
            {alerts.branding && <p role="status" className={`mb-4 border px-4 py-3 text-sm ${errors.site_name || errors.contact_email ? 'border-[#B03A2E]/40 bg-[#B03A2E]/10 text-[#7A2219]' : 'border-java/30 bg-java/5 text-java'}`}>{alerts.branding}</p>}
            <form onSubmit={submitBranding} className="grid gap-4 md:grid-cols-2">
              {BRAND_FIELDS.map(([key, label, type]) => <div key={key} className={type === 'textarea' ? 'md:col-span-2' : ''}>
                <label htmlFor={`branding-${key}`} className="label">{label}</label>
                {type === 'textarea'
                  ? <textarea id={`branding-${key}`} rows="4" value={branding[key] ?? ''} onChange={(event) => setBranding((current) => ({ ...current, [key]: event.target.value }))} className="field !h-auto py-3" />
                  : <input id={`branding-${key}`} type={type} value={branding[key] ?? ''} onChange={(event) => setBranding((current) => ({ ...current, [key]: event.target.value }))} className="field" />}
                {errors[key] && <p className="mt-1 text-sm text-[#B03A2E]">{errors[key]}</p>}
              </div>)}
              <div className="md:col-span-2"><button disabled={busy !== ''} className="btn-primary">{busy === 'branding' ? 'Menyimpan...' : 'Simpan branding'}</button></div>
            </form>

            <div className="mt-8 border-t border-line pt-6">
              <h3 className="font-semibold">Logo Website</h3>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                {settings.data?.logo_url && <img src={settings.data.logo_url} alt="Logo website" className="max-h-16 max-w-48 border border-line bg-cream p-2" />}
                <form onSubmit={uploadLogo} className="flex flex-wrap items-center gap-3">
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setLogoFile(event.target.files?.[0] || null)} className="field !min-h-11 max-w-xs !py-2" aria-label="Pilih logo website" />
                  <button disabled={busy !== '' || !logoFile} className="btn-outline !min-h-11 !px-4 !py-2">{busy === 'logo' ? 'Mengunggah...' : 'Unggah logo'}</button>
                </form>
                {settings.data?.logo_url && <button type="button" disabled={busy !== ''} onClick={deleteLogo} className="text-sm text-[#B03A2E] hover:underline">Hapus logo</button>}
              </div>
              <p className="mt-2 text-xs text-muted">PNG, JPG, atau WebP. Maksimal 2 MB.</p>
              {alerts.logo && <p role="status" className="mt-3 text-sm text-java">{alerts.logo}</p>}
            </div>
          </>}
        </section>
      </div>
    </div>
  )
}
