const VARIANTS = {
  success: {
    bg:     '#052e16',
    border: '#16a34a',
    text:   '#4ade80',
    icon:   '✓',
  },
  error: {
    bg:     '#2d0a0a',
    border: '#dc2626',
    text:   '#f87171',
    icon:   '✗',
  },
  warning: {
    bg:     '#431407',
    border: '#d97706',
    text:   '#fbbf24',
    icon:   '!',
  },
}

export default function FeedbackBox({ type = 'success', message }) {
  const v = VARIANTS[type] ?? VARIANTS.success
  return (
    <div
      role="alert"
      className="rounded-lg p-4 text-sm sm:text-base leading-relaxed flex items-start gap-3"
      style={{
        backgroundColor: v.bg,
        border: `1.5px solid ${v.border}`,
        color: v.text,
      }}
    >
      <span className="font-bold text-lg leading-none flex-shrink-0" aria-hidden="true">{v.icon}</span>
      <span>{message}</span>
    </div>
  )
}
