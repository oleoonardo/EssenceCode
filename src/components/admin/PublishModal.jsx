import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../services/supabase'

function checkItem(ok, label, blocking = false) {
  return { ok, label, blocking }
}

function buildChecklist(mod, stepsData) {
  const s1 = stepsData[1] ?? {}
  const s2 = stepsData[2] ?? {}
  const s3 = stepsData[3] ?? {}
  const s4 = stepsData[4] ?? {}
  const s5 = stepsData[5] ?? {}
  const sum = stepsData.summary ?? {}

  return [
    checkItem(!!(mod?.titulo?.length >= 3 && mod?.descricao?.length >= 10), 'Título e descrição preenchidos', false),
    checkItem(!!(s1.objetivos?.length && s1.paragrafos?.length), 'Etapa 1: objetivos e parágrafos presentes', false),
    checkItem(!!(s2.blocks?.length >= 3), 'Etapa 2: ao menos 3 blocos de conteúdo', false),
    checkItem(!!(s3.solucao_correta?.length > 0), 'Etapa 3: solução correta definida', true),
    checkItem(!!(s4.desafios?.length >= 1 && s4.desafios[0]?.codigo_base), 'Etapa 4: ao menos 1 desafio com código base', false),
    checkItem(!!(s5.saida_esperada), 'Etapa 5: saída esperada definida', false),
    checkItem(!!(sum.sintese_itens?.length >= 1), 'Síntese: ao menos 1 item', true),
  ]
}

export default function PublishModal({ moduleId, mod, stepsData, onClose, onPublished }) {
  const dialogRef = useRef(null)
  const [saving,   setSaving]  = useState(false)
  const [error,    setError]   = useState(null)

  const checklist = buildChecklist(mod, stepsData)
  const canPublish = checklist.filter(c => c.blocking).every(c => c.ok)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog) dialog.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])

  function handleBackdropClick(e) {
    if (e.target === dialogRef.current) onClose()
  }

  async function handlePublish() {
    setSaving(true)
    setError(null)
    try {
      const { error: err } = await supabase
        .from('modules')
        .update({ status: 'publicado' })
        .eq('id', moduleId)
      if (err) throw err
      onPublished('publicado')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleUnpublish() {
    setSaving(true)
    setError(null)
    try {
      const { error: err } = await supabase
        .from('modules')
        .update({ status: 'rascunho' })
        .eq('id', moduleId)
      if (err) throw err
      onPublished('rascunho')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const isPublished = mod?.status === 'publicado'

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-0 max-w-none max-h-none w-full h-full bg-transparent
        backdrop:bg-black/70 p-0 border-0"
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-full max-w-md rounded-2xl border border-white/10 p-6 flex flex-col gap-5"
        style={{ backgroundColor: '#1E1B3A' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-white font-bold text-lg">Publicar módulo</h2>
            <p className="text-white/50 text-sm mt-0.5">{mod?.titulo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/50 hover:text-white text-2xl leading-none focus:outline-none focus:ring-1 focus:ring-brand-blue rounded"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        {/* Checklist */}
        <ul className="flex flex-col gap-2" aria-label="Checklist de publicação">
          {checklist.map((item, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 text-sm rounded-lg px-3 py-2.5
                ${item.ok ? 'bg-green-950/40' : item.blocking ? 'bg-red-950/40' : 'bg-[#252547]'}`}
            >
              <span
                className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold
                  ${item.ok
                    ? 'border-green-500 bg-green-900/40 text-green-400'
                    : item.blocking
                      ? 'border-red-500 bg-red-900/40 text-red-400'
                      : 'border-white/30 text-white/30'
                  }`}
                aria-hidden="true"
              >
                {item.ok ? '✓' : item.blocking ? '!' : '○'}
              </span>
              <span className={item.ok ? 'text-white/80' : item.blocking ? 'text-red-300' : 'text-white/50'}>
                {item.label}
                {item.blocking && !item.ok && <span className="block text-xs text-red-400 mt-0.5">Obrigatório para publicar</span>}
              </span>
            </li>
          ))}
        </ul>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        {/* Ações */}
        <div className="flex flex-col gap-2">
          {!isPublished ? (
            <button
              type="button"
              onClick={handlePublish}
              disabled={!canPublish || saving}
              className="w-full rounded-full bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold
                py-3 text-sm transition disabled:opacity-40 disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              {saving ? 'Publicando…' : 'Confirmar publicação'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleUnpublish}
              disabled={saving}
              className="w-full rounded-full bg-[#422006] hover:bg-[#5a2e08] text-orange-300 font-semibold
                py-3 text-sm transition disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              {saving ? 'Salvando…' : 'Despublicar (voltar para rascunho)'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-brand-dark font-semibold
              py-3 text-sm transition focus:outline-none focus:ring-2 focus:ring-[#94A3B8]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </dialog>
  )
}
