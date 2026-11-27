import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

export default function LoginPage() {
  usePageTitle('Masuk')
  const { login, user, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState({})

  if (!loading && user) return <Navigate to="/" replace />

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setFields({})

    const clientErrors = {}
    if (!form.email.trim()) clientErrors.email = 'Email wajib diisi.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) clientErrors.email = 'Format email tidak valid.'
    if (!form.password) clientErrors.password = 'Password wajib diisi.'
    if (Object.keys(clientErrors).length) return setFields(clientErrors)

    setBusy(true)
    try {
      const u = await login(form)
      const from = location.state?.from
      navigate(from || (u.role === 'admin' ? '/admin' : '/'), { replace: true })
    } catch (err) {
      setFields(getFieldErrors(err))
      setError(getErrorMessage(err, 'Email atau password salah.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold sm:text-4xl">Masuk ke BatikKita</h1>
      <p className="mt-2 text-muted">Lanjutkan belajar, simpan karya, dan pantau progresmu.</p>

      {error && (
        <div role="alert" className="mt-6 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} aria-invalid={!!fields.email} aria-describedby={fields.email ? 'email-err' : undefined} className="field" placeholder="nama@email.com" />
          {fields.email && <p id="email-err" className="mt-1 text-sm text-[#B03A2E]">{fields.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={set('password')} aria-invalid={!!fields.password} aria-describedby={fields.password ? 'pw-err' : undefined} className="field pr-12" placeholder="Masukkan password" />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-muted hover:text-java">
              <i className={`fa-solid ${show ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true" />
            </button>
          </div>
          {fields.password && <p id="pw-err" className="mt-1 text-sm text-[#B03A2E]">{fields.password}</p>}
        </div>

        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={form.remember} onChange={set('remember')} className="h-4 w-4 accent-java" />
          Ingat saya
        </label>

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? (<><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Memproses...</>) : 'Masuk'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Belum punya akun? <Link to="/register" state={location.state} className="font-medium text-terracotta hover:underline">Daftar sekarang</Link>
      </p>
      <p className="mt-3 text-center text-sm"><Link to="/" className="text-muted hover:text-java">&larr; Kembali ke beranda</Link></p>
    </div>
  )
}
