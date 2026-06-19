import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useAccessibility, DEFAULT_PREFS, PERFIS, salvarNoSupabase } from '../contexts/AccessibilityContext'

// ── Primitivos de controle ─────────────────────────────────────

function Toggle({ checked, onChange, ariaLabel }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative flex-shrink-0 w-14 h-8 rounded-full transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        focus:ring-offset-[#0D1526] ${checked ? 'bg-[#22C55E]' : 'bg-[#334155]'}`}>
      <span
        style={{ left: checked ? '28px' : '4px' }}
        className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-200"
      />
    </button>
  )
}

function PillSelector({ value, onChange, options, groupLabel }) {
  return (
    <div role="radiogroup" aria-label={groupLabel}
      className="flex bg-[#1E293B] rounded-full p-1 gap-1 flex-shrink-0">
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1 rounded-full text-sm font-semibold transition
            focus:outline-none focus:ring-2 focus:ring-blue-500
            ${value === o.value ? 'bg-white text-[#0F172A]' : 'text-[#94A3B8] hover:text-white'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function SettingRow({ icon, label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 border-b border-[#1E293B] last:border-b-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-[#1E293B]
          flex items-center justify-center">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-white font-medium text-sm leading-snug">{label}</p>
          {description && <p className="text-[#94A3B8] text-xs mt-0.5 leading-relaxed">{description}</p>}
        </div>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section>
      <h2 className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-3">
        {title}
      </h2>
      <div className="rounded-2xl bg-[#0D1526] border border-[#1E293B] px-4">
        {children}
      </div>
    </section>
  )
}

// ── Ícones ─────────────────────────────────────────────────────

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
    {children}
  </svg>
)

// ── Tela principal ─────────────────────────────────────────────

const LABELS_PERFIL = {
  tdah:      { nome: 'TDAH',       cor: '#3B82F6', desc: 'Foco e menos distrações' },
  tea:       { nome: 'TEA',        cor: '#8B5CF6', desc: 'Estímulos reduzidos' },
  dislexia:  { nome: 'Dislexia',   cor: '#F59E0B', desc: 'Tipografia adaptada' },
  memoria:   { nome: 'Memória',    cor: '#10B981', desc: 'Informação essencial' },
  ansiedade: { nome: 'Ansiedade',  cor: '#EC4899', desc: 'Interface calma' },
}

export default function Acessibilidade() {
  const navigate           = useNavigate()
  const { user }           = useAuth()
  const { prefs, setPrefs, simplificar } = useAccessibility()

  const [local, setLocal]             = useState({ ...prefs })
  const [salvando, setSalvando]       = useState(false)
  const [confirmacao, setConfirmacao] = useState(false)
  const [erro, setErro]               = useState('')

  // Preview ao vivo: aplica cada ajuste imediatamente (localStorage + DOM),
  // para que o usuário veja o efeito enquanto escolhe. "Salvar" persiste no
  // Supabase; "Pular" restaura o padrão.
  useEffect(() => { setPrefs(local) }, [local]) // eslint-disable-line react-hooks/exhaustive-deps

  function set(campo, valor) { setLocal(a => ({ ...a, [campo]: valor })) }

  function selecionarPerfil(chave) {
    const novoPerfil = local.perfilAtivo === chave ? null : chave
    const base = novoPerfil ? { ...DEFAULT_PREFS, ...PERFIS[novoPerfil], perfilAtivo: novoPerfil }
                            : { ...DEFAULT_PREFS, perfilAtivo: null }
    setLocal(base)
  }

  async function handleSalvar() {
    setSalvando(true); setErro('')
    try {
      setPrefs(local)
      if (user?.id) await salvarNoSupabase(user.id, local)
      setConfirmacao(true)
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch { setErro('Não foi possível salvar. Tente novamente.') }
    finally   { setSalvando(false) }
  }

  function handlePular() { setPrefs(DEFAULT_PREFS); navigate('/dashboard') }

  const COR_OPCOES = [
    { value: 'padrao',   label: 'Padrão',   preview: 'bg-[#0F172A] border-2 border-[#334155]' },
    { value: 'escuro',   label: 'Escuro',   preview: 'bg-black' },
    { value: 'claro',    label: 'Claro',    preview: 'bg-white' },
    { value: 'alto',     label: 'Alto Contraste', preview: 'bg-black border-2 border-white' },
    { value: 'mono',     label: 'Mono',     preview: 'bg-gray-500' },
    { value: 'saturado', label: 'Saturação', preview: 'bg-gradient-to-br from-slate-500 to-slate-400' },
  ]

  return (
    <div className="min-h-screen bg-[#0F172A] px-4 py-8">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-6">

        {/* Cabeçalho */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#334155]
              text-white text-sm font-medium hover:bg-[#1E293B] transition
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              focus:ring-offset-[#0F172A]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            Voltar
          </button>
        </div>

        <h1 className="text-white text-2xl font-bold text-center leading-snug">
          {simplificar('Personalize sua experiência de aprendizagem', 'Ajustes de acessibilidade')}
        </h1>

        {/* Feedback */}
        <div role="status" aria-live="polite" aria-atomic="true">
          {confirmacao && (
            <div className="rounded-xl bg-green-500/10 border border-green-500/30
              px-4 py-3 text-green-400 text-sm text-center">
              Preferências salvas com sucesso!
            </div>
          )}
          {erro && (
            <div role="alert" className="rounded-xl bg-red-500/10 border border-red-500/30
              px-4 py-3 text-red-400 text-sm text-center">{erro}</div>
          )}
        </div>

        {/* ── Seção 1: Perfis ── */}
        <Section title="Perfil de acessibilidade">
          <p className="text-[#94A3B8] text-xs pt-4 pb-2">
            Selecione um perfil para configurar automaticamente as opções para sua condição.
            Você pode ajustar qualquer configuração depois.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-4">
            {Object.entries(LABELS_PERFIL).map(([chave, info]) => {
              const ativo = local.perfilAtivo === chave
              return (
                <button key={chave} type="button" onClick={() => selecionarPerfil(chave)}
                  aria-pressed={ativo}
                  style={ativo ? { borderColor: info.cor, backgroundColor: info.cor + '18' } : {}}
                  className={`flex flex-col items-start gap-1 p-3 rounded-xl border
                    text-left transition
                    focus:outline-none focus:ring-2 focus:ring-blue-500
                    ${ativo ? 'border-current' : 'border-[#334155] hover:border-[#64748B]'}`}>
                  <span className="text-white text-sm font-bold">{info.nome}</span>
                  <span className="text-[#94A3B8] text-xs leading-tight">{info.desc}</span>
                </button>
              )
            })}
          </div>
        </Section>

        {/* ── Seção 2: Tipografia ── */}
        <Section title="Tipografia">
          <SettingRow
            icon={<Icon><path d="M4 7V4h16v3"/><path d="M9 20h6"/><line x1="12" y1="4" x2="12" y2="20"/></Icon>}
            label="Tamanho do texto"
            description="Ajusta o tamanho base da tipografia em toda a plataforma">
            <PillSelector value={local.tamanhoTexto} onChange={v => set('tamanhoTexto', v)}
              groupLabel="Tamanho do texto"
              options={[{ value:'pequeno',label:'A−'},{ value:'normal',label:'A'},{ value:'grande',label:'A+'}]}/>
          </SettingRow>

          <SettingRow
            icon={<Icon><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></Icon>}
            label="Altura da linha"
            description="Espaço entre as linhas — útil para dislexia e TDAH">
            <PillSelector value={local.alturaLinha} onChange={v => set('alturaLinha', v)}
              groupLabel="Altura da linha"
              options={[{ value:'normal',label:'1×'},{ value:'confortavel',label:'1.5×'},{ value:'ampla',label:'2×'}]}/>
          </SettingRow>

          <SettingRow
            icon={<Icon><path d="M4 7h3m10 0h3M7 7v10M17 7v10M10 7v10m4-10v10"/></Icon>}
            label="Espaçamento entre letras"
            description="Aumenta o espaço entre caracteres — recomendado pelo WCAG 1.4.12">
            <Toggle checked={local.espacamentoLetras} onChange={v => set('espacamentoLetras', v)}
              ariaLabel="Ativar espaçamento entre letras"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><circle cx="12" cy="12" r="9"/><path d="M9 9h.01M15 9h.01M9 14s1.5 2 3 2 3-2 3-2"/></Icon>}
            label="Fonte legível (Atkinson Hyperlegible)"
            description="Fonte projetada para baixa visão — letras e números distintos">
            <Toggle checked={local.fonteLegivel} onChange={v => set('fonteLegivel', v)}
              ariaLabel="Ativar fonte Atkinson Hyperlegible"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><path d="M12 3v18M6 3l6 6 6-6M6 21l6-6 6 6"/></Icon>}
            label="Fonte para dislexia (OpenDyslexic)"
            description="Letras com peso irregular para reduzir confusão b/d/p/q">
            <Toggle checked={local.fonteDislexa} onChange={v => set('fonteDislexa', v)}
              ariaLabel="Ativar fonte OpenDyslexic"/>
          </SettingRow>
        </Section>

        {/* ── Seção 3: Módulo de Cores ── */}
        <Section title="Módulo de cores">
          <div role="radiogroup" aria-label="Esquema de cores"
            className="grid grid-cols-3 gap-2 py-4">
            {COR_OPCOES.map(c => {
              const ativo = local.esquemaCor === c.value
              return (
                <button key={c.value} type="button" role="radio" aria-checked={ativo}
                  onClick={() => set('esquemaCor', c.value)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border
                    transition focus:outline-none focus:ring-2 focus:ring-blue-500
                    ${ativo ? 'border-[#0583FC] bg-[#0583FC]/10' : 'border-[#334155] hover:border-[#64748B]'}`}>
                  <div className={`w-8 h-8 rounded-lg ${c.preview}`}/>
                  <span className="text-white text-xs font-medium text-center leading-tight">{c.label}</span>
                </button>
              )
            })}
          </div>
        </Section>

        {/* ── Seção 4: Orientação e Foco ── */}
        <Section title="Orientação e foco">
          <SettingRow
            icon={<Icon><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><path d="M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M17.66 6.34l2.12-2.12M4.22 19.78l2.12-2.12"/></Icon>}
            label="Modo foco"
            description="Oculta elementos visuais não essenciais para reduzir distrações">
            <Toggle checked={local.modoFoco} onChange={v => set('modoFoco', v)}
              ariaLabel="Ativar modo foco"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-5 0-9.27-3.11-11-7.5a10.05 10.05 0 0 1 2.27-3.67M6.6 6.6A9.95 9.95 0 0 1 12 5c5 0 9.27 3.11 11 7.5a10.06 10.06 0 0 1-4.59 5.33M3 3l18 18"/></Icon>}
            label="Reduzir estímulos"
            description="Desativa animações e transições — recomendado para TEA e epilepsia">
            <Toggle checked={local.reduzirEstimulos} onChange={v => set('reduzirEstimulos', v)}
              ariaLabel="Ativar redução de estímulos"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><line x1="3" y1="12" x2="21" y2="12"/><path d="M3 6h18M3 18h18" strokeOpacity="0.4"/></Icon>}
            label="Guia de leitura"
            description="Faixa horizontal que acompanha o cursor — ajuda a não perder a linha">
            <Toggle checked={local.guiaLeitura} onChange={v => set('guiaLeitura', v)}
              ariaLabel="Ativar guia de leitura"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M3 3h18M3 21h18" strokeOpacity="0.4"/></Icon>}
            label="Máscara de leitura"
            description="Escurece tudo exceto a área em foco — para dislexia severa">
            <Toggle checked={local.mascaraLeitura} onChange={v => set('mascaraLeitura', v)}
              ariaLabel="Ativar máscara de leitura"/>
          </SettingRow>

          <SettingRow
            icon={<Icon><path d="M4 6h16M4 12h16M4 18h7"/><circle cx="19" cy="18" r="3"/></Icon>}
            label="Destacar títulos"
            description="Adiciona contorno visual nos títulos para facilitar a navegação">
            <Toggle checked={local.destacarTitulos} onChange={v => set('destacarTitulos', v)}
              ariaLabel="Ativar destaque de títulos"/>
          </SettingRow>
        </Section>

        {/* ── Seção 5: Conteúdo ── */}
        <Section title="Conteúdo">
          <SettingRow
            icon={<Icon><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8"/><line x1="12" y1="12" x2="12" y2="16"/></Icon>}
            label="Quantidade de informação na tela"
            description="Controla quanto conteúdo é exibido — menos reduz carga cognitiva">
            <fieldset className="border-0 p-0 m-0">
              <legend className="sr-only">Quantidade de informação na tela</legend>
              <div className="flex flex-col gap-2">
                {[{ value:'resumida',label:'Resumida'},{ value:'media',label:'Média'},{ value:'detalhada',label:'Detalhada'}].map(o => (
                  <label key={o.value} className="flex items-center gap-2 cursor-pointer group">
                    <input type="radio" name="qtdInfo" value={o.value}
                      checked={local.quantidadeInformacao === o.value}
                      onChange={() => set('quantidadeInformacao', o.value)}
                      className="w-4 h-4 accent-[#0583FC] cursor-pointer"/>
                    <span className="text-white text-sm group-hover:text-blue-300 transition">{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </SettingRow>

          <SettingRow
            icon={<Icon><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></Icon>}
            label="Linguagem simples"
            description="Substitui termos técnicos por linguagem literal — recomendado para TEA">
            <Toggle checked={local.linguagemSimples} onChange={v => set('linguagemSimples', v)}
              ariaLabel="Ativar linguagem simples"/>
          </SettingRow>
        </Section>

        {/* ── Botões ── */}
        <div className="flex flex-col gap-3 pb-8">
          <button type="button" onClick={handleSalvar}
            disabled={salvando || confirmacao}
            className="w-full rounded-xl bg-[#0583FC] hover:bg-[#0573e0] active:bg-[#0464c7]
              text-white text-lg font-bold py-4 transition
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
              focus:ring-offset-[#0F172A] disabled:opacity-60 disabled:cursor-not-allowed">
            {salvando ? 'Salvando…' : simplificar('Salvar Preferências', 'Salvar')}
          </button>

          <button type="button" onClick={handlePular}
            className="w-full rounded-xl border border-[#334155] text-[#94A3B8]
              hover:text-white hover:border-[#64748B] text-lg font-medium py-4 transition
              focus:outline-none focus:ring-2 focus:ring-[#8B949E] focus:ring-offset-2
              focus:ring-offset-[#0F172A]">
            {simplificar('Pular por enquanto', 'Pular')}
          </button>
        </div>

      </div>
    </div>
  )
}