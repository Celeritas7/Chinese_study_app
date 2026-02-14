-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  CHINESE STUDY APP - SUPABASE TABLE CREATION                   ║
-- ║  Prefix: chinese_study_app_                                     ║
-- ║  Run this in Supabase SQL Editor                                ║
-- ╚══════════════════════════════════════════════════════════════════╝

-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 1. SOURCES - Word sources / books / curricula                   │
-- │    HSK_1, The_first_100, Mimi_tan, KG_book, KG_book_numbers     │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_sources (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_key      TEXT NOT NULL UNIQUE,          -- 'HSK_1', 'Mimi_tan', etc.
    label           TEXT NOT NULL,                  -- 'HSK 1', 'Mimi Tan', etc.
    category        TEXT NOT NULL DEFAULT 'Self Study',  -- 'Chinese Class' or 'Self Study'
    icon            TEXT NOT NULL DEFAULT '字',     -- Display icon (hanzi char)
    display_order   INT NOT NULL DEFAULT 0,         -- Sort order on home screen
    word_count      INT NOT NULL DEFAULT 0,         -- Cached count (updated via trigger)
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default sources
INSERT INTO chinese_study_app_sources (source_key, label, category, icon, display_order) VALUES
    ('HSK_1',           'HSK 1',                    'Chinese Class',  'H',  1),
    ('The_first_100',   'First 100 Characters',     'Self Study',     '百', 2),
    ('Mimi_tan',        'Mimi Tan',                 'Self Study',     '咪', 3),
    ('KG_book',         'KG Book',                  'Self Study',     '书', 4),
    ('KG_book_numbers', 'KG Book Numbers',          'Self Study',     '数', 5);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 2. HANZI DATABASE - Master character database (9,931 chars)      │
-- │    From: Hanji_database.xlsx → Hanji_new_database sheet          │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_hanzi_database (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sr_no           INT,                           -- Original serial number
    hanzi           TEXT NOT NULL,                  -- 的, 一, 是, 不...
    pinyin          TEXT NOT NULL,                  -- de, yī, shì, bù...
    marathi         TEXT,                           -- Marathi transliteration
    meaning         TEXT NOT NULL,                  -- English meaning
    radical         TEXT,                           -- Radical character: 白, 一, 日...
    radical_number  NUMERIC,                        -- Radical number: 106.3, 1, 72.5...
    radical_label   TEXT,                           -- Combined: '白 106.3'
    stroke_count    INT,                           -- Number of strokes
    hsk_level       INT,                           -- HSK level (1-6 or 1-9)
    frequency_rank  INT,                           -- Frequency ranking
    sorting_group   TEXT,                           -- Grouping category
    hint_japanese   TEXT,                           -- Japanese kanji hint for bridge learning
    japanese_kanji  TEXT,                           -- Matching Japanese kanji if exists
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast lookups
CREATE INDEX idx_chinese_study_app_hanzi_db_hanzi ON chinese_study_app_hanzi_database (hanzi);
CREATE INDEX idx_chinese_study_app_hanzi_db_pinyin ON chinese_study_app_hanzi_database (pinyin);
CREATE INDEX idx_chinese_study_app_hanzi_db_hsk ON chinese_study_app_hanzi_database (hsk_level);
CREATE INDEX idx_chinese_study_app_hanzi_db_radical ON chinese_study_app_hanzi_database (radical);
CREATE INDEX idx_chinese_study_app_hanzi_db_freq ON chinese_study_app_hanzi_database (frequency_rank);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 3. WORDS - Words from each source with sentences & hints        │
-- │    From: Chinese_data_Combined sheets (HSK-1, Mimi-tan, etc.)   │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_words (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source_id       BIGINT NOT NULL REFERENCES chinese_study_app_sources(id) ON DELETE CASCADE,
    sr_no           INT,                           -- Serial within this source
    hanzi           TEXT NOT NULL,                  -- Word in Chinese: 你好, 爱...
    pinyin          TEXT NOT NULL,                  -- Pinyin with tones: nǐhǎo, ài...
    marathi         TEXT,                           -- Marathi transliteration
    meaning         TEXT NOT NULL,                  -- English meaning
    sentence        TEXT,                           -- Example sentence in Chinese
    sentence_en     TEXT,                           -- Example sentence English translation
    supporting_word_1 TEXT,                         -- Supporting/context word 1
    supporting_word_2 TEXT,                         -- Supporting/context word 2
    hint            TEXT,                           -- Tone rule hint / memory aid
    page_no         INT,                           -- Page number in source book
    lecture         TEXT,                           -- Lecture/chapter reference
    alphabet_group  TEXT,                           -- Alphabetical grouping (A, B, C...)
    has_tone_rule   BOOLEAN NOT NULL DEFAULT FALSE, -- ⭐ Star marker for tone sandhi
    display_order   INT NOT NULL DEFAULT 0,         -- Order within source
    hanzi_db_id     BIGINT REFERENCES chinese_study_app_hanzi_database(id), -- Link to master DB
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_chinese_study_app_words_source ON chinese_study_app_words (source_id);
CREATE INDEX idx_chinese_study_app_words_hanzi ON chinese_study_app_words (hanzi);
CREATE INDEX idx_chinese_study_app_words_tone ON chinese_study_app_words (has_tone_rule);
CREATE INDEX idx_chinese_study_app_words_order ON chinese_study_app_words (source_id, display_order);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 4. TONE RULES - The 5 tone sandhi rules                        │
-- │    From: Chinese_rules_R001.xlsx → Rules sheet                  │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_tone_rules (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rule_number     INT NOT NULL UNIQUE,            -- 1-5
    rule_name       TEXT NOT NULL,                  -- Short name
    description     TEXT NOT NULL,                  -- Full description
    left_tone       TEXT NOT NULL,                  -- Left side condition: '3rd'
    right_tone      TEXT NOT NULL,                  -- Right side condition: '3rd'
    result          TEXT NOT NULL,                  -- What changes: '2nd+3rd'
    example_hanzi   TEXT,                           -- Example: 你好
    example_before  TEXT,                           -- Before: nǐ hǎo
    example_after   TEXT,                           -- After: ní hǎo
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed the 5 tone rules
INSERT INTO chinese_study_app_tone_rules (rule_number, rule_name, description, left_tone, right_tone, result, example_hanzi, example_before, example_after) VALUES
    (1, '3rd + 3rd',     'When two 3rd tones are together, the first changes to 2nd tone',
        '3rd', '3rd', '2nd + 3rd', '你好', 'nǐ hǎo', 'ní hǎo'),
    (2, '3rd + other',   'When 3rd tone is followed by 1st, 2nd, or 4th tone, no change (half-3rd)',
        '3rd', '1st/2nd/4th', 'no change (half-3rd)', '老师', 'lǎo shī', 'lǎo shī'),
    (3, '不 (bù) rule',  '不 changes from 4th to 2nd tone when followed by another 4th tone',
        '4th (不)', '4th', '2nd + 4th', '不客气', 'bù kèqì', 'bú kèqì'),
    (4, '一 (yī) rule (2nd)', '一 changes to 2nd tone (yí) before a 4th tone',
        '1st (一)', '4th', '2nd + 4th', '一个', 'yī gè', 'yí gè'),
    (5, '一 (yī) rule (4th)', '一 changes to 4th tone (yì) before 1st, 2nd, or 3rd tones',
        '1st (一)', '1st/2nd/3rd', '4th + original', '一天', 'yī tiān', 'yì tiān');


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 5. TONE RULE WORDS - Pre-calculated tone changes                │
-- │    From: Chinese_rules_R001.xlsx → Table sheet (287 words)      │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_tone_rule_words (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    word_id         BIGINT REFERENCES chinese_study_app_words(id) ON DELETE SET NULL,
    rule_id         BIGINT NOT NULL REFERENCES chinese_study_app_tone_rules(id) ON DELETE CASCADE,
    hanzi           TEXT NOT NULL,                  -- The word: 你好
    original_pinyin TEXT NOT NULL,                  -- Before sandhi: nǐ hǎo
    modified_pinyin TEXT NOT NULL,                  -- After sandhi: ní hǎo
    position        TEXT,                           -- Which character changes: 'first', 'second'...
    notes           TEXT,                           -- Additional notes
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chinese_study_app_trw_rule ON chinese_study_app_tone_rule_words (rule_id);
CREATE INDEX idx_chinese_study_app_trw_hanzi ON chinese_study_app_tone_rule_words (hanzi);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 6. USER WORD RATINGS - Per-user ratings for each word (0-5)     │
-- │    This is the core learning tracker                            │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_user_word_ratings (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    word_id         BIGINT NOT NULL REFERENCES chinese_study_app_words(id) ON DELETE CASCADE,
    rating          SMALLINT NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
    -- Rating meanings:
    -- 0 = Not Marked (○)
    -- 1 = Monthly Review (✓) — know it well
    -- 2 = Can't Converse (💬) — recognize but can't use in speech
    -- 3 = Can't Write (✍) — can speak but can't write
    -- 4 = Can't Use (🤔) — know meaning but can't use properly
    -- 5 = Don't Know (❌) — completely unfamiliar
    times_studied   INT NOT NULL DEFAULT 0,         -- How many times reviewed
    times_correct   INT NOT NULL DEFAULT 0,         -- Quiz correct answers
    times_incorrect INT NOT NULL DEFAULT 0,         -- Quiz wrong answers
    last_studied_at TIMESTAMPTZ,                    -- When last reviewed
    next_review_at  TIMESTAMPTZ,                    -- Spaced repetition: next review date
    ease_factor     NUMERIC(4,2) NOT NULL DEFAULT 2.50,  -- SM-2 ease factor
    interval_days   INT NOT NULL DEFAULT 0,         -- Current review interval
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(user_id, word_id)
);

-- Indexes for fast queries
CREATE INDEX idx_chinese_study_app_uwr_user ON chinese_study_app_user_word_ratings (user_id);
CREATE INDEX idx_chinese_study_app_uwr_rating ON chinese_study_app_user_word_ratings (user_id, rating);
CREATE INDEX idx_chinese_study_app_uwr_review ON chinese_study_app_user_word_ratings (user_id, next_review_at);
CREATE INDEX idx_chinese_study_app_uwr_word ON chinese_study_app_user_word_ratings (word_id);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 7. STUDY SESSIONS - Track each study/quiz/flash session         │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_study_sessions (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    source_id       BIGINT REFERENCES chinese_study_app_sources(id) ON DELETE SET NULL,
    session_type    TEXT NOT NULL CHECK (session_type IN ('study', 'quiz', 'flashcard', 'writing')),
    quiz_type       TEXT,                           -- 'hanzi_from_pinyin', 'pinyin_from_hanzi', 'writing'
    rating_filter   SMALLINT,                       -- Which rating was filtered (NULL = all)
    total_words     INT NOT NULL DEFAULT 0,         -- Words in this session
    words_completed INT NOT NULL DEFAULT 0,         -- Words actually reviewed
    correct_answers INT NOT NULL DEFAULT 0,         -- For quiz mode
    wrong_answers   INT NOT NULL DEFAULT 0,         -- For quiz mode
    score_percent   NUMERIC(5,2),                   -- Score as percentage
    duration_secs   INT,                            -- Session duration in seconds
    started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chinese_study_app_ss_user ON chinese_study_app_study_sessions (user_id);
CREATE INDEX idx_chinese_study_app_ss_date ON chinese_study_app_study_sessions (user_id, started_at);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 8. DAILY PROGRESS - Aggregated daily snapshots for progress tab │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_daily_progress (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    progress_date   DATE NOT NULL,
    total_words     INT NOT NULL DEFAULT 0,
    rated_words     INT NOT NULL DEFAULT 0,         -- Words with rating > 0
    rating_0_count  INT NOT NULL DEFAULT 0,         -- Not Marked
    rating_1_count  INT NOT NULL DEFAULT 0,         -- Monthly Review
    rating_2_count  INT NOT NULL DEFAULT 0,         -- Can't Converse
    rating_3_count  INT NOT NULL DEFAULT 0,         -- Can't Write
    rating_4_count  INT NOT NULL DEFAULT 0,         -- Can't Use
    rating_5_count  INT NOT NULL DEFAULT 0,         -- Don't Know
    sessions_count  INT NOT NULL DEFAULT 0,         -- Study sessions that day
    quiz_avg_score  NUMERIC(5,2),                   -- Average quiz score
    total_study_mins INT NOT NULL DEFAULT 0,        -- Minutes studied
    streak_days     INT NOT NULL DEFAULT 0,         -- Consecutive days streak
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(user_id, progress_date)
);

CREATE INDEX idx_chinese_study_app_dp_user ON chinese_study_app_daily_progress (user_id, progress_date);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 9. HANZI GROUPS - Character groupings by radical/reading         │
-- │    For the "Grouping" tab (similar to Japanese app)             │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_hanzi_groups (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_type      TEXT NOT NULL CHECK (group_type IN ('radical', 'reading', 'similarity', 'stroke_count')),
    group_key       TEXT NOT NULL,                  -- Radical char, reading, stroke count, etc.
    group_label     TEXT NOT NULL,                  -- Display label
    display_order   INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(group_type, group_key)
);

CREATE TABLE chinese_study_app_hanzi_group_members (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id        BIGINT NOT NULL REFERENCES chinese_study_app_hanzi_groups(id) ON DELETE CASCADE,
    hanzi_db_id     BIGINT NOT NULL REFERENCES chinese_study_app_hanzi_database(id) ON DELETE CASCADE,
    display_order   INT NOT NULL DEFAULT 0,

    UNIQUE(group_id, hanzi_db_id)
);

CREATE INDEX idx_chinese_study_app_hgm_group ON chinese_study_app_hanzi_group_members (group_id);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │ 10. JAPANESE BRIDGE - Kanji similarity categories               │
-- │     From: Hanji_database.xlsx (596 sorted, 9335 pending)       │
-- └──────────────────────────────────────────────────────────────────┘
CREATE TABLE chinese_study_app_japanese_bridge (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    hanzi_db_id     BIGINT NOT NULL REFERENCES chinese_study_app_hanzi_database(id) ON DELETE CASCADE,
    japanese_kanji  TEXT,                           -- Corresponding Japanese kanji
    similarity      TEXT NOT NULL CHECK (similarity IN (
        'identical',         -- Same character, same meaning (人, 大)
        'similar_meaning',   -- Same char, slightly different meaning
        'different_meaning', -- Same char, different meaning (false friend)
        'simplified',        -- Simplified from Japanese/Traditional
        'no_match',          -- No Japanese equivalent
        'pending'            -- Not yet categorized
    )),
    jlpt_level      TEXT,                          -- N1-N5 if applicable
    notes           TEXT,                           -- Comparison notes
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE(hanzi_db_id)
);

CREATE INDEX idx_chinese_study_app_jb_sim ON chinese_study_app_japanese_bridge (similarity);


-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  ROW LEVEL SECURITY (RLS)                                       ║
-- ║  Users can only access their own data                           ║
-- ╚══════════════════════════════════════════════════════════════════╝

-- Enable RLS on user-specific tables
ALTER TABLE chinese_study_app_user_word_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_daily_progress ENABLE ROW LEVEL SECURITY;

-- Policies: Users can CRUD their own data only
CREATE POLICY "Users manage own word ratings"
    ON chinese_study_app_user_word_ratings
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own study sessions"
    ON chinese_study_app_study_sessions
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own daily progress"
    ON chinese_study_app_daily_progress
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Public read access for shared/reference tables
ALTER TABLE chinese_study_app_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_hanzi_database ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_tone_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_tone_rule_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_hanzi_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_hanzi_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE chinese_study_app_japanese_bridge ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read sources" ON chinese_study_app_sources FOR SELECT USING (true);
CREATE POLICY "Public read hanzi db" ON chinese_study_app_hanzi_database FOR SELECT USING (true);
CREATE POLICY "Public read words" ON chinese_study_app_words FOR SELECT USING (true);
CREATE POLICY "Public read tone rules" ON chinese_study_app_tone_rules FOR SELECT USING (true);
CREATE POLICY "Public read tone rule words" ON chinese_study_app_tone_rule_words FOR SELECT USING (true);
CREATE POLICY "Public read hanzi groups" ON chinese_study_app_hanzi_groups FOR SELECT USING (true);
CREATE POLICY "Public read group members" ON chinese_study_app_hanzi_group_members FOR SELECT USING (true);
CREATE POLICY "Public read japanese bridge" ON chinese_study_app_japanese_bridge FOR SELECT USING (true);


-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  HELPER FUNCTIONS                                               ║
-- ╚══════════════════════════════════════════════════════════════════╝

-- Function: Update word_count cache on sources table
CREATE OR REPLACE FUNCTION chinese_study_app_update_source_word_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE chinese_study_app_sources
    SET word_count = (
        SELECT COUNT(*) FROM chinese_study_app_words
        WHERE source_id = COALESCE(NEW.source_id, OLD.source_id)
    ),
    updated_at = NOW()
    WHERE id = COALESCE(NEW.source_id, OLD.source_id);
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_chinese_study_app_word_count
    AFTER INSERT OR DELETE ON chinese_study_app_words
    FOR EACH ROW EXECUTE FUNCTION chinese_study_app_update_source_word_count();


-- Function: Auto-set has_tone_rule when hint is not empty
CREATE OR REPLACE FUNCTION chinese_study_app_set_tone_rule_flag()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.hint IS NOT NULL AND NEW.hint <> '' THEN
        NEW.has_tone_rule := TRUE;
    ELSE
        NEW.has_tone_rule := FALSE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_chinese_study_app_tone_flag
    BEFORE INSERT OR UPDATE OF hint ON chinese_study_app_words
    FOR EACH ROW EXECUTE FUNCTION chinese_study_app_set_tone_rule_flag();


-- Function: Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION chinese_study_app_update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_chinese_study_app_uwr_timestamp
    BEFORE UPDATE ON chinese_study_app_user_word_ratings
    FOR EACH ROW EXECUTE FUNCTION chinese_study_app_update_timestamp();

CREATE TRIGGER trg_chinese_study_app_words_timestamp
    BEFORE UPDATE ON chinese_study_app_words
    FOR EACH ROW EXECUTE FUNCTION chinese_study_app_update_timestamp();


-- Function: Upsert rating (call from app)
CREATE OR REPLACE FUNCTION chinese_study_app_upsert_rating(
    p_user_id UUID,
    p_word_id BIGINT,
    p_rating SMALLINT
)
RETURNS chinese_study_app_user_word_ratings AS $$
DECLARE
    result chinese_study_app_user_word_ratings;
BEGIN
    INSERT INTO chinese_study_app_user_word_ratings (user_id, word_id, rating, last_studied_at, times_studied)
    VALUES (p_user_id, p_word_id, p_rating, NOW(), 1)
    ON CONFLICT (user_id, word_id)
    DO UPDATE SET
        rating = p_rating,
        last_studied_at = NOW(),
        times_studied = chinese_study_app_user_word_ratings.times_studied + 1,
        updated_at = NOW()
    RETURNING * INTO result;
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Function: Get progress summary for a user
CREATE OR REPLACE FUNCTION chinese_study_app_get_progress(p_user_id UUID)
RETURNS TABLE (
    source_key TEXT,
    source_label TEXT,
    total_words BIGINT,
    rated_words BIGINT,
    rating_0 BIGINT,
    rating_1 BIGINT,
    rating_2 BIGINT,
    rating_3 BIGINT,
    rating_4 BIGINT,
    rating_5 BIGINT,
    tone_rule_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        s.source_key,
        s.label,
        COUNT(w.id) AS total_words,
        COUNT(uwr.id) FILTER (WHERE uwr.rating > 0) AS rated_words,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 0 OR uwr.rating IS NULL) AS rating_0,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 1) AS rating_1,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 2) AS rating_2,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 3) AS rating_3,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 4) AS rating_4,
        COUNT(uwr.id) FILTER (WHERE uwr.rating = 5) AS rating_5,
        COUNT(w.id) FILTER (WHERE w.has_tone_rule = TRUE) AS tone_rule_count
    FROM chinese_study_app_sources s
    JOIN chinese_study_app_words w ON w.source_id = s.id
    LEFT JOIN chinese_study_app_user_word_ratings uwr ON uwr.word_id = w.id AND uwr.user_id = p_user_id
    WHERE s.is_active = TRUE
    GROUP BY s.id, s.source_key, s.label
    ORDER BY s.display_order;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  TABLE RELATIONSHIPS SUMMARY                                    ║
-- ║                                                                 ║
-- ║  sources ──┐                                                    ║
-- ║            ├── words ──┬── user_word_ratings (per user)         ║
-- ║            │           └── tone_rule_words                      ║
-- ║            └── study_sessions (per user)                        ║
-- ║                                                                 ║
-- ║  hanzi_database ──┬── words (optional link)                     ║
-- ║                   ├── hanzi_group_members                       ║
-- ║                   └── japanese_bridge                           ║
-- ║                                                                 ║
-- ║  tone_rules ──── tone_rule_words                                ║
-- ║                                                                 ║
-- ║  auth.users ──┬── user_word_ratings                             ║
-- ║               ├── study_sessions                                ║
-- ║               └── daily_progress                                ║
-- ╚══════════════════════════════════════════════════════════════════╝
