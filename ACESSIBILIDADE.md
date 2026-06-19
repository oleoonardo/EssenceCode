# Tela de Acessibilidade — EssenceCode

## Sobre este documento

Este documento descreve as decisões de design e implementação da tela de personalização de acessibilidade da plataforma EssenceCode, uma aplicação de aprendizagem de programação voltada para estudantes neurodivergentes. O objetivo é explicar *por que* cada funcionalidade existe e *de onde* vieram as escolhas — não apenas *o que* foi construído.

---

## Contexto

O EssenceCode é um projeto de TCC que aplica a metodologia de Problemas de Parsons — onde o estudante organiza blocos de código arrastáveis em vez de escrever do zero — para tornar o aprendizado de programação mais acessível cognitivamente.

Para que a plataforma seja genuinamente inclusiva, não basta ter o conteúdo certo: a interface precisa se adaptar às necessidades de quem a usa. Isso é especialmente verdadeiro para pessoas com TDAH, Transtorno do Espectro Autista (TEA), dislexia, ou comprometimentos de memória — cada uma dessas condições cria barreiras distintas em interfaces digitais convencionais.

---

## A pesquisa por trás das decisões

Antes de escrever uma linha de código, foi feita uma pesquisa nas diretrizes do **W3C COGA (Cognitive and Learning Disabilities Accessibility Task Force)**, especificamente nos documentos:

- **COGA Gap Analysis** — `https://www.w3.org/TR/coga-gap-analysis/`
- **Making Content Usable for People with Cognitive and Learning Disabilities** — `https://www.w3.org/TR/coga-usable/`
- **WCAG 2.2**, critérios 1.4.3, 1.4.4, 1.4.12, 2.3.3 e 3.3.2

O COGA é um grupo de trabalho dentro do W3C que mapeia as lacunas entre o que a web oferece hoje e o que pessoas com deficiências cognitivas precisam. O que ficou claro durante a leitura é que a maioria das ferramentas de acessibilidade existentes resolve problemas de *percepção* — como contraste e tamanho de fonte — mas ignora problemas de *cognição* — como sobrecarga de informação, distração, e dificuldade de rastreamento de texto.

A partir dessa pesquisa, as funcionalidades da tela foram divididas em cinco categorias: **Perfis**, **Tipografia**, **Cores**, **Orientação e Foco**, e **Conteúdo**. Cada categoria responde a um conjunto específico de barreiras identificadas pelo COGA.

---

## O que foi construído

### 1. Contexto global de acessibilidade (`AccessibilityContext.jsx`)

Todas as preferências do usuário vivem em um único contexto React que envolve a aplicação inteira. Isso significa que qualquer componente, em qualquer tela, pode consultar as preferências sem prop drilling.

O contexto armazena quinze campos:

```
modoFoco, reduzirEstimulos,
tamanhoTexto, alturaLinha, espacamentoLetras, fonteDislexa, fonteLegivel,
esquemaCor,
guiaLeitura, mascaraLeitura, destacarTitulos,
quantidadeInformacao, linguagemSimples,
perfilAtivo
```

Quando qualquer um desses valores muda, um `useEffect` interno aplica as classes e variáveis CSS correspondentes diretamente no elemento `<html>` da página — sem necessidade de passar props manualmente. Por exemplo, quando `reduzirEstimulos` é ativado, a classe `reduced-stimuli` é adicionada ao `<html>`, e o CSS global cuida do resto.

**Persistência:** As preferências são salvas no `localStorage` para acesso imediato, e no Supabase quando o usuário está autenticado. Ao fazer login, o contexto escuta o evento `SIGNED_IN` do Supabase Auth e carrega automaticamente as preferências salvas no banco — sem que o usuário precise reconfigurar nada.

---

### 2. Perfis de acessibilidade

A primeira coisa que o usuário vê na tela são cinco cartões de perfil:

| Perfil | O que ativa |
|---|---|
| TDAH | Modo foco + reduzir estímulos + informação resumida + altura de linha confortável + destacar títulos |
| TEA | Reduzir estímulos + linguagem simples + saturação reduzida + fonte legível |
| Dislexia | Fonte OpenDyslexic + linha ampla + espaçamento de letras + guia de leitura + texto grande |
| Memória | Informação resumida + linguagem simples + alto contraste + texto grande |
| Ansiedade | Reduzir estímulos + contraste claro + informação resumida |

A ideia de perfis vem diretamente do **Objetivo 8 do COGA** (*Support Adaptation and Personalization*), que afirma que interfaces devem oferecer versões pré-configuradas para diferentes necessidades — porque exigir que o usuário descubra e ajuste cada opção individualmente é, por si só, uma barreira cognitiva.

