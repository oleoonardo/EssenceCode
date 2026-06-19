import { describe, it, expect } from 'vitest'
import { runCode, validateCode } from './codeExecutor'

describe('runCode', () => {
  it('retorna uma saída simulada e sem erro', async () => {
    const result = await runCode('int main() { return 0; }')
    expect(result).toEqual({
      output: '[Simulação] Código recebido pelo sistema.',
      error: null,
    })
  })

  it('é assíncrona (retorna uma Promise)', () => {
    expect(runCode('qualquer')).toBeInstanceOf(Promise)
  })
})

describe('validateCode', () => {
  it('aceita correspondência exata após normalização', async () => {
    const { correct } = await validateCode('10\n9\n8', '10\n9\n8')
    expect(correct).toBe(true)
  })

  it('tolera espaços e quebras extras (normalização de whitespace)', async () => {
    const { correct } = await validateCode('  10   9    8  ', '10\n9\n8')
    expect(correct).toBe(true)
  })

  it('aceita quando cada linha esperada aparece no texto do aluno (comparação por linhas)', async () => {
    const studentCode = 'printf("10");\nprintf("9");\nprintf("8");'
    const { correct } = await validateCode(studentCode, '10\n9\n8')
    expect(correct).toBe(true)
  })

  it('ignora linhas vazias da saída esperada', async () => {
    const { correct } = await validateCode('10\n9', '10\n\n9\n')
    expect(correct).toBe(true)
  })

  it('rejeita quando o código não produz a saída esperada', async () => {
    const { correct } = await validateCode('printf("ola");', '10\n9\n8')
    expect(correct).toBe(false)
  })

  it('sempre retorna um objeto com a propriedade booleana correct', async () => {
    const result = await validateCode('x', 'y')
    expect(result).toHaveProperty('correct')
    expect(typeof result.correct).toBe('boolean')
  })

  it('rejeita código vazio', async () => {
    const { correct } = await validateCode('   ', '10\n9')
    expect(correct).toBe(false)
  })

  // Validação estrutural: números gerados por laço (a contagem regressiva nunca
  // tem 9,8,7… escritos no código). Antes esse caso correto era marcado errado.
  it('aceita uma solução com while cujos números são gerados pelo laço', async () => {
    const code = [
      '#include <stdio.h>',
      'int main() {',
      '  int i = 10;',
      '  while (i >= 1) { printf("%d\\n", i); i = i - 1; }',
      '  printf("Lançar!\\n");',
      '  return 0;',
      '}',
    ].join('\n')
    const { correct } = await validateCode(code, '10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLançar!')
    expect(correct).toBe(true)
  })

  it('rejeita uma solução de laço que esquece o texto literal exigido', async () => {
    const code = 'int i=10; while(i>=1){ printf("%d\\n", i); i--; }'
    const { correct } = await validateCode(code, '10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLançar!')
    expect(correct).toBe(false) // falta imprimir "Lançar!"
  })

  it('rejeita números esperados quando não há laço nem os valores literais', async () => {
    const { correct } = await validateCode('printf("oi");', '10\n9\n8')
    expect(correct).toBe(false)
  })

  it('aceita texto repetido impresso dentro de um laço (etapa de experimentação)', async () => {
    const code = 'for (int i=0;i<10;i++) printf("Despejei mais 50 ml\\n"); printf("Copo cheio");'
    const esperado = Array(10).fill('Despejei mais 50 ml').join('\n') + '\nCopo cheio'
    const { correct } = await validateCode(code, esperado)
    expect(correct).toBe(true)
  })
})
