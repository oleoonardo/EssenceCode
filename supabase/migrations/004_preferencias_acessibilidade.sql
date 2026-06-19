-- ============================================================
-- Migration 004 — Preferências de acessibilidade por usuário
-- Execute no SQL Editor do Supabase APÓS as migrations 001, 002 e 003
-- ============================================================
-- Persiste as configurações de acessibilidade dos usuários autenticados.
-- Visitantes (anon) mantêm as preferências apenas em memória/localStorage,
-- portanto esta tabela é usada somente por usuários logados.
-- Colunas espelham o mapeamento em src/contexts/AccessibilityContext.jsx.

CREATE TABLE IF NOT EXISTS public.preferencias_acessibilidade (
  user_id               UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Comportamento
  modo_foco             BOOLEAN     NOT NULL DEFAULT false,
  reduzir_estimulos     BOOLEAN     NOT NULL DEFAULT false,
  -- Tipografia
  tamanho_texto         TEXT        NOT NULL DEFAULT 'normal',
  altura_linha          TEXT        NOT NULL DEFAULT 'normal',
  espacamento_letras    BOOLEAN     NOT NULL DEFAULT false,
  fonte_dislexa         BOOLEAN     NOT NULL DEFAULT false,
  fonte_legivel         BOOLEAN     NOT NULL DEFAULT false,
  -- Cores
  esquema_cor           TEXT        NOT NULL DEFAULT 'padrao',
  -- Orientação
  guia_leitura          BOOLEAN     NOT NULL DEFAULT false,
  mascara_leitura       BOOLEAN     NOT NULL DEFAULT false,
  destacar_titulos      BOOLEAN     NOT NULL DEFAULT false,
  -- Conteúdo
  quantidade_informacao TEXT        NOT NULL DEFAULT 'media',
  linguagem_simples     BOOLEAN     NOT NULL DEFAULT false,
  -- Perfil ativo ('tdah'|'tea'|'dislexia'|'memoria'|'ansiedade' | null)
  perfil_ativo          TEXT,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Trigger: updated_at automático ──────────────────────────
-- Reutiliza a função public.set_updated_at() criada na migration 001.
CREATE OR REPLACE TRIGGER preferencias_acessibilidade_updated_at
  BEFORE UPDATE ON public.preferencias_acessibilidade
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Row Level Security ───────────────────────────────────────
ALTER TABLE public.preferencias_acessibilidade ENABLE ROW LEVEL SECURITY;

-- Cada usuário gerencia (lê/escreve) apenas suas próprias preferências
DROP POLICY IF EXISTS "usuario_gerencia_proprias_preferencias"
  ON public.preferencias_acessibilidade;

CREATE POLICY "usuario_gerencia_proprias_preferencias"
  ON public.preferencias_acessibilidade FOR ALL
  TO authenticated
  USING     (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

SELECT 'Migration 004 — preferências de acessibilidade concluída.' AS status;
