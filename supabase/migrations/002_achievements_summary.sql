-- ============================================================
-- Migration 002 — Conquistas e síntese de conclusão de módulo
-- Execute no SQL Editor do Supabase APÓS a migration 001
-- ============================================================

-- ── Tabela: module_completion_summary ────────────────────────
-- Uma linha por módulo. Armazena os itens de síntese exibidos
-- na tela de conclusão e o id do próximo módulo (opcional).
CREATE TABLE IF NOT EXISTS public.module_completion_summary (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id         UUID        NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  sintese_itens     JSONB       NOT NULL DEFAULT '[]',
  proximo_modulo_id UUID        REFERENCES public.modules(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (module_id)
);

-- ── Tabela: user_achievements ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id      UUID        NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  titulo         TEXT        NOT NULL,
  conquistado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, module_id)
);

-- ── Fix: current_step aceita 6 (= módulo concluído) ──────────
DO $$
BEGIN
  ALTER TABLE public.user_progress
    DROP CONSTRAINT IF EXISTS user_progress_current_step_check;
  ALTER TABLE public.user_progress
    ADD CONSTRAINT user_progress_current_step_check
      CHECK (current_step BETWEEN 1 AND 6);
END
$$;

-- ── Trigger updated_at para user_achievements ─────────────────
CREATE OR REPLACE TRIGGER user_achievements_updated_at
  BEFORE UPDATE ON public.user_achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE public.module_completion_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements         ENABLE ROW LEVEL SECURITY;

-- module_completion_summary: autenticados leem síntese de módulos publicados
CREATE POLICY "leitura_sintese_publicada"
  ON public.module_completion_summary FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.status = 'publicado'
    )
  );

-- user_achievements: cada usuário gerencia apenas as próprias conquistas
CREATE POLICY "usuario_gerencia_conquistas"
  ON public.user_achievements FOR ALL
  TO authenticated
  USING     (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
