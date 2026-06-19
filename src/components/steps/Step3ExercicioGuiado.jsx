import { useState, useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  DragOverlay,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import SectionTitle from '../SectionTitle'
import HighlightedBox from '../HighlightedBox'
import FeedbackBox from '../FeedbackBox'
import { PrimaryButton, SecondaryButton, HintButton } from '../Buttons'

// ── Bloco arrastável ───────────────────────────────────────────────────────────
function SortableBlock({ block, isMontagem, position }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  // Na montagem, numera pela posição sequencial (1, 2, 3…) — assim blocos vindos
  // da bancada (que não têm `numero`) também recebem número e a ordem renumera
  // automaticamente ao reordenar. Na bancada, mostra a letra do bloco.
  const badge = isMontagem ? position : block.label

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex items-center gap-2 rounded-lg px-3 py-2.5 cursor-grab active:cursor-grabbing
        focus-within:ring-2 focus-within:ring-brand-blue select-none"
      aria-grabbed={isDragging}
      style={{
        ...style,
        backgroundColor: isMontagem ? '#2D2B55' : '#1E1B3A',
        border: isMontagem ? '1.5px solid rgba(5,131,252,0.4)' : '1px solid rgba(255,255,255,0.1)',
      }}
    >
      {/* Handle de drag */}
      <span
        {...listeners}
        aria-hidden="true"
        className="text-white/30 hover:text-white/60 flex-shrink-0 cursor-grab active:cursor-grabbing"
        style={{ fontSize: 16, letterSpacing: -2 }}
      >⠿</span>

      {/* Badge (número ou letra) */}
      <span
        className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-xs font-bold"
        style={isMontagem
          ? { backgroundColor: '#0583FC', color: '#fff' }
          : { backgroundColor: '#F0CA62', color: '#111827' }
        }
        aria-label={isMontagem ? `Linha ${badge}` : `Bloco ${badge}`}
      >
        {badge}
      </span>

      {/* Código */}
      <code className="text-white/90 text-xs sm:text-sm font-mono flex-1 text-left leading-snug">
        {block.code}
      </code>
    </div>
  )
}

