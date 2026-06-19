import { useState, useRef, useEffect } from 'react'
import CodeMirror, { EditorView } from '@uiw/react-codemirror'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'

// Altura responsiva: acompanha a altura da viewport (achata em telas menores),
// com mínimo e máximo. Quebra de linha evita rolagem horizontal em telas estreitas.
const EDITOR_HEIGHT = 'clamp(140px, 32vh, 340px)'
const editorExtensions = [cpp(), EditorView.lineWrapping]
import { validateCode } from '../../services/codeExecutor'
import SectionTitle from '../SectionTitle'
import HighlightedBox from '../HighlightedBox'
import FeedbackBox from '../FeedbackBox'
import { PrimaryButton, SecondaryButton, HintButton } from '../Buttons'
import { useAccessibility } from '../../contexts/AccessibilityContext'

// ── Destaque de palavras-chave ────────────────────────────────────────────────
function TextoComKeywords({ texto, palavrasChave = [] }) {
  if (!palavrasChave.length) return <span>{texto}</span>
  const pattern = new RegExp(
    `(${palavrasChave.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi'
  )
  const parts = texto.split(pattern)
  return (
    <>
      {parts.map((part, i) =>
        palavrasChave.some(k => k.toLowerCase() === part.toLowerCase())
          ? <span key={i} className="font-bold" style={{ color: '#F0CA62' }}>{part}</span>
          : <span key={i}>{part}</span>
      )}
    </>
  )
}

// ── Step5Reflexao ──────────────────────────────────────────────────────────────
export default function Step5Reflexao({ content, onContinue, onBack, saving }) {
  const {
    texto_introducao   = '',
    desafio_titulo     = 'DESAFIO AUTORAL',
    desafio_nome       = '',
    desafio_enunciado  = '',
    palavras_chave     = [],
    requisitos         = [],
    saida_esperada     = '',
    dica               = '',
    resumo_para_revisao = { titulo: '', items: [] },
  } = content

  const [code,        setCode]        = useState('')
  const [output,      setOutput]      = useState(null)
  const [feedback,    setFeedback]    = useState(null)
  const [validating,  setValidating]  = useState(false)
  const [hintVisible, setHintVisible] = useState(false)
  const [reviewOpen,  setReviewOpen]  = useState(false)

  const dialogRef   = useRef(null)
  const reviewBtnRef = useRef(null)

  const { prefs, simplificar } = useAccessibility()
  const resumida = prefs.quantidadeInformacao === 'resumida'

  const canContinue = feedback === 'success'

  // Abrir/fechar o painel de revisão usando <dialog> nativo
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (reviewOpen) {
      dialog.showModal()
    } else {
      if (dialog.open) dialog.close()
    }
  }, [reviewOpen])

  // Fechar ao clicar fora (no backdrop)
  function handleDialogClick(e) {
    if (e.target === dialogRef.current) {
      setReviewOpen(false)
      reviewBtnRef.current?.focus()
    }
  }

  async function handleVerify() {
    if (validating || !code.trim()) return
    setValidating(true)
    setOutput(null)
    setFeedback(null)
    try {
      const { correct } = await validateCode(code, saida_esperada)
      if (correct) {
        setOutput(saida_esperada)
        setFeedback('success')
      } else {
        setOutput('[Saída não corresponde. Continue tentando — você está quase lá!]')
        setFeedback('error')
      }
    } finally {
      setValidating(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">

      {/* Introdução — apoio, oculto no modo "Resumida" */}
      {texto_introducao && !resumida && (
        <p className="text-white font-bold text-sm sm:text-base leading-relaxed">
          {texto_introducao}
        </p>
      )}

      {/* Título do desafio */}
      <SectionTitle>{desafio_titulo}</SectionTitle>

      {/* Caixa do desafio */}
      <div className="rounded-xl p-4 flex flex-col gap-3" style={{ backgroundColor: '#1E1B3A' }}>

        {desafio_nome && (
          <p className="font-bold text-sm sm:text-base" style={{ color: '#F0CA62' }}>
            {desafio_nome}
          </p>
        )}

        <p className="text-white font-semibold text-sm sm:text-base leading-relaxed">
          <TextoComKeywords texto={desafio_enunciado} palavrasChave={palavras_chave} />
        </p>

        {/* Requisitos */}
        {requisitos.length > 0 && (
          <ul className="flex flex-col gap-1.5 mt-1" aria-label="Requisitos do desafio">
            {requisitos.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-white text-sm">
                <span className="mt-0.5 flex-shrink-0" style={{ color: '#4D96BF' }}
                  aria-hidden="true">⊙</span>
                {r}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Editor de código */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#1E1B3A' }}>

        {/* Barra do editor */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10"
          style={{ backgroundColor: '#252547' }}>
          <span className="flex items-center gap-2 text-white/60 text-xs font-mono">
            <span aria-hidden="true">📄</span> main.c
          </span>
          <button
            ref={reviewBtnRef}
            type="button"
            onClick={() => setReviewOpen(true)}
            className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white
              border border-white/20 hover:border-white/40 rounded px-2 py-1
              transition focus:outline-none focus:ring-1 focus:ring-brand-blue"
            aria-label="Revisar conteúdo do módulo"
          >
            📖 Revisar conteúdo
          </button>
        </div>

        <CodeMirror
          value={code}
          height={EDITOR_HEIGHT}
          extensions={editorExtensions}
          theme={oneDark}
          onChange={setCode}
          placeholder="escreva seu código aqui"
          aria-label="Editor de código para o desafio autoral"
        />
      </div>

      {/* Saída (após verificar) */}
      {output && (
        <div>
          <SectionTitle>Saída do Programa</SectionTitle>
          <div className="mt-2 rounded-xl overflow-hidden" style={{ backgroundColor: '#1E1B3A' }}>
            <div className="flex items-center gap-2 px-4 py-2 border-b border-white/10"
              style={{ backgroundColor: '#252547' }}>
              <span className="text-white/50 text-xs font-mono" aria-hidden="true">{'>'}_</span>
              <span className="text-white/50 text-xs font-mono font-bold">CONSOLE</span>
            </div>
            <pre className="px-4 py-3 text-white text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {output}
            </pre>
          </div>
        </div>
      )}

      {/* Feedback */}
      {feedback === 'success' && (
        <FeedbackBox type="success" message="Perfeito! Seu código está correto. Parabéns pelo desafio autoral!" />
      )}
      {feedback === 'error' && (
        <FeedbackBox type="error" message="A saída ainda não está certa. Revise os requisitos e tente novamente — você consegue!" />
      )}

      {/* Dica */}
      <div className="flex flex-col gap-2">
        <HintButton
          onClick={() => setHintVisible(v => !v)}
          label={hintVisible ? 'Ocultar dica' : 'Ver dica'}
        />
        {hintVisible && dica && <HighlightedBox>{dica}</HighlightedBox>}
      </div>

      {/* Rodapé: Verificar | Continuar */}
      <div className="flex flex-col gap-3 pt-2">
        {!canContinue && (
          <PrimaryButton onClick={handleVerify} disabled={validating || saving || !code.trim()}>
            {validating ? 'Verificando…' : 'Verificar ✓'}
          </PrimaryButton>
        )}
        {canContinue && (
          <PrimaryButton onClick={onContinue} disabled={saving}>
            {saving ? 'Salvando…' : simplificar('Concluir Módulo', 'Terminar')}
          </PrimaryButton>
        )}
        <SecondaryButton onClick={onBack} disabled={saving}>
          Voltar
        </SecondaryButton>
      </div>

      {/* Painel de revisão — <dialog> nativo para focus trapping automático */}
      <dialog
        ref={dialogRef}
        className="fixed inset-0 m-0 max-w-none max-h-none w-full h-full bg-transparent
          backdrop:bg-black/60 p-0 border-0"
        onClick={handleDialogClick}
        onClose={() => {
          setReviewOpen(false)
          reviewBtnRef.current?.focus()
        }}
      >
        <div
          className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto
            flex flex-col gap-4 p-6"
          style={{ backgroundColor: '#1E1B3A' }}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <SectionTitle>{resumo_para_revisao.titulo}</SectionTitle>
            <button
              type="button"
              onClick={() => {
                setReviewOpen(false)
                reviewBtnRef.current?.focus()
              }}
              className="text-white/50 hover:text-white text-xl leading-none
                focus:outline-none focus:ring-1 focus:ring-brand-blue rounded"
              aria-label="Fechar painel de revisão"
            >
              ×
            </button>
          </div>

          <ul className="flex flex-col gap-3" aria-label="Itens do resumo">
            {(resumo_para_revisao.items ?? []).map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-white/90 text-sm leading-relaxed">
                <span className="mt-0.5 w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: '#4D96BF' }} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </dialog>

    </div>
  )
}
