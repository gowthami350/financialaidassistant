-- Completely rewritten to create table and use plain text passwords for dev mode
DROP TABLE IF EXISTS dev_users CASCADE;

CREATE TABLE dev_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT DEFAULT 'Test User',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS but allow all authenticated users and anonymous access for dev mode
ALTER TABLE dev_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access for dev mode" ON dev_users
  FOR ALL USING (true);

-- Insert test users with plain text passwords for development
INSERT INTO dev_users (email, password, full_name) VALUES
('demo@example.com', 'demo123456', 'Demo User'),
('test@example.com', 'test123456', 'Test User'),
('student@example.com', 'student123456', 'Student User'),
('john@example.com', 'password123', 'John Doe'),
('jane@example.com', 'password123', 'Jane Smith')
ON CONFLICT (email) DO NOTHING;

-- Create matching profiles for dev users
INSERT INTO profiles (id, email, full_name, gpa, major, graduation_year, household_income)
SELECT 
  id,
  email,
  full_name,
  3.5,
  'Computer Science',
  2026,
  75000.00
FROM dev_users
ON CONFLICT (email) DO NOTHING;
