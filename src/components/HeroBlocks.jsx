import { useId } from 'react'

function BooksIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      <line x1="12" y1="6" x2="16" y2="6"/>
      <line x1="12" y1="10" x2="16" y2="10"/>
    </svg>
  )
}

function TerminalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
      <polyline points="4 17 10 11 4 5"/>
      <line x1="12" y1="19" x2="20" y2="19"/>
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#EC4899" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
      <polyline points="16 18 22 12 16 6"/>
      <polyline points="8 6 2 12 8 18"/>
    </svg>
  )
}

function PillBlock({ bgColor, iconBg, icon, barColor }) {
  return (
    <div className="flex items-center rounded-full overflow-hidden shadow-lg"
      style={{ backgroundColor: bgColor }}>
      <div className="flex items-center justify-center w-14 h-14 flex-shrink-0"
        style={{ backgroundColor: iconBg }}>
        {icon}
      </div>
      <div className="px-5 py-3 flex items-center">
        <div className="h-3 rounded-full opacity-50"
          style={{ width: '80px', backgroundColor: barColor }}/>
      </div>
    </div>
  )
}

function CurvedArrow({ reverse }) {
  const uid = useId()
  const markerId = `ah-${uid}`
  const path = reverse
    ? 'M 145 45 Q 80 5 20 45'
    : 'M 20 45 Q 80 5 145 45'
  return (
    <svg viewBox="0 0 160 50" className="w-full h-10" aria-hidden="true" fill="none">
      <defs>
        <marker id={markerId} markerWidth="8" markerHeight="6" refX="6" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#94A3B8"/>
        </marker>
      </defs>
      <path d={path} stroke="#94A3B8" strokeWidth="1.5" markerEnd={`url(#${markerId})`}/>
    </svg>
  )
}

export default function HeroBlocks() {
  return (
    <div className="w-full flex flex-col" role="presentation" aria-hidden="true">

      <div className="flex justify-start pr-12">
        <PillBlock bgColor="#4F68E0" iconBg="#3A52C7" icon={<BooksIcon />}
          barColor="rgba(255,255,255,0.5)"/>
      </div>

      <CurvedArrow />

      <div className="flex justify-end pl-12">
        <PillBlock bgColor="#22C55E" iconBg="#16A34A" icon={<TerminalIcon />}
          barColor="rgba(255,255,255,0.5)"/>
      </div>

      <CurvedArrow reverse />

      <div className="flex justify-start pr-12">
        <PillBlock bgColor="#E2E8F0" iconBg="#CBD5E1" icon={<CodeIcon />}
          barColor="rgba(30,41,59,0.3)"/>
      </div>

    </div>
  )
}
