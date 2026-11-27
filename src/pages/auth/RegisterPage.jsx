import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

function validate(f) {
  const e = {}
  if (!f.name.trim()) e.name = 'Nama wajib diisi.'
  if (!f.email.trim()) e.email = 'Email wajib diisi.'
  else if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Format email tidak valid.'
  if (f.password.length < 8) e.password = 'Password minimal 8 karakter.'
  else if (!/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = 'Password harus memuat huruf dan angka.'
  if (f.password_confirmation !== f.password) e.password_confirmation = 'Konfirmasi password tidak cocok.'
  return e
}

export default function RegisterPage() {
  usePageTitle('Daftar')
  const { register, user, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [fields, setFields] = useState({})

  if (!loading && user) return <Navigate to="/" replace />

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    const clientErrors = validate(form)
    setFields(clientErrors)
    if (Object.keys(clientErrors).length) return

    setBusy(true)
    try {
      await register(form)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      const serverFields = getFieldErrors(err)
      setFields(serverFields)
      setError(Object.keys(serverFields).length ? 'Periksa kembali isian yang ditandai.' : getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const input = (id, label, type = 'text', props = {}) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} type={type} value={form[id]} onChange={set(id)} aria-invalid={!!fields[id]} aria-describedby={fields[id] ? `${id}-err` : undefined} className="field" {...props} />
      {fields[id] && <p id={`${id}-err`} className="mt-1 text-sm text-[#B03A2E]">{fields[id]}</p>}
    </div>
  )

  return (
    <div>
      <h1 className="text-3xl font-bold sm:text-4xl">Daftar Akun</h1>
      <p className="mt-2 text-muted">Bergabung untuk menyimpan karya dan melacak progres belajarmu.</p>

      {error && (
        <div role="alert" className="mt-6 border border-[#B03A2E]/40 bg-[#B03A2E]/10 px-4 py-3 text-sm text-[#7A2219]">{error}</div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {input('name', 'Nama lengkap', 'text', { autoComplete: 'name', placeholder: 'Nama kamu' })}
        {input('email', 'Email', 'email', { autoComplete: 'email', placeholder: 'nama@email.com' })}
        {input('password', 'Password', show ? 'text' : 'password', { autoComplete: 'new-password', placeholder: 'Minimal 8 karakter, huruf dan angka' })}
        {input('password_confirmation', 'Konfirmasi password', show ? 'text' : 'password', { autoComplete: 'new-password', placeholder: 'Ulangi password' })}

        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4 accent-java" />
          Tampilkan password
        </label>

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? (<><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Memproses...</>) : 'Daftar'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Sudah punya akun? <Link to="/login" state={location.state} className="font-medium text-terracotta hover:underline">Masuk</Link>
      </p>
    </div>
  )
}
