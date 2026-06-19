import ContentBlockRenderer from '../ContentBlockRenderer'
import { PrimaryButton, SecondaryButton } from '../Buttons'

export default function Step2ConteudoDidatico({ content, onContinue, onBack, saving }) {
  const { blocks = [] } = content

  return (
    <div className="flex flex-col gap-5">

      {/* Blocos de conteúdo didático */}
      <ContentBlockRenderer blocks={blocks} />

      {/* Ações */}
      <div className="flex flex-col gap-3 pt-2">
        <PrimaryButton onClick={onContinue} disabled={saving}>
          {saving ? 'Salvando…' : 'Continuar para o Exercício Guiado'}
        </PrimaryButton>
        <SecondaryButton onClick={onBack} disabled={saving}>
          Voltar
        </SecondaryButton>
      </div>

    </div>
  )
}
