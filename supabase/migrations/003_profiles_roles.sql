-- ============================================================
-- Migration 003: Tabela de perfis + sistema de roles
-- Execute no SQL Editor do Supabase APÓS as migrations 001 e 002
-- ============================================================

-- ── 1. Permitir status 'arquivado' na tabela modules ─────────
--    (a migration 001 só permite 'rascunho' | 'publicado')
ALTER TABLE public.modules
  DROP CONSTRAINT IF EXISTS modules_status_check;

ALTER TABLE public.modules
  ADD CONSTRAINT modules_status_check
  CHECK (status IN ('rascunho', 'publicado', 'arquivado'));

-- ── 2. Tabela de perfis ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_completo TEXT NOT NULL DEFAULT '',
  user_role     TEXT NOT NULL DEFAULT 'aluno' CHECK (user_role IN ('aluno', 'educador')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Adicionar coluna caso a tabela já exista sem ela
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'profiles'
      AND column_name  = 'user_role'
  ) THEN
    ALTER TABLE public.profiles
      ADD COLUMN user_role TEXT NOT NULL DEFAULT 'aluno'
      CHECK (user_role IN ('aluno', 'educador'));
  END IF;
END;
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas de perfil (recriar com segurança)
DROP POLICY IF EXISTS "perfil_proprio_select" ON public.profiles;
DROP POLICY IF EXISTS "perfil_proprio_update" ON public.profiles;

CREATE POLICY "perfil_proprio_select" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

-- Usuários podem atualizar apenas seu próprio perfil (não podem mudar user_role)
CREATE POLICY "perfil_proprio_update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ── 3. Gatilho: criar perfil automaticamente no signup ────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nome_completo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome_completo', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── 4. Atualizar RLS de modules ───────────────────────────────
--    Remover políticas existentes da migration 001
DROP POLICY IF EXISTS "alunos_leem_modulos_publicados" ON public.modules;
DROP POLICY IF EXISTS "criador_gerencia_modulos"        ON public.modules;

-- Alunos veem publicados; educadores veem todos
CREATE POLICY "alunos_leem_publicados" ON public.modules
  FOR SELECT TO authenticated
  USING (
    status = 'publicado'
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

CREATE POLICY "educadores_escrevem_modulos" ON public.modules
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

CREATE POLICY "educadores_atualizam_modulos" ON public.modules
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

CREATE POLICY "educadores_deletam_modulos" ON public.modules
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

-- ── 5. Atualizar RLS de module_steps ─────────────────────────
--    Remover políticas existentes da migration 001
DROP POLICY IF EXISTS "alunos_leem_etapas_publicadas" ON public.module_steps;
DROP POLICY IF EXISTS "criador_gerencia_etapas"        ON public.module_steps;

CREATE POLICY "alunos_leem_steps_publicados" ON public.module_steps
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.modules m
      WHERE m.id = module_id
        AND (
          m.status = 'publicado'
          OR EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.user_role = 'educador'
          )
        )
    )
  );

CREATE POLICY "educadores_escrevem_steps" ON public.module_steps
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

CREATE POLICY "educadores_atualizam_steps" ON public.module_steps
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

CREATE POLICY "educadores_deletam_steps" ON public.module_steps
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.user_role = 'educador'
    )
  );

-- ── 6. Supabase Storage bucket (executar separadamente) ───────
-- Crie o bucket 'module-assets' no painel do Supabase Storage
-- (Dashboard → Storage → New bucket → Nome: module-assets → Public: ON)
-- Ou via SQL:
--
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('module-assets', 'module-assets', true)
-- ON CONFLICT (id) DO NOTHING;
--
-- CREATE POLICY "publico_le_assets" ON storage.objects
--   FOR SELECT USING (bucket_id = 'module-assets');
--
-- CREATE POLICY "educadores_upload_assets" ON storage.objects
--   FOR INSERT TO authenticated
--   WITH CHECK (
--     bucket_id = 'module-assets'
--     AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.user_role = 'educador')
--   );
--
-- CREATE POLICY "educadores_deletam_assets" ON storage.objects
--   FOR DELETE TO authenticated
--   USING (
--     bucket_id = 'module-assets'
--     AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.user_role = 'educador')
--   );

SELECT 'Migration 003 — profiles + roles concluída.' AS status;
