import { useNavigate } from 'react-router-dom'
import LogoSymbol from './icons/LogoSymbol'

export default function AppHeader({ onMenuClick, onSair, isGuest }) {
  const navigate = useNavigate()

  return (
    <header className="flex items-center justify-between px-5 sm:px-7 py-5"
      style={{ backgroundColor: '#131E30' }}>

      {/* Esquerda: menu + marca */}
      <div className="flex items-center gap-5">

        {/* Hambúrguer com barras coloridas */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menu de navegação"
          className="flex flex-col gap-1 p-1 rounded focus:outline-none
            focus:ring-2 focus:ring-brand-blue"
        >
          <span className="block w-8 h-1.5 rounded-full" style={{ backgroundColor: '#8465A0' }}/>
          <span className="block w-8 h-1.5 rounded-full" style={{ backgroundColor: '#F0CA62' }}/>
          <span className="block w-8 h-1.5 rounded-full" style={{ backgroundColor: '#4D96BF' }}/>
        </button>

        {/* Nome da marca + símbolo */}
        <div className="flex items-center gap-3">
          <span className="text-white font-bold text-3xl sm:text-4xl tracking-tight">
            Essence<span className="text-brand-yellow">Code</span>
          </span>
          <LogoSymbol width={52} height={24} />
        </div>
      </div>

      {/* Direita: sair + acessibilidade */}
      <div className="flex items-center gap-4">
        {onSair && (
          <button
            type="button"
            onClick={onSair}
            className="text-white text-sm font-medium transition
              focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 focus:ring-offset-[#131E30] rounded px-2 py-1"
          >
            {isGuest ? 'Fazer login' : 'Sair'}
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate('/acessibilidade')}
          aria-label="Abrir configurações de acessibilidade"
          className="w-12 h-12 rounded-full bg-white flex items-center justify-center
            hover:bg-gray-100 transition
            focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2
            focus:ring-offset-[#131E30]"
        >
          <AccessibilityIcon />
        </button>
      </div>

    </header>
  )
}

function AccessibilityIcon() {
  return (
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"
      className="w-6 h-6" fill="#111827" aria-hidden="true">
      <rect width="48" height="48" fill="none"/>
      <path d="M24,2A22,22,0,1,0,46,24,21.9,21.9,0,0,0,24,2Zm0,40A18,18,0,1,1,42,24,18.1,18.1,0,0,1,24,42Z"/>
      <circle cx="24" cy="13" r="3"/>
      <path d="M35,17H13a2,2,0,0,0,0,4h7v4.8l-2,9.8A2.1,2.1,0,0,0,19.6,38H20a2.1,2.1,0,0,0,2-1.6L23.8,27h.4L26,36.4A2.1,2.1,0,0,0,28,38h.4A2.1,2.1,0,0,0,30,35.6l-2-9.8V21h7a2,2,0,0,0,0-4Z"/>
    </svg>
  )
}
