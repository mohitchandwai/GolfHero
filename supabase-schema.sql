-- GolfHero Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  subscription_status VARCHAR(20) DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'cancelled', 'lapsed')),
  subscription_plan VARCHAR(20) CHECK (subscription_plan IN ('monthly', 'yearly')),
  subscription_end_date TIMESTAMPTZ,
  stripe_customer_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  charity_id UUID,
  charity_percentage DECIMAL(5,2) DEFAULT 10.00 CHECK (charity_percentage >= 10 AND charity_percentage <= 100),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Charities table
CREATE TABLE IF NOT EXISTS charities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  long_description TEXT,
  image_url TEXT,
  website_url TEXT,
  category VARCHAR(100),
  is_featured BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  total_raised DECIMAL(12,2) DEFAULT 0,
  upcoming_events JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Golf scores table
CREATE TABLE IF NOT EXISTS golf_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
  date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, date) -- Only one score per date per user
);

-- Draws table
CREATE TABLE IF NOT EXISTS draws (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  draw_month DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'simulated', 'published')),
  draw_mode VARCHAR(20) DEFAULT 'random' CHECK (draw_mode IN ('random', 'algorithmic')),
  drawn_numbers INTEGER[],
  pool_total DECIMAL(12,2) DEFAULT 0,
  jackpot_carryover DECIMAL(12,2) DEFAULT 0,
  published_at TIMESTAMPTZ,
  simulation_result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Winners table
CREATE TABLE IF NOT EXISTS winners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_type VARCHAR(20) NOT NULL CHECK (match_type IN ('5-match', '4-match', '3-match')),
  prize_amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'proof_submitted', 'approved', 'rejected', 'paid')),
  proof_url TEXT,
  proof_submitted_at TIMESTAMPTZ,
  admin_notes TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Charity contributions table
CREATE TABLE IF NOT EXISTS charity_contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  charity_id UUID NOT NULL REFERENCES charities(id) ON DELETE CASCADE,
  amount DECIMAL(12,2) NOT NULL,
  contribution_date DATE NOT NULL,
  source VARCHAR(50) DEFAULT 'subscription' CHECK (source IN ('subscription', 'manual')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key for charity
ALTER TABLE users ADD CONSTRAINT fk_user_charity 
  FOREIGN KEY (charity_id) REFERENCES charities(id) ON DELETE SET NULL;

-- Indexes for performance
CREATE INDEX idx_golf_scores_user_id ON golf_scores(user_id);
CREATE INDEX idx_golf_scores_date ON golf_scores(date DESC);
CREATE INDEX idx_winners_user_id ON winners(user_id);
CREATE INDEX idx_winners_draw_id ON winners(draw_id);
CREATE INDEX idx_charity_contributions_user ON charity_contributions(user_id);
CREATE INDEX idx_charity_contributions_charity ON charity_contributions(charity_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER charities_updated_at BEFORE UPDATE ON charities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER golf_scores_updated_at BEFORE UPDATE ON golf_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER draws_updated_at BEFORE UPDATE ON draws FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER winners_updated_at BEFORE UPDATE ON winners FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed default charities
INSERT INTO charities (name, description, long_description, category, is_featured, is_active) VALUES
('Golf Foundation', 'Growing the game for youth across the UK', 'The Golf Foundation is the leading charity working to grow junior participation and help young people discover golf. Through our programmes, we support thousands of children aged 5-18 to try golf for the first time.', 'Youth Sport', TRUE, TRUE),
('Macmillan Cancer Support', 'Supporting those living with cancer', 'Macmillan Cancer Support provides specialist health care, information, and financial support to people affected by cancer. We also campaign for better cancer care.', 'Health', TRUE, TRUE),
('British Heart Foundation', 'Fighting heart and circulatory diseases', 'The British Heart Foundation funds life-saving research into heart and circulatory diseases, helping people to live longer, healthier lives.', 'Health', FALSE, TRUE),
('MIND Mental Health', 'Better mental health for all', 'Mind provides advice and support to empower anyone experiencing a mental health problem. We campaign to improve services, raise awareness and promote understanding.', 'Mental Health', FALSE, TRUE),
('Veterans Golf Association', 'Supporting veteran golfers and their welfare', 'We support veterans across the UK through the sport of golf, providing community, therapy, and competition opportunities for those who have served.', 'Veterans', FALSE, TRUE);

-- Insert a default admin user (password: Admin@123 - change this!)
INSERT INTO users (email, name, password_hash, role, subscription_status) VALUES
('admin@golfhero.com', 'Admin User', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LexHaXpM94DKBp3Vu', 'admin', 'active');
-- Note: The hash above is for 'Admin@123' - CHANGE THIS PASSWORD after first login
