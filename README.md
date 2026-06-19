# EssenceCode

Plataforma web de ensino de programação em C, desenvolvida como Trabalho de Conclusão de Curso (TCC II) na UESPI. O EssenceCode aplica um ciclo didático de 5 etapas para introduzir conceitos de programação com foco em acessibilidade cognitiva — atendendo estudantes com TDAH, TEA, dislexia, dificuldades de memória e ansiedade.

---

## Stack Tecnológica

| Categoria | Tecnologia |
|-----------|-----------|
| Framework UI | React 19 + Vite 8 |
| Estilos | Tailwind CSS 4 (com `@theme` para cores customizadas) |
| Roteamento | React Router DOM v7 |
| Backend / Auth | Supabase (PostgreSQL + Auth + Storage + RLS) |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable + @dnd-kit/utilities |
| Editor de código | @uiw/react-codemirror + @codemirror/lang-cpp + @codemirror/theme-one-dark |
| Highlight de código | react-syntax-highlighter (tema vscDarkPlus) |
| Formulários | react-hook-form |
| Validação | zod + @hookform/resolvers |

---

## Telas Implementadas

### Área do Aluno

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | `Home.jsx` | Landing page com hero, apresentação da plataforma e CTA |
| `/login` | `Login.jsx` | Autenticação por e-mail/senha + botão "Continuar como visitante" |
| `/cadastro` | `Cadastro.jsx` | Criação de conta com nome completo, e-mail e senha |
| `/acessibilidade` | `Acessibilidade.jsx` | Painel de configuração de acessibilidade com perfis e ajustes finos |
| `/dashboard` | `Dashboard.jsx` | Hub de aprendizagem: módulos disponíveis, progresso e conquistas |
| `/modulos/:moduleId/etapas/:stepNumber` | `ModulePlayer.jsx` | Player do ciclo didático (5 etapas sequenciais) |
| `/modulos/:moduleId/concluido` | `ModuleConcluded.jsx` | Tela de conclusão com troféu, síntese e navegação para próximo módulo |
| `/preview/etapa/:stepNumber` | `PreviewStep.jsx` | Rota pública de demonstração das etapas 3 e 4 com dados mock (`src/data/previewMocks.js`); não persiste progresso nem depende do Supabase |

> Há também um widget de acessibilidade flutuante (`AccessibilityWidget.jsx`) montado globalmente em todas as telas.

### Área do Educador (Admin)

