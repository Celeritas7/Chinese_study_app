-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  CHINESE STUDY APP - DROP ALL TABLES                            ║
-- ║  ⚠️  WARNING: This will DELETE all data permanently!            ║
-- ║  Run this ONLY if you want a complete reset                     ║
-- ╚══════════════════════════════════════════════════════════════════╝

-- Drop triggers first
DROP TRIGGER IF EXISTS trg_chinese_study_app_word_count ON chinese_study_app_words;
DROP TRIGGER IF EXISTS trg_chinese_study_app_tone_flag ON chinese_study_app_words;
DROP TRIGGER IF EXISTS trg_chinese_study_app_uwr_timestamp ON chinese_study_app_user_word_ratings;
DROP TRIGGER IF EXISTS trg_chinese_study_app_words_timestamp ON chinese_study_app_words;

-- Drop functions
DROP FUNCTION IF EXISTS chinese_study_app_update_source_word_count();
DROP FUNCTION IF EXISTS chinese_study_app_set_tone_rule_flag();
DROP FUNCTION IF EXISTS chinese_study_app_update_timestamp();
DROP FUNCTION IF EXISTS chinese_study_app_upsert_rating(UUID, BIGINT, SMALLINT);
DROP FUNCTION IF EXISTS chinese_study_app_get_progress(UUID);

-- Drop tables (order matters due to foreign keys)
DROP TABLE IF EXISTS chinese_study_app_hanzi_group_members CASCADE;
DROP TABLE IF EXISTS chinese_study_app_hanzi_groups CASCADE;
DROP TABLE IF EXISTS chinese_study_app_japanese_bridge CASCADE;
DROP TABLE IF EXISTS chinese_study_app_daily_progress CASCADE;
DROP TABLE IF EXISTS chinese_study_app_study_sessions CASCADE;
DROP TABLE IF EXISTS chinese_study_app_user_word_ratings CASCADE;
DROP TABLE IF EXISTS chinese_study_app_tone_rule_words CASCADE;
DROP TABLE IF EXISTS chinese_study_app_tone_rules CASCADE;
DROP TABLE IF EXISTS chinese_study_app_words CASCADE;
DROP TABLE IF EXISTS chinese_study_app_hanzi_database CASCADE;
DROP TABLE IF EXISTS chinese_study_app_sources CASCADE;
