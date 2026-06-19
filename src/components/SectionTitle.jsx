export default function SectionTitle({ children }) {
  return (
    <h2
      className="text-brand-yellow font-bold text-base sm:text-lg tracking-wide uppercase"
      style={{ color: '#F0CA62' }}
    >
      {children}
    </h2>
  )
}
