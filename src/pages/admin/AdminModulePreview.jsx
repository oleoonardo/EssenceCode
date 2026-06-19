import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import StepRenderer from '../../components/steps/StepRenderer'
import StepProgressIndicator from '../../components/StepProgressIndicator'
import StepHeader from '../../components/StepHeader'

const TOTAL_STEPS = 5

export default function AdminModulePreview() {
  const { moduleId, stepNumber } = useParams()
  const navigate                 = useNavigate()

  const currentStep = parseInt(stepNumber, 10)

  const [module,   setModule]   = useState(null)
  const [stepData, setStepData] = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const { data: mod, error: modErr } = await supabase
          .from('modules')
          .select('id, numero, titulo')
          .eq('id', moduleId)
          .single()
        if (modErr) throw modErr

        const { data: step, error: stepErr } = await supabase
          .from('module_steps')
          .select('step_number, content')
          .eq('module_id', moduleId)
          .eq('step_number', currentStep)
          .maybeSingle()
        if (stepErr) throw stepErr

        setModule(mod)
        setStepData(step)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [moduleId, currentStep])

  function goToStep(n) {
    navigate(`/admin/modulos/${moduleId}/preview/etapa/${n}`)
  }

  function handleContinue() {
    if (currentStep < TOTAL_STEPS) goToStep(currentStep + 1)
  }

  function handleBack() {
    if (currentStep > 1) goToStep(currentStep - 1)
  }

  const content = stepData?.content ?? {}

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">

      {/* Barra de preview */}
      <div
        className="flex items-center gap-4 px-6 py-3 border-b border-white/10 flex-wrap"
        style={{ backgroundColor: '#131E30' }}
      >
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide"
          style={{ backgroundColor: '#422006', color: '#fbbf24', border: '1px solid #d97706' }}
        >
          👁 Modo Preview
        </span>
        <span className="text-white/40 text-sm truncate">
          {module ? `Módulo ${module.numero}: ${module.titulo}` : ''}
        </span>
        <div className="flex-1" />
        {/* Navegação rápida entre etapas */}
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              type="button"
              onClick={() => goToStep(n)}
              className={`w-8 h-8 rounded-full text-xs font-bold transition
                focus:outline-none focus:ring-2 focus:ring-brand-blue
                ${n === currentStep
                  ? 'bg-brand-blue text-white'
                  : 'bg-white/10 text-white/50 hover:bg-white/20 hover:text-white'
                }`}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.close()}
          className="text-sm text-white/50 hover:text-white border border-white/20 hover:border-white/40
            rounded-lg px-3 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-brand-blue"
        >
          ← Fechar preview
        </button>
      </div>

      {/* Conteúdo */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-white/60">Carregando etapa…</p>
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center px-6">
          <p className="text-white/60 text-center">{error}</p>
        </div>
      ) : !stepData ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
          <p className="text-white/50 text-center">Esta etapa ainda não tem conteúdo cadastrado.</p>
          <p className="text-white/30 text-sm text-center">Adicione o conteúdo no editor e salve antes de visualizar.</p>
        </div>
      ) : (
        <main className="flex-1 w-full max-w-lg mx-auto px-5 py-6 sm:px-8 sm:py-10 flex flex-col gap-5">
          <StepProgressIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          <StepHeader
            stepNumber={currentStep}
            stepTitle={content.titulo_etapa ?? `Etapa ${currentStep}`}
            moduleTitle={content.titulo_modulo ?? module?.titulo ?? ''}
          />
          <div className="rounded-2xl p-5 sm:p-6 flex flex-col gap-5 bg-brand-box">
            <StepRenderer
              stepNumber={currentStep}
              content={content}
              onContinue={handleContinue}
              onBack={handleBack}
              saving={false}
              isGuest={false}
            />
          </div>
        </main>
      )}
    </div>
  )
}
