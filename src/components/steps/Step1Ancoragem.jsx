import HighlightedBox from '../HighlightedBox'
import { PrimaryButton } from '../Buttons'
import { useAccessibility } from '../../contexts/AccessibilityContext'

export default function Step1Ancoragem({ content, onContinue, saving }) {
  const { objetivos = [], ilustracao_url, paragrafos = [], texto_transicao } = content
  const { prefs, simplificar } = useAccessibility()
  const resumida = prefs.quantidadeInformacao === 'resumida'

  return (
    <div className="flex flex-col gap-5">

      {/* Objetivos */}
      {objetivos.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Objetivos desta etapa">
          {objetivos.map((obj, i) => (
            <li key={i} className="flex items-start gap-2 text-white font-semibold text-sm sm:text-base">
              <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-white flex-shrink-0" aria-hidden="true" />
              {obj}
            </li>
          ))}
        </ul>
      )}

      {/* Ilustração */}
      {ilustracao_url && (
        <div className="w-full bg-white/5 rounded-lg overflow-hidden flex items-center justify-center">
          <img
            src={ilustracao_url}
            alt="Ilustração da etapa"
            loading="lazy"
            className="w-full h-auto object-cover"
            width={400}
            height={300}
          />
        </div>
      )}

      {/* Parágrafos */}
      {paragrafos.map((p, i) => (
        <p key={i} className="text-white font-bold text-sm sm:text-base leading-relaxed text-center">
          {p}
        </p>
      ))}

      {/* Box de transição — texto de apoio, oculto no modo "Resumida" */}
      {texto_transicao && !resumida && (
        <HighlightedBox>{texto_transicao}</HighlightedBox>
      )}

      {/* Ações */}
      <div className="flex flex-col gap-3 pt-2">
        <PrimaryButton onClick={onContinue} disabled={saving}>
          {saving ? 'Salvando…' : simplificar('Continuar para o Conteúdo Didático', 'Avançar')}
        </PrimaryButton>
      </div>

    </div>
  )
}
