import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import ColoringCanvas from '../../components/coloring/ColoringCanvas'
import ColorPalette from '../../components/coloring/ColorPalette'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import { useAuth } from '../../context/AuthContext'
import { useColorHistory } from '../../hooks/useColorHistory'
import { useFetch } from '../../hooks/useFetch'
import { usePageTitle } from '../../hooks/usePageTitle'
import { createArtwork, getArtwork, publishArtwork, unpublishArtwork, updateArtwork } from '../../services/artworkService'
import { getTemplate } from '../../services/coloringService'
import { canvasToBlob, canvasToDataUrl, downloadBlob, isHex, prepareSvg, safeFilename, snapshot, svgToCanvas } from '../../utils/svgTools'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'
import NotFoundPage from '../public/NotFoundPage'

const TOOLS = [
  { id: 'fill', label: 'Warnai', icon: 'fa-fill-drip' },
  { id: 'erase', label: 'Hapus warna', icon: 'fa-eraser' },
  { id: 'pan', label: 'Geser', icon: 'fa-hand' },
]

function IconButton({ icon, label, onClick, disabled, primary, dark, showLabel = true }) {
  const tone = primary
    ? 'bg-java text-warm hover:bg-terracotta border-java'
    : dark
      ? 'bg-sogan text-warm hover:bg-java border-sogan'
      : 'bg-warm text-java hover:border-java border-line'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${tone}`}
    >
      <i className={`fa-solid ${icon}`} aria-hidden="true" />
      {showLabel && <span className="hidden lg:inline">{label}</span>}
    </button>
  )
}

export default function ColoringWorkspacePage() {
  const { templateId } = useParams()
  const [search] = useSearchParams()
  const artworkParam = search.get('artwork')
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading: authLoading } = useAuth()

  const { data: template, loading, error, reload } = useFetch((signal) => getTemplate(templateId, signal), [templateId])
  usePageTitle(template?.name ? `Mewarnai ${template.name}` : 'Coloring Studio')

  const prepared = useMemo(() => (template?.svg ? prepareSvg(template.svg) : null), [template])
  const regionIds = useMemo(() => new Set(prepared?.regions.map((r) => r.id) ?? []), [prepared])
  const originalFill = useMemo(() => Object.fromEntries((prepared?.regions ?? []).map((r) => [r.id, r.fill])), [prepared])

  const history = useColorHistory()
  const { colors, paint, erase, undo, redo, reset, load, canUndo, canRedo } = history

  const canvasRef = useRef(null)
  const [tool, setTool] = useState('fill')
  const [color, setColor] = useState('#795039')
  const [scale, setScale] = useState(1)
  const [sheet, setSheet] = useState(false)

  const [artworkId, setArtworkId] = useState(null)
  const [isPublic, setIsPublic] = useState(false)
  const [title, setTitle] = useState('')
  const [ready, setReady] = useState(false)
  const [loadingArtwork, setLoadingArtwork] = useState(false)
  const saved = useRef(snapshot({}))

  const [modal, setModal] = useState(null) // 'back' | 'reset' | 'login' | 'save' | 'done'
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState('') // 'save' | 'download' | 'publish'
  const [toast, setToast] = useState('')

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(notify.timer)
    notify.timer = window.setTimeout(() => setToast(''), 3200)
  }, [])

  const dirty = ready && snapshot(colors) !== saved.current
  const painted = Object.keys(colors).length
  const draftKey = `bk-draft-${templateId}-${artworkParam || 'new'}`

  // Muat karya tersimpan (jika dibuka dari Karya Saya) atau draf terakhir
  const initKey = useRef(null)
  useEffect(() => {
    if (!template || !prepared || authLoading) return
    const key = `${template.id}:${artworkParam || ''}:${user?.id || 0}`
    if (initKey.current === key) return
    initKey.current = key

    const clean = (map) =>
      Object.fromEntries(Object.entries(map || {}).filter(([id, hex]) => regionIds.has(id) && isHex(hex)))

    const fromDraft = () => {
      try {
        const raw = sessionStorage.getItem(draftKey)
        const map = raw ? clean(JSON.parse(raw)) : {}
        load(map)
        saved.current = snapshot({})
      } catch {
        load({})
      }
      setReady(true)
    }

    setTitle(template.name)

    if (artworkParam && user) {
      setLoadingArtwork(true)
      getArtwork(artworkParam)
        .then((art) => {
          if (initKey.current !== key) return
          const map = clean(art.coloring_data)
          load(map)
          saved.current = snapshot(map)
          setArtworkId(art.id)
          setIsPublic(!!art.is_public)
          setTitle(art.title)
          setReady(true)
        })
        .catch(() => {
          notify('Karya tidak ditemukan. Memulai dari awal.')
          fromDraft()
        })
        .finally(() => setLoadingArtwork(false))
    } else {
      fromDraft()
    }
  }, [template, prepared, authLoading, user, artworkParam, regionIds, draftKey, load, notify])

  // Simpan draf otomatis di tab ini supaya tidak hilang saat halaman dimuat ulang atau pindah ke halaman masuk
  useEffect(() => {
    if (!ready) return
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(colors))
    } catch {
      /* penyimpanan penuh atau dinonaktifkan */
    }
  }, [colors, ready, draftKey])

  // Peringatan sebelum menutup tab bila ada perubahan belum tersimpan
  useEffect(() => {
    if (!dirty) return
    const onBefore = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBefore)
    return () => window.removeEventListener('beforeunload', onBefore)
  }, [dirty])

  // Pintasan papan ketik
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || modal) return
      const mod = e.ctrlKey || e.metaKey
      if (!mod) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo, modal])

  const onPaint = useCallback(
    (id) => {
      if (tool === 'erase') return erase(id)
      const next = color.toUpperCase()
      const current = (colors[id] ?? originalFill[id] ?? '').toUpperCase()
      if (current !== next) paint(id, next)
    },
    [tool, color, colors, originalFill, paint, erase],
  )

  const backTo = '/coloring-studio'
  const goBack = () => (dirty ? setModal('back') : navigate(backTo))

  async function onDownload() {
    const svg = canvasRef.current?.getSvg()
    if (!svg) return
    setBusy('download')
    try {
      const canvas = await svgToCanvas(svg, 1600)
      downloadBlob(await canvasToBlob(canvas), `${safeFilename(title || template.name)}.png`)
      notify('Gambar berhasil diunduh.')
    } catch (err) {
      notify(err.message || 'Gagal mengunduh gambar.')
    } finally {
      setBusy('')
    }
  }

  function onSaveClick() {
    if (!user) return setModal('login')
    if (!painted) return notify('Warnai minimal satu area sebelum menyimpan.')
    setSaveError('')
    setModal('save')
  }

  async function onSave(e) {
    e.preventDefault()
    const name = title.trim()
    if (!name) return setSaveError('Judul karya wajib diisi.')

    const svg = canvasRef.current?.getSvg()
    setBusy('save')
    setSaveError('')
    try {
      const image = canvasToDataUrl(await svgToCanvas(svg, 1200))
      const payload = { title: name, template_id: template.id, coloring_data: colors, image }
      const art = artworkId ? await updateArtwork(artworkId, payload) : await createArtwork(payload)

      saved.current = snapshot(colors)
      setIsPublic(!!art.is_public)

      if (!artworkId) {
        // pindah ke alamat karya agar simpan berikutnya memperbarui karya yang sama
        try { sessionStorage.removeItem(`bk-draft-${templateId}-new`) } catch { /* abaikan */ }
        initKey.current = `${template.id}:${art.id}:${user.id}`
        setArtworkId(art.id)
        navigate(`/coloring-studio/${templateId}?artwork=${art.id}`, { replace: true })
      }
      setModal('done')
    } catch (err) {
      const fields = getFieldErrors(err)
      setSaveError(fields.image || fields.title || fields.coloring_data || getErrorMessage(err, 'Karya gagal disimpan.'))
    } finally {
      setBusy('')
    }
  }

  async function togglePublish() {
    setBusy('publish')
    try {
      const art = isPublic ? await unpublishArtwork(artworkId) : await publishArtwork(artworkId)
      setIsPublic(!!art.is_public)
      notify(art.is_public ? 'Karya dipublikasikan ke galeri.' : 'Karya kembali privat.')
    } catch (err) {
      notify(getErrorMessage(err, 'Gagal mengubah status karya.'))
    } finally {
      setBusy('')
    }
  }

  // ---------- status memuat / error ----------
  if (error?.response?.status === 404) {
    return <NotFoundPage title="Template tidak ditemukan" text="Template ini tidak tersedia atau belum dipublikasikan." />
  }
  if (error) {
    return (
      <div className="container-page flex h-full items-center justify-center">
        <EmptyState
          title="Template belum dapat dimuat"
          text="Periksa koneksi atau pastikan server backend berjalan."
          action={<div className="flex gap-3"><button type="button" onClick={reload} className="btn-primary">Coba lagi</button><Link to={backTo} className="btn-outline">Kembali</Link></div>}
        />
      </div>
    )
  }
  if (loading || !template) {
    return (
      <div className="flex h-full items-center justify-center text-muted" role="status">
        <i className="fa-solid fa-circle-notch fa-spin mr-3" aria-hidden="true" /> Memuat template...
      </div>
    )
  }
  if (!prepared || prepared.regions.length === 0) {
    return (
      <div className="container-page flex h-full items-center justify-center">
        <EmptyState title="Template tidak dapat dipakai" text="File motif tidak valid atau tidak memiliki area yang dapat diwarnai." action={<Link to={backTo} className="btn-outline">Kembali</Link>} />
      </div>
    )
  }

  const zoomLabel = `${Math.round(scale * 100)}%`

  const toolButtons = (extra = '') =>
    TOOLS.map((t) => (
      <button
        key={t.id}
        type="button"
        onClick={() => setTool(t.id)}
        aria-pressed={tool === t.id}
        className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 border px-3 text-sm font-medium transition-colors ${extra} ${
          tool === t.id ? 'border-java bg-java text-warm' : 'border-line bg-warm text-java hover:border-java'
        }`}
      >
        <i className={`fa-solid ${t.icon}`} aria-hidden="true" /> <span>{t.label}</span>
      </button>
    ))

  const zoomControls = (
    <div className="flex items-center gap-2">
      <IconButton icon="fa-magnifying-glass-minus" label="Perkecil" onClick={() => canvasRef.current?.zoomOut()} showLabel={false} />
      <span className="min-w-[52px] text-center text-sm font-medium tabular-nums" aria-live="polite">{zoomLabel}</span>
      <IconButton icon="fa-magnifying-glass-plus" label="Perbesar" onClick={() => canvasRef.current?.zoomIn()} showLabel={false} />
      <IconButton icon="fa-expand" label="Pas ke layar" onClick={() => canvasRef.current?.fit()} showLabel={false} />
    </div>
  )

  return (
    <div className="flex h-full flex-col">
      {/* BAR ATAS */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-warm px-3 py-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <button type="button" onClick={goBack} aria-label="Kembali ke daftar template" className="inline-flex min-h-[44px] items-center gap-2 px-2 text-sm font-medium text-java hover:text-terracotta">
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
          <span className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
          <h1 className="truncate font-display text-lg font-semibold sm:text-xl">{template.name}</h1>
          {dirty && <span className="hidden whitespace-nowrap text-xs text-muted md:inline">Belum disimpan</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <IconButton icon="fa-rotate-left" label="Undo" onClick={undo} disabled={!canUndo} />
          <IconButton icon="fa-rotate-right" label="Redo" onClick={redo} disabled={!canRedo} />
          <IconButton icon="fa-trash-can" label="Reset" onClick={() => setModal('reset')} disabled={!painted} />
          <IconButton icon="fa-floppy-disk" label="Simpan" onClick={onSaveClick} primary />
          <IconButton icon={busy === 'download' ? 'fa-circle-notch fa-spin' : 'fa-download'} label="Unduh PNG" onClick={onDownload} disabled={busy === 'download'} dark />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* PANEL KIRI (desktop) */}
        <aside className="hidden w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-warm p-5 lg:flex" aria-label="Alat">
          <section>
            <h2 className="mb-3 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Pilih warna</h2>
            <ColorPalette value={color} onChange={(c) => { setColor(c); if (tool !== 'fill') setTool('fill') }} />
          </section>
          <section>
            <h2 className="mb-3 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Alat</h2>
            <div className="flex flex-col gap-2">{toolButtons()}</div>
          </section>
          <section>
            <h2 className="mb-3 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Zoom</h2>
            {zoomControls}
          </section>
        </aside>

        {/* KANVAS */}
        <main className="relative min-w-0 flex-1 bg-cream">
          <ColoringCanvas
            ref={canvasRef}
            markup={prepared.markup}
            regions={prepared.regions}
            colors={colors}
            tool={tool}
            onPaint={onPaint}
            onScale={setScale}
            label={`Kanvas motif ${template.name}. Ketuk area untuk mewarnai.`}
          />
          {loadingArtwork && (
            <div className="absolute inset-0 flex items-center justify-center bg-cream/80 text-muted" role="status">
              <i className="fa-solid fa-circle-notch fa-spin mr-3" aria-hidden="true" /> Membuka karya...
            </div>
          )}
          {painted === 0 && !loadingArtwork && (
            <p className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 border border-line bg-warm/95 px-4 py-2 text-center text-sm text-muted shadow-sm">
              Pilih warna, lalu ketuk area motif untuk mewarnai.
            </p>
          )}
        </main>

        {/* PANEL KANAN (layar lebar) */}
        <aside className="hidden w-72 shrink-0 flex-col gap-5 overflow-y-auto border-l border-line bg-warm p-5 xl:flex" aria-label="Informasi">
          <section>
            <h2 className="mb-2 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Template</h2>
            <p className="font-display text-xl font-semibold text-sogan">{template.name}</p>
            {template.description && <p className="mt-2 text-sm leading-relaxed">{template.description}</p>}
            {template.motif && (
              <Link to={`/batik/${template.motif.slug}`} className="mt-3 inline-block text-sm font-medium text-terracotta hover:underline">
                Pelajari {template.motif.name} <i className="fa-solid fa-arrow-right ml-1 text-xs" aria-hidden="true" />
              </Link>
            )}
          </section>
          <section>
            <h2 className="mb-2 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Warna terpilih</h2>
            <div className="flex items-center gap-3">
              <span className="h-9 w-9 border border-line" style={{ backgroundColor: color }} aria-hidden="true" />
              <span className="font-mono text-sm">{color.toUpperCase()}</span>
            </div>
          </section>
          <section>
            <h2 className="mb-2 !font-sans text-xs font-semibold uppercase tracking-[0.14em] !text-muted">Progres</h2>
            <p className="text-sm">{painted} dari {prepared.regions.length} area diwarnai</p>
            <div className="mt-2 h-2 bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={prepared.regions.length} aria-valuenow={painted} aria-label="Area yang sudah diwarnai">
              <div className="h-2 bg-java transition-all" style={{ width: `${(painted / prepared.regions.length) * 100}%` }} />
            </div>
          </section>
          <section className="border-t border-line pt-4 text-sm text-muted">
            <p><kbd className="border border-line bg-cream px-1.5">Ctrl</kbd> + <kbd className="border border-line bg-cream px-1.5">Z</kbd> undo, <kbd className="border border-line bg-cream px-1.5">Ctrl</kbd> + <kbd className="border border-line bg-cream px-1.5">Y</kbd> redo.</p>
            <p className="mt-2">Geser kanvas dengan menyeret, zoom dengan roda mouse atau cubit.</p>
          </section>
        </aside>
      </div>

      {/* BAR BAWAH (ponsel & tablet) */}
      <div className="shrink-0 border-t border-line bg-warm px-3 py-2 lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-label={`Pilih warna, saat ini ${color.toUpperCase()}`}
            className="flex min-h-[44px] items-center gap-2 border border-line bg-warm px-3 text-sm font-medium text-java"
          >
            <span className="h-6 w-6 border border-line" style={{ backgroundColor: color }} aria-hidden="true" /> Warna
          </button>
          <div className="flex flex-1 gap-1.5">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                aria-pressed={tool === t.id}
                aria-label={t.label}
                title={t.label}
                className={`flex min-h-[44px] flex-1 items-center justify-center border text-base ${tool === t.id ? 'border-java bg-java text-warm' : 'border-line bg-warm text-java'}`}
              >
                <i className={`fa-solid ${t.icon}`} aria-hidden="true" />
              </button>
            ))}
          </div>
          <IconButton icon="fa-magnifying-glass-minus" label="Perkecil" onClick={() => canvasRef.current?.zoomOut()} showLabel={false} />
          <IconButton icon="fa-magnifying-glass-plus" label="Perbesar" onClick={() => canvasRef.current?.zoomIn()} showLabel={false} />
          <IconButton icon="fa-expand" label="Pas ke layar" onClick={() => canvasRef.current?.fit()} showLabel={false} />
        </div>
      </div>

      {/* LEMBAR PALET (ponsel) */}
      <AnimatePresence>
        {sheet && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-sogan/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div
              role="dialog"
              aria-label="Palet warna"
              className="fixed inset-x-0 bottom-0 z-[61] border-t border-line bg-warm p-5 pb-8 lg:hidden"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl">Pilih warna</h2>
                <button type="button" onClick={() => setSheet(false)} aria-label="Tutup palet" className="flex h-11 w-11 items-center justify-center text-sogan">
                  <i className="fa-solid fa-xmark text-xl" aria-hidden="true" />
                </button>
              </div>
              <ColorPalette value={color} onChange={(c) => { setColor(c); setTool('fill'); }} columns="grid-cols-7" />
              <button type="button" onClick={() => setSheet(false)} className="btn-primary mt-5 w-full">Selesai</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* KABAR SINGKAT */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex justify-center px-4 lg:bottom-8">
        <AnimatePresence>
          {toast && (
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-sogan px-5 py-3 text-sm text-warm shadow-lg">
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* DIALOG */}
      <Modal open={modal === 'back'} onClose={() => setModal(null)} title="Keluar tanpa menyimpan?">
        <p className="mt-3 text-sm leading-relaxed">Warna yang kamu pilih belum disimpan. Jika keluar sekarang, perubahan terakhir mungkin hilang.</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => navigate(backTo)} className="btn-outline">Keluar</button>
          <button type="button" data-autofocus onClick={() => setModal(null)} className="btn-primary">Lanjut mewarnai</button>
        </div>
      </Modal>

      <Modal open={modal === 'reset'} onClose={() => setModal(null)} title="Kembalikan semua warna?">
        <p className="mt-3 text-sm leading-relaxed">Semua area akan kembali ke warna awal. Kamu masih bisa membatalkannya dengan Undo.</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setModal(null)} className="btn-outline">Batal</button>
          <button type="button" data-autofocus onClick={() => { reset(); setModal(null) }} className="btn-primary">Reset</button>
        </div>
      </Modal>

      <Modal open={modal === 'login'} onClose={() => setModal(null)} title="Masuk untuk menyimpan karya">
        <p className="mt-3 text-sm leading-relaxed">
          Karyamu tidak akan hilang. Setelah masuk atau mendaftar, kamu akan kembali ke sini dengan warna yang sama.
          Kamu juga tetap bisa mengunduh gambar tanpa akun.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Link to="/register" state={{ from: location.pathname + location.search }} className="btn-outline">Daftar</Link>
          <Link to="/login" state={{ from: location.pathname + location.search }} data-autofocus className="btn-primary">Masuk</Link>
        </div>
        <button type="button" onClick={() => { setModal(null); onDownload() }} className="mt-4 w-full text-center text-sm font-medium text-terracotta hover:underline">
          Unduh saja sebagai PNG
        </button>
      </Modal>

      <Modal open={modal === 'save'} onClose={() => !busy && setModal(null)} title={artworkId ? 'Perbarui karya' : 'Simpan karya'}>
        <form onSubmit={onSave} noValidate className="mt-4">
          <label htmlFor="judul-karya" className="label">Judul karya</label>
          <input id="judul-karya" data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} className="field" aria-invalid={!!saveError} aria-describedby={saveError ? 'save-err' : undefined} />
          {saveError && <p id="save-err" role="alert" className="mt-2 text-sm text-[#B03A2E]">{saveError}</p>}
          <p className="mt-3 text-sm text-muted">Karya disimpan sebagai privat. Kamu yang memutuskan kapan menampilkannya di galeri.</p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setModal(null)} disabled={!!busy} className="btn-outline">Batal</button>
            <button type="submit" disabled={!!busy} className="btn-primary">
              {busy === 'save' ? (<><i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" /> Menyimpan...</>) : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={modal === 'done'} onClose={() => setModal(null)} title="Karya tersimpan">
        <p className="mt-3 text-sm leading-relaxed">
          &ldquo;{title}&rdquo; sudah tersimpan di akunmu. {isPublic ? 'Karya ini tampil di galeri.' : 'Saat ini karya ini bersifat privat.'}
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={togglePublish} disabled={busy === 'publish'} className={isPublic ? 'btn-outline' : 'btn-primary'}>
            {busy === 'publish' ? 'Memproses...' : isPublic ? 'Tarik dari galeri' : 'Publikasikan ke galeri'}
          </button>
          <Link to="/my-artwork" className="btn-outline">Lihat Karya Saya</Link>
          <button type="button" data-autofocus onClick={() => setModal(null)} className="py-2 text-sm font-medium text-terracotta hover:underline">Lanjut mewarnai</button>
        </div>
      </Modal>
    </div>
  )
}