> Acessível apenas para usuários com `user_role = 'educador'`. Alunos e visitantes são redirecionados para o dashboard.

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/admin/modulos` | `AdminModuleList.jsx` | Listagem de todos os módulos com filtros por status, busca e menu de ações |
| `/admin/modulos/:moduleId/editar` | `AdminModuleEditor.jsx` | Editor completo do módulo com sidebar de etapas, auto-save e Ctrl+S |
| `/admin/modulos/:moduleId/preview/etapa/:stepNumber` | `AdminModulePreview.jsx` | Preview do ciclo didático reutilizando o StepRenderer do aluno |

---

## O Ciclo Didático

Cada módulo percorre **5 etapas obrigatórias e sequenciais**. O aluno só avança após completar a etapa atual. O progresso é salvo no Supabase a cada avanço.

### Etapa 1 — Ancoragem no Mundo Real
Conecta o conceito de programação a uma situação cotidiana. Exibe objetivos de aprendizagem, ilustração e parágrafos explicativos. O aluno avança sem precisar responder nada.

### Etapa 2 — Conteúdo Didático
Apresenta o conteúdo técnico por meio de **blocos** de tipos variados:

| Tipo de bloco | Renderização |
|--------------|-------------|
| `section_title` | Título em amarelo, caixa-alta |
| `paragraph` | Parágrafo de texto |
| `code` | Bloco de código com syntax highlighting (react-syntax-highlighter) |
| `highlight` | Caixa destacada com borda amarela |
| `flowchart` | Cards empilhados com seta ↓ entre eles |
| `synthesis` | Tabela "No Mundo Real → No Código" |

### Etapa 3 — Exercício Guiado (Parsons)
O aluno **monta um programa arrastando blocos** para a área de montagem na ordem correta. Implementado com @dnd-kit; suporta mouse, toque e teclado. O botão "Verificar" compara a ordem montada com a solução correta armazenada no banco.

### Etapa 4 — Experimentação
Apresenta 1 ou mais **desafios com editor de código editável** (CodeMirror). O aluno modifica o código-base e clica em "Executar". A saída é comparada com a saída esperada cadastrada pelo educador. Um feedback contextual aparece ao acertar.

### Etapa 5 — Reflexão (Desafio Autoral)
O aluno **escreve um programa do zero** em um editor vazio. Pode consultar o painel de revisão (slide-in lateral com `<dialog>` nativo) sem sair da etapa. Ao verificar, o código é validado contra a saída esperada. Ao acertar, o botão "Concluir Módulo" é liberado.

---

## Banco de Dados (Supabase)

### Tabela `modules`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK) | Identificador único |
| `numero` | INTEGER | Número de ordem do módulo |
| `titulo` | TEXT | Título exibido para o aluno |
| `descricao` | TEXT | Descrição curta exibida no dashboard |
| `status` | TEXT | `rascunho` \| `publicado` \| `arquivado` |
| `criado_por` | UUID (FK → auth.users) | Educador que criou o módulo |
| `created_at` | TIMESTAMPTZ | Data de criação |
| `updated_at` | TIMESTAMPTZ | Atualizado automaticamente via trigger |

### Tabela `module_steps`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK) | Identificador único |
| `module_id` | UUID (FK → modules) | Módulo pai |
| `step_number` | INTEGER (1–5) | Número da etapa |
| `content` | JSONB | Conteúdo completo da etapa (schema varia por etapa) |
| `created_at` | TIMESTAMPTZ | — |
| `updated_at` | TIMESTAMPTZ | Atualizado via trigger |

**Constraint:** `UNIQUE (module_id, step_number)`

#### Schema JSONB por etapa

<details>
<summary>Etapa 1 — Ancoragem</summary>

```json
{
  "titulo_etapa": "Ancoragem no Mundo Real",
  "titulo_modulo": "Módulo N: Título",
  "objetivos": ["objetivo 1", "objetivo 2"],
  "ilustracao_url": "https://...",
  "paragrafos": ["parágrafo 1", "parágrafo 2"],
  "texto_transicao": "Texto exibido ao final da etapa"
}
```
</details>

<details>
<summary>Etapa 2 — Conteúdo Didático</summary>

```json
{
  "titulo_etapa": "Conteúdo Didático",
  "blocks": [
    { "type": "section_title", "content": "Título" },
    { "type": "paragraph", "content": "Texto" },
    { "type": "code", "language": "c", "content": "int main() {}" },
    { "type": "highlight", "content": "Texto destacado" },
    { "type": "flowchart", "steps": [{ "title": "1.", "description": "..." }] },
    { "type": "synthesis", "title": "SÍNTESE", "rows": [{ "real": "...", "code": "..." }] }
  ]
}
```
</details>

<details>
<summary>Etapa 3 — Exercício Guiado (Parsons)</summary>

```json
{
  "titulo_etapa": "Exercício Guiado",
  "enunciado": "Monte o programa que...",
  "palavras_chave": ["palavra1", "palavra2"],
  "blocos_iniciais": [
    { "id": "init1", "numero": 1, "code": "#include <stdio.h>" }
  ],
  "blocos_bancada": [
    { "id": "b_a", "label": "A", "code": "    int x = 0;" }
  ],
  "solucao_correta": ["init1", "init2", "b_a", "b_b"],
  "dica": "Dica para o estudante"
}
```
</details>

<details>
<summary>Etapa 4 — Experimentação</summary>

```json
{
  "titulo_etapa": "Experimentação",
  "texto_motivador": "Faça pequenas mudanças e veja o que acontece.",
  "desafios": [
    {
      "id": "d1",
      "enunciado": "Mude X para Y",
      "codigo_base": "#include <stdio.h>\n...",
      "saida_esperada": "linha1\nlinha2",
      "feedback_sucesso": "Parabéns! Repare que..."
    }
  ]
}
```
</details>

<details>
<summary>Etapa 5 — Reflexão</summary>

```json
{
  "titulo_etapa": "Reflexão",
  "texto_introducao": "Hora de escrever do zero.",
  "desafio_titulo": "DESAFIO AUTORAL",
  "desafio_nome": "Nome do desafio",
  "desafio_enunciado": "Crie um programa que...",
  "palavras_chave": ["palavra"],
  "requisitos": ["Use o while", "Comece em 10"],
  "saida_esperada": "10\n9\n...",
  "dica": "Dica opcional",
  "resumo_para_revisao": {
    "titulo": "Resumo: Tema",
    "items": ["O while repete enquanto...", "..."]
  }
}
```
</details>

---

### Tabela `user_progress`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK) | — |
| `user_id` | UUID (FK → auth.users) | Aluno |
| `module_id` | UUID (FK → modules) | Módulo |
| `current_step` | INTEGER (1–6) | Etapa atual (6 = módulo concluído) |
| `completed_at` | TIMESTAMPTZ | Preenchido quando current_step = 6 |
| `updated_at` | TIMESTAMPTZ | — |

**Constraint:** `UNIQUE (user_id, module_id)`

---

### Tabela `module_completion_summary`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK) | — |
| `module_id` | UUID (FK → modules, UNIQUE) | Módulo pai |
| `sintese_itens` | JSONB | Array de strings (suporta `**negrito**`) |
| `proximo_modulo_id` | UUID (FK → modules, nullable) | Próximo módulo sugerido |
| `created_at` | TIMESTAMPTZ | — |

---

### Tabela `user_achievements`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK) | — |
| `user_id` | UUID (FK → auth.users) | Aluno |
| `module_id` | UUID (FK → modules) | Módulo concluído |
| `titulo` | TEXT | Ex: "Você dominou: Estruturas de Repetição" |
| `conquistado_em` | TIMESTAMPTZ | Data da conquista |

**Constraint:** `UNIQUE (user_id, module_id)`

---

### Tabela `profiles`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (PK, FK → auth.users) | Mesmo ID do usuário Supabase Auth |
| `nome_completo` | TEXT | Preenchido automaticamente no signup via trigger |
| `user_role` | TEXT | `aluno` (padrão) \| `educador` |
| `created_at` | TIMESTAMPTZ | — |

> O campo `user_role` só pode ser alterado via SQL com permissão de service role. A RLS impede que o próprio usuário mude seu role pela API.

---

### Tabela `preferencias_acessibilidade`

Persiste as configurações de acessibilidade dos usuários autenticados (visitantes mantêm em memória/localStorage). As colunas espelham o mapeamento em [`AccessibilityContext.jsx`](src/contexts/AccessibilityContext.jsx).

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `user_id` | UUID (PK, FK → auth.users) | Dono das preferências |
| `modo_foco` | BOOLEAN | Modo foco ativo |
| `reduzir_estimulos` | BOOLEAN | Reduz animações/estímulos |
| `tamanho_texto` | TEXT | `pequeno` \| `normal` \| `grande` |
| `altura_linha` | TEXT | `normal` \| `confortavel` \| `ampla` |
| `espacamento_letras` | BOOLEAN | Espaçamento entre letras |
| `fonte_dislexa` | BOOLEAN | Fonte OpenDyslexic |
| `fonte_legivel` | BOOLEAN | Fonte de leitura facilitada |
| `esquema_cor` | TEXT | `padrao`\|`escuro`\|`claro`\|`alto`\|`mono`\|`saturado` |
| `guia_leitura` | BOOLEAN | Guia de leitura |
| `mascara_leitura` | BOOLEAN | Máscara de leitura |
| `destacar_titulos` | BOOLEAN | Destaque de títulos |
| `quantidade_informacao` | TEXT | `resumida` \| `media` \| `detalhada` |
| `linguagem_simples` | BOOLEAN | Linguagem simplificada |
| `perfil_ativo` | TEXT (nullable) | `tdah`\|`tea`\|`dislexia`\|`memoria`\|`ansiedade` |
| `updated_at` | TIMESTAMPTZ | Atualizado via trigger |

---

## Migrações

Execute as migrations **em ordem** no SQL Editor do Supabase:

### `001_module_schema.sql`
- Cria as tabelas `modules`, `module_steps` e `user_progress`
- Habilita RLS com políticas para alunos autenticados e criadores de módulos
- Cria trigger `set_updated_at` para `updated_at` automático nas três tabelas

### `002_achievements_summary.sql`
- Cria as tabelas `module_completion_summary` e `user_achievements`
- Corrige a constraint de `user_progress.current_step` para aceitar o valor `6` (módulo concluído)
- Habilita RLS em ambas as tabelas

### `003_profiles_roles.sql`
- Cria a tabela `profiles` com campo `user_role`
- Cria trigger `on_auth_user_created` para gerar o perfil automaticamente no signup
- Expande a constraint de `modules.status` para aceitar `'arquivado'`
- Substitui as políticas RLS de `modules` e `module_steps` pela nova lógica baseada em roles:
  - Educadores veem e escrevem todos os módulos
  - Alunos veem apenas módulos publicados

### `004_preferencias_acessibilidade.sql`
- Cria a tabela `preferencias_acessibilidade`
- Reaproveita o trigger `set_updated_at` e habilita RLS (cada usuário gerencia só as próprias preferências)

### `rls_visitantes.sql` (necessário para o modo visitante)
- Adiciona políticas RLS que permitem ao papel `anon` ler `modules` e `module_steps` publicados
- Sem este patch, o botão **"Continuar como visitante"** não carrega módulos

### Storage (configuração manual)
Crie o bucket `module-assets` no painel do Supabase Storage:

**Dashboard → Storage → New bucket → Nome: `module-assets` → Public: ON**

Ou via SQL (instruções incluídas como comentário em `003_profiles_roles.sql`).

---

## Painel do Educador

### `/admin/modulos` — Listagem
- Visualização de todos os módulos com `ModuleStatusBadge` (rascunho / publicado / arquivado)
- Filtro rápido por status + busca por título
- Menu de ações `⋮` por módulo: **Editar**, **Duplicar**, **Publicar**, **Arquivar**
- Botão "Novo Módulo" cria um rascunho em branco e redireciona para o editor

### `/admin/modulos/:id/editar` — Editor
- **Sidebar** com 6 seções navegáveis: Etapas 1–5 + Síntese, com indicadores de completude (✓ / ○)
- **Auto-save** com debounce de 30 segundos para o Supabase + persistência imediata no `localStorage`
- **Ctrl+S** aciona save manual
- **Meta do módulo** (título, número, descrição) editáveis no topo da área principal
- **Painel por etapa:**
  - Etapa 1: lista de objetivos, upload/URL de ilustração, parágrafos, texto de transição
  - Etapa 2: `BlockEditor` — drag-and-drop de 6 tipos de bloco com @dnd-kit
  - Etapa 3: enunciado, palavras-chave (chips), blocos iniciais, bancada, solução correta, dica
  - Etapa 4: texto motivador + acordeão de desafios (enunciado, código-base, saída esperada, feedback)
  - Etapa 5: texto de introdução, desafio autoral, requisitos, saída esperada, painel de revisão
  - Síntese: itens com suporte a `**negrito**` + seletor do próximo módulo
- **Modal de publicação** com checklist automático — itens bloqueantes impedem a publicação; itens opcionais exibem avisos

### `/admin/modulos/:id/preview/etapa/:step` — Preview
- Reutiliza o `StepRenderer` idêntico ao que o aluno usa (sem duplicação de renderização)
- Barra superior indica "MODO PREVIEW" com botões de navegação rápida entre etapas (1–5)
- Abre em nova aba via botão "👁 Pré-visualizar" no editor
- Nenhum progresso é salvo durante o preview

---

## Acessibilidade

O sistema oferece 5 **perfis pré-configurados** selecionáveis com um clique:

| Perfil | Configurações principais |
|--------|------------------------|
| TDAH | Modo foco, estímulos reduzidos, conteúdo resumido |
| TEA | Estímulos reduzidos, linguagem simples, cores saturadas |
| Dislexia | Fonte OpenDyslexic, espaçamento largo, guia de leitura |
| Memória | Conteúdo resumido, contraste alto, texto grande |
| Ansiedade | Estímulos reduzidos, esquema de cores claro, conteúdo resumido |

**Recursos técnicos:**
- Variáveis CSS para escala de texto, altura de linha e espaçamento entre letras
- Esquemas de cor (padrão, escuro, claro, alto contraste, monocromático, saturado) aplicados em `#root` para não afetar o widget/guia/máscara
- Fontes OpenDyslexic e Atkinson Hyperlegible carregadas via CDN (`@font-face`)
- Máscara e guia de leitura com suporte a mouse, toque e teclado; destaque de títulos
- `@media (prefers-reduced-motion)` honrado por padrão (além do toggle manual)
- "Linguagem simples" via helper `simplificar()` e "Quantidade de informação" aplicada também nas etapas do ciclo
- Preferências salvas no Supabase para usuários autenticados; em memória para visitantes

