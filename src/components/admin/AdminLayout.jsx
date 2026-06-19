import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import AppHeader from '../AppHeader'

const STEP_LABELS = {
  1: 'Ancoragem',
  2: 'Conteúdo Didático',
  3: 'Exercício Guiado',
  4: 'Experimentação',
  5: 'Reflexão',
  summary: 'Síntese',
}

function StepItem({ stepKey, label, active, completed, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(stepKey)}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition
        focus:outline-none focus:ring-2 focus:ring-brand-blue
        ${active
          ? 'bg-brand-blue/20 text-brand-blue font-semibold'
          : 'text-white/70 hover:bg-white/5 hover:text-white'
        }`}
    >
      <span
        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs
          ${completed
            ? 'border-brand-teal bg-brand-teal/20 text-brand-teal'
            : active
              ? 'border-brand-blue bg-brand-blue/20 text-brand-blue'
              : 'border-white/30 text-transparent'
          }`}
      >
        {completed ? '✓' : ''}
      </span>
      <span className="text-sm">{label}</span>
    </button>
  )
}

export default function AdminLayout({
  activeStep,
  onStepChange,
  completionMap = {},
  topBar,
  children,
}) {
  const navigate                   = useNavigate()
  const { isGuest, signOut }       = useAuth()

  async function handleSair() {
    await signOut()
    navigate('/login')
  }

  const stepKeys = [1, 2, 3, 4, 5, 'summary']

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">
      <AppHeader onMenuClick={() => {}} onSair={handleSair} isGuest={isGuest} />

      {/* Barra de contexto do módulo */}
      {topBar && (
        <div
          className="border-b border-white/10 px-6 py-3 flex items-center gap-4 flex-wrap"
          style={{ backgroundColor: '#131E30' }}
        >
          {topBar}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <aside
          className="hidden md:flex flex-col w-64 flex-shrink-0 border-r border-white/10 p-4 gap-1 overflow-y-auto"
          style={{ backgroundColor: '#0D1526' }}
          aria-label="Etapas do módulo"
        >
          <p className="text-white/40 text-xs font-semibold uppercase tracking-wider px-4 pb-2">
            Etapas
          </p>
          {stepKeys.map(key => {
            const label    = STEP_LABELS[key]
            const divider  = key === 'summary'
            return (
              <div key={key}>
                {divider && <hr className="border-white/10 my-2" />}
                <StepItem
                  stepKey={key}
                  label={label}
                  active={activeStep === key}
                  completed={completionMap[key] ?? false}
                  onClick={onStepChange}
                />
              </div>
            )
          })}
        </aside>

        {/* Main area */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
