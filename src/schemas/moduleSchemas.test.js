import { describe, it, expect } from 'vitest'
import {
  moduleBaseSchema,
  step2BlockSchema,
  validateStep,
} from './moduleSchemas'

describe('validateStep', () => {
  it('considera válido um número de etapa desconhecido', () => {
    expect(validateStep(99, {})).toEqual({ valid: true, errors: {} })
  })

  it('valida a Etapa 1 com dados corretos', () => {
    const data = {
      objetivos: ['Entender o while'],
      paragrafos: ['Um parágrafo explicativo.'],
      texto_transicao: 'Vamos em frente!',
    }
    expect(validateStep(1, data)).toEqual({ valid: true, errors: {} })
  })

  it('aceita ilustracao_url vazia na Etapa 1', () => {
    const data = {
      objetivos: ['obj'],
      ilustracao_url: '',
      paragrafos: ['par'],
      texto_transicao: 'fim',
    }
    expect(validateStep(1, data).valid).toBe(true)
  })

  it('rejeita a Etapa 1 sem objetivos e mapeia o erro pelo caminho do campo', () => {
    const data = {
      objetivos: [],
      paragrafos: ['par'],
      texto_transicao: 'fim',
    }
    const result = validateStep(1, data)
    expect(result.valid).toBe(false)
    expect(result.errors).toHaveProperty('objetivos')
  })

  it('valida a Etapa 4 com ao menos um desafio completo', () => {
    const data = {
      texto_motivador: 'Experimente!',
      desafios: [{
        id: 'd1',
        enunciado: 'Mude o valor',
        codigo_base: 'int x = 0;',
        saida_esperada: '0',
        feedback_sucesso: 'Muito bem!',
      }],
    }
    expect(validateStep(4, data).valid).toBe(true)
  })

  it('rejeita a Etapa 4 sem desafios', () => {
    const result = validateStep(4, { texto_motivador: 'oi', desafios: [] })
    expect(result.valid).toBe(false)
    expect(result.errors).toHaveProperty('desafios')
  })
})

describe('moduleBaseSchema', () => {
  it('aceita metadados de módulo válidos', () => {
    const result = moduleBaseSchema.safeParse({
      titulo: 'Estruturas de Repetição',
      descricao: 'Aprenda o comando while em C',
      numero: 4,
    })
    expect(result.success).toBe(true)
  })

  it('rejeita número não positivo', () => {
    const result = moduleBaseSchema.safeParse({
      titulo: 'Título',
      descricao: 'Descrição suficiente',
      numero: 0,
    })
    expect(result.success).toBe(false)
  })
})

describe('step2BlockSchema (união discriminada)', () => {
  it('aceita um bloco de código e aplica a linguagem padrão "c"', () => {
    const result = step2BlockSchema.safeParse({
      type: 'code',
      content: 'printf("oi");',
    })
    expect(result.success).toBe(true)
    expect(result.data.language).toBe('c')
  })

  it('rejeita um tipo de bloco inexistente', () => {
    const result = step2BlockSchema.safeParse({ type: 'video', content: 'x' })
    expect(result.success).toBe(false)
  })
})
