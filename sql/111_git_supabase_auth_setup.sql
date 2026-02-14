-- ═══════════════════════════════════════════════════════════════
-- Chinese Study App: Auth & Rating Setup
-- Run this in Supabase SQL Editor after enabling Google Auth
-- ═══════════════════════════════════════════════════════════════

-- ═══ Upsert Rating RPC Function ═══
-- Handles insert-or-update for word ratings
CREATE OR REPLACE FUNCTION chinese_study_app_upsert_rating(
  p_user_id UUID,
  p_word_id BIGINT,
  p_rating SMALLINT
)
RETURNS VOID AS $$
BEGIN
  INSERT INTO chinese_study_app_user_word_ratings (user_id, word_id, rating, rated_at)
  VALUES (p_user_id, p_word_id, p_rating, NOW())
  ON CONFLICT (user_id, word_id)
  DO UPDATE SET rating = p_rating, rated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ═══ Row Level Security (RLS) ═══
-- Enable RLS on tables
ALTER TABLE chinese_study_app_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_tone_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_tone_rule_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_user_word_ratings ENABLE ROW LEVEL SECURITY;

-- Public read access for study data
CREATE POLICY "Public read sources"
  ON chinese_study_app_sources FOR SELECT
  USING (true);

CREATE POLICY "Public read words"
  ON chinese_study_app_words FOR SELECT
  USING (true);

CREATE POLICY "Public read tone rules"
  ON chinese_study_app_tone_rules FOR SELECT
  USING (true);

CREATE POLICY "Public read tone rule words"
  ON chinese_study_app_tone_rule_words FOR SELECT
  USING (true);

-- User ratings: users can only see/edit their own
CREATE POLICY "Users read own ratings"
  ON chinese_study_app_user_word_ratings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own ratings"
  ON chinese_study_app_user_word_ratings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own ratings"
  ON chinese_study_app_user_word_ratings FOR UPDATE
  USING (auth.uid() = user_id);


-- ═══ Google OAuth Setup Reminder ═══
-- 1. Go to Supabase Dashboard → Authentication → Providers
-- 2. Enable Google
-- 3. Add your Google Cloud OAuth Client ID and Secret
-- 4. Set redirect URL in Google Console:
--    https://ulgrfumbwjovbjzjiems.supabase.co/auth/v1/callback
-- 5. Add your app URL to "Redirect URLs" in Supabase Auth settings
