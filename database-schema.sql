-- VitaLens Authentication Schema
-- Run these SQL scripts in Supabase SQL Editor

-- ============================================
-- 1. USER REGISTRATION TABLE
-- Stores user profile information
-- ============================================
CREATE TABLE public.user_registrations (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  gender TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.user_registrations ENABLE ROW LEVEL SECURITY;

-- For now, allow public access (development only)
-- Create policy: Allow all operations for testing
CREATE POLICY "Allow public registration"
ON public.user_registrations
FOR ALL
USING (true);  -- Allow read/insert/update for everyone during testing

-- ============================================
-- 2. USER LOGIN ACTIVITY TABLE (Optional)
-- Tracks login events with timestamps
-- ============================================
CREATE TABLE public.user_login_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  login_time TIMESTAMP DEFAULT NOW(),
  device_info TEXT,
  ip_address TEXT
);

-- Enable Row Level Security
ALTER TABLE public.user_login_logs ENABLE ROW LEVEL SECURITY;

-- For now, allow public access (development only)
-- Create policy: Allow all operations for testing
CREATE POLICY "Allow public login logging"
ON public.user_login_logs
FOR ALL
USING (true);  -- Allow read/insert for everyone during testing

-- ============================================
-- 3. CREATE FUNCTION FOR AUTO-UPDATE TIMESTAMP
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for user_registrations
CREATE TRIGGER update_user_registrations_updated_at
BEFORE UPDATE ON public.user_registrations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 4. DATABASE INDEXES
-- ============================================
CREATE INDEX idx_user_registrations_email ON public.user_registrations(email);
CREATE INDEX idx_user_registrations_created_at ON public.user_registrations(created_at);
CREATE INDEX idx_user_login_logs_user_id ON public.user_login_logs(user_id);
CREATE INDEX idx_user_login_logs_login_time ON public.user_login_logs(login_time);

-- ============================================
-- NOTES:
-- ============================================
-- 1. Email and password are managed by Supabase Auth
--    - Passwords are never stored in user_registrations
--    - Email must match the auth.users email
--
-- 2. Timestamps:
--    - created_at: Auto-set when user registers
--    - updated_at: Auto-updated when user updates profile
--    - login_time: Auto-set each time user logs in
--
-- 3. Gender options: 'male', 'female', 'other', 'prefer_not_to_say'
--
-- 4. To add a new user registration manually:
--    INSERT INTO public.user_registrations (id, email, name, gender)
--    VALUES (user_id, 'email@example.com', 'John Doe', 'male');
--
-- 5. To view user registrations:
--    SELECT * FROM public.user_registrations;
--
-- 6. To view login logs:
--    SELECT * FROM public.user_login_logs ORDER BY login_time DESC;
