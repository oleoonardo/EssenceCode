import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../services/supabase'
import { useAutoSave } from '../../hooks/useAutoSave'
import AdminLayout from '../../components/admin/AdminLayout'
import ModuleStatusBadge from '../../components/admin/ModuleStatusBadge'
import BlockEditor from '../../components/admin/BlockEditor'
import ImageUploader from '../../components/admin/ImageUploader'
import PublishModal from '../../components/admin/PublishModal'
import CodeMirror from '@uiw/react-codemirror'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'

// ── Utilitários ───────────────────────────────────────────────
function uid() { return `${Date.now()}_${Math.random().toString(36).slice(2, 7)}` }

function SectionLabel({ children }) {
  return <p className="text-white/50 text-xs font-semibold uppercase tracking-wide mb-1">{children}</p>
}

function TextInput({ value, onChange, placeholder, className = '' }) {
  return (
    <input
      type="text"
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full rounded-lg px-3 py-2 text-sm text-white bg-[#252547] border border-white/10
        placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-brand-blue ${className}`}
    />
  )
}

function TextArea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-lg px-3 py-2 text-sm text-white bg-[#252547] border border-white/10
        placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-brand-blue resize-y"
    />
  )
}

function ListEditor({ items = [], onChange, placeholder = 'Item', addLabel = '+ Adicionar' }) {
  function set(i, val) { onChange(items.map((v, idx) => idx === i ? val : v)) }
  function add()        { onChange([...items, '']) }
  function remove(i)    { onChange(items.filter((_, idx) => idx !== i)) }
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <TextInput value={item} onChange={v => set(i, v)} placeholder={`${placeholder} ${i + 1}`} />
          <button type="button" onClick={() => remove(i)} className="text-white/40 hover:text-red-400 text-xl leading-none flex-shrink-0 focus:outline-none">×</button>
        </div>
      ))}
      <button type="button" onClick={add} className="self-start text-xs text-brand-teal hover:text-white transition focus:outline-none">
        {addLabel}
      </button>
    </div>
  )
}

// ── Painéis de edição por etapa ───────────────────────────────

function Step1Panel({ data, onChange }) {
  function set(key, val) { onChange({ ...data, [key]: val }) }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel>Objetivos de aprendizagem</SectionLabel>
        <ListEditor items={data.objetivos ?? []} onChange={v => set('objetivos', v)} placeholder="Objetivo" addLabel="+ Adicionar objetivo" />
      </div>
      <div>
        <SectionLabel>Ilustração</SectionLabel>
        <ImageUploader value={data.ilustracao_url ?? ''} onChange={v => set('ilustracao_url', v)} />
      </div>
      <div>
        <SectionLabel>Parágrafos</SectionLabel>
        <div className="flex flex-col gap-2">
          {(data.paragrafos ?? []).map((p, i) => (
            <div key={i} className="flex gap-2">
              <TextArea value={p} onChange={v => set('paragrafos', (data.paragrafos ?? []).map((x, idx) => idx === i ? v : x))} placeholder={`Parágrafo ${i + 1}`} rows={2} />
              <button type="button" onClick={() => set('paragrafos', (data.paragrafos ?? []).filter((_, idx) => idx !== i))} className="text-white/40 hover:text-red-400 text-xl leading-none flex-shrink-0 focus:outline-none">×</button>
            </div>
          ))}
          <button type="button" onClick={() => set('paragrafos', [...(data.paragrafos ?? []), ''])} className="self-start text-xs text-brand-teal hover:text-white transition focus:outline-none">+ Adicionar parágrafo</button>
        </div>
      </div>
      <div>
        <SectionLabel>Texto de transição</SectionLabel>
        <TextArea value={data.texto_transicao ?? ''} onChange={v => set('texto_transicao', v)} placeholder="Texto exibido ao final da etapa" />
      </div>
    </div>
  )
}

function Step2Panel({ data, onChange }) {
  return (
    <div>
      <SectionLabel>Blocos de conteúdo</SectionLabel>
      <BlockEditor blocks={data.blocks ?? []} onChange={blocks => onChange({ ...data, blocks })} />
    </div>
  )
}

function Step3Panel({ data, onChange }) {
  function set(key, val) { onChange({ ...data, [key]: val }) }

  // chips para palavras-chave
  const [kwInput, setKwInput] = useState('')
  function addKw() {
    const v = kwInput.trim()
    if (!v) return
    set('palavras_chave', [...(data.palavras_chave ?? []), v])
    setKwInput('')
  }

  // bancada
  const bancada = data.blocos_bancada ?? []
  function setBancada(i, key, val) { set('blocos_bancada', bancada.map((b, idx) => idx === i ? { ...b, [key]: val } : b)) }
  function addBancada() { set('blocos_bancada', [...bancada, { id: uid(), label: String.fromCharCode(65 + bancada.length), code: '' }]) }
  function removeBancada(i) { set('blocos_bancada', bancada.filter((_, idx) => idx !== i)) }

  // blocos iniciais
  const iniciais = data.blocos_iniciais ?? []
  function setInicial(i, val) { set('blocos_iniciais', iniciais.map((b, idx) => idx === i ? { ...b, code: val } : b)) }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel>Enunciado</SectionLabel>
        <TextArea value={data.enunciado ?? ''} onChange={v => set('enunciado', v)} placeholder="Descreva o exercício" />
      </div>

      <div>
        <SectionLabel>Palavras-chave (destacadas no enunciado)</SectionLabel>
        <div className="flex flex-wrap gap-2 mb-2">
          {(data.palavras_chave ?? []).map((kw, i) => (
            <span key={i} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs" style={{ backgroundColor: '#252547', color: '#F0CA62' }}>
              {kw}
              <button type="button" onClick={() => set('palavras_chave', (data.palavras_chave ?? []).filter((_, idx) => idx !== i))} className="text-white/40 hover:text-red-400 focus:outline-none">×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <TextInput value={kwInput} onChange={setKwInput} placeholder="Adicionar palavra-chave" />
          <button type="button" onClick={addKw} className="px-3 py-2 rounded-lg bg-brand-teal/20 text-brand-teal text-xs hover:bg-brand-teal/30 focus:outline-none">Adicionar</button>
        </div>
      </div>

      <div>
        <SectionLabel>Blocos iniciais (pré-posicionados)</SectionLabel>
        <div className="flex flex-col gap-2">
          {iniciais.map((b, i) => (
            <div key={b.id} className="flex gap-2 items-center">
              <span className="text-white/40 text-xs w-6">{b.numero}.</span>
              <TextInput value={b.code} onChange={v => setInicial(i, v)} placeholder="código" className="font-mono text-xs" />
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel>Blocos da bancada</SectionLabel>
        <div className="flex flex-col gap-2">
          {bancada.map((b, i) => (
            <div key={b.id} className="flex gap-2 items-center">
              <TextInput value={b.label} onChange={v => setBancada(i, 'label', v)} placeholder="Label" className="w-14 font-bold text-center" />
              <TextInput value={b.code} onChange={v => setBancada(i, 'code', v)} placeholder="código" className="font-mono text-xs flex-1" />
              <button type="button" onClick={() => removeBancada(i)} className="text-white/40 hover:text-red-400 text-xl leading-none focus:outline-none">×</button>
            </div>
          ))}
          <button type="button" onClick={addBancada} className="self-start text-xs text-brand-teal hover:text-white transition focus:outline-none">+ Adicionar bloco</button>
        </div>
      </div>

      <div>
        <SectionLabel>Solução correta (IDs dos blocos em ordem)</SectionLabel>
        <p className="text-white/40 text-xs mb-2">Use os IDs dos blocos iniciais e da bancada separados por vírgula.</p>
        <TextInput
          value={(data.solucao_correta ?? []).join(', ')}
          onChange={v => set('solucao_correta', v.split(',').map(s => s.trim()).filter(Boolean))}
          placeholder="init1, init2, b_a, b_d, …"
          className="font-mono text-xs"
        />
        <p className="text-white/30 text-xs mt-1">IDs disponíveis: {[...iniciais, ...bancada].map(b => b.id).join(', ')}</p>
      </div>

      <div>
        <SectionLabel>Dica</SectionLabel>
        <TextArea value={data.dica ?? ''} onChange={v => set('dica', v)} placeholder="Dica para o estudante" />
      </div>
    </div>
  )
}

function Step4Panel({ data, onChange }) {
  function set(key, val) { onChange({ ...data, [key]: val }) }
  const desafios = data.desafios ?? []
  function setDesafio(i, key, val) { set('desafios', desafios.map((d, idx) => idx === i ? { ...d, [key]: val } : d)) }
  function addDesafio() { set('desafios', [...desafios, { id: uid(), enunciado: '', codigo_base: '', saida_esperada: '', feedback_sucesso: '' }]) }
  function removeDesafio(i) { set('desafios', desafios.filter((_, idx) => idx !== i)) }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel>Texto motivador</SectionLabel>
        <TextArea value={data.texto_motivador ?? ''} onChange={v => set('texto_motivador', v)} placeholder="Texto exibido antes dos desafios" />
      </div>

      {desafios.map((d, i) => (
        <div key={d.id} className="rounded-xl border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10" style={{ backgroundColor: '#252547' }}>
            <span className="text-white/70 text-sm font-semibold">Desafio {i + 1}</span>
            {desafios.length > 1 && (
              <button type="button" onClick={() => removeDesafio(i)} className="text-white/40 hover:text-red-400 text-lg focus:outline-none">×</button>
            )}
          </div>
          <div className="p-4 flex flex-col gap-3 bg-brand-box">
            <div>
              <SectionLabel>Enunciado</SectionLabel>
              <TextArea value={d.enunciado} onChange={v => setDesafio(i, 'enunciado', v)} placeholder="O que o estudante deve fazer" rows={2} />
            </div>
            <div>
              <SectionLabel>Código base</SectionLabel>
              <CodeMirror
                value={d.codigo_base}
                height="160px"
                extensions={[cpp()]}
                theme={oneDark}
                onChange={v => setDesafio(i, 'codigo_base', v)}
                aria-label={`Código base do desafio ${i + 1}`}
              />
            </div>
            <div>
              <SectionLabel>Saída esperada</SectionLabel>
              <TextArea value={d.saida_esperada} onChange={v => setDesafio(i, 'saida_esperada', v)} placeholder="Saída que o programa deve gerar" rows={4} />
            </div>
            <div>
              <SectionLabel>Feedback de sucesso</SectionLabel>
              <TextArea value={d.feedback_sucesso} onChange={v => setDesafio(i, 'feedback_sucesso', v)} placeholder="Mensagem exibida ao acertar" rows={2} />
            </div>
          </div>
        </div>
      ))}

      <button type="button" onClick={addDesafio} className="rounded-xl border-2 border-dashed border-white/20 hover:border-white/40 py-3 text-white/40 hover:text-white text-sm transition focus:outline-none focus:ring-2 focus:ring-brand-blue">
        + Adicionar desafio
      </button>
    </div>
  )
}

function Step5Panel({ data, onChange }) {
  function set(key, val) { onChange({ ...data, [key]: val }) }
  const resumo = data.resumo_para_revisao ?? { titulo: '', items: [] }
  function setResumo(key, val) { set('resumo_para_revisao', { ...resumo, [key]: val }) }

  const [kwInput, setKwInput] = useState('')
  function addKw() {
    const v = kwInput.trim()
    if (!v) return
    set('palavras_chave', [...(data.palavras_chave ?? []), v])
    setKwInput('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel>Texto de introdução</SectionLabel>
        <TextArea value={data.texto_introducao ?? ''} onChange={v => set('texto_introducao', v)} placeholder="Texto motivador antes do desafio" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <SectionLabel>Título do desafio</SectionLabel>
          <TextInput value={data.desafio_titulo ?? 'DESAFIO AUTORAL'} onChange={v => set('desafio_titulo', v)} placeholder="DESAFIO AUTORAL" />
        </div>
        <div>
          <SectionLabel>Nome do desafio</SectionLabel>
          <TextInput value={data.desafio_nome ?? ''} onChange={v => set('desafio_nome', v)} placeholder="Ex: Contagem regressiva" />
        </div>
      </div>
      <div>
        <SectionLabel>Enunciado do desafio</SectionLabel>
        <TextArea value={data.desafio_enunciado ?? ''} onChange={v => set('desafio_enunciado', v)} placeholder="Descreva o que o estudante deve criar" />
      </div>

      <div>
        <SectionLabel>Palavras-chave (destacadas no enunciado)</SectionLabel>
        <div className="flex flex-wrap gap-2 mb-2">
          {(data.palavras_chave ?? []).map((kw, i) => (
            <span key={i} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs" style={{ backgroundColor: '#252547', color: '#F0CA62' }}>
              {kw}
              <button type="button" onClick={() => set('palavras_chave', (data.palavras_chave ?? []).filter((_, idx) => idx !== i))} className="text-white/40 hover:text-red-400 focus:outline-none">×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <TextInput value={kwInput} onChange={setKwInput} placeholder="Adicionar palavra-chave" />
          <button type="button" onClick={addKw} className="px-3 py-2 rounded-lg bg-brand-teal/20 text-brand-teal text-xs hover:bg-brand-teal/30 focus:outline-none">Adicionar</button>
        </div>
      </div>

      <div>
        <SectionLabel>Requisitos do desafio</SectionLabel>
        <ListEditor items={data.requisitos ?? []} onChange={v => set('requisitos', v)} placeholder="Requisito" addLabel="+ Adicionar requisito" />
      </div>

      <div>
        <SectionLabel>Saída esperada</SectionLabel>
        <TextArea value={data.saida_esperada ?? ''} onChange={v => set('saida_esperada', v)} placeholder="10&#10;9&#10;8&#10;…" rows={5} />
      </div>

      <div>
        <SectionLabel>Dica</SectionLabel>
        <TextArea value={data.dica ?? ''} onChange={v => set('dica', v)} placeholder="Dica para o estudante" />
      </div>

      <div className="rounded-xl border border-white/10 p-4 bg-brand-box flex flex-col gap-3">
        <SectionLabel>Painel de revisão</SectionLabel>
        <div>
          <SectionLabel>Título do resumo</SectionLabel>
          <TextInput value={resumo.titulo} onChange={v => setResumo('titulo', v)} placeholder="Resumo: Tema do módulo" />
        </div>
        <div>
          <SectionLabel>Itens do resumo</SectionLabel>
          <ListEditor items={resumo.items} onChange={v => setResumo('items', v)} placeholder="Item" addLabel="+ Adicionar item" />
        </div>
      </div>
    </div>
  )
}

function SummaryPanel({ data, onChange, allModules = [] }) {
  function set(key, val) { onChange({ ...data, [key]: val }) }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <SectionLabel>Itens da síntese (suporta **negrito**)</SectionLabel>
        <ListEditor items={data.sintese_itens ?? []} onChange={v => set('sintese_itens', v)} placeholder="Item da síntese" addLabel="+ Adicionar item" />
      </div>
      <div>
        <SectionLabel>Próximo módulo (opcional)</SectionLabel>
        <select
          value={data.proximo_modulo_id ?? ''}
          onChange={e => set('proximo_modulo_id', e.target.value || null)}
          className="w-full rounded-lg px-3 py-2 text-sm text-white bg-[#252547] border border-white/10
            focus:outline-none focus:ring-2 focus:ring-brand-blue"
        >
          <option value="">— Nenhum (fim do curso) —</option>
          {allModules.map(m => (
            <option key={m.id} value={m.id}>Módulo {m.numero}: {m.titulo}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

// ── AdminModuleEditor ─────────────────────────────────────────
export default function AdminModuleEditor() {
  const { moduleId } = useParams()
  const navigate     = useNavigate()

  const [mod,          setMod]          = useState(null)
  const [stepsData,    setStepsData]    = useState({})   // { 1: {...}, 2: {...}, ..., summary: {...} }
  const [activeStep,   setActiveStep]   = useState(1)
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState(null)
  const [allModules,   setAllModules]   = useState([])
  const [showPublish,  setShowPublish]  = useState(false)

  // Mapa de completude (heurística simples)
  const completionMap = {
    1: !!(stepsData[1]?.paragrafos?.length && stepsData[1]?.objetivos?.length),
    2: !!(stepsData[2]?.blocks?.length > 0),
    3: !!(stepsData[3]?.solucao_correta?.length > 0),
    4: !!(stepsData[4]?.desafios?.length > 0),
    5: !!(stepsData[5]?.saida_esperada),
    summary: !!(stepsData.summary?.sintese_itens?.length > 0),
  }

  // Auto-save
  const localKey = `admin_draft_${moduleId}`

  const saveFn = useCallback(async (data) => {
    const { moduleData, stepsData: sd } = data
    if (moduleData) {
      await supabase.from('modules').update({
        titulo:   moduleData.titulo,
        descricao: moduleData.descricao,
        numero:   moduleData.numero,
      }).eq('id', moduleId)
    }
    for (const [key, content] of Object.entries(sd)) {
      const stepNum = key === 'summary' ? null : parseInt(key)
      if (key === 'summary') {
        await supabase.from('module_completion_summary')
          .upsert({ module_id: moduleId, ...content }, { onConflict: 'module_id' })
      } else if (stepNum >= 1 && stepNum <= 5) {
        const stepContent = { titulo_etapa: STEP_TITLES[stepNum], titulo_modulo: `Módulo ${moduleData?.numero}: ${moduleData?.titulo}`, ...content }
        await supabase.from('module_steps')
          .upsert({ module_id: moduleId, step_number: stepNum, content: stepContent }, { onConflict: 'module_id,step_number' })
      }
    }
  }, [moduleId])

  const { saving, lastSaved, saveError, flushSave } = useAutoSave(
    localKey,
    mod ? { moduleData: mod, stepsData } : null,
    saveFn,
    30_000
  )

  // Ctrl+S para salvar
  useEffect(() => {
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); flushSave() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flushSave])

  // Carregar dados
  useEffect(() => {
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const { data: modData, error: modErr } = await supabase
          .from('modules')
          .select('id, numero, titulo, descricao, status')
          .eq('id', moduleId)
          .single()
        if (modErr) throw modErr
        setMod(modData)

        const { data: steps } = await supabase
          .from('module_steps')
          .select('step_number, content')
          .eq('module_id', moduleId)

        const { data: sumData } = await supabase
          .from('module_completion_summary')
          .select('sintese_itens, proximo_modulo_id')
          .eq('module_id', moduleId)
          .maybeSingle()

        const sd = {}
        ;(steps ?? []).forEach(s => { sd[s.step_number] = s.content })
        sd.summary = sumData ?? { sintese_itens: [], proximo_modulo_id: null }
        setStepsData(sd)

        const { data: allMods } = await supabase
          .from('modules')
          .select('id, numero, titulo')
          .neq('id', moduleId)
          .order('numero')
        setAllModules(allMods ?? [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [moduleId])

  function updateStepData(key, val) {
    setStepsData(prev => ({ ...prev, [key]: val }))
  }

  async function handleStatusChange(newStatus) {
    try {
      await supabase.from('modules').update({ status: newStatus }).eq('id', moduleId)
      setMod(prev => ({ ...prev, status: newStatus }))
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <p className="text-white/60">Carregando módulo…</p>
      </div>
    )
  }

  if (error && !mod) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-brand-bg px-6">
        <p className="text-white text-center">{error}</p>
        <button onClick={() => navigate('/admin/modulos')} className="text-brand-blue underline">← Voltar</button>
      </div>
    )
  }

  const activeData = stepsData[activeStep] ?? {}

  const topBar = (
    <>
      <button
        type="button"
        onClick={() => navigate('/admin/modulos')}
        className="text-white/50 hover:text-white text-sm flex items-center gap-1 transition focus:outline-none"
      >
        ← Módulos
      </button>
      <span className="text-white/20">/</span>
      <input
        type="text"
        value={mod?.titulo ?? ''}
        onChange={e => setMod(prev => ({ ...prev, titulo: e.target.value }))}
        className="bg-transparent text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue rounded px-1 min-w-[160px]"
        aria-label="Título do módulo"
      />
      <ModuleStatusBadge status={mod?.status ?? 'rascunho'} />

      <div className="flex-1" />

      {/* Status de auto-save */}
      <span className="text-white/30 text-xs hidden sm:block">
        {saving ? 'Salvando…' : lastSaved ? `Salvo às ${lastSaved.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}
      </span>

      {/* Preview */}
      <button
        type="button"
        onClick={() => window.open(`/admin/modulos/${moduleId}/preview/etapa/1`, '_blank')}
        className="text-sm text-white/60 hover:text-white border border-white/20 hover:border-white/40
          rounded-lg px-3 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-brand-blue"
      >
        👁 Pré-visualizar
      </button>

      {/* Publicar */}
      <button
        type="button"
        onClick={() => setShowPublish(true)}
        className="text-sm bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold
          rounded-lg px-4 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-brand-blue"
      >
        Publicar
      </button>
    </>
  )

  return (
    <>
      <AdminLayout
        moduleId={moduleId}
        moduleTitle={mod?.titulo}
        activeStep={activeStep}
        onStepChange={setActiveStep}
        completionMap={completionMap}
        topBar={topBar}
      >
        <div className="max-w-2xl">
          {/* Meta do módulo (sempre visível no topo) */}
          <div className="flex flex-col gap-3 mb-6 p-4 rounded-xl border border-white/10 bg-brand-box">
            <div className="grid grid-cols-[auto_1fr] gap-3 items-start">
              <div>
                <SectionLabel>Número</SectionLabel>
                <input
                  type="number"
                  value={mod?.numero ?? ''}
                  onChange={e => setMod(prev => ({ ...prev, numero: parseInt(e.target.value) || prev.numero }))}
                  className="w-20 rounded-lg px-3 py-2 text-sm text-white bg-[#252547] border border-white/10
                    focus:outline-none focus:ring-2 focus:ring-brand-blue"
                  min={1}
                  aria-label="Número do módulo"
                />
              </div>
              <div>
                <SectionLabel>Descrição</SectionLabel>
                <TextArea value={mod?.descricao ?? ''} onChange={v => setMod(prev => ({ ...prev, descricao: v }))} placeholder="Descrição exibida no dashboard" rows={2} />
              </div>
            </div>
          </div>

          {/* Painel da etapa ativa */}
          <div className="flex flex-col gap-4">
            <h2 className="text-brand-yellow font-bold text-lg uppercase tracking-wide">
              {activeStep === 'summary' ? 'Síntese do Módulo' : `Etapa ${activeStep}: ${STEP_TITLES[activeStep]}`}
            </h2>

            {activeStep === 1        && <Step1Panel   data={activeData} onChange={v => updateStepData(1, v)} />}
            {activeStep === 2        && <Step2Panel   data={activeData} onChange={v => updateStepData(2, v)} />}
            {activeStep === 3        && <Step3Panel   data={activeData} onChange={v => updateStepData(3, v)} />}
            {activeStep === 4        && <Step4Panel   data={activeData} onChange={v => updateStepData(4, v)} />}
            {activeStep === 5        && <Step5Panel   data={activeData} onChange={v => updateStepData(5, v)} />}
            {activeStep === 'summary' && <SummaryPanel data={activeData} onChange={v => updateStepData('summary', v)} allModules={allModules} />}
          </div>

          {/* Botão salvar manual */}
          <div className="flex items-center gap-4 mt-8">
            <button
              type="button"
              onClick={flushSave}
              disabled={saving}
              className="rounded-full bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold
                px-6 py-2.5 text-sm transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              {saving ? 'Salvando…' : 'Salvar agora (Ctrl+S)'}
            </button>
            {saveError && <span className="text-red-400 text-xs">{saveError}</span>}
          </div>
        </div>
      </AdminLayout>

      {showPublish && (
        <PublishModal
          moduleId={moduleId}
          mod={mod}
          stepsData={stepsData}
          onClose={() => setShowPublish(false)}
          onPublished={(newStatus) => {
            handleStatusChange(newStatus)
            setShowPublish(false)
          }}
        />
      )}
    </>
  )
}

const STEP_TITLES = {
  1: 'Ancoragem no Mundo Real',
  2: 'Conteúdo Didático',
  3: 'Exercício Guiado',
  4: 'Experimentação',
  5: 'Reflexão',
}
