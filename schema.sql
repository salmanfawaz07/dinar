-- ============================================================
-- StyleSense PostgreSQL Database Schema
-- Run: psql -U postgres -d stylesense -f schema.sql
-- ============================================================

CREATE DATABASE stylesense;
\c stylesense;

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    firebase_uid    VARCHAR(128) UNIQUE NOT NULL,
    name            VARCHAR(100),
    email           VARCHAR(255) UNIQUE NOT NULL,
    height          NUMERIC(5,1),
    weight          NUMERIC(5,1),
    skin_tone       VARCHAR(50),
    chest           NUMERIC(5,1),
    waist           NUMERIC(5,1),
    shoulders       NUMERIC(5,1),
    hips            NUMERIC(5,1),
    leg_length      NUMERIC(5,1),
    avatar_url      TEXT,
    body_type       VARCHAR(50),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── WARDROBE ─────────────────────────────────────────────────
CREATE TABLE wardrobe (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(100),
    image_url       TEXT,
    category        VARCHAR(50) NOT NULL,
    color           VARCHAR(50),
    clothing_type   VARCHAR(50),
    detected_type   VARCHAR(100),
    ai_confidence   NUMERIC(4,2),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── OUTFITS ──────────────────────────────────────────────────
CREATE TABLE outfits (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    top             TEXT,
    bottom          TEXT,
    shoes           TEXT,
    accessories     TEXT,
    occasion        VARCHAR(100),
    weather         VARCHAR(50),
    mood            VARCHAR(50),
    vibe            VARCHAR(100),
    styling_tip     TEXT,
    color_palette   JSONB,
    ai_source       VARCHAR(50) DEFAULT 'gemini',
    is_saved        BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRENDS ───────────────────────────────────────────────────
CREATE TABLE trends (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(100) NOT NULL,
    description     TEXT,
    tags            TEXT[],
    image_url       TEXT,
    color_hex       VARCHAR(7),
    is_active       BOOLEAN DEFAULT true,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CHAT HISTORY ─────────────────────────────────────────────
CREATE TABLE chat_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(20) CHECK (role IN ('user', 'assistant')),
    message         TEXT NOT NULL,
    ai_source       VARCHAR(50) DEFAULT 'groq',
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────
CREATE INDEX idx_wardrobe_user ON wardrobe(user_id);
CREATE INDEX idx_outfits_user ON outfits(user_id);
CREATE INDEX idx_chat_user ON chat_history(user_id);
CREATE INDEX idx_trends_active ON trends(is_active);

-- ─── SEED TRENDS ──────────────────────────────────────────────
INSERT INTO trends (title, description, tags, color_hex) VALUES
('Quiet Luxury', 'Understated elegance through neutral tones, fine fabrics, and impeccable tailoring.', ARRAY['Minimalist','Premium','SS2025'], '#C9B89A'),
('Dopamine Dressing', 'Bold saturated colors and maximalist layering to boost energy and confidence.', ARRAY['Colorful','Bold','Trending'], '#FF6B6B'),
('Neo-Gorpcore', 'Technical outdoor wear elevated to streetwear status.', ARRAY['Functional','Street','AW2025'], '#4CAF8C'),
('Coastal Grandmother', 'Linen, stripes, sunhats, and effortless Mediterranean sophistication.', ARRAY['Relaxed','Elegant','Summer'], '#87CEEB'),
('Dark Romance', 'Velvet, corsets, deep jewel tones with Victorian-inspired silhouettes.', ARRAY['Dark','Feminine','AW2025'], '#6B2D8B'),
('Clean Girl Aesthetic', 'Dewy skin, sleek hair, gold jewelry, and neutral basics.', ARRAY['Minimal','Fresh','Viral'], '#E8D5B7');
