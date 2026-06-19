import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { useAuth } from '../contexts/AuthContext'
import AppHeader from '../components/AppHeader'
import SectionTitle from '../components/SectionTitle'
import { PrimaryButton, SecondaryButton } from '../components/Buttons'

// Renderer simples de texto com **palavra** em amarelo
function TextoComDestaque({ texto = '' }) {
  const parts = texto.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <span key={i} className="font-bold" style={{ color: '#F0CA62' }}>{p.slice(2, -2)}</span>
        }
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

export default function ModuleConcluded() {
  const { moduleId }               = useParams()
  const navigate                   = useNavigate()
  const { user, isGuest, signOut } = useAuth()

  const [titulo,      setTitulo]      = useState('')
  const [summary,     setSummary]     = useState(null)
  const [nextModule,  setNextModule]  = useState(null)
  const [loading,     setLoading]     = useState(true)

  useEffect(() => {
    async function loadAndRegister() {
      setLoading(true)
      try {
        // 1. Buscar título do módulo
        const { data: mod } = await supabase
          .from('modules')
          .select('numero, titulo')
          .eq('id', moduleId)
          .single()
        if (mod) setTitulo(`Módulo ${mod.numero}: ${mod.titulo}`)

        // 2. Buscar síntese
        const { data: sum } = await supabase
          .from('module_completion_summary')
          .select('sintese_itens, proximo_modulo_id')
          .eq('module_id', moduleId)
          .maybeSingle()
        setSummary(sum)

        // 3. Buscar próximo módulo
        if (sum?.proximo_modulo_id) {
          const { data: next } = await supabase
            .from('modules')
            .select('id, numero, titulo')
            .eq('id', sum.proximo_modulo_id)
            .maybeSingle()
          setNextModule(next)
        }

        // 4. Registrar conquista (upsert idempotente)
        if (user && !isGuest && mod) {
          await supabase
            .from('user_achievements')
            .upsert({
              user_id:       user.id,
              module_id:     moduleId,
              titulo:        `Você dominou: ${mod.titulo}`,
              conquistado_em: new Date().toISOString(),
            }, { onConflict: 'user_id,module_id' })
        }
      } finally {
        setLoading(false)
      }
    }
    loadAndRegister()
  }, [moduleId, user, isGuest])

  async function handleSair() {
    await signOut()
    navigate('/login')
  }

  const sintese = summary?.sintese_itens ?? []

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">

      <AppHeader onMenuClick={() => {}} onSair={handleSair} isGuest={isGuest} />

      <main className="flex-1 flex flex-col items-center gap-8 px-6 py-10 text-center max-w-lg mx-auto w-full">

        {/* Troféu — círculo amarelo conforme protótipo */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: '#F0CA62' }}
          aria-hidden="true"
        >
          <TrophyIcon />
        </div>

        {/* Títulos */}
        <div className="flex flex-col gap-2">
          <h1 className="text-white font-bold text-2xl sm:text-3xl leading-snug">
            {loading ? 'Módulo concluído' : titulo.replace(/^Módulo \d+: /, '') + ' concluído'}
          </h1>
          {titulo && !loading && (
            <p className="text-white/50 text-sm">{titulo}</p>
          )}
          <p className="text-white/60 text-base sm:text-lg leading-relaxed">
            Você passou por todas as etapas. Bom trabalho.
          </p>
        </div>

        {/* Síntese */}
        {sintese.length > 0 && (
          <section aria-label="O que você aprendeu" className="w-full text-left">
            <SectionTitle>O que você aprendeu</SectionTitle>

            <div className="mt-3 rounded-xl overflow-hidden" style={{ backgroundColor: '#1E1B3A' }}>
              {/* Cabeçalho da caixa */}
              <div className="py-2.5 px-4 border-b border-white/10 text-center">
                <span className="font-bold text-sm tracking-wide uppercase"
                  style={{ color: '#F0CA62' }}>Síntese do Módulo</span>
              </div>

              {/* Itens com divisores */}
              <ul className="divide-y divide-white/10">
                {sintese.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5 font-bold flex-shrink-0"
                      style={{ color: '#4D96BF' }} aria-hidden="true">✓</span>
                    <span className="text-white text-sm sm:text-base leading-snug">
                      <TextoComDestaque texto={typeof item === 'string' ? item : item.texto ?? ''} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Botões */}
        <div className="flex flex-col gap-3 w-full">
          {nextModule ? (
            <PrimaryButton onClick={() => navigate(`/modulos/${nextModule.id}/etapas/1`)}>
              Ir para o módulo {nextModule.numero} →
            </PrimaryButton>
          ) : (
            <PrimaryButton onClick={() => navigate('/dashboard')}>
              Ir para o Dashboard
            </PrimaryButton>
          )}
          <SecondaryButton onClick={() => navigate(`/modulos/${moduleId}/etapas/1`)}>
            Voltar para o mapa de aprendizagem
          </SecondaryButton>
        </div>

      </main>
    </div>
  )
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      className="w-12 h-12" aria-hidden="true">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>
    </svg>
  )
}
