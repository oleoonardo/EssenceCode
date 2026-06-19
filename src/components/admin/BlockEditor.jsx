import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import CodeMirror from '@uiw/react-codemirror'
import { cpp } from '@codemirror/lang-cpp'
import { oneDark } from '@codemirror/theme-one-dark'

// ── Tipo de bloco: cores e labels ─────────────────────────────
const BLOCK_TYPE_META = {
  section_title: { label: 'Título de seção',  color: '#F0CA62', bg: '#422006' },
  paragraph:     { label: 'Parágrafo',         color: '#94a3b8', bg: '#1e293b' },
  code:          { label: 'Código',            color: '#4ade80', bg: '#052e16' },
  highlight:     { label: 'Destaque',          color: '#4D96BF', bg: '#0c1a2e' },
  flowchart:     { label: 'Fluxograma',        color: '#c084fc', bg: '#2e1065' },
  synthesis:     { label: 'Síntese',           color: '#fb923c', bg: '#431407' },
}

// ── Gerar ID único ────────────────────────────────────────────
function uid() { return `b_${Math.random().toString(36).slice(2, 9)}` }

// ── Bloco padrão por tipo ─────────────────────────────────────
function defaultBlock(type) {
  switch (type) {
    case 'section_title': return { id: uid(), type, content: '' }
    case 'paragraph':     return { id: uid(), type, content: '' }
    case 'code':          return { id: uid(), type, content: '', language: 'c' }
    case 'highlight':     return { id: uid(), type, content: '' }
    case 'flowchart':     return { id: uid(), type, steps: [{ title: '', description: '' }, { title: '', description: '' }] }
    case 'synthesis':     return { id: uid(), type, title: 'SÍNTESE', rows: [{ real: '', code: '' }] }
    default:              return { id: uid(), type: 'paragraph', content: '' }
  }
}

