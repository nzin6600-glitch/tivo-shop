-- TIVO SHOP — Complete Production PostgreSQL Schema for Supabase

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (Buyers, Sellers, Admin)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  locale TEXT NOT NULL DEFAULT 'my' CHECK (locale IN ('my', 'en', 'th')),
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Sellers (3-Step Verification)
CREATE TABLE IF NOT EXISTS sellers (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  shop_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  tg_link TEXT DEFAULT '',
  fb_link TEXT DEFAULT '',
  tiktok_link TEXT DEFAULT '',
  viber_link TEXT DEFAULT '',
  bank_name TEXT NOT NULL,
  bank_account_name TEXT NOT NULL DEFAULT '',
  bank_account_number TEXT NOT NULL,
  wallet_balance NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Admin System Controls (Maintenance, Version, Force Update)
CREATE TABLE IF NOT EXISTS admin_controls (
  config_key TEXT PRIMARY KEY,
  config_value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO admin_controls (config_key, config_value) VALUES
  ('maintenance_mode', 'false'),
  ('app_version', '1.0.0'),
  ('force_update', 'false'),
  ('play_store_url', '')
ON CONFLICT (config_key) DO NOTHING;

-- 4. Top-Up Catalog (MLBB & PUBG Real Items + Multi-Seller Pricing)
CREATE TABLE IF NOT EXISTS topup_catalogs (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE, -- NULL = Official Admin Shop
  game TEXT NOT NULL CHECK (game IN ('mlbb', 'pubg')),
  item_key TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  amount_label TEXT NOT NULL,
  price_mmk NUMERIC(12,2) NOT NULL,
  price_thb NUMERIC(12,2) NOT NULL,
  discount_pct INTEGER NOT NULL DEFAULT 0,
  sold_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Official Admin Shop MLBB & PUBG Catalog
INSERT INTO topup_catalogs (seller_id, game, item_key, title, subtitle, amount_label, price_mmk, price_thb, discount_pct, sold_count) VALUES
  (NULL, 'mlbb', 'mlbb_weekly_pass', 'Weekly Diamond Pass', '220 Diamonds Total (80 + 20x7)', '220 Dia', 6000, 58, 15, 4820),
  (NULL, 'mlbb', 'mlbb_starlight', 'Starlight Card', 'Monthly Starlight Membership', 'Starlight', 11500, 110, 10, 1950),
  (NULL, 'mlbb', 'mlbb_starlight_plus', 'Starlight Plus', 'Starlight + Instant Level Boost', 'SL Plus', 26500, 255, 8, 640),
  (NULL, 'mlbb', 'mlbb_twilight_pass', 'Twilight Pass', 'Exclusive Permanent Rewards', 'Twilight', 34000, 325, 12, 410),
  (NULL, 'mlbb', 'mlbb_dia_11', '11 Diamonds', '10 + 1 Bonus', '11 Dia', 850, 8, 5, 8920),
  (NULL, 'mlbb', 'mlbb_dia_66', '66 Diamonds', '60 + 6 Bonus', '66 Dia', 4200, 40, 10, 5410),
  (NULL, 'mlbb', 'mlbb_dia_86', '86 Diamonds', '78 + 8 Bonus', '86 Dia', 5300, 50, 12, 7230),
  (NULL, 'mlbb', 'mlbb_dia_172', '172 Diamonds', '156 + 16 Bonus', '172 Dia', 10500, 100, 12, 4120),
  (NULL, 'mlbb', 'mlbb_dia_257', '257 Diamonds', '234 + 23 Bonus', '257 Dia', 15600, 149, 14, 3310),
  (NULL, 'mlbb', 'mlbb_dia_706', '706 Diamonds', '625 + 81 Bonus', '706 Dia', 41500, 398, 15, 2190),
  (NULL, 'mlbb', 'mlbb_dia_2195', '2195 Diamonds', '1860 + 335 Bonus', '2195 Dia', 124000, 1190, 16, 980),
  (NULL, 'mlbb', 'mlbb_dia_5532', '5532 Diamonds', '4649 + 883 Bonus', '5532 Dia', 308000, 2950, 18, 430),
  (NULL, 'pubg', 'pubg_rp', 'Royale Pass (RP)', 'Official Season Royale Pass', 'RP', 18500, 178, 10, 3120),
  (NULL, 'pubg', 'pubg_elite_plus', 'Elite Pass Plus', 'RP + Instant Rank Boost', 'EP Plus', 46000, 440, 12, 1140),
  (NULL, 'pubg', 'pubg_prime_plus', 'Prime Plus', 'Monthly UC & Daily Perks', 'Prime+', 36000, 345, 10, 890),
  (NULL, 'pubg', 'pubg_uc_60', '60 UC', 'Instant Direct Delivery', '60 UC', 3600, 35, 5, 9410),
  (NULL, 'pubg', 'pubg_uc_325', '325 UC', '300 + 25 Bonus UC', '325 UC', 17800, 170, 10, 6230),
  (NULL, 'pubg', 'pubg_uc_660', '660 UC', '600 + 60 Bonus UC', '660 UC', 35200, 338, 12, 4870),
  (NULL, 'pubg', 'pubg_uc_1800', '1800 UC', '1500 + 300 Bonus UC', '1800 UC', 89000, 850, 14, 2140),
  (NULL, 'pubg', 'pubg_uc_3850', '3850 UC', '3000 + 850 Bonus UC', '3850 UC', 176000, 1690, 15, 1120),
  (NULL, 'pubg', 'pubg_uc_8100', '8100 UC', '6000 + 2100 Bonus UC', '8100 UC', 349000, 3350, 18, 610);

-- 5. Game Account Marketplace (TikTok Shop Style)
CREATE TABLE IF NOT EXISTS game_accounts (
  id SERIAL PRIMARY KEY,
  seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE NOT NULL,
  game TEXT NOT NULL CHECK (game IN ('mlbb', 'pubg')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  game_id_display TEXT NOT NULL,
  video_url TEXT DEFAULT '',
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  price_mmk NUMERIC(12,2) NOT NULL,
  price_thb NUMERIC(12,2) NOT NULL DEFAULT 0,
  is_sold BOOLEAN NOT NULL DEFAULT FALSE,
  is_suspended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  seller_id INTEGER REFERENCES sellers(id) ON DELETE SET NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('topup', 'account')),
  game TEXT NOT NULL CHECK (game IN ('mlbb', 'pubg')),
  game_id TEXT NOT NULL,
  zone_id TEXT DEFAULT '',
  item_key TEXT DEFAULT '',
  item_title TEXT NOT NULL DEFAULT '',
  amount_mmk NUMERIC(12,2) NOT NULL,
  payment_method TEXT NOT NULL,
  payment_slip_url TEXT DEFAULT '',
  reseller_tx_id TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Chats & Messages (Auto Order Card + Slip Upload)
CREATE TABLE IF NOT EXISTS chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(buyer_id, seller_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID NOT NULL,
  message_text TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  order_card JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Push Subscriptions (Service Worker Status Bar Notifications)
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Wallet Ledger
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id INTEGER REFERENCES sellers(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('deduct_topup', 'deposit', 'payout', 'escrow_release')),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