Nenhum perfil é impositivo: o usuário pode selecionar um como ponto de partida e depois ajustar qualquer opção manualmente.

---

### 3. Módulo de tipografia

**Tamanho do texto (A− / A / A+)**
Três tamanhos mapeados para `0.875rem`, `1rem` e `1.25rem`, aplicados via variável CSS `--text-scale` na tag `<html>`. Isso garante que *todo* texto da aplicação escale proporcionalmente, sem quebrar layouts. O WCAG 1.4.4 exige que o conteúdo funcione com zoom de até 200% — esta implementação vai além ao oferecer controle explícito.

**Altura da linha (1× / 1.5× / 2×)**
Mapeada para `line-height: 1.5`, `1.8` e `2.2`. O COGA recomenda explicitamente aumentar o espaço entre linhas como forma de reduzir a carga cognitiva na leitura — especialmente para usuários com dislexia, que frequentemente perdem o rastreamento vertical ao passar de uma linha para outra.

**Espaçamento entre letras**
Quando ativado, aplica `letter-spacing: 0.12em` — exatamente o valor mínimo recomendado pelo **WCAG 1.4.12** (*Text Spacing*) como parte dos critérios de espaçamento de conteúdo. Esse ajuste reduz a "fusão" visual entre letras, problema central na dislexia.

**Fonte legível — Atkinson Hyperlegible**
Desenvolvida pela Braille Institute, essa fonte foi criada especificamente para pessoas com baixa visão. Ela exagera deliberadamente as diferenças entre caracteres visualmente semelhantes (como `l`, `1` e `I`; ou `0` e `O`). É carregada via CDN (jsDelivr/`@fontsource`) com `@font-face` e `font-display: swap` para não bloquear a renderização, e aplicada pela classe `html.font-legivel`.

**Fonte para dislexia — OpenDyslexic**
Uma fonte de código aberto que aplica peso extra na parte inferior das letras, criando uma âncora visual que ajuda a distinguir letras frequentemente invertidas por pessoas com dislexia, como `b/d`, `p/q` e `n/u`. É carregada via CDN do jsDelivr usando `@font-face` no CSS global. O **COGA Gap Analysis** identifica a falta de suporte a fontes adaptadas como uma lacuna significativa na web atual.

---

### 4. Módulo de cores

Seis opções de esquema de cor, implementadas como classes CSS aplicadas ao `<html>`:

| Opção | Como funciona | Para quem |
|---|---|---|
| Padrão | Sem alteração | — |
| Escuro | `filter: brightness(0.9) contrast(1.3)` | Baixa visão |
| Claro | `filter: invert(1) hue-rotate(180deg)` + inversão de imagens | Fotossensibilidade, ansiedade |
| Alto Contraste | Fundo `#000`, texto `#FFF`, bordas brancas — razão de contraste calculada em **14,8:1** (supera o WCAG AAA de 7:1) | Baixa visão severa |
| Monocromático | `filter: grayscale(100%)` | TDAH — cores saturadas competem pela atenção |
| Saturação reduzida | `filter: saturate(30%)` | TEA — hipersensibilidade sensorial a cores vivas |

A lógica do contraste claro merece uma nota: a técnica `invert(1) hue-rotate(180deg)` inverte todas as cores (transformando o tema escuro em claro) e então rotaciona o espectro de matizes em 180 graus, o que "desfaz" a inversão nas imagens coloridas. O resultado é uma interface com fundo branco mantendo as cores aproximadas nas ilustrações.

> **Nota de implementação:** os filtros de cor são aplicados em `#root` (a árvore da aplicação), e **não** em `<html>`. Isso evita que o widget de acessibilidade, a guia e a máscara de leitura — renderizados via portal em `document.body`, fora de `#root` — sejam invertidos junto. Também evita que o `filter` num ancestral quebre o `position: fixed` desses elementos.

O COGA não prescreve esquemas de cor específicos, mas o **Objetivo 8** menciona explicitamente a necessidade de permitir que usuários alternem esquemas de cor como forma de adaptação. O WCAG 1.4.3 e 1.4.6 definem os limiares de contraste.

---

### 5. Orientação e foco

**Modo foco**
Adiciona a classe `focus-mode` ao `<html>`. Qualquer elemento marcado com a classe utilitária `.decorative` na aplicação fica com `display: none`. Isso permite que designers e desenvolvedores marquem explicitamente quais elementos são decorativos — e eles desaparecem automaticamente quando o modo foco está ativo.

