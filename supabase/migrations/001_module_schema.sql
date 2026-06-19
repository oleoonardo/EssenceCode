-- ============================================================
-- Migration 001 — Ciclo didático: módulos, etapas e progresso
-- Execute no SQL Editor do Supabase
-- ============================================================

-- ── Tabela: modules ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.modules (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  numero      INTEGER     NOT NULL,
  titulo      TEXT        NOT NULL,
  descricao   TEXT,
  status      TEXT        NOT NULL DEFAULT 'rascunho'
                          CHECK (status IN ('rascunho', 'publicado')),
  criado_por  UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Tabela: module_steps ─────────────────────────────────────
-- content (jsonb) carrega toda a UI de cada etapa:
-- { type, titulo_etapa, titulo_modulo, objetivos[], secoes[] }
CREATE TABLE IF NOT EXISTS public.module_steps (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id    UUID        NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  step_number  INTEGER     NOT NULL CHECK (step_number BETWEEN 1 AND 5),
  content      JSONB       NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (module_id, step_number)
);

-- ── Tabela: user_progress ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_progress (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module_id    UUID        NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  current_step INTEGER     NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 5),
  completed_at TIMESTAMPTZ,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, module_id)
);

-- ── Trigger: updated_at automático ──────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER modules_updated_at
  BEFORE UPDATE ON public.modules
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER module_steps_updated_at
  BEFORE UPDATE ON public.module_steps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Row Level Security ───────────────────────────────────────
ALTER TABLE public.modules       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_steps  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- modules: alunos autenticados leem apenas os publicados
CREATE POLICY "alunos_leem_modulos_publicados"
  ON public.modules FOR SELECT
  TO authenticated
  USING (status = 'publicado');

-- modules: visitantes leem apenas os publicados
CREATE POLICY "visitantes_leem_modulos_publicados"
  ON public.modules FOR SELECT
  TO anon
  USING (status = 'publicado');

-- modules: criador gerencia seus próprios módulos (todas as ops)
CREATE POLICY "criador_gerencia_modulos"
  ON public.modules FOR ALL
  TO authenticated
  USING  (criado_por = auth.uid())
  WITH CHECK (criado_por = auth.uid());

-- module_steps: leitura permitida se o módulo pai estiver publicado
CREATE POLICY "alunos_leem_etapas_publicadas"
  ON public.module_steps FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.status = 'publicado'
    )
  );

-- module_steps: visitantes leem etapas se o módulo pai estiver publicado
CREATE POLICY "visitantes_leem_etapas_publicadas"
  ON public.module_steps FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.status = 'publicado'
    )
  );

-- module_steps: criador do módulo pode gerenciar as etapas
CREATE POLICY "criador_gerencia_etapas"
  ON public.module_steps FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.criado_por = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id AND m.criado_por = auth.uid()
    )
  );

-- user_progress: cada usuário gerencia apenas o próprio progresso
CREATE POLICY "usuario_gerencia_proprio_progresso"
  ON public.user_progress FOR ALL
  TO authenticated
  USING     (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