// ── Destaque de palavras-chave no enunciado ────────────────────────────────────
function EnunciadoComKeywords({ texto, palavrasChave = [] }) {
  if (!palavrasChave.length) return <span>{texto}</span>
  const pattern = new RegExp(`(${palavrasChave.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  const parts = texto.split(pattern)
  return (
    <>
      {parts.map((part, i) =>
        palavrasChave.some(k => k.toLowerCase() === part.toLowerCase())
          ? <span key={i} className="font-bold" style={{ color: '#F0CA62' }}>{part}</span>
          : <span key={i}>{part}</span>
      )}
    </>
  )
}

// ── Step3ExercicioGuiado ───────────────────────────────────────────────────────
export default function Step3ExercicioGuiado({ content, onContinue, onBack, saving }) {
  const {
    enunciado = '',
    palavras_chave = [],
    blocos_iniciais = [],
    blocos_bancada = [],
    solucao_correta = [],
    dica = '',
  } = content

  const [montagem,    setMontagem]    = useState(blocos_iniciais)
  const [bancada,     setBancada]     = useState(blocos_bancada)
  const [feedback,    setFeedback]    = useState(null)      // null | 'success' | 'warning'
  const [hintVisible, setHintVisible] = useState(false)
  const [activeId,    setActiveId]    = useState(null)
  const [announcement, setAnnouncement] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const findBlock = useCallback((id) => {
    return montagem.find(b => b.id === id) || bancada.find(b => b.id === id)
  }, [montagem, bancada])

  function handleDragStart({ active }) {
    setActiveId(active.id)
  }

  function handleDragEnd({ active, over }) {
    setActiveId(null)
    if (!over) return

    const inMontagem = (id) => montagem.some(b => b.id === id)
    const inBancada  = (id) => bancada.some(b => b.id === id)

    const srcMontagem = inMontagem(active.id)
    const dstMontagem = inMontagem(over.id) || over.id === 'montagem-drop'
    const srcBancada  = inBancada(active.id)
    const dstBancada  = inBancada(over.id) || over.id === 'bancada-drop'

    if (srcMontagem && dstMontagem) {
      // Reordenar dentro da montagem
      const oldIdx = montagem.findIndex(b => b.id === active.id)
      const newIdx = montagem.findIndex(b => b.id === over.id)
      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        setMontagem(prev => arrayMove(prev, oldIdx, newIdx))
        setAnnouncement(`Bloco movido para a posição ${newIdx + 1}`)
      }
    } else if (srcBancada && dstMontagem) {
      // Mover da bancada para a montagem
      const block = bancada.find(b => b.id === active.id)
      const overIdx = montagem.findIndex(b => b.id === over.id)
      setBancada(prev => prev.filter(b => b.id !== active.id))
      setMontagem(prev => {
        const next = [...prev]
        const insertAt = overIdx >= 0 ? overIdx + 1 : next.length
        next.splice(insertAt, 0, block)
        return next
      })
      setAnnouncement(`Bloco ${block.label} adicionado à área de montagem`)
    } else if (srcMontagem && dstBancada) {
      // Devolver da montagem para a bancada (apenas blocos da bancada original)
      const isInitial = blocos_iniciais.some(b => b.id === active.id)
      if (!isInitial) {
        const block = montagem.find(b => b.id === active.id)
        setMontagem(prev => prev.filter(b => b.id !== active.id))
        setBancada(prev => [...prev, block])
        setAnnouncement(`Bloco devolvido para a bancada`)
      }
    }

    // Reset feedback ao mover blocos
    setFeedback(null)
  }

  function handleVerify() {
    const ids = montagem.map(b => b.id)
    const correct = JSON.stringify(ids) === JSON.stringify(solucao_correta)
    setFeedback(correct ? 'success' : 'warning')
  }

  function handleReset() {
    setMontagem(blocos_iniciais)
    setBancada(blocos_bancada)
    setFeedback(null)
    setHintVisible(false)
  }

  const activeBlock = activeId ? findBlock(activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {/* Anúncios para leitores de tela */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</div>

      <div className="flex flex-col gap-5">

        {/* Enunciado do desafio */}
        <SectionTitle>Seu Desafio</SectionTitle>
        <div className="rounded-xl p-4 text-white text-sm sm:text-base font-semibold leading-relaxed"
          style={{ backgroundColor: '#1E1B3A' }}>
          <EnunciadoComKeywords texto={enunciado} palavrasChave={palavras_chave} />
        </div>

        {/* Instrução */}
        <p className="flex items-start gap-2 text-white/80 text-xs sm:text-sm">
          <span className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-brand-yellow
            flex items-center justify-center text-brand-yellow font-bold text-xs"
            style={{ borderColor: '#F0CA62', color: '#F0CA62' }}
            aria-hidden="true">i</span>
          Arraste os blocos da bancada para a área de montagem na ordem certa.
        </p>

        {/* Área de montagem */}
        <div>
          <SectionTitle>Área de Montagem</SectionTitle>
          <div className="mt-2">
            <SortableContext items={montagem.map(b => b.id)} strategy={verticalListSortingStrategy}>
              <div
                id="montagem-drop"
                className="rounded-xl p-3 flex flex-col gap-2 min-h-[80px]"
                style={{
                  backgroundColor: '#14122B',
                  border: '2px dashed rgba(255,255,255,0.25)',
                }}
                aria-label="Área de montagem"
              >
                {montagem.length === 0 && (
                  <p className="text-white/30 text-center text-sm py-4 select-none">
                    SOLTE OS BLOCOS AQUI
                  </p>
                )}
                {montagem.map((block, index) => (
                  <SortableBlock key={block.id} block={block} isMontagem position={index + 1} />
                ))}
              </div>
            </SortableContext>
          </div>
        </div>

        {/* Bancada de blocos */}
        {bancada.length > 0 && (
          <div>
            <SortableContext items={bancada.map(b => b.id)} strategy={verticalListSortingStrategy}>
              <div
                id="bancada-drop"
                className="flex flex-col gap-2"
                aria-label="Bancada de blocos disponíveis"
              >
                {bancada.map((block) => (
                  <SortableBlock key={block.id} block={block} isMontagem={false} />
                ))}
              </div>
            </SortableContext>
          </div>
        )}

        {/* Dica */}
        <div className="flex flex-col gap-2">
          <HintButton
            onClick={() => setHintVisible(v => !v)}
            label={hintVisible ? 'Ocultar dica' : 'Ver dica'}
          />
          {hintVisible && dica && <HighlightedBox>{dica}</HighlightedBox>}
        </div>

        {/* Feedback */}
        {feedback === 'success' && (
          <FeedbackBox type="success"
            message="Ótimo! A sequência está correta. Você montou o programa com sucesso!" />
        )}
        {feedback === 'warning' && (
          <FeedbackBox type="warning"
            message="Quase lá! A sequência ainda não está certa. Tente rearranjar os blocos." />
        )}

        {/* Rodapé: Dica | Verificar (lado a lado) */}
        <div className="flex gap-3 pt-2">
          <SecondaryButton
            onClick={handleReset}
            disabled={saving}
            className="flex-1"
          >
            Recomeçar
          </SecondaryButton>
          <PrimaryButton
            onClick={feedback === 'success' ? onContinue : handleVerify}
            disabled={saving}
            className="flex-1"
          >
            {saving ? 'Salvando…'
              : feedback === 'success' ? 'Continuar →'
              : 'Verificar ✓'}
          </PrimaryButton>
        </div>

        <SecondaryButton onClick={onBack} disabled={saving}>
          Voltar
        </SecondaryButton>

      </div>

      {/* Overlay do bloco sendo arrastado */}
      <DragOverlay>
        {activeBlock && (
          <div
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 shadow-2xl opacity-90"
            style={{ backgroundColor: '#2D2B55', border: '1.5px solid #0583FC' }}
          >
            <span className="text-white/50" aria-hidden="true" style={{ fontSize: 16, letterSpacing: -2 }}>⠿</span>
            <code className="text-white/90 text-xs sm:text-sm font-mono">{activeBlock.code}</code>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
