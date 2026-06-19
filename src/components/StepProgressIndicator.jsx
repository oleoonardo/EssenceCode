export default function StepProgressIndicator({ currentStep, totalSteps = 5 }) {
  return (
    <nav aria-label="Progresso do módulo">
      <div
        role="progressbar"
        aria-valuenow={currentStep}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-label={`Progresso: etapa ${currentStep} de ${totalSteps}`}
        className="flex items-center justify-center gap-3"
      >
        <ol className="flex items-center justify-center gap-3">
        {Array.from({ length: totalSteps }, (_, i) => {
          const step = i + 1
          const isDone    = step < currentStep
          const isCurrent = step === currentStep
          return (
            <li key={step} aria-label={`Etapa ${step}${isCurrent ? ' (atual)' : isDone ? ' (concluída)' : ''}`}>
              <span
                aria-current={isCurrent ? 'step' : undefined}
                className="block rounded-full transition-all"
                style={{
                  width:           isCurrent ? 14 : 12,
                  height:          isCurrent ? 14 : 12,
                  backgroundColor: isCurrent ? '#0583FC'
                                 : isDone    ? '#4D96BF'
                                 :             'transparent',
                  border:          isCurrent ? '2px solid #0583FC'
                                 : isDone    ? '2px solid #4D96BF'
                                 :             '2px solid rgba(255,255,255,0.4)',
                }}
              />
            </li>
          )
        })}
        </ol>
      </div>
    </nav>
  )
}
