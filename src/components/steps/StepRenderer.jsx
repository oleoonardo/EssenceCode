import { lazy, Suspense } from 'react'

const Step1Ancoragem        = lazy(() => import('./Step1Ancoragem'))
const Step2ConteudoDidatico = lazy(() => import('./Step2ConteudoDidatico'))
const Step3ExercicioGuiado  = lazy(() => import('./Step3ExercicioGuiado'))
const Step4Experimentacao   = lazy(() => import('./Step4Experimentacao'))
const Step5Reflexao         = lazy(() => import('./Step5Reflexao'))

const STEP_MAP = {
  1: Step1Ancoragem,
  2: Step2ConteudoDidatico,
  3: Step3ExercicioGuiado,
  4: Step4Experimentacao,
  5: Step5Reflexao,
}

function StepLoader() {
  return (
    <div className="flex items-center justify-center py-12">
      <span className="text-white/60">Carregando etapa…</span>
    </div>
  )
}

export default function StepRenderer({ stepNumber, content, onContinue, onBack, saving, isGuest }) {
  const StepComponent = STEP_MAP[stepNumber]
  if (!StepComponent) {
    return (
      <p className="text-white/60 text-center py-8">Etapa {stepNumber} não encontrada.</p>
    )
  }
  return (
    <Suspense fallback={<StepLoader />}>
      <StepComponent
        content={content}
        onContinue={onContinue}
        onBack={onBack}
        saving={saving}
        isGuest={isGuest}
      />
    </Suspense>
  )
}
