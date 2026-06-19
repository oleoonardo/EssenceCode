-- ============================================================
-- Seed: Módulo 4 — Estruturas de Repetição (comando while)
-- Execute no SQL Editor do Supabase APÓS as migrations 001 e 002
-- Reexecutar é seguro: usa ON CONFLICT DO NOTHING
-- ============================================================

WITH mod AS (
  INSERT INTO public.modules (numero, titulo, descricao, status)
  VALUES (
    4,
    'Estruturas de Repetição',
    'Aprenda a usar o comando while para repetir ações em C.',
    'publicado'
  )
  ON CONFLICT DO NOTHING
  RETURNING id
),

-- ── Etapa 1: Ancoragem no Mundo Real ─────────────────────────
step1 AS (
  INSERT INTO public.module_steps (module_id, step_number, content)
  SELECT id, 1, '{
    "titulo_etapa": "Ancoragem no Mundo Real",
    "titulo_modulo": "Módulo 4: Estruturas de Repetição",
    "objetivos": [
      "Compreender o conceito de repetição",
      "Reconhecer a ideia por trás do comando while"
    ],
    "ilustracao_url": "",
    "paragrafos": [
      "Imagine encher um copo de água com uma jarra. A regra é simples: continue derramando enquanto o copo não estiver cheio. Você repete a mesma ação várias vezes, e só para quando uma condição é atingida.",
      "Na programação, o comando while (Enquanto) funciona da mesma forma. Ele repete um bloco de código enquanto uma condição for verdadeira."
    ],
    "texto_transicao": "Você acabou de reconhecer uma repetição no cotidiano. Na próxima etapa, vamos ver como o while faz isso em código."
  }'::jsonb
  FROM mod
  ON CONFLICT (module_id, step_number) DO NOTHING
),

-- ── Etapa 2: Conteúdo Didático ────────────────────────────────
step2 AS (
  INSERT INTO public.module_steps (module_id, step_number, content)
  SELECT id, 2, '{
    "titulo_etapa": "Conteúdo Didático",
    "titulo_modulo": "Módulo 4: Estruturas de Repetição",
    "blocks": [
      {
        "type": "section_title",
        "content": "A SINTAXE DO while"
      },
      {
        "type": "paragraph",
        "content": "A palavra while vem do inglês e significa enquanto. Ela é seguida de uma condição e de um bloco de código."
      },
      {
        "type": "code",
        "language": "c",
        "content": "while (condição) {\n    bloco de código\n}"
      },
      {
        "type": "paragraph",
        "content": "O bloco se repete enquanto a condição for verdadeira. Quando a condição vira falsa, a repetição para."
      },
      {
        "type": "section_title",
        "content": "VOLTANDO AO COPO DE ÁGUA"
      },
      {
        "type": "paragraph",
        "content": "Vamos transformar a ação de encher o copo em código. O copo está vazio e queremos enchê-lo até 200 ml, despejando 50 ml por vez."
      },
      {
        "type": "code",
        "language": "c",
        "content": "#include <stdio.h>\n\nint main() {\n    // Começamos com o copo vazio\n    int nivel_agua = 0;\n\n    while (nivel_agua < 200) {\n        nivel_agua = nivel_agua + 50;\n        printf(\"Despejei mais 50 ml\\n\");\n    }\n\n    printf(\"Copo cheio\\n\");\n\n    return 0;\n}"
      },
      {
        "type": "section_title",
        "content": "COMO O CÓDIGO FUNCIONA"
      },
      {
        "type": "flowchart",
        "steps": [
          {
            "title": "1. VERIFICAR",
            "description": "O while pergunta: o nível ainda é menor que 200?"
          },
          {
            "title": "2. EXECUTAR",
            "description": "Se sim, despeja mais 50 ml e mostra a mensagem"
          },
          {
            "title": "3. PARAR",
            "description": "Quando o nível chega a 200, a repetição termina"
          }
        ]
      },
      {
        "type": "section_title",
        "content": "DO COPO PARA O CÓDIGO"
      },
      {
        "type": "synthesis",
        "title": "SÍNTESE",
        "rows": [
          {
            "real": "Verifica se o copo está cheio",
            "code": "O while avalia a condição"
          },
          {
            "real": "Despeja mais água",
            "code": "Executa o bloco interno"
          },
          {
            "real": "Para quando o copo enche",
            "code": "Para quando a condição vira falsa"
          }
        ]
      }
    ]
  }'::jsonb
  FROM mod
  ON CONFLICT (module_id, step_number) DO NOTHING
),

-- ── Etapa 3: Exercício Guiado (Parsons) ───────────────────────
step3 AS (
  INSERT INTO public.module_steps (module_id, step_number, content)
  SELECT id, 3, '{
    "titulo_etapa": "Exercício Guiado",
    "titulo_modulo": "Módulo 4: Estruturas de Repetição",
    "enunciado": "Monte um programa que enche o copo de água. O copo começa vazio e precisa chegar a 200 ml, despejando 50 ml por vez.",
    "palavras_chave": ["enche o copo de água", "200 ml", "50 ml"],
    "blocos_iniciais": [
      { "id": "init1", "numero": 1, "code": "#include <stdio.h>" },
      { "id": "init2", "numero": 2, "code": "int main() {" }
    ],
    "blocos_bancada": [
      { "id": "b_a", "label": "A", "code": "    int nivel_agua = 0;" },
      { "id": "b_b", "label": "B", "code": "        nivel_agua = nivel_agua + 50;" },
      { "id": "b_c", "label": "C", "code": "    printf(\"Copo cheio\\n\");" },
      { "id": "b_d", "label": "D", "code": "    while (nivel_agua < 200) {" },
      { "id": "b_e", "label": "E", "code": "        printf(\"Despejei mais 50 ml\\n\");" },
      { "id": "b_f", "label": "F", "code": "    }" },
      { "id": "b_g", "label": "G", "code": "    return 0;" },
      { "id": "b_h", "label": "H", "code": "}" }
    ],
    "solucao_correta": ["init1", "init2", "b_a", "b_d", "b_b", "b_e", "b_f", "b_c", "b_g", "b_h"],
    "dica": "Comece declarando a variável nivel_agua. Em seguida vem o while com a condição. Dentro do loop: atualize o nível e mostre a mensagem. Depois do loop: mostre que o copo encheu."
  }'::jsonb
  FROM mod
  ON CONFLICT (module_id, step_number) DO NOTHING
),