Essa decisão vem do **Objetivo 5 do COGA** (*Help Users Focus*), que descreve como elementos visuais não essenciais — banners, animações, ornamentos — fragmentam a atenção de pessoas com TDAH. A solução não é remover esses elementos permanentemente, mas permitir que quem precisa os silencie.

**Reduzir estímulos**
Aplica ao `<html>` a classe `reduced-stimuli`, que força `animation-duration: 0.01ms` e `transition-duration: 0.01ms` em todos os elementos da página via `!important`. Isso cobre tanto animações CSS explícitas quanto transições de interação. O **WCAG 2.3.3** (nível AAA) e o COGA recomendam que qualquer movimento acionado por interação possa ser desativado pelo usuário — esta implementação vai além, desativando também animações passivas.

Além do toggle manual, o CSS honra automaticamente a preferência do sistema operacional via `@media (prefers-reduced-motion: reduce)`: quem já configurou "reduzir movimento" no SO tem as animações desativadas por padrão, sem precisar descobrir o controle na interface.

**Guia de leitura**
Uma faixa horizontal semitransparente (cor `rgba(240, 202, 98, 0.12)` com borda dourada) que acompanha o **ponteiro (mouse, toque ou caneta)** em tempo real e também responde ao **teclado** (`↑`/`↓`, `PageUp`/`PageDown`) — funcionando em tablets/celulares e na navegação por teclado. É renderizada como um portal React diretamente no `document.body`, com `pointer-events: none` para não interferir em cliques. O COGA descreve esse recurso como especialmente útil para dislexia severa, onde o rastreamento visual de linhas longas é um obstáculo constante.

**Máscara de leitura**
Duas divs semi-opacas (`rgba(0,0,0,0.75)`) que cobrem a tela acima e abaixo do ponto de leitura, deixando visível apenas uma janela de ~72px. Começa centralizada na viewport e acompanha **ponteiro, toque e teclado** (mesma lógica da guia), para não ficar travada em quem não usa mouse. Também é um portal React no `document.body`. Para quem tem dislexia severa ou déficit de atenção, isolar visualmente o parágrafo em leitura pode ser a diferença entre conseguir ou não completar um texto.

**Destacar títulos**
Adiciona `outline: 2px solid #F0CA62` em todos os elementos `h1` a `h4` da página. A cor dourada cria uma hierarquia visual mais explícita — útil para usuários com dificuldades de memória ou atenção que precisam de âncoras visuais para navegar pelo conteúdo.

---

### 6. Conteúdo

**Quantidade de informação na tela**
Três níveis: Resumida, Média, Detalhada. O valor é exposto pelo contexto e consumido individualmente por cada componente. No Dashboard, o banner de modo visitante só aparece nos modos Média e Detalhada. Nas **etapas do ciclo didático** (Ancoragem, Experimentação e Reflexão), os textos de apoio/motivacionais são ocultados no modo **Resumida**, mantendo apenas o conteúdo essencial (objetivos, enunciados e código) — reduzindo a carga cognitiva exatamente onde o aluno aprende.

Essa funcionalidade se baseia no princípio de *progressive disclosure* (divulgação progressiva) que permeia o **COGA Usable**. O documento descreve como a sobrecarga de informação é uma das barreiras mais frequentes para pessoas com deficiências cognitivas — e que interfaces devem mostrar o mínimo necessário por padrão, revelando mais apenas quando o usuário demonstra interesse.

**Linguagem simples**
Um toggle que faz os componentes usarem rótulos literais em vez de metáforas ou jargões. O contexto expõe um helper `simplificar(normal, simples)` que retorna a versão simples quando o modo está ativo. Já aplicado em pontos de alta circulação — por exemplo, "Continuar para o Conteúdo Didático" vira "Avançar"; "Concluir Módulo" vira "Terminar"; o título e os botões da tela de acessibilidade também têm versões diretas. O padrão é facilmente extensível a novos textos. O **COGA Gap Analysis** dedica uma seção inteira à necessidade de suporte a linguagem simples, especialmente para usuários com TEA, que tendem a interpretar expressões idiomáticas de forma literal.

---

### 7. Widget flutuante de acessibilidade

O widget é um componente React que se renderiza fora da árvore de rotas, diretamente no `document.body`, usando `ReactDOM.createPortal`. Isso significa que ele aparece em todas as telas da aplicação — login, cadastro, tela inicial, dashboard — sem precisar ser importado em nenhuma delas individualmente.

