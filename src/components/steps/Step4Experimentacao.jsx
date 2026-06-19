import { useState, useMemo } from 'react'
import CodeMirror, { EditorView } from '@uiw/react-codemirror'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'

// Altura responsiva: acompanha a altura da viewport (achata em telas menores),
// com mínimo e máximo. Quebra de linha evita rolagem horizontal em telas estreitas.
const EDITOR_HEIGHT = 'clamp(140px, 32vh, 340px)'
const editorExtensions = [cpp(), EditorView.lineWrapping]
import { validateCode } from '../../services/codeExecutor'
import SectionTitle from '../SectionTitle'
import FeedbackBox from '../FeedbackBox'
import { PrimaryButton, SecondaryButton } from '../Buttons'
import { useAccessibility } from '../../contexts/AccessibilityContext'

export default function Step4Experimentacao({ content, onContinue, onBack, saving }) {
  const {
    texto_motivador = '',
    desafios = [],
  } = content
  const { prefs, simplificar } = useAccessibility()
  const resumida = prefs.quantidadeInformacao === 'resumida'

  const [currentIdx,    setCurrentIdx]    = useState(0)
  const [code,          setCode]          = useState(desafios[0]?.codigo_base ?? '')
  const [output,        setOutput]        = useState(null)
  const [feedback,      setFeedback]      = useState(null)   // null | 'success' | 'error'
  const [validating,    setValidating]    = useState(false)

  const desafio = useMemo(() => desafios[currentIdx], [desafios, currentIdx])
  const isLast  = currentIdx === desafios.length - 1

  async function handleRun() {
    if (validating || !desafio) return
    setValidating(true)
    setOutput(null)
    setFeedback(null)
    try {
      const { correct } = await validateCode(code, desafio.saida_esperada)
      if (correct) {
        setOutput(desafio.saida_esperada)
        setFeedback('success')
      } else {
        setOutput('[Saída não corresponde ao esperado. Revise o código e tente novamente.]')
        setFeedback('error')
      }
    } finally {
      setValidating(false)
    }
  }

  function handleNextDesafio() {
    const next = currentIdx + 1
    setCurrentIdx(next)
    setCode(desafios[next].codigo_base)
    setOutput(null)
    setFeedback(null)
  }

  function handleReset() {
    setCode(desafio.codigo_base)
    setOutput(null)
    setFeedback(null)
  }

  if (!desafio) return null

  return (
    <div className="flex flex-col gap-5">

      {/* Texto motivador — apoio, oculto no modo "Resumida" */}
      {texto_motivador && !resumida && (
        <p className="text-white/80 text-sm sm:text-base leading-relaxed">
          {texto_motivador}
        </p>
      )}

      {/* Badge desafio X de Y */}
      <p className="font-bold text-sm" style={{ color: '#F0CA62' }}>
        Desafio {currentIdx + 1} de {desafios.length}
      </p>

      {/* Enunciado */}
      <p className="text-white font-semibold text-sm sm:text-base leading-relaxed">
        {desafio.enunciado}
      </p>

      {/* Editor de código */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#1E1B3A' }}>

        {/* Barra do editor */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10"
          style={{ backgroundColor: '#252547' }}>
          <span className="flex items-center gap-2 text-white/60 text-xs font-mono">
            <span aria-hidden="true">📄</span> main.c
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white
              border border-white/20 hover:border-white/40 rounded px-2 py-1
              transition focus:outline-none focus:ring-1 focus:ring-brand-blue"
            aria-label="Resetar código para o original"
          >
            <ResetIcon /> Resetar
          </button>
        </div>

        <CodeMirror
          value={code}
          height={EDITOR_HEIGHT}
          extensions={editorExtensions}
          theme={oneDark}
          onChange={setCode}
          aria-label={`Editor de código — ${desafio.enunciado}`}
        />
      </div>

      {/* Saída do programa (após executar) */}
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
        <FeedbackBox type="success" message={desafio.feedback_sucesso} />
      )}
      {feedback === 'error' && (
        <FeedbackBox type="error" message="Verifique o código. A saída não corresponde ao esperado." />
      )}

      {/* Botões de ação */}
      <div className="flex flex-col gap-3 pt-2">
        {feedback === 'success' && !isLast && (
          <PrimaryButton onClick={handleNextDesafio} disabled={saving}>
            Próximo desafio →
          </PrimaryButton>
        )}
        {feedback === 'success' && isLast && (
          <PrimaryButton onClick={onContinue} disabled={saving}>
            {saving ? 'Salvando…' : simplificar('Continuar para a Reflexão', 'Avançar')}
          </PrimaryButton>
        )}
        {feedback !== 'success' && (
          <PrimaryButton onClick={handleRun} disabled={validating || saving}>
            {validating ? 'Executando…' : 'Executar Código'}
          </PrimaryButton>
        )}
        <SecondaryButton onClick={onBack} disabled={saving}>
          Voltar
        </SecondaryButton>
      </div>

    </div>
  )
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
    </svg>
  )
}
