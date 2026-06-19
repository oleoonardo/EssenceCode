import SectionTitle from './SectionTitle'
import HighlightedBox from './HighlightedBox'
import CodeBlock from './CodeBlock'

// ── FlowchartBlock ─────────────────────────────────────────────────────────────
function FlowchartBlock({ steps = [] }) {
  return (
    <div className="flex flex-col gap-1" role="list" aria-label="Fluxo de execução">
      {steps.map((s, i) => (
        <div key={i} role="listitem">
          <div
            className="rounded-xl p-4 text-center"
            style={{ backgroundColor: '#252547' }}
          >
            <p className="text-white font-bold text-sm sm:text-base">{s.title}</p>
            {s.description && (
              <p className="text-white/70 text-xs sm:text-sm mt-1">{s.description}</p>
            )}
          </div>
          {i < steps.length - 1 && (
            <div className="flex justify-center py-1 text-white/30 text-lg" aria-hidden="true">↓</div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── SynthesisBlock ─────────────────────────────────────────────────────────────
function SynthesisBlock({ title, rows = [] }) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ backgroundColor: '#1E1B3A' }}>
      {title && (
        <div className="text-center py-2 border-b border-white/10">
          <span className="text-brand-yellow font-bold text-sm sm:text-base tracking-wide uppercase"
            style={{ color: '#F0CA62' }}>
            {title}
          </span>
        </div>
      )}
      <div className="divide-y divide-white/10">
        {rows.map((row, i) => (
          <div key={i} className="grid items-start gap-2 px-4 py-3"
            style={{ gridTemplateColumns: '1fr auto 1fr' }}>
            <div>
              <p className="text-brand-teal text-xs font-bold uppercase mb-0.5"
                style={{ color: '#4D96BF' }}>No mundo real</p>
              <p className="text-white/90 text-xs sm:text-sm">{row.real}</p>
            </div>
            <div className="flex items-center self-center text-white/30 font-bold px-1"
              aria-hidden="true">→</div>
            <div>
              <p className="text-brand-teal text-xs font-bold uppercase mb-0.5"
                style={{ color: '#4D96BF' }}>No código</p>
              <p className="text-white/90 text-xs sm:text-sm">{row.code}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── ContentBlockRenderer ───────────────────────────────────────────────────────
export default function ContentBlockRenderer({ blocks = [] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'section_title':
            return <SectionTitle key={i}>{block.content}</SectionTitle>

          case 'paragraph':
            return (
              <p key={i}
                className="text-white font-semibold text-sm sm:text-base leading-relaxed">
                {block.content}
              </p>
            )

          case 'code':
            return (
              <CodeBlock key={i} language={block.language ?? 'c'} filename={block.filename}>
                {block.content}
              </CodeBlock>
            )

          case 'highlight':
            return <HighlightedBox key={i}>{block.content}</HighlightedBox>

          case 'flowchart':
            return <FlowchartBlock key={i} steps={block.steps} />

          case 'synthesis':
            return <SynthesisBlock key={i} title={block.title} rows={block.rows} />

          default:
            return null
        }
      })}
    </div>
  )
}