-- ── Etapa 4: Experimentação ───────────────────────────────────
step4 AS (
  INSERT INTO public.module_steps (module_id, step_number, content)
  SELECT id, 4, '{
    "titulo_etapa": "Experimentação",
    "titulo_modulo": "Módulo 4: Estruturas de Repetição",
    "texto_motivador": "O programa que você montou está aqui, agora editável. Faça pequenas mudanças e veja o que acontece. Errar faz parte.",
    "desafios": [
      {
        "id": "d1",
        "enunciado": "Encha um copo maior. Mude o programa para que o copo chegue a 500 ml em vez de 200.",
        "codigo_base": "#include <stdio.h>\n\nint main() {\n    // Começamos com o copo vazio\n    int nivel_agua = 0;\n\n    while (nivel_agua < 200) {\n        nivel_agua = nivel_agua + 50;\n        printf(\"Despejei mais 50 ml\\n\");\n    }\n\n    printf(\"Copo cheio\\n\");\n\n    return 0;\n}",
        "saida_esperada": "Despejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nDespejei mais 50 ml\nCopo cheio",
        "feedback_sucesso": "O programa rodou. Repare quantas vezes a mensagem apareceu. O copo agora precisa de 10 despejos para encher — porque 500 ÷ 50 = 10."
      },
      {
        "id": "d2",
        "enunciado": "Agora encha em porções maiores. Mude o valor 50 para 100 e veja quantas vezes a mensagem aparece.",
        "codigo_base": "#include <stdio.h>\n\nint main() {\n    int nivel_agua = 0;\n\n    while (nivel_agua < 500) {\n        nivel_agua = nivel_agua + 50;\n        printf(\"Despejei mais 50 ml\\n\");\n    }\n\n    printf(\"Copo cheio\\n\");\n\n    return 0;\n}",
        "saida_esperada": "Despejei mais 100 ml\nDespejei mais 100 ml\nDespejei mais 100 ml\nDespejei mais 100 ml\nDespejei mais 100 ml\nCopo cheio",
        "feedback_sucesso": "Ótimo! Com porções de 100 ml, o loop rodou apenas 5 vezes. Quanto maior a porção, menos repetições — isso é o while na prática!"
      }
    ]
  }'::jsonb
  FROM mod
  ON CONFLICT (module_id, step_number) DO NOTHING
),

-- ── Etapa 5: Reflexão (Desafio Autoral) ───────────────────────
step5 AS (
  INSERT INTO public.module_steps (module_id, step_number, content)
  SELECT id, 5, '{
    "titulo_etapa": "Reflexão",
    "titulo_modulo": "Módulo 4: Estruturas de Repetição",
    "texto_introducao": "Hora de escrever do zero. Use o que você já viu para resolver um problema novo, no seu ritmo.",
    "desafio_titulo": "DESAFIO AUTORAL",
    "desafio_nome": "Contagem regressiva",
    "desafio_enunciado": "Crie um programa em C que conte de 10 até 1, mostrando cada número na tela. No final, escreva \"Lançar!\".",
    "palavras_chave": ["conte de 10 até 1", "\"Lançar!\""],
    "requisitos": [
      "Use o comando while",
      "Comece em 10 e termine em 1",
      "Imprima \"Lançar!\" depois da repetição"
    ],
    "saida_esperada": "10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLançar!",
    "dica": "Declare uma variável inteira com valor 10. O while deve rodar enquanto essa variável for maior que 0. Dentro do loop, imprima o valor e depois decremente (subtraia 1).",
    "resumo_para_revisao": {
      "titulo": "Resumo: Estruturas de Repetição",
      "items": [
        "O while repete um bloco de código enquanto a condição for verdadeira",
        "A condição é verificada antes de cada repetição",
        "O bloco interno deve modificar a condição para o loop parar algum dia",
        "Se a condição nunca virar falsa, o loop roda para sempre (loop infinito)"
      ]
    }
  }'::jsonb
  FROM mod
  ON CONFLICT (module_id, step_number) DO NOTHING
),

-- ── Síntese de conclusão ──────────────────────────────────────
summary AS (
  INSERT INTO public.module_completion_summary (module_id, sintese_itens, proximo_modulo_id)
  SELECT id, '[
    "Identificou uma **repetição** no cotidiano usando o copo de água",
    "Entendeu a sintaxe e o fluxo do comando **while**",
    "Montou um programa com blocos no exercício guiado",
    "Modificou código funcional na experimentação",
    "Escreveu sua própria solução do zero"
  ]'::jsonb, null
  FROM mod
  ON CONFLICT (module_id) DO NOTHING
)

SELECT 'Módulo 4 — Estruturas de Repetição cadastrado com sucesso.' AS status;
