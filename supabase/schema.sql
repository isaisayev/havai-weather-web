-- HAVAİ Supabase Schema
-- Run this once in Supabase Dashboard → SQL Editor

-- Users table (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT,
  name        TEXT,
  username    TEXT,
  is_premium  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Saved cities table
CREATE TABLE IF NOT EXISTS saved_cities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  city_name   TEXT NOT NULL,
  country     TEXT,
  lat         DOUBLE PRECISION,
  lon         DOUBLE PRECISION,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, city_name)
);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_cities ENABLE ROW LEVEL SECURITY;

-- Users: each user can only access their own row
CREATE POLICY "users_own" ON users
  FOR ALL USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Saved cities: each user can only access their own cities
CREATE POLICY "saved_cities_own" ON saved_cities
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ── Push subscriptions ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint   TEXT NOT NULL UNIQUE,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
-- Yalnız service_role yazır (server API)

-- ── Notification preferences ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  push_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  morning_forecast BOOLEAN NOT NULL DEFAULT TRUE,
  morning_time     TEXT    NOT NULL DEFAULT '08:00',
  rain_alert       BOOLEAN NOT NULL DEFAULT TRUE,
  storm_alert      BOOLEAN NOT NULL DEFAULT TRUE,
  extreme_temp     BOOLEAN NOT NULL DEFAULT TRUE,
  uv_alert         BOOLEAN NOT NULL DEFAULT FALSE,
  air_quality      BOOLEAN NOT NULL DEFAULT FALSE,
  weekly_summary   BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
-- Yalnız service_role yazır (server API)

-- ── Rate limits (serverless-də davamlı AI endpoint limiti) ──────────────
-- Yalnız service_role (server API) yazır. RLS aktiv, policy yoxdur →
-- anon/authenticated client-lər oxuya/yaza bilmir.
CREATE TABLE IF NOT EXISTS rate_limits (
  key       TEXT PRIMARY KEY,
  count     INT NOT NULL DEFAULT 0,
  reset_at  TIMESTAMPTZ NOT NULL
);
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
