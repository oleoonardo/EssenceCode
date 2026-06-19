import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import AppHeader from '../components/AppHeader'
import StepProgressIndicator from '../components/StepProgressIndicator'
import StepHeader from '../components/StepHeader'
import FeedbackBox from '../components/FeedbackBox'
import StepRenderer from '../components/steps/StepRenderer'

const TOTAL_STEPS = 5

// ── Tela de carregamento ───────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg">
      <p className="text-white/60 text-lg">Carregando etapa…</p>
    </div>
  )
}

// ── Tela de erro ───────────────────────────────────────────────────────────────
function ErrorScreen({ message, onBack }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 bg-brand-bg">
      <p className="text-white text-center">{message}</p>
      <button
        type="button"
        onClick={onBack}
        className="rounded-full bg-[#F1F5F9] text-brand-dark font-semibold py-3 px-6 text-sm
          transition hover:bg-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-brand-blue"
      >
        Voltar ao Dashboard
      </button>
    </div>
  )
}

// ── ModulePlayer ───────────────────────────────────────────────────────────────
export default function ModulePlayer() {
  const { moduleId, stepNumber }    = useParams()
  const navigate                    = useNavigate()
  const { user, isGuest, signOut, session }  = useAuth()


  const currentStep = parseInt(stepNumber, 10)
  const mainRef     = useRef(null)
  const maxStepReachedRef = useRef(1)

  const [module,   setModule]   = useState(null)
  const [stepData, setStepData] = useState(null)
  const [progress, setProgress] = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState(null)
  const [stepMsg,  setStepMsg]  = useState('')

  // Foco no main ao trocar de etapa (acessibilidade)
  useEffect(() => { mainRef.current?.focus() }, [currentStep])

  // ── Carrega módulo + etapa + progresso ──────────────────────
  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 10000)
      )

      const token = session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY

      // Buscar módulo
      const modUrl = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/modules?id=eq.${moduleId}&select=id,numero,titulo,descricao,status`
      const modPromise = fetch(modUrl, {
        headers: {
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${token}`,
        }
      }).then(res => {
        return res.json()
      }).then(data => ({ data: data[0], error: null }))

      const { data: mod, error: modErr } = await Promise.race([modPromise, timeoutPromise])
      if (modErr || !mod) throw new Error('Módulo não encontrado')

      // Buscar etapa
      const stepPromise = fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/module_steps?module_id=eq.${moduleId}&step_number=eq.${currentStep}&select=id,step_number,content`,
        {
          headers: {
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${token}`,
          }
        }
      ).then(res => res.json()).then(data => ({ data: data[0], error: null }))

      const { data: step, error: stepErr } = await Promise.race([stepPromise, timeoutPromise])
      if (stepErr || !step) throw new Error('Etapa não encontrada')

      let prog = null
      if (user && !isGuest) {
        const progPromise = fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${user.id}&module_id=eq.${moduleId}&select=id,current_step,completed_at`,
          {
            headers: {
              'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${token}`,
            }
          }
        ).then(res => res.json()).then(data => ({ data: data[0] || null, error: null }))
        const { data: p } = await Promise.race([progPromise, timeoutPromise])
        prog = p
      }

      // Atualizar máxima etapa alcançada PRIMEIRO
      if (currentStep > maxStepReachedRef.current) {
        maxStepReachedRef.current = currentStep
      }

      // Impede pular etapas (mas permite continuar se o usuário navegou propositalmente)
      const dbStep = prog ? prog.current_step : 1
      const allowedStep = Math.max(dbStep, maxStepReachedRef.current)

      if (currentStep > allowedStep) {
        navigate(`/modulos/${moduleId}/etapas/${allowedStep}`, { replace: true })
        return
      }

      setModule(mod)
      setStepData(step)
      setProgress(prog)
    } catch (err) {
      setError(err.message ?? 'Erro ao carregar a etapa. Verifique sua conexão.')
    } finally {
      setLoading(false)
    }
  }, [moduleId, currentStep, user, isGuest, navigate, session])

  // loadData inicia o fetch e define loading; chamada de carga intencional.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadData() }, [loadData])

  // ── Avança para a próxima etapa ─────────────────────────────
  async function handleContinue() {
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      const nextStep = currentStep + 1

      if (user && !isGuest) {
        const nextProgress = Math.max(progress?.current_step ?? 1, nextStep)
        const completedAt  = nextStep > TOTAL_STEPS ? new Date().toISOString() : null

        try {
          const dbPromise = (async () => {
            if (progress) {
              const { data, error } = await supabase
                .from('user_progress')
                .update({ current_step: nextProgress, completed_at: completedAt })
                .eq('id', progress.id)
              if (error) throw new Error(`UPDATE: ${error.message}`)
              return data
            } else {
              const { data, error } = await supabase
                .from('user_progress')
                .insert({
                  user_id:      user.id,
                  module_id:    moduleId,
                  current_step: nextProgress,
                  completed_at: completedAt,
                })
              if (error) throw new Error(`INSERT: ${error.message}`)
              return data
            }
          })()

          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout: Supabase não respondeu em 5s')), 5000)
          )

          await Promise.race([dbPromise, timeoutPromise])
        } catch (dbErr) {
          console.error('⚠️ Avançando mesmo com erro ao salvar:', dbErr.message)
          setError(`⚠️ Progresso pode não ter sido salvo: ${dbErr.message}`)
        }

        // Atualizar localmente ANTES de navegar para evitar redirect
        setProgress(prev => {
          if (!prev) return { user_id: user.id, module_id: moduleId, current_step: nextProgress, id: 'temp' }
          return { ...prev, current_step: nextProgress, completed_at: completedAt }
        })
      }

      setStepMsg(`Avançando para a etapa ${Math.min(nextStep, TOTAL_STEPS)} de ${TOTAL_STEPS}.`)

      if (nextStep > TOTAL_STEPS) {
        navigate(`/modulos/${moduleId}/concluido`)
      } else {
        navigate(`/modulos/${moduleId}/etapas/${nextStep}`)
      }
    } catch (err) {
      console.error('Erro em handleContinue:', err)
      setError(err.message ?? 'Erro ao salvar progresso.')
      setSaving(false)
    } finally {
      setSaving(false)
    }
  }

  // ── Volta para a etapa anterior ─────────────────────────────
  function handleBack() {
    if (currentStep <= 1) {
      navigate('/dashboard')
    } else {
      navigate(`/modulos/${moduleId}/etapas/${currentStep - 1}`)
    }
  }

  async function handleSair() {
    await signOut()
    navigate('/login')
  }

  // ── Renders ─────────────────────────────────────────────────
  if (loading) return <LoadingScreen />
  if (error && !module) return (
    <ErrorScreen message={error} onBack={() => navigate('/dashboard')} />
  )

  const content = stepData?.content ?? {}

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">

      <AppHeader onMenuClick={() => {}} onSair={handleSair} isGuest={isGuest} />

      {/* Região aria-live para anúncios de navegação entre etapas */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">{stepMsg}</div>

      <main
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 w-full max-w-lg mx-auto px-5 py-6 sm:px-8 sm:py-10
          flex flex-col gap-5 outline-none"
      >
        {/* Progresso */}
        <StepProgressIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />

        {/* Cabeçalho */}
        <StepHeader
          stepNumber={currentStep}
          stepTitle={content.titulo_etapa ?? `Etapa ${currentStep}`}
          moduleTitle={content.titulo_modulo ?? module?.titulo ?? ''}
        />

        {/* Corpo da etapa */}
        <div className="rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
          <StepRenderer
            stepNumber={currentStep}
            content={content}
            onContinue={handleContinue}
            onBack={handleBack}
            saving={saving}
            isGuest={isGuest}
          />
        </div>

        {/* Erro de salvamento inline */}
        {error && (
          <FeedbackBox type="error" message={error} />
        )}

        {/* Aviso visitante */}
        {isGuest && (
          <p className="text-center text-white/40 text-xs">
            Modo visitante — progresso não será salvo.{' '}
            <button
              onClick={() => navigate('/cadastro')}
              className="text-brand-blue underline focus:outline-none"
            >
              Criar conta
            </button>
          </p>
        )}

      </main>
    </div>
  )
}
