import { z } from 'zod'

export const moduleBaseSchema = z.object({
  titulo:   z.string().min(3, 'Mínimo 3 caracteres'),
  descricao: z.string().min(10, 'Mínimo 10 caracteres'),
  numero:   z.number().int().positive('Deve ser positivo'),
})

export const step1Schema = z.object({
  objetivos:       z.array(z.string().min(1, 'Objetivo não pode ser vazio')).min(1, 'Ao menos 1 objetivo'),
  ilustracao_url:  z.string().url('URL inválida').optional().or(z.literal('')),
  paragrafos:      z.array(z.string().min(1, 'Parágrafo não pode ser vazio')).min(1, 'Ao menos 1 parágrafo'),
  texto_transicao: z.string().min(1, 'Texto de transição obrigatório'),
})

export const step2BlockSchema = z.discriminatedUnion('type', [
  z.object({
    type:    z.literal('section_title'),
    content: z.string().min(1, 'Título não pode ser vazio'),
  }),
  z.object({
    type:    z.literal('paragraph'),
    content: z.string().min(1, 'Parágrafo não pode ser vazio'),
  }),
  z.object({
    type:     z.literal('code'),
    content:  z.string().min(1, 'Código não pode ser vazio'),
    language: z.string().default('c'),
  }),
  z.object({
    type:    z.literal('highlight'),
    content: z.string().min(1, 'Texto não pode ser vazio'),
  }),
  z.object({
    type:  z.literal('flowchart'),
    steps: z.array(
      z.object({ title: z.string().min(1), description: z.string().min(1) })
    ).min(2, 'Ao menos 2 passos no fluxograma'),
  }),
  z.object({
    type:  z.literal('synthesis'),
    title: z.string().min(1),
    rows:  z.array(
      z.object({ real: z.string().min(1), code: z.string().min(1) })
    ).min(1, 'Ao menos 1 linha na síntese'),
  }),
])

export const step2Schema = z.object({
  blocks: z.array(step2BlockSchema).min(1, 'Ao menos 1 bloco de conteúdo'),
})

export const step3Schema = z.object({
  enunciado:       z.string().min(1, 'Enunciado obrigatório'),
  palavras_chave:  z.array(z.string()).default([]),
  blocos_iniciais: z.array(z.object({
    id:     z.string(),
    numero: z.number(),
    code:   z.string().min(1),
  })).min(1, 'Ao menos 1 bloco inicial'),
  blocos_bancada:  z.array(z.object({
    id:    z.string(),
    label: z.string(),
    code:  z.string().min(1),
  })).min(2, 'Ao menos 2 blocos na bancada'),
  solucao_correta: z.array(z.string()).min(1, 'Solução correta obrigatória'),
  dica:            z.string().optional().default(''),
})

export const step4Schema = z.object({
  texto_motivador: z.string().min(1, 'Texto motivador obrigatório'),
  desafios: z.array(z.object({
    id:               z.string(),
    enunciado:        z.string().min(1),
    codigo_base:      z.string().min(1),
    saida_esperada:   z.string().min(1),
    feedback_sucesso: z.string().min(1),
  })).min(1, 'Ao menos 1 desafio'),
})

export const step5Schema = z.object({
  texto_introducao:  z.string().min(1, 'Texto de introdução obrigatório'),
  desafio_titulo:    z.string().default('DESAFIO AUTORAL'),
  desafio_nome:      z.string().min(1, 'Nome do desafio obrigatório'),
  desafio_enunciado: z.string().min(1, 'Enunciado obrigatório'),
  palavras_chave:    z.array(z.string()).default([]),
  requisitos:        z.array(z.string().min(1)).min(1, 'Ao menos 1 requisito'),
  saida_esperada:    z.string().min(1, 'Saída esperada obrigatória'),
  dica:              z.string().optional().default(''),
  resumo_para_revisao: z.object({
    titulo: z.string().min(1),
    items:  z.array(z.string().min(1)).min(1, 'Ao menos 1 item no resumo'),
  }),
})

export const summarySchema = z.object({
  sintese_itens:     z.array(z.string().min(1)).min(1, 'Ao menos 1 item na síntese'),
  proximo_modulo_id: z.string().uuid().nullable().optional(),
})

export const STEP_SCHEMAS = {
  1: step1Schema,
  2: step2Schema,
  3: step3Schema,
  4: step4Schema,
  5: step5Schema,
  summary: summarySchema,
}

export function validateStep(stepNumber, data) {
  const schema = STEP_SCHEMAS[stepNumber]
  if (!schema) return { valid: true, errors: {} }
  const result = schema.safeParse(data)
  if (result.success) return { valid: true, errors: {} }
  const errors = {}
  // Zod 4: as falhas ficam em `issues` (o alias `errors` foi removido).
  result.error.issues.forEach(e => {
    const key = e.path.join('.')
    errors[key] = e.message
  })
  return { valid: false, errors }
}
