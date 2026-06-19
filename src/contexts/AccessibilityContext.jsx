/* eslint-disable react-refresh/only-export-components --
   Provider, hook de consumo e constantes ficam colocados de propósito neste
   módulo de contexto. A regra só afeta o Fast Refresh em desenvolvimento. */
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AccessibilityContext = createContext({})

export const DEFAULT_PREFS = {
  // Comportamento
  modoFoco:             false,
  reduzirEstimulos:     false,
  // Tipografia
  tamanhoTexto:         'normal',    // 'pequeno' | 'normal' | 'grande'
  alturaLinha:          'normal',    // 'normal' | 'confortavel' | 'ampla'
  espacamentoLetras:    false,
  fonteDislexa:         false,
  fonteLegivel:         false,
  // Cores
  esquemaCor:           'padrao',    // 'padrao'|'escuro'|'claro'|'alto'|'mono'|'saturado'
  // Orientação
  guiaLeitura:          false,
  mascaraLeitura:       false,
  destacarTitulos:      false,
  // Conteúdo
  quantidadeInformacao: 'media',     // 'resumida' | 'media' | 'detalhada'
  linguagemSimples:     false,
  // Perfil ativo
  perfilAtivo:          null,        // 'tdah'|'tea'|'dislexia'|'memoria'|'ansiedade'
}

export const PERFIS = {
  tdah: {
    modoFoco: true, reduzirEstimulos: true,
    quantidadeInformacao: 'resumida', alturaLinha: 'confortavel',
    destacarTitulos: true,
  },
  tea: {
    reduzirEstimulos: true, linguagemSimples: true,
    esquemaCor: 'saturado', fonteLegivel: true, alturaLinha: 'confortavel',
  },
  dislexia: {
    fonteDislexa: true, alturaLinha: 'ampla',
    espacamentoLetras: true, guiaLeitura: true, tamanhoTexto: 'grande',
  },
  memoria: {
    quantidadeInformacao: 'resumida', linguagemSimples: true,
    esquemaCor: 'alto', tamanhoTexto: 'grande', alturaLinha: 'confortavel',
  },
  ansiedade: {
    reduzirEstimulos: true, esquemaCor: 'claro',
    quantidadeInformacao: 'resumida',
  },
}

// ── Helpers ────────────────────────────────────────────────────

function loadLocal() {
  try {
    const raw = localStorage.getItem('accessibilityPrefs')
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) }
  } catch { /* JSON inválido ou localStorage indisponível: usa padrão */ }
  return { ...DEFAULT_PREFS }
}

function saveLocal(prefs) {
  localStorage.setItem('accessibilityPrefs', JSON.stringify(prefs))
}

async function fetchSupabase(userId) {
  try {
    const { data } = await supabase
      .from('preferencias_acessibilidade')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
    if (!data) return null
    return {
      modoFoco:             data.modo_foco,
      reduzirEstimulos:     data.reduzir_estimulos,
      tamanhoTexto:         data.tamanho_texto,
      alturaLinha:          data.altura_linha          ?? 'normal',
      espacamentoLetras:    data.espacamento_letras     ?? false,
      fonteDislexa:         data.fonte_dislexa          ?? false,
      fonteLegivel:         data.fonte_legivel           ?? false,
      esquemaCor:           data.esquema_cor             ?? 'padrao',
      guiaLeitura:          data.guia_leitura            ?? false,
      mascaraLeitura:       data.mascara_leitura         ?? false,
      destacarTitulos:      data.destacar_titulos        ?? false,
      quantidadeInformacao: data.quantidade_informacao,
      linguagemSimples:     data.linguagem_simples       ?? false,
      perfilAtivo:          data.perfil_ativo            ?? null,
    }
  } catch {
    return null
  }
}

