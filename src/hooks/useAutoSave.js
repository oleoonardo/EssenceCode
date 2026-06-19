import { useEffect, useRef, useState } from 'react'

export function useAutoSave(localKey, data, saveFn, delay = 30_000) {
  const [saving,    setSaving]    = useState(false)
  const [lastSaved, setLastSaved] = useState(null)
  const [saveError, setSaveError] = useState(null)

  const timerRef   = useRef(null)
  const saveFnRef  = useRef(saveFn)
  const mountedRef = useRef(true)

  useEffect(() => { saveFnRef.current = saveFn }, [saveFn])
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false } }, [])

  useEffect(() => {
    if (!data) return

    // Persist to localStorage immediately
    try { localStorage.setItem(localKey, JSON.stringify(data)) } catch { /* localStorage indisponível: ignora */ }

    // Debounce save to Supabase
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      if (!mountedRef.current) return
      setSaving(true)
      setSaveError(null)
      try {
        await saveFnRef.current(data)
        if (mountedRef.current) setLastSaved(new Date())
      } catch (err) {
        if (mountedRef.current) setSaveError(err.message ?? 'Erro ao salvar')
      } finally {
        if (mountedRef.current) setSaving(false)
      }
    }, delay)
  }, [data, localKey, delay])

  // Flush pending save immediately (e.g. on Ctrl+S or unmount)
  async function flushSave() {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
    if (!data) return
    setSaving(true)
    setSaveError(null)
    try {
      await saveFnRef.current(data)
      if (mountedRef.current) setLastSaved(new Date())
    } catch (err) {
      if (mountedRef.current) setSaveError(err.message ?? 'Erro ao salvar')
    } finally {
      if (mountedRef.current) setSaving(false)
    }
  }

  function getLocalDraft() {
    try {
      const raw = localStorage.getItem(localKey)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  function clearLocalDraft() {
    try { localStorage.removeItem(localKey) } catch { /* localStorage indisponível: ignora */ }
  }

  return { saving, lastSaved, saveError, flushSave, getLocalDraft, clearLocalDraft }
}
