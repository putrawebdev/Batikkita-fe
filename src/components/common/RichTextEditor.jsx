import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import DOMPurify from 'dompurify'

const tools = [
  { command: 'bold', label: 'Tebal', icon: 'fa-bold' },
  { command: 'italic', label: 'Miring', icon: 'fa-italic' },
  { command: 'underline', label: 'Garis bawah', icon: 'fa-underline' },
  { command: 'formatBlock', value: 'h2', label: 'Judul 2', text: 'H2' },
  { command: 'formatBlock', value: 'h3', label: 'Judul 3', text: 'H3' },
  { command: 'insertUnorderedList', label: 'Daftar poin', icon: 'fa-list-ul' },
  { command: 'insertOrderedList', label: 'Daftar bernomor', icon: 'fa-list-ol' },
  { command: 'formatBlock', value: 'blockquote', label: 'Kutipan', icon: 'fa-quote-left' },
]

const RichTextEditor = forwardRef(function RichTextEditor({ id, value, onChange }, ref) {
  const editorRef = useRef(null)
  const savedRangeRef = useRef(null)
  const lastValueRef = useRef(value ?? '')
  const initializedRef = useRef(false)

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return

    if (!initializedRef.current || value !== lastValueRef.current) {
      const clean = DOMPurify.sanitize(value || '')
      if (editor.innerHTML !== clean) editor.innerHTML = clean
      lastValueRef.current = value || ''
      initializedRef.current = true
    }
  }, [value])

  function saveSelection() {
    const editor = editorRef.current
    const selection = window.getSelection()
    if (editor && selection?.rangeCount && editor.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange()
    }
  }

  function restoreSelection() {
    const editor = editorRef.current
    if (!editor) return

    editor.focus()
    const selection = window.getSelection()
    if (!selection) return

    const range = savedRangeRef.current
    if (range && editor.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges()
      selection.addRange(range)
      return
    }

    const end = document.createRange()
    end.selectNodeContents(editor)
    end.collapse(false)
    selection.removeAllRanges()
    selection.addRange(end)
  }

  function syncValue() {
    const html = editorRef.current?.innerHTML ?? ''
    lastValueRef.current = html
    onChange(html)
    saveSelection()
  }

  function runCommand(command, valueToApply) {
    restoreSelection()
    document.execCommand(command, false, valueToApply)
    syncValue()
  }

  function handlePaste(event) {
    event.preventDefault()
    const pastedHtml = event.clipboardData.getData('text/html')
    const pastedText = event.clipboardData.getData('text/plain')
    const safeHtml = pastedHtml
      ? DOMPurify.sanitize(pastedHtml)
      : DOMPurify.sanitize(pastedText.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]).replace(/\r?\n/g, '<br>'))

    restoreSelection()
    document.execCommand('insertHTML', false, safeHtml)
    syncValue()
  }

  useImperativeHandle(ref, () => ({
    insertImage(url) {
      const escapedUrl = String(url).replace(/[&"]/g, (char) => (char === '&' ? '&amp;' : '&quot;'))
      const imageHtml = DOMPurify.sanitize(`<p><img src="${escapedUrl}" alt=""></p>`)
      restoreSelection()
      document.execCommand('insertHTML', false, imageHtml)
      syncValue()
    },
  }), [onChange])

  function addLink() {
    const url = window.prompt('Masukkan alamat tautan (URL)')
    if (url) runCommand('createLink', url)
  }

  return (
    <div className="overflow-hidden border border-line bg-warm">
      <div role="toolbar" aria-label="Format isi materi" className="flex flex-wrap gap-1 border-b border-line p-2">
        {tools.map(({ command, value: commandValue, label, icon, text }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            onMouseDown={saveSelection}
            onClick={() => runCommand(command, commandValue)}
            className="min-h-9 min-w-9 border border-line bg-white px-2 text-sm text-sogan hover:bg-cream focus:outline-none focus:ring-2 focus:ring-java"
          >
            {text || <i className={`fa-solid ${icon}`} aria-hidden="true" />}
          </button>
        ))}
        <button
          type="button"
          title="Tambah tautan"
          aria-label="Tambah tautan"
          onMouseDown={saveSelection}
          onClick={addLink}
          className="min-h-9 min-w-9 border border-line bg-white px-2 text-sm text-sogan hover:bg-cream focus:outline-none focus:ring-2 focus:ring-java"
        >
          <i className="fa-solid fa-link" aria-hidden="true" />
        </button>
      </div>
      <div
        id={id}
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Isi materi"
        aria-multiline="true"
        data-placeholder="Tulis materi di sini. Gunakan tombol di atas untuk memformat teks."
        onInput={syncValue}
        onPaste={handlePaste}
        onMouseUp={saveSelection}
        onKeyUp={saveSelection}
        className="min-h-64 w-full px-4 py-3 text-[15px] leading-relaxed text-ink focus:outline-none focus:ring-1 focus:ring-inset focus:ring-java before:pointer-events-none before:text-muted before:content-[attr(data-placeholder)] empty:before:inline [&_p]:mb-3 [&_h2]:mb-3 [&_h2]:mt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-xl [&_h3]:font-semibold [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-java [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-terracotta [&_a]:underline [&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full"
      />
    </div>
  )
})

export default RichTextEditor
