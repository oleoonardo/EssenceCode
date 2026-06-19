import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useAccessibility, DEFAULT_PREFS } from '../contexts/AccessibilityContext'

// Acompanha a posição vertical do ponteiro (mouse, caneta e toque) e também
// responde ao teclado (↑ ↓ / PageUp / PageDown). Assim guia e máscara funcionam
// sem mouse — inclusive em tablets/celulares e via navegação por teclado.
function usePointerY(initial) {
  const [y, setY] = useState(initial)
  useEffect(() => {
    const onPointer = (e) => setY(e.clientY)
    const onTouch   = (e) => { if (e.touches[0]) setY(e.touches[0].clientY) }
    const onKey     = (e) => {
      const step = (e.key === 'PageUp' || e.key === 'PageDown') ? 120 : 40
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        setY(v => Math.min(window.innerHeight, v + step))
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        setY(v => Math.max(0, v - step))
      }
    }
    window.addEventListener('pointermove', onPointer)
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return y
}

const CENTRO_INICIAL = typeof window !== 'undefined' ? window.innerHeight / 2 : 300

// ── Guia de leitura ────────────────────────────────────────────

function ReadingGuide() {
  const y = usePointerY(CENTRO_INICIAL)
  return createPortal(
    <div aria-hidden="true" style={{
      position: 'fixed', top: y - 14, left: 0, right: 0, height: 28,
      background: 'rgba(240,202,98,0.12)',
      borderTop: '1px solid rgba(240,202,98,0.35)',
      borderBottom: '1px solid rgba(240,202,98,0.35)',
      pointerEvents: 'none', zIndex: 9990,
    }}/>,
    document.body
  )
}

// ── Máscara de leitura ─────────────────────────────────────────

function ReadingMask() {
  const y = usePointerY(CENTRO_INICIAL)
  const VISIBLE = 72
  const top    = Math.max(0, y - VISIBLE / 2)
  const bottom = y + VISIBLE / 2
  return createPortal(
    <>
      <div aria-hidden="true" style={{ position:'fixed', top:0, left:0, right:0, height:top, background:'rgba(0,0,0,0.75)', pointerEvents:'none', zIndex:9990 }}/>
      <div aria-hidden="true" style={{ position:'fixed', top:bottom, left:0, right:0, bottom:0, background:'rgba(0,0,0,0.75)', pointerEvents:'none', zIndex:9990 }}/>
    </>,
    document.body
  )
}

// ── Widget flutuante ───────────────────────────────────────────

const TOGGLES = [
  { key: 'modoFoco',         label: 'Modo foco'          },
  { key: 'reduzirEstimulos', label: 'Reduzir estímulos'  },
  { key: 'fonteDislexa',     label: 'Fonte dislexia'     },
  { key: 'fonteLegivel',     label: 'Fonte legível'      },
  { key: 'guiaLeitura',      label: 'Guia de leitura'    },
  { key: 'mascaraLeitura',   label: 'Máscara de leitura' },
]

const CORES = [
  { v: 'padrao',   cls: 'bg-[#0F172A] border border-[#555]', label: 'Padrão'             },
  { v: 'escuro',   cls: 'bg-black',                          label: 'Escuro'             },
  { v: 'claro',    cls: 'bg-white',                          label: 'Claro'              },
  { v: 'alto',     cls: 'bg-black border border-white',      label: 'Alto contraste'     },
  { v: 'mono',     cls: 'bg-gray-500',                       label: 'Monocromático'      },
  { v: 'saturado', cls: 'bg-slate-400',                      label: 'Saturação reduzida' },
]

export default function AccessibilityWidget() {
  const { prefs, setPrefs } = useAccessibility()
  const [aberto, setAberto] = useState(false)
  const panelRef = useRef(null)

  // Fecha ao clicar fora
  useEffect(() => {
    if (!aberto) return
    const h = (e) => { if (panelRef.current && !panelRef.current.contains(e.target)) setAberto(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [aberto])

  // Fecha com Escape
  useEffect(() => {
    if (!aberto) return
    const h = (e) => { if (e.key === 'Escape') setAberto(false) }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [aberto])

  return createPortal(
    <>
      {prefs.guiaLeitura    && <ReadingGuide />}
      {prefs.mascaraLeitura && <ReadingMask  />}

      {/* Painel */}
      {aberto && (
        <div ref={panelRef} role="dialog"
          aria-label="Ajustes rápidos de acessibilidade"
          style={{ position:'fixed', bottom:88, right:20, zIndex:9999 }}
          className="w-72 rounded-2xl bg-[#0D1526] border border-[#1E293B] shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#0583FC]">
            <div className="flex items-center gap-2">
              <AccessIcon className="w-5 h-5 text-white" />
              <span className="text-white text-sm font-bold">Acessibilidade</span>
            </div>
            <button type="button" onClick={() => setAberto(false)}
              aria-label="Fechar painel de acessibilidade"
              className="text-white/70 hover:text-white transition
                focus:outline-none focus:ring-2 focus:ring-white rounded">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" className="w-4 h-4" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="px-4 py-3 flex flex-col gap-3">

            {/* Toggles rápidos */}
            <div className="flex flex-col gap-1.5">
              {TOGGLES.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between py-0.5">
                  <span className="text-[#CBD5E1] text-sm">{label}</span>
                  <button type="button" role="switch" aria-checked={prefs[key]} aria-label={label}
                    onClick={() => setPrefs({ [key]: !prefs[key] })}
                    className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0
                      focus:outline-none focus:ring-2 focus:ring-blue-400
                      ${prefs[key] ? 'bg-[#22C55E]' : 'bg-[#334155]'}`}>
                    <span
                      style={{ left: prefs[key] ? '22px' : '2px' }}
                      className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
                    />
                  </button>
                </div>
              ))}
            </div>

            {/* Tamanho do texto */}
            <div className="border-t border-[#1E293B] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[#CBD5E1] text-sm">Tamanho</span>
                <div role="radiogroup" aria-label="Tamanho do texto"
                  className="flex bg-[#1E293B] rounded-full p-0.5 gap-0.5">
                  {[{v:'pequeno',l:'A−'},{v:'normal',l:'A'},{v:'grande',l:'A+'}].map(o => (
                    <button key={o.v} type="button" role="radio"
                      aria-checked={prefs.tamanhoTexto === o.v}
                      onClick={() => setPrefs({ tamanhoTexto: o.v })}
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition
                        focus:outline-none focus:ring-1 focus:ring-blue-400
                        ${prefs.tamanhoTexto === o.v ? 'bg-white text-[#0F172A]' : 'text-[#94A3B8] hover:text-white'}`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Esquema de cor */}
            <div className="border-t border-[#1E293B] pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#CBD5E1] text-sm">Cor</span>
                <span className="text-[#94A3B8] text-xs">
                  {CORES.find(c => c.v === prefs.esquemaCor)?.label}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {CORES.map(o => (
                  <button key={o.v} type="button" aria-label={o.label}
                    aria-pressed={prefs.esquemaCor === o.v}
                    onClick={() => setPrefs({ esquemaCor: o.v })}
                    className={`w-7 h-7 rounded-full ${o.cls} transition
                      focus:outline-none focus:ring-2 focus:ring-blue-400
                      ${prefs.esquemaCor === o.v
                        ? 'ring-2 ring-[#0583FC] ring-offset-2 ring-offset-[#0D1526]' : ''}`}
                  />
                ))}
              </div>
            </div>

            {/* Rodapé */}
            <div className="border-t border-[#1E293B] pt-3 flex items-center justify-between">
              <Link to="/acessibilidade" onClick={() => setAberto(false)}
                className="text-[#0583FC] hover:text-blue-300 text-sm font-medium
                  focus:outline-none focus:underline transition">
                Personalizar tudo →
              </Link>
              <button type="button" onClick={() => setPrefs({ ...DEFAULT_PREFS })}
                className="text-[#94A3B8] hover:text-[#94A3B8] text-xs transition
                  focus:outline-none focus:underline">
                Redefinir
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Botão flutuante */}
      <button type="button" onClick={() => setAberto(v => !v)}
        aria-label={aberto ? 'Fechar painel de acessibilidade' : 'Abrir painel de acessibilidade'}
        aria-expanded={aberto}
        style={{ position:'fixed', bottom:20, right:20, zIndex:9999 }}
        className="w-14 h-14 rounded-full bg-[#0583FC] hover:bg-[#0573e0] active:bg-[#0464c7]
          shadow-lg flex items-center justify-center transition
          focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2
          focus:ring-offset-[#0583FC]">
        <AccessIcon className="w-7 h-7 text-white" />
      </button>
    </>,
    document.body
  )
}

function AccessIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"
      className={className} fill="currentColor" aria-hidden="true">
      <rect width="48" height="48" fill="none"/>
      <path d="M24,2A22,22,0,1,0,46,24,21.9,21.9,0,0,0,24,2Zm0,40A18,18,0,1,1,42,24,18.1,18.1,0,0,1,24,42Z"/>
      <circle cx="24" cy="13" r="3"/>
      <path d="M35,17H13a2,2,0,0,0,0,4h7v4.8l-2,9.8A2.1,2.1,0,0,0,19.6,38H20a2.1,2.1,0,0,0,2-1.6L23.8,27h.4L26,36.4A2.1,2.1,0,0,0,28,38h.4A2.1,2.1,0,0,0,30,35.6l-2-9.8V21h7a2,2,0,0,0,0-4Z"/>
    </svg>
  )
}