export async function salvarNoSupabase(userId, prefs) {
  await supabase
    .from('preferencias_acessibilidade')
    .upsert({
      user_id:               userId,
      modo_foco:             prefs.modoFoco,
      reduzir_estimulos:     prefs.reduzirEstimulos,
      tamanho_texto:         prefs.tamanhoTexto,
      altura_linha:          prefs.alturaLinha,
      espacamento_letras:    prefs.espacamentoLetras,
      fonte_dislexa:         prefs.fonteDislexa,
      fonte_legivel:         prefs.fonteLegivel,
      esquema_cor:           prefs.esquemaCor,
      guia_leitura:          prefs.guiaLeitura,
      mascara_leitura:       prefs.mascaraLeitura,
      destacar_titulos:      prefs.destacarTitulos,
      quantidade_informacao: prefs.quantidadeInformacao,
      linguagem_simples:     prefs.linguagemSimples,
      perfil_ativo:          prefs.perfilAtivo,
      updated_at:            new Date().toISOString(),
    })
}

function aplicarDOM(prefs) {
  const root = document.documentElement

  // Escala do texto
  const scales = { pequeno: '0.875', normal: '1', grande: '1.25' }
  root.style.setProperty('--text-scale', scales[prefs.tamanhoTexto] ?? '1')

  // Altura da linha
  const heights = { normal: '1.5', confortavel: '1.8', ampla: '2.2' }
  root.style.setProperty('--line-height', heights[prefs.alturaLinha] ?? '1.5')

  // Espaçamento de letras
  root.style.setProperty('--letter-spacing', prefs.espacamentoLetras ? '0.12em' : 'normal')

  // Classes booleanas
  root.classList.toggle('focus-mode',       prefs.modoFoco)
  root.classList.toggle('reduced-stimuli',  prefs.reduzirEstimulos)
  root.classList.toggle('font-dyslexia',    prefs.fonteDislexa)
  root.classList.toggle('font-legivel',     prefs.fonteLegivel)
  root.classList.toggle('destacar-titulos', prefs.destacarTitulos)
  root.classList.toggle('linguagem-simples',prefs.linguagemSimples)

  // Esquema de cor — remove todos antes de aplicar o novo
  const COR_CLASSES = ['high-contrast', 'cor-escuro', 'cor-claro', 'cor-mono', 'cor-saturado']
  COR_CLASSES.forEach(c => root.classList.remove(c))
  const corMap = {
    alto:     'high-contrast',
    escuro:   'cor-escuro',
    claro:    'cor-claro',
    mono:     'cor-mono',
    saturado: 'cor-saturado',
  }
  if (prefs.esquemaCor !== 'padrao' && corMap[prefs.esquemaCor]) {
    root.classList.add(corMap[prefs.esquemaCor])
  }
}

// ── Provider ───────────────────────────────────────────────────

export function AccessibilityProvider({ children }) {
  const [prefs, setPrefsState] = useState(() => {
    const local = loadLocal()
    aplicarDOM(local)
    return local
  })

  useEffect(() => { aplicarDOM(prefs) }, [prefs])

  // Carrega do Supabase ao fazer login
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session?.user?.id) {
          // Fire-and-forget: não bloqueia o fluxo de autenticação do Supabase
          fetchSupabase(session.user.id).then(server => {
            if (server) { setPrefsState(server); saveLocal(server) }
          })
        }
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  function setPrefs(parcial) {
    setPrefsState(ant => {
      const novo = { ...ant, ...parcial }
      saveLocal(novo)
      return novo
    })
  }

  function aplicarPerfil(chave) {
    if (!chave) { setPrefs({ perfilAtivo: null }); return }
    setPrefs({ ...DEFAULT_PREFS, ...PERFIS[chave], perfilAtivo: chave })
  }

  // Retorna a versão em linguagem simples quando o usuário a ativa; senão, o
  // texto padrão. Componentes usam: simplificar('Lixeira', 'Excluir').
  function simplificar(normal, simples) {
    return prefs.linguagemSimples ? simples : normal
  }

  return (
    <AccessibilityContext.Provider
      value={{ prefs, setPrefs, aplicarPerfil, simplificar, DEFAULT_PREFS }}>
      {children}
    </AccessibilityContext.Provider>
  )
}

export function useAccessibility() {
  return useContext(AccessibilityContext)
}