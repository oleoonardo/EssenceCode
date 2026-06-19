/* PrimaryButton, SecondaryButton, HintButton — reutilizáveis no ciclo didático */

export function PrimaryButton({ children, onClick, disabled, type = 'button', className = '' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-full bg-brand-blue hover:bg-[#0573e0] active:bg-[#0464c7]
        disabled:opacity-50 disabled:cursor-not-allowed
        text-white font-semibold py-4 px-6 text-base
        transition focus:outline-none focus:ring-2 focus:ring-brand-blue
        focus:ring-offset-2 focus:ring-offset-[#0F172A] ${className}`}
      style={{ backgroundColor: disabled ? undefined : '#0583FC' }}
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, onClick, disabled, type = 'button', className = '' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] active:bg-[#CBD5E1]
        disabled:opacity-50 disabled:cursor-not-allowed
        text-brand-dark font-semibold py-4 px-6 text-base
        transition focus:outline-none focus:ring-2 focus:ring-[#94A3B8]
        focus:ring-offset-2 focus:ring-offset-[#0F172A] ${className}`}
    >
      {children}
    </button>
  )
}

export function HintButton({ onClick, label = 'Ver dica', disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex items-center gap-2 text-brand-yellow hover:text-yellow-300
        disabled:opacity-50 disabled:cursor-not-allowed
        text-sm font-semibold transition
        focus:outline-none focus:underline"
      style={{ color: '#F0CA62' }}
    >
      <LampIcon />
      {label}
    </button>
  )
}

function LampIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      className="w-4 h-4 flex-shrink-0" aria-hidden="true">
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
      <path d="M9 18h6"/>
      <path d="M10 22h4"/>
    </svg>
  )
}
