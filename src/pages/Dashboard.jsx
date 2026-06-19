import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useAccessibility } from '../contexts/AccessibilityContext'
import AppHeader from '../components/AppHeader'
import AppFooter from '../components/AppFooter'

// ── Componentes de card ────────────────────────────────────────────────────────

function IconCircle({ children }) {
  return (
    <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center flex-shrink-0"
      aria-hidden="true">
      {children}
    </div>
  )
}

function CardButton({ label, icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-full bg-brand-blue hover:bg-[#0573e0] active:bg-[#0464c7]
        text-white font-semibold py-3 px-4 flex items-center justify-center gap-2
        transition focus:outline-none focus:ring-2 focus:ring-brand-blue
        focus:ring-offset-2 focus:ring-offset-brand-card"
    >
      {label}
      {icon}
    </button>
  )
}

function ProgressoCard({ dados, onContinuar }) {
  return (
    <article className="bg-brand-card rounded-2xl p-5 sm:p-6 shadow-md flex flex-col gap-4
      sm:col-span-2 lg:col-span-3">
      <div className="flex items-start gap-4">
        <IconCircle><RocketIcon /></IconCircle>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-brand-dark text-base sm:text-lg leading-snug">
            Progresso Atual no Módulo: {dados.modulo}
          </h2>
          <div className="flex items-center justify-between mt-1">
            <p className="text-sm text-gray-500">
              <strong className="text-brand-dark">Próximo passo:</strong>{' '}
              {dados.proximoPasso}
            </p>
            <span
              className="text-sm text-gray-500 font-medium ml-4 flex-shrink-0"
              aria-label={`Etapa ${dados.etapaAtual} de ${dados.totalEtapas}`}
            >
              {dados.etapaAtual} de {dados.totalEtapas}
            </span>
          </div>
        </div>
      </div>
      <CardButton
        label="Continuar de onde parou"
        icon={<PlayIcon />}
        onClick={onContinuar}
      />
    </article>
  )
}

function CardSimples({ icon, title, complement, description, buttonLabel, onButtonClick }) {
  return (
    <article className="bg-brand-card rounded-2xl p-5 sm:p-6 shadow-md flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <IconCircle>{icon}</IconCircle>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-brand-dark text-base sm:text-lg leading-snug">
            {title}
            {complement && (
              <span className="text-sm text-gray-400 font-normal ml-1.5">{complement}</span>
            )}
          </h2>
          {description && (
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          )}
        </div>
      </div>
      <CardButton label={buttonLabel} onClick={onButtonClick} />
    </article>
  )
}

// ── Tela ───────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const navigate                           = useNavigate()
  const { user, isGuest, signOut, session }         = useAuth()
  const { prefs }                          = useAccessibility()
  const { quantidadeInformacao } = prefs
  const [modulo, setModulo]                = useState(null)
  const [progresso, setProgresso]          = useState(null)
  const [carregando, setCarregando]        = useState(true)

  const nome =
    user?.user_metadata?.nome_completo ||
    user?.email ||
    'Visitante'

  useEffect(() => {
    async function carregarDados() {
      try {
        // Buscar primeiro módulo publicado com timeout
        const authToken = session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY
        const modulosPromise = fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/modules?status=eq.publicado&order=numero.asc&limit=1`,
          {
            headers: {
              'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${authToken}`,
              'Content-Type': 'application/json',
            }
          }
        ).then(res => res.json()).then(data => ({ data, error: null })).catch(err => {
          throw err
        })

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => {
            reject(new Error('timeout'))
          }, 10000)
        )

        const { data: modulos, error: erroModulos } = await Promise.race([
          modulosPromise,
          timeoutPromise
        ])

        if (erroModulos) {
          console.error('Erro ao buscar módulos:', erroModulos)
          return
        }

        if (modulos && modulos.length > 0) {
          const moduloPrincipal = modulos[0]
          setModulo(moduloPrincipal)

          // Buscar progresso do usuário neste módulo
          if (user?.id) {
            const authToken = session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY
            const progUrl = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/user_progress?user_id=eq.${user.id}&module_id=eq.${moduloPrincipal.id}`
            const progPromise = fetch(progUrl, {
              headers: {
                'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${authToken}`,
              }
            }).then(res => res.json())

            const { data: progList } = await Promise.race([
              progPromise.then(data => ({ data })),
              new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000))
            ])

            const progData = progList?.[0] || null

            if (progData) {
              setProgresso(progData)
            } else {
              const createPromise = fetch(
                `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/user_progress`,
                {
                  method: 'POST',
                  headers: {
                    'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ user_id: user.id, module_id: moduloPrincipal.id })
                }
              ).then(res => res.json())

              const novoProg = await Promise.race([
                createPromise,
                new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000))
              ])

              if (novoProg?.[0]) setProgresso(novoProg[0])
              else setProgresso({ current_step: 1 })
            }
          }
        }
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard:', err)
        // Fallback: usar dados mock se Supabase falhar
        const mockModulo = {
          id: 'mock-1',
          numero: 1,
          titulo: 'Estruturas de Decisão',
          descricao: 'Aprenda a usar if, else e switch para controlar o fluxo do seu código',
          status: 'publicado'
        }
        setModulo(mockModulo)
        setProgresso({ id: 'mock-prog', user_id: user?.id, module_id: 'mock-1', current_step: 1 })
      } finally {
        setCarregando(false)
      }
    }

    if (user?.id) {
      carregarDados()
    } else {
      // Visitante (sem conta): não há dados a carregar do Supabase.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCarregando(false)
    }
    // Re-executa apenas quando o usuário muda; o token é lido sob demanda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function handleSair() {
    try {
      await signOut()
    } catch (err) {
      console.error('Erro ao fazer logout:', err)
    } finally {
      navigate('/login', { replace: true })
    }
  }

  function irParaModulo() {
    if (modulo && progresso) {
      navigate(`/modulos/${modulo.id}/etapas/${progresso.current_step}`)
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col">

      <AppHeader onMenuClick={() => {}} onSair={handleSair} isGuest={isGuest} />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6" role="main">

        {/* Saudação */}
        <h1 className="text-white text-2xl sm:text-3xl font-medium text-center leading-snug">
          Olá, {isGuest ? 'Visitante' : nome}! Pronto para programar?
        </h1>

        {/* Banner visitante */}
        {isGuest && quantidadeInformacao !== 'resumida' && (
          <p className="text-center text-white/60 text-sm">
            Você está no modo visitante. Seu progresso não será salvo.{' '}
            <button
              onClick={() => navigate('/cadastro')}
              className="text-brand-blue hover:text-blue-300 underline
                focus:outline-none focus:ring-1 focus:ring-brand-blue rounded"
            >
              Criar uma conta
            </button>
          </p>
        )}

        {/* Grid de cards */}
        {carregando ? (
          <div className="flex items-center justify-center py-12">
            <span className="text-white/60">Carregando módulos…</span>
          </div>
        ) : modulo && progresso ? (
          <section
            aria-label="Ações e progresso"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          >
            <ProgressoCard
              dados={{
                modulo: modulo.titulo,
                etapaAtual: progresso.current_step,
                totalEtapas: 5,
                proximoPasso: `Etapa ${progresso.current_step}`
              }}
              onContinuar={irParaModulo}
            />

            <CardSimples
              icon={<RocketIcon />}
              title="Sugestão de Prática"
              description={modulo.descricao || 'Comece seu aprendizado'}
              buttonLabel="Começar"
              onButtonClick={irParaModulo}
            />

            <CardSimples
              icon={<BookIcon />}
              title="Guia de Código"
              complement="(Acesse exemplos)"
              description="Aprenda com exemplos práticos"
              buttonLabel="Acessar Guia"
              onButtonClick={irParaModulo}
            />

            <CardSimples
              icon={<TrophyIcon />}
              title="Suas Conquistas"
              complement="(Histórico)"
              description="Acompanhe seu progresso"
              buttonLabel="Visualizar Histórico"
              onButtonClick={irParaModulo}
            />
          </section>
        ) : (
          <div className="text-center py-12">
            <p className="text-white/60">Nenhum módulo disponível no momento</p>
          </div>
        )}


      </main>

      {/* Footer — oculto no modo foco */}
      <div className="decorative">
        <AppFooter />
      </div>

    </div>
  )
}

// ── Ícones ─────────────────────────────────────────────────────────────────────

function RocketIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/>
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>
    </svg>
  )
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  )
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <polygon points="5 3 19 12 5 21 5 3"/>
    </svg>
  )
}
