import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import { useAuth } from '../../contexts/AuthContext'
import AppHeader from '../../components/AppHeader'
import ModuleStatusBadge from '../../components/admin/ModuleStatusBadge'

// ── Menu de ações por módulo ──────────────────────────────────
function ActionsMenu({ status, onEdit, onDuplicate, onArchive, onPublish }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function close(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10
          focus:outline-none focus:ring-2 focus:ring-brand-blue"
        aria-label="Ações do módulo"
        aria-expanded={open}
      >
        ⋮
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1 w-44 rounded-lg shadow-lg border border-white/10 overflow-hidden z-20"
          style={{ backgroundColor: '#1E1B3A' }}
          role="menu"
        >
          {[
            { label: 'Editar', action: onEdit },
            { label: 'Duplicar', action: onDuplicate },
            status !== 'publicado' && { label: 'Publicar', action: onPublish },
            status !== 'arquivado' && { label: 'Arquivar', action: onArchive },
          ].filter(Boolean).map(({ label, action }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => { setOpen(false); action() }}
              className="w-full text-left px-4 py-2.5 text-sm text-white/80 hover:bg-white/10
                hover:text-white transition focus:outline-none"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── AdminModuleList ───────────────────────────────────────────
export default function AdminModuleList() {
  const navigate           = useNavigate()
  const { signOut, isGuest } = useAuth()

  const [modules,  setModules]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [filter,   setFilter]   = useState('todos')
  const [search,   setSearch]   = useState('')
  const [creating, setCreating] = useState(false)

  const loadModules = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: err } = await supabase
        .from('modules')
        .select('id, numero, titulo, descricao, status, created_at')
        .order('numero', { ascending: true })
      if (err) throw err
      setModules(data ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  // loadModules inicia o fetch e define loading; chamada de carga intencional.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadModules() }, [loadModules])

  async function handleNew() {
    setCreating(true)
    try {
      const maxNumero = modules.reduce((m, mod) => Math.max(m, mod.numero), 0)
      const { data, error: err } = await supabase
        .from('modules')
        .insert({ titulo: 'Novo Módulo', descricao: 'Descrição do módulo', numero: maxNumero + 1, status: 'rascunho' })
        .select('id')
        .single()
      if (err) throw err
      navigate(`/admin/modulos/${data.id}/editar`)
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleDuplicate(mod) {
    try {
      const maxNumero = modules.reduce((m, m2) => Math.max(m, m2.numero), 0)
      const { data: newMod, error: modErr } = await supabase
        .from('modules')
        .insert({
          titulo:   `Cópia de ${mod.titulo}`,
          descricao: mod.descricao,
          numero:   maxNumero + 1,
          status:   'rascunho',
        })
        .select('id')
        .single()
      if (modErr) throw modErr

      const { data: steps } = await supabase
        .from('module_steps')
        .select('step_number, content')
        .eq('module_id', mod.id)

      if (steps?.length) {
        await supabase.from('module_steps').insert(
          steps.map(s => ({ module_id: newMod.id, step_number: s.step_number, content: s.content }))
        )
      }

      navigate(`/admin/modulos/${newMod.id}/editar`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleArchive(modId) {
    try {
      await supabase.from('modules').update({ status: 'arquivado' }).eq('id', modId)
      setModules(prev => prev.map(m => m.id === modId ? { ...m, status: 'arquivado' } : m))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handlePublish(modId) {
    try {
      await supabase.from('modules').update({ status: 'publicado' }).eq('id', modId)
      setModules(prev => prev.map(m => m.id === modId ? { ...m, status: 'publicado' } : m))
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSair() { await signOut(); navigate('/login') }

  const STATUS_FILTERS = ['todos', 'rascunho', 'publicado', 'arquivado']

  const filtered = modules.filter(m => {
    if (filter !== 'todos' && m.status !== filter) return false
    if (search && !m.titulo.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg">
      <AppHeader onMenuClick={() => {}} onSair={handleSair} isGuest={isGuest} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8 flex flex-col gap-6">

        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-white font-bold text-2xl">Gestão de Módulos</h1>
          <button
            type="button"
            onClick={handleNew}
            disabled={creating}
            className="flex items-center gap-2 bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold
              rounded-full px-5 py-2.5 text-sm transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-blue"
          >
            {creating ? 'Criando…' : '+ Novo Módulo'}
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          <div className="flex gap-1 rounded-lg p-1" style={{ backgroundColor: '#1E1B3A' }}>
            {STATUS_FILTERS.map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition
                  focus:outline-none focus:ring-2 focus:ring-brand-blue
                  ${filter === f
                    ? 'bg-brand-blue text-white'
                    : 'text-white/50 hover:text-white'
                  }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por título…"
            className="flex-1 min-w-[200px] rounded-lg px-4 py-2 text-sm text-white placeholder-white/30
              border border-white/10 bg-brand-box focus:outline-none focus:ring-2 focus:ring-brand-blue"
          />
        </div>

        {/* Erro */}
        {error && (
          <p className="text-red-400 text-sm rounded-lg bg-red-900/20 border border-red-800 px-4 py-3">
            {error}
          </p>
        )}

        {/* Lista */}
        {loading ? (
          <p className="text-white/40 text-center py-12">Carregando módulos…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-white/40 text-lg">Nenhum módulo encontrado.</p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-2 text-brand-blue text-sm underline">
                Limpar busca
              </button>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-3" aria-label="Lista de módulos">
            {filtered.map(mod => (
              <li
                key={mod.id}
                className="rounded-xl border border-white/10 p-5 flex items-start gap-4 hover:border-white/20 transition"
                style={{ backgroundColor: '#1E1B3A' }}
              >
                {/* Número */}
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: '#252547', color: '#F0CA62' }}
                >
                  {mod.numero}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-white font-semibold text-base truncate">{mod.titulo}</h2>
                    <ModuleStatusBadge status={mod.status} />
                  </div>
                  <p className="text-white/50 text-sm mt-1 line-clamp-2">{mod.descricao}</p>
                </div>

                {/* Ações */}
                <ActionsMenu
                  moduleId={mod.id}
                  status={mod.status}
                  onEdit={() => navigate(`/admin/modulos/${mod.id}/editar`)}
                  onDuplicate={() => handleDuplicate(mod)}
                  onArchive={() => handleArchive(mod.id)}
                  onPublish={() => handlePublish(mod.id)}
                />
              </li>
            ))}
          </ul>
        )}

      </main>
    </div>
  )
}
