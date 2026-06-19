import { useNavigate } from 'react-router-dom'
import LogoIcon from '../components/LogoIcon'
import HeroBlocks from '../components/HeroBlocks'

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-between px-6 py-12">

      <div className="w-full max-w-md flex flex-col items-center gap-8">

        {/* Logo empilhado */}
        <div className="flex flex-col items-center gap-4">
          <LogoIcon width={120} height={58} />
          <span className="text-white text-5xl sm:text-6xl font-bold tracking-tight">
            Essence<span style={{ color: '#F0CA62' }}>Code</span>
          </span>
        </div>

        {/* Título principal */}
        <h1 className="text-white text-3xl sm:text-4xl font-bold text-center leading-tight">
          Aprenda programação visualmente
        </h1>

        {/* Ilustração de blocos Parsons — decorativa, oculta no modo foco */}
        <div className="decorative w-full">
          <HeroBlocks />
        </div>

        {/* Botão CTA */}
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="w-full rounded-full bg-[#0583FC] hover:bg-[#0573e0] active:bg-[#0464c7]
                     text-white text-2xl font-bold py-5 transition
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                     focus:ring-offset-[#0F172A]"
        >
          Começar
        </button>
      </div>

    </div>
  )
}
