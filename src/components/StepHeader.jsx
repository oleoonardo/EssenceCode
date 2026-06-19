export default function StepHeader({ stepNumber, stepTitle, moduleTitle, objectives }) {
  return (
    <div className="flex flex-col gap-2 text-center">
      <h1 className="text-white font-bold text-xl sm:text-2xl leading-snug">
        Etapa {stepNumber}: {stepTitle}
      </h1>
      <p className="text-white/60 text-sm sm:text-base">{moduleTitle}</p>
      {objectives?.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1 text-left" aria-label="Objetivos da etapa">
          {objectives.map((obj, i) => (
            <li key={i} className="flex items-start gap-2 text-white font-semibold text-sm sm:text-base">
              <span className="mt-1 w-2 h-2 rounded-full bg-white flex-shrink-0" aria-hidden="true" />
              {obj}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
