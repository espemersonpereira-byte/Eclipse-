-- ============================================================================
-- ECLIPSE — O REINO DAS SOMBRAS
-- Esquema Oficial PostgreSQL + Row Level Security (RLS) para o Supabase
-- ============================================================================

-- 1. Tabela de Perfis de Jogadores
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT NOT NULL DEFAULT 'Guardião do Eclipse',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jogadores visualizam apenas o próprio perfil"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Jogadores criam apenas o próprio perfil"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Jogadores atualizam apenas o próprio perfil"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2. Tabela de Salvamentos de Campanha (Múltiplos Espaços de Salvamento)
CREATE TABLE IF NOT EXISTS public.campaign_saves (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slot_number INTEGER NOT NULL CHECK (slot_number BETWEEN 1 AND 3),
  campaign_name TEXT NOT NULL,
  character_data JSONB NOT NULL,
  level INTEGER NOT NULL DEFAULT 1,
  experience INTEGER NOT NULL DEFAULT 0,
  hp_and_attributes JSONB NOT NULL,
  inventory JSONB NOT NULL DEFAULT '[]'::jsonb,
  weapons_and_equipment JSONB NOT NULL,
  unlocked_abilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  discovered_regions JSONB NOT NULL,
  defeated_bosses JSONB NOT NULL DEFAULT '[]'::jsonb,
  quests_and_events JSONB NOT NULL,
  checkpoint_position JSONB NOT NULL,
  schema_version INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, slot_number)
);

CREATE INDEX IF NOT EXISTS idx_campaign_saves_user_slot
  ON public.campaign_saves(user_id, slot_number);

ALTER TABLE public.campaign_saves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jogadores leem apenas seus próprios salvamentos"
  ON public.campaign_saves FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Jogadores inserem apenas seus próprios salvamentos"
  ON public.campaign_saves FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Jogadores atualizam apenas seus próprios salvamentos"
  ON public.campaign_saves FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Jogadores removem apenas seus próprios salvamentos"
  ON public.campaign_saves FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
