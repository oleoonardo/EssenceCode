import { useRef, useState } from 'react'
import { supabase } from '../../services/supabase'

export default function ImageUploader({ value = '', onChange }) {
  const [uploading, setUploading] = useState(false)
  const [error,     setError]     = useState(null)
  const inputRef = useRef(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Apenas imagens são aceitas.'); return }
    if (file.size > 5 * 1024 * 1024) { setError('Arquivo muito grande (máx 5 MB).'); return }

    setUploading(true)
    setError(null)
    try {
      const ext  = file.name.split('.').pop()
      const path = `module-assets/${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from('module-assets')
        .upload(path, file, { upsert: true })
      if (upErr) throw upErr

      const { data } = supabase.storage.from('module-assets').getPublicUrl(path)
      onChange(data.publicUrl)
    } catch (err) {
      setError(err.message ?? 'Erro ao fazer upload')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Preview */}
      {value && (
        <div className="relative rounded-lg overflow-hidden border border-white/10 w-full max-w-xs">
          <img src={value} alt="Ilustração do módulo" className="w-full h-40 object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white text-sm
              flex items-center justify-center hover:bg-black/80 focus:outline-none"
            aria-label="Remover imagem"
          >
            ×
          </button>
        </div>
      )}

      {/* URL manual */}
      <input
        type="url"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="URL da imagem (ou faça upload abaixo)"
        className="w-full rounded-lg px-3 py-2 text-sm text-white bg-brand-box border border-white/10
          placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-brand-blue"
      />

      {/* Upload */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/70 border border-white/20
            hover:border-white/40 hover:text-white transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-blue"
        >
          {uploading ? 'Enviando…' : '↑ Fazer upload'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="sr-only"
          aria-label="Selecionar imagem para upload"
        />
        <span className="text-white/30 text-xs">PNG, JPG, WebP — máx 5 MB</span>
      </div>

      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  )
}
