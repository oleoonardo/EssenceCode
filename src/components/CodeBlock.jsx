import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

const CODE_STYLE = {
  background:   '#1E1B3A',
  borderRadius: '0.5rem',
  fontSize:     '0.85rem',
  margin:       0,
  padding:      '1rem',
}

export default function CodeBlock({ language = 'c', children, filename, className = '' }) {
  return (
    <figure className={`rounded-lg overflow-hidden ${className}`} style={{ background: '#1E1B3A' }}>
      {filename && (
        <figcaption
          className="flex items-center gap-2 px-4 py-2 text-xs text-white/50 font-mono border-b border-white/10"
          style={{ background: '#252547' }}
        >
          <span aria-hidden="true">📄</span>
          {filename}
        </figcaption>
      )}
      <div
        tabIndex={0}
        role="region"
        aria-label={filename ? `Código: ${filename}` : 'Bloco de código'}
        className="overflow-x-auto focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-inset"
      >
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={CODE_STYLE}
          wrapLongLines={false}
        >
          {String(children)}
        </SyntaxHighlighter>
      </div>
    </figure>
  )
}