// ── Picker de tipo ────────────────────────────────────────────
function BlockTypePicker({ onSelect }) {
  return (
    <div
      className="rounded-xl border border-white/10 p-3 grid grid-cols-2 sm:grid-cols-3 gap-2"
      style={{ backgroundColor: '#1E1B3A' }}
    >
      {Object.entries(BLOCK_TYPE_META).map(([type, { label, color, bg }]) => (
        <button
          key={type}
          type="button"
          onClick={() => onSelect(type)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-left border border-white/10
            hover:border-white/30 transition focus:outline-none focus:ring-2 focus:ring-brand-blue"
          style={{ backgroundColor: bg, color }}
        >
          <span className="font-bold text-sm">+</span>
          {label}
        </button>
      ))}
    </div>
  )
}

// ── Campo de texto inline ─────────────────────────────────────
function TextField({ value, onChange, placeholder, multiline = false, className = '' }) {
  const base = 'w-full rounded-lg px-3 py-2 text-sm text-white bg-[#252547] border border-white/10 placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-brand-blue'
  if (multiline) {
    return <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} className={`${base} resize-y ${className}`} />
  }
  return <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${base} ${className}`} />
}

// ── Editores por tipo de bloco ────────────────────────────────
function BlockFields({ block, onChange }) {
  function set(key, val) { onChange({ ...block, [key]: val }) }

  switch (block.type) {
    case 'section_title':
      return <TextField value={block.content ?? ''} onChange={v => set('content', v)} placeholder="Título da seção" />

    case 'paragraph':
      return <TextField value={block.content ?? ''} onChange={v => set('content', v)} placeholder="Texto do parágrafo" multiline />

    case 'code':
      return (
        <div className="flex flex-col gap-2">
          <select
            value={block.language ?? 'c'}
            onChange={e => set('language', e.target.value)}
            className="self-start rounded-lg px-3 py-1.5 text-xs text-white bg-[#252547] border border-white/10
              focus:outline-none focus:ring-2 focus:ring-brand-blue"
          >
            {['c', 'cpp', 'bash', 'sql', 'text'].map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <CodeMirror
            value={block.content ?? ''}
            height="160px"
            extensions={[cpp()]}
            theme={oneDark}
            onChange={v => set('content', v)}
            aria-label="Código do bloco"
          />
        </div>
      )

    case 'highlight':
      return <TextField value={block.content ?? ''} onChange={v => set('content', v)} placeholder="Texto em destaque" multiline />

    case 'flowchart': {
      const steps = block.steps ?? []
      function setStep(i, field, val) {
        const next = steps.map((s, idx) => idx === i ? { ...s, [field]: val } : s)
        set('steps', next)
      }
      function addStep() { set('steps', [...steps, { title: '', description: '' }]) }
      function removeStep(i) { set('steps', steps.filter((_, idx) => idx !== i)) }
      return (
        <div className="flex flex-col gap-2">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 flex flex-col gap-1.5">
                <TextField value={step.title} onChange={v => setStep(i, 'title', v)} placeholder={`Passo ${i + 1}: título`} />
                <TextField value={step.description} onChange={v => setStep(i, 'description', v)} placeholder="Descrição" />
              </div>
              {steps.length > 2 && (
                <button type="button" onClick={() => removeStep(i)} className="mt-1 text-white/40 hover:text-red-400 text-xl leading-none">×</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addStep} className="self-start text-xs text-brand-teal hover:text-white transition">+ Adicionar passo</button>
        </div>
      )
    }

    case 'synthesis': {
      const rows = block.rows ?? []
      function setRow(i, field, val) {
        const next = rows.map((r, idx) => idx === i ? { ...r, [field]: val } : r)
        set('rows', next)
      }
      function addRow() { set('rows', [...rows, { real: '', code: '' }]) }
      function removeRow(i) { set('rows', rows.filter((_, idx) => idx !== i)) }
      return (
        <div className="flex flex-col gap-2">
          <TextField value={block.title ?? ''} onChange={v => set('title', v)} placeholder="Título da síntese" />
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-[1fr_auto_1fr_auto] gap-2 items-center">
              <TextField value={row.real} onChange={v => setRow(i, 'real', v)} placeholder="No mundo real" />
              <span className="text-white/40 text-sm">→</span>
              <TextField value={row.code} onChange={v => setRow(i, 'code', v)} placeholder="No código" />
              <button type="button" onClick={() => removeRow(i)} className="text-white/40 hover:text-red-400 text-xl leading-none">×</button>
            </div>
          ))}
          <button type="button" onClick={addRow} className="self-start text-xs text-brand-teal hover:text-white transition">+ Adicionar linha</button>
        </div>
      )
    }

    default: return null
  }
}

// ── Bloco sortável ────────────────────────────────────────────
function SortableBlock({ block, onChange, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }
  const meta  = BLOCK_TYPE_META[block.type] ?? BLOCK_TYPE_META.paragraph

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-xl border border-white/10 overflow-hidden"
    >
      {/* Header do bloco */}
      <div
        className="flex items-center gap-2 px-3 py-2 border-b border-white/10"
        style={{ backgroundColor: meta.bg }}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="text-white/40 hover:text-white cursor-grab active:cursor-grabbing
            focus:outline-none focus:ring-1 focus:ring-brand-blue rounded p-0.5"
          aria-label="Arrastar bloco"
        >
          ⠿
        </button>
        <span className="flex-1 text-xs font-semibold" style={{ color: meta.color }}>{meta.label}</span>
        <button
          type="button"
          onClick={onRemove}
          className="text-white/40 hover:text-red-400 text-lg leading-none
            focus:outline-none focus:ring-1 focus:ring-red-400 rounded"
          aria-label={`Remover bloco ${meta.label}`}
        >
          ×
        </button>
      </div>
      {/* Corpo do bloco */}
      <div className="p-3 bg-brand-box">
        <BlockFields block={block} onChange={onChange} />
      </div>
    </div>
  )
}

// ── BlockEditor ───────────────────────────────────────────────
export default function BlockEditor({ blocks = [], onChange }) {
  const [showPicker, setShowPicker] = useState(false)
  const [activeId,   setActiveId]   = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragStart({ active }) { setActiveId(active.id) }
  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over || active.id === over.id) return
    const oldIdx = blocks.findIndex(b => b.id === active.id)
    const newIdx = blocks.findIndex(b => b.id === over.id)
    onChange(arrayMove(blocks, oldIdx, newIdx))
  }

  function updateBlock(id, updated) { onChange(blocks.map(b => b.id === id ? updated : b)) }
  function removeBlock(id)          { onChange(blocks.filter(b => b.id !== id)) }
  function addBlock(type)           { onChange([...blocks, defaultBlock(type)]); setShowPicker(false) }

  const active = blocks.find(b => b.id === activeId)

  return (
    <div className="flex flex-col gap-3">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
          {blocks.map(block => (
            <SortableBlock
              key={block.id}
              block={block}
              onChange={updated => updateBlock(block.id, updated)}
              onRemove={() => removeBlock(block.id)}
            />
          ))}
        </SortableContext>
        <DragOverlay>
          {active ? (
            <div className="rounded-xl border border-brand-blue/50 bg-brand-box px-3 py-2 text-white/70 text-sm opacity-90">
              {BLOCK_TYPE_META[active.type]?.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Picker de tipo */}
      {showPicker ? (
        <div>
          <BlockTypePicker onSelect={addBlock} />
          <button
            type="button"
            onClick={() => setShowPicker(false)}
            className="mt-2 text-xs text-white/40 hover:text-white transition focus:outline-none"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowPicker(true)}
          className="rounded-xl border-2 border-dashed border-white/20 hover:border-white/40
            py-3 text-white/40 hover:text-white text-sm transition
            focus:outline-none focus:ring-2 focus:ring-brand-blue"
        >
          + Adicionar bloco
        </button>
      )}
    </div>
  )
}
