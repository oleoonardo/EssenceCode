-- ============================================================
-- Patch RLS: Permitir visitantes (anon) lerem módulos publicados
-- Execute no SQL Editor do Supabase
-- ============================================================

-- modules: visitantes leem apenas os publicados
CREATE POLICY "visitantes_leem_modulos_publicados"
  ON public.modules FOR SELECT
  TO anon
  USING (status = 'publicado');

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
