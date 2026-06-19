import { useParams, useNavigate } from 'react-router-dom'
import Step3ExercicioGuiado from '../components/steps/Step3ExercicioGuiado'
import Step4Experimentacao  from '../components/steps/Step4Experimentacao'
import StepProgressIndicator from '../components/StepProgressIndicator'
import StepHeader            from '../components/StepHeader'
import { previewStep3Content, previewStep4Content } from '../data/previewMocks'

// Rota pública para captura de telas-chave em ambiente de demonstração.
// Não persiste progresso e não depende de Supabase.
export default function PreviewStep() {
  const { stepNumber } = useParams()
  const navigate       = useNavigate()
  const step           = parseInt(stepNumber, 10)

  const content =
    step === 3 ? previewStep3Content :
    step === 4 ? previewStep4Content : null

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <p className="text-white/70">Etapa de preview indisponível.</p>
      </div>
    )
  }

  const StepComponent = step === 3 ? Step3ExercicioGuiado : Step4Experimentacao
  const noop = () => {}

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">
      <main className="flex-1 w-full max-w-lg mx-auto px-5 py-6 sm:px-8 sm:py-10 flex flex-col gap-5">
        <StepProgressIndicator currentStep={step} totalSteps={5} />
        <StepHeader
          stepNumber={step}
          stepTitle={content.titulo_etapa}
          moduleTitle={content.titulo_modulo}
        />
        <div className="rounded-2xl p-5 sm:p-6 flex flex-col gap-5 bg-brand-box">
          <StepComponent
            content={content}
            onContinue={noop}
            onBack={() => navigate(-1)}
            saving={false}
          />
        </div>
      </main>
    </div>
  )
}