---

## Setup e Execução

### Pré-requisitos
- Node.js 18+
- Conta no [Supabase](https://supabase.com)

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Copie o modelo `.env.example` para `.env.local` na raiz do projeto:

```bash
cp .env.example .env.local
```

E preencha com suas credenciais:

```env
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<sua-anon-key>
```

> O arquivo `.env.local` é ignorado pelo Git e nunca deve ser versionado.

As credenciais estão em: **Supabase Dashboard → Project Settings → API**.

### 3. Executar as migrações

No **SQL Editor** do Supabase, execute em ordem:

```
supabase/migrations/001_module_schema.sql
supabase/migrations/002_achievements_summary.sql
supabase/migrations/003_profiles_roles.sql
supabase/migrations/004_preferencias_acessibilidade.sql
supabase/rls_visitantes.sql   # libera leitura para o modo visitante (anon)
```

### 4. Criar bucket de storage

No painel do Supabase: **Storage → New bucket → Nome: `module-assets` → Public: ON**

### 5. Popular com dados de exemplo

No SQL Editor do Supabase:

```
supabase/seed/module4_while.sql
```

Isso cadastra o **Módulo 4: Estruturas de Repetição** com as 5 etapas completas sobre o comando `while` em C.

### 6. Promover um usuário a educador

Após criar uma conta pela interface, execute no SQL Editor:

```sql
UPDATE public.profiles
SET user_role = 'educador'
WHERE id = '<uuid-do-usuario>';
```

### 7. Rodar o projeto

```bash
npm run dev
```

Acesse `http://localhost:5173`.

---

## Variáveis de Ambiente

| Variável | Onde encontrar |
|----------|---------------|
| `VITE_SUPABASE_URL` | Supabase Dashboard → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → anon / public |

---

## Estrutura de Pastas

```
essencecode/
├── public/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── AdminLayout.jsx        # Layout dois-colunas do admin
│   │   │   ├── AdminRoute.jsx         # Guarda de rota (exige user_role=educador)
│   │   │   ├── BlockEditor.jsx        # Editor drag-and-drop de blocos (Etapa 2)
│   │   │   ├── ImageUploader.jsx      # Upload para Supabase Storage
│   │   │   ├── ModuleStatusBadge.jsx  # Pill colorida de status
│   │   │   └── PublishModal.jsx       # Modal de publicação com checklist
│   │   ├── steps/
│   │   │   ├── StepRenderer.jsx       # Dispatcher das 5 etapas
│   │   │   ├── Step1Ancoragem.jsx
│   │   │   ├── Step2ConteudoDidatico.jsx
│   │   │   ├── Step3ExercicioGuiado.jsx  # Parsons drag-and-drop
│   │   │   ├── Step4Experimentacao.jsx   # Editor editável + múltiplos desafios
│   │   │   └── Step5Reflexao.jsx         # Desafio autoral + painel de revisão
│   │   ├── icons/                     # Conjunto de ícones SVG
│   │   ├── AccessibilityWidget.jsx    # Widget flutuante de acessibilidade (global)
│   │   ├── AppHeader.jsx
│   │   ├── AppFooter.jsx
│   │   ├── Buttons.jsx                # PrimaryButton, SecondaryButton, HintButton
│   │   ├── CodeBlock.jsx              # Syntax highlight read-only
│   │   ├── ContentBlockRenderer.jsx   # Renderiza blocos JSONB da Etapa 2
│   │   ├── FeedbackBox.jsx            # Feedback success / error / warning
│   │   ├── HeroBlocks.jsx             # Blocos visuais da landing page
│   │   ├── HighlightedBox.jsx
│   │   ├── LogoIcon.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── SectionTitle.jsx
│   │   ├── StepHeader.jsx
│   │   └── StepProgressIndicator.jsx
│   ├── contexts/
│   │   ├── AuthContext.jsx            # Auth + user_role do usuário
│   │   └── AccessibilityContext.jsx   # Preferências de acessibilidade
│   ├── data/
│   │   └── previewMocks.js            # Dados mock da rota pública /preview
│   ├── hooks/
│   │   └── useAutoSave.js             # Debounce 30s + localStorage fallback
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminModuleList.jsx
│   │   │   ├── AdminModuleEditor.jsx
│   │   │   └── AdminModulePreview.jsx
│   │   ├── Acessibilidade.jsx
│   │   ├── Cadastro.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── ModuleConcluded.jsx
│   │   ├── ModulePlayer.jsx
│   │   └── PreviewStep.jsx            # Rota pública de demonstração (etapas 3 e 4)
│   ├── schemas/
│   │   ├── moduleSchemas.js           # Validação Zod por etapa
│   │   └── moduleSchemas.test.js      # Testes (Vitest)
│   ├── services/
│   │   ├── codeExecutor.js            # Validação de saída de código (client-side)
│   │   ├── codeExecutor.test.js       # Testes (Vitest)
│   │   └── supabase.js                # Cliente Supabase
│   ├── App.jsx
│   ├── index.css                      # Tailwind + @theme + classes de acessibilidade
│   └── main.jsx
├── supabase/
│   ├── migrations/
│   │   ├── 001_module_schema.sql
│   │   ├── 002_achievements_summary.sql
│   │   ├── 003_profiles_roles.sql
│   │   └── 004_preferencias_acessibilidade.sql
│   ├── rls_visitantes.sql             # Políticas RLS do modo visitante (anon)
│   └── seed/
│       └── module4_while.sql          # Módulo 4: Estruturas de Repetição (while)
├── .env.example                       # Modelo de variáveis de ambiente
├── .env.local                         # Não versionado — criar a partir do .env.example
├── package.json
└── vite.config.js
```

---

## Paleta de Cores

| Token Tailwind | Hex | Uso |
|----------------|-----|-----|
| `brand-bg` | `#0F172A` | Fundo principal da aplicação |
| `brand-blue` | `#0583FC` | Botões primários, foco e links ativos |
| `brand-yellow` | `#F0CA62` | Títulos de seção, destaques, badges |
| `brand-card` | `#F8FAFC` | Fundo de cards claros |
| `brand-purple` | `#8465A0` | Acento de menu |
| `brand-teal` | `#4D96BF` | Ícones de confirmação, bullets de etapas |
| `brand-dark` | `#111827` | Texto escuro (botões secundários) |
| `brand-box` | `#1E1B3A` | Fundo de caixas de conteúdo |

---

## Validação de Código

O EssenceCode usa validação **client-side** (sem compilação real). Como o navegador não executa C, o serviço [`codeExecutor.js`](src/services/codeExecutor.js) faz uma validação **estrutural**: em vez de comparar a saída textual (impossível para saídas geradas por laços — ex.: uma contagem de 10 a 1, cujos números nunca aparecem escritos no código), verifica se o código é plausivelmente correto:

1. **Linhas de texto** da saída esperada precisam aparecer **literalmente** no código (as strings que o programa imprime — ex.: `"Lançar!"`)
2. **Linhas numéricas** são aceitas se aparecem literalmente **ou** se o código tem um laço (`for`/`while`/`do`) que imprime inteiros (`%d`/`%i`) — ou seja, números gerados por repetição

A interface `validateCode(studentCode, expectedOutput)` é assíncrona e preparada para ser substituída por uma integração com **Judge0** (execução real) sem alterar nenhum componente que a chama. A lógica é coberta por testes em [`codeExecutor.test.js`](src/services/codeExecutor.test.js).

---

## Testes

Os testes unitários são escritos com **[Vitest](https://vitest.dev)** e cobrem a lógica
pura que sustenta o ciclo didático — sem depender de DOM, Supabase ou rede:

- [`codeExecutor.test.js`](src/services/codeExecutor.test.js) — `validateCode` (correspondência
  exata, normalização de espaços, comparação por linhas e rejeição) e `runCode`
- [`moduleSchemas.test.js`](src/schemas/moduleSchemas.test.js) — `validateStep`, schemas Zod
  das etapas e a união discriminada dos blocos da Etapa 2

```bash
npm test          # executa a suíte uma vez
npm run test:watch # modo observador (re-roda ao salvar)
```

---

## Licença

Projeto acadêmico — UESPI, TCC II.
