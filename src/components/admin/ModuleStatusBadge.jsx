const STATUS_STYLES = {
  publicado:  { bg: '#052e16', border: '#16a34a', text: '#4ade80', label: 'Publicado' },
  rascunho:   { bg: '#422006', border: '#d97706', text: '#fbbf24', label: 'Rascunho'  },
  arquivado:  { bg: '#1e1e2a', border: '#64748b', text: '#94a3b8', label: 'Arquivado' },
}

export default function ModuleStatusBadge({ status }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.rascunho
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border"
      style={{ backgroundColor: s.bg, borderColor: s.border, color: s.text }}
    >
      {s.label}
    </span>
  )
}
