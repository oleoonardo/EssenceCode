export default function HighlightedBox({ children }) {
  return (
    <div
      className="rounded-r-lg p-4 text-white text-sm sm:text-base leading-relaxed"
      style={{
        backgroundColor: '#1E1B3A',
        borderLeft: '4px solid #F0CA62',
      }}
    >
      {children}
    </div>
  )
}
