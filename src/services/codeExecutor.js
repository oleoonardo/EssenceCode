// Camada de validação de código — abordagem ESTRUTURAL (escopo do TCC).
// O navegador não compila/executa C, então não dá para comparar a saída textual
// de verdade — o que era impossível para saídas geradas por laços (ex.: uma
// contagem de 10 a 1, cujos números nunca aparecem escritos no código).
// Em vez disso, validamos se o código do aluno é plausivelmente correto.
// A interface continua async para ser substituível por Judge0 (execução real)
// sem alterar os componentes que a chamam.

/**
 * Simula a execução de código (sem compilação real no browser).
 * Em produção, substituir por uma chamada à API Judge0 ou equivalente.
 */
export async function runCode(_studentCode) {
  return { output: '[Simulação] Código recebido pelo sistema.', error: null }
}

/**
 * Valida o código do aluno contra a saída esperada de forma estrutural:
 *   - Cada linha de TEXTO da saída esperada precisa aparecer literalmente no
 *     código (são as strings que o programa imprime — ex.: "Lançar!").
 *   - Linhas NUMÉRICAS são aceitas se aparecem literalmente OU se o código tem
 *     um laço (for/while/do) que imprime inteiros (%d/%i) — ou seja, números
 *     gerados por repetição, que não apareceriam escritos no código.
 *
 * @param {string} studentCode    - Código digitado pelo aluno
 * @param {string} expectedOutput - Saída correta definida no banco
 * @returns {{ correct: boolean }}
 */
export async function validateCode(studentCode, expectedOutput) {
  const code = studentCode || ''
  if (!code.trim()) return { correct: false }

  const codeLower = code.toLowerCase()
  const linhas = (expectedOutput || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)

  if (linhas.length === 0) return { correct: true }

  const ehNumero   = l => /^-?\d+$/.test(l)
  const temLaco    = /\b(for|while|do)\b/.test(codeLower)
  const imprimeInt = /%\d*l{0,2}[diu]/.test(codeLower)

  const linhasTexto  = linhas.filter(l => !ehNumero(l))
  const linhasNumero = linhas.filter(ehNumero)

  // Strings literais precisam estar presentes no código (comparação sem caixa).
  const textoOk = linhasTexto.every(l => codeLower.includes(l.toLowerCase()))

  // Números: literais OU gerados por um laço que imprime inteiros.
  const numerosOk =
    linhasNumero.length === 0 ||
    linhasNumero.every(l => codeLower.includes(l)) ||
    (temLaco && imprimeInt)

  return { correct: textoOk && numerosOk }
}