É posicionado no canto inferior direito com `position: fixed` e `z-index: 9999`, garantindo que nunca seja coberto por outros elementos.

O painel interno oferece acesso rápido às configurações mais usadas — os seis toggles, o seletor de tamanho de texto e a paleta de cores — além de um link para a tela de personalização completa. Um botão "Redefinir" restaura todas as preferências para os valores padrão sem precisar navegar para outra tela.

A inspiração veio de ferramentas comerciais como UserWay e AccessiBe, mas a proposta aqui é diferente: em vez de ajustar a interface de forma automatizada e opaca, o widget oferece controles explícitos e transparentes — o usuário sabe exatamente o que cada opção faz.

---

## Estrutura de arquivos

```
src/
├── contexts/
│   └── AccessibilityContext.jsx   — estado global, persistência, aplicação no DOM
├── pages/
│   └── Acessibilidade.jsx         — tela de personalização completa
├── components/
│   └── AccessibilityWidget.jsx    — widget flutuante + guia/máscara de leitura
└── index.css                      — variáveis CSS e classes globais de acessibilidade
```

---

## SQL — tabela no Supabase

> A migration versionada `supabase/migrations/004_preferencias_acessibilidade.sql` é a fonte de verdade. O `user_id` é a **chave primária** (e não uma coluna `id` separada), porque o cliente faz `upsert` por `user_id` — com a PK em `user_id`, o conflito é resolvido corretamente em uma única operação.

```sql
create table preferencias_acessibilidade (
  user_id               uuid primary key references auth.users on delete cascade,
  modo_foco             boolean not null default false,
  reduzir_estimulos     boolean not null default false,
  tamanho_texto         text    not null default 'normal'
                          check (tamanho_texto in ('pequeno','normal','grande')),
  altura_linha          text    not null default 'normal'
                          check (altura_linha in ('normal','confortavel','ampla')),
  espacamento_letras    boolean not null default false,
  fonte_dislexa         boolean not null default false,
  fonte_legivel         boolean not null default false,
  esquema_cor           text    not null default 'padrao'
                          check (esquema_cor in ('padrao','escuro','claro','alto','mono','saturado')),
  guia_leitura          boolean not null default false,
  mascara_leitura       boolean not null default false,
  destacar_titulos      boolean not null default false,
  quantidade_informacao text    not null default 'media'
                          check (quantidade_informacao in ('resumida','media','detalhada')),
  linguagem_simples     boolean not null default false,
  perfil_ativo          text    default null
                          check (perfil_ativo in ('tdah','tea','dislexia','memoria','ansiedade')
                                 or perfil_ativo is null),
  updated_at            timestamptz not null default now()
);

alter table preferencias_acessibilidade enable row level security;

create policy "Preferências próprias"
  on preferencias_acessibilidade for all
  using (auth.uid() = user_id);
```

A política RLS garante que cada usuário só consegue ler e escrever suas próprias preferências — sem nenhuma lógica extra no frontend para isso.

---

## Decisões que ficaram de fora (e por quê)

**Text-to-speech com highlighting sincronizado**
O COGA recomenda fortemente áudio sincronizado com destaque de palavras. Não foi implementado nesta versão porque depende de uma API de síntese de voz que adiciona complexidade de infraestrutura fora do escopo atual do TCC. Está previsto para uma próxima iteração.

**Suporte a AAC (Comunicação Aumentativa e Alternativa)**
O COGA Gap Analysis menciona a necessidade de conjuntos de símbolos interoperáveis para usuários não-verbais. Essa é uma funcionalidade de altíssimo impacto, mas que requer integração com bibliotecas de símbolos externas (como ARASAAC) e uma mudança profunda na forma como o conteúdo é estruturado. Fica como trabalho futuro.

**Simplificação automática de linguagem**
O toggle de linguagem simples existe, mas atualmente depende de os próprios desenvolvedores marcarem quais textos têm versões simplificadas. Uma implementação completa envolveria um sistema de i18n com dois conjuntos de strings — algo que tornaria a manutenção do conteúdo consideravelmente mais complexa.

---

## Referências

- W3C COGA Task Force. *Cognitive Accessibility Roadmap and Gap Analysis*. https://www.w3.org/TR/coga-gap-analysis/
- W3C COGA Task Force. *Making Content Usable for People with Cognitive and Learning Disabilities*. https://www.w3.org/TR/coga-usable/
- W3C. *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/
- Braille Institute. *Atkinson Hyperlegible Font*. https://brailleinstitute.org/freefont
- Cahill, A. *OpenDyslexic*. https://opendyslexic.org/
