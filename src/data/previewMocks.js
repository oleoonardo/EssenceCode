// Mocks de conteúdo para a rota /preview/etapa{3,4}.
// Extraídos do seed supabase/seed/module4_while.sql para permitir captura
// de telas-chave sem depender do Supabase / autenticação.

export const previewStep3Content = {
  titulo_etapa:  'Exercício Guiado',
  titulo_modulo: 'Módulo 4: Estruturas de Repetição',
  enunciado:
    'Monte um programa que enche o copo de água. O copo começa vazio e precisa chegar a 200 ml, despejando 50 ml por vez.',
  palavras_chave: ['enche o copo de água', '200 ml', '50 ml'],
  blocos_iniciais: [
    { id: 'init1', numero: 1, code: '#include <stdio.h>' },
    { id: 'init2', numero: 2, code: 'int main() {' },
  ],
  blocos_bancada: [
    { id: 'b_a', label: 'A', code: '    int nivel_agua = 0;' },
    { id: 'b_b', label: 'B', code: '        nivel_agua = nivel_agua + 50;' },
    { id: 'b_c', label: 'C', code: '    printf("Copo cheio\\n");' },
    { id: 'b_d', label: 'D', code: '    while (nivel_agua < 200) {' },
    { id: 'b_e', label: 'E', code: '        printf("Despejei mais 50 ml\\n");' },
    { id: 'b_f', label: 'F', code: '    }' },
    { id: 'b_g', label: 'G', code: '    return 0;' },
    { id: 'b_h', label: 'H', code: '}' },
  ],
  solucao_correta: ['init1', 'init2', 'b_a', 'b_d', 'b_b', 'b_e', 'b_f', 'b_c', 'b_g', 'b_h'],
  dica:
    'Comece declarando a variável nivel_agua. Em seguida vem o while com a condição. Dentro do loop: atualize o nível e mostre a mensagem. Depois do loop: mostre que o copo encheu.',
}

export const previewStep4Content = {
  titulo_etapa:  'Experimentação',
  titulo_modulo: 'Módulo 4: Estruturas de Repetição',
  texto_motivador:
    'O programa que você montou está aqui, agora editável. Faça pequenas mudanças e veja o que acontece. Errar faz parte.',
  desafios: [
    {
      id: 'd1',
      enunciado:
        'Encha um copo maior. Mude o programa para que o copo chegue a 500 ml em vez de 200.',
      codigo_base:
        '#include <stdio.h>\n\nint main() {\n    // Começamos com o copo vazio\n    int nivel_agua = 0;\n\n    while (nivel_agua < 200) {\n        nivel_agua = nivel_agua + 50;\n        printf("Despejei mais 50 ml\\n");\n    }\n\n    printf("Copo cheio\\n");\n\n    return 0;\n}',
      saida_esperada:
        'Despejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nCopo cheio',
      feedback_sucesso:
        'O programa rodou. Repare quantas vezes a mensagem apareceu. O copo agora precisa de 10 despejos para encher — porque 500 ÷ 50 = 10.',
    },
  ],
}
