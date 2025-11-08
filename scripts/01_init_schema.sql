-- Create tables for Financial Aid & Scholarship Management System

-- User profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  gpa DECIMAL(3,2),
  major TEXT,
  graduation_year INTEGER,
  household_income DECIMAL(15,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scholarships catalog
CREATE TABLE IF NOT EXISTS scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT,
  amount DECIMAL(12,2),
  deadline DATE NOT NULL,
  eligibility_requirements JSONB,
  award_type TEXT, -- full_ride, partial, grant, loan
  frequency TEXT, -- one_time, annual, semester
  application_url TEXT,
  contact_email TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User scholarship applications
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'draft', -- draft, submitted, accepted, rejected, withdrawn
  application_data JSONB,
  submitted_at TIMESTAMP,
  response_date TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, scholarship_id)
);

-- Deadline reminders
CREATE TABLE IF NOT EXISTS reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scholarship_id UUID NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  reminder_type TEXT, -- one_week, three_days, one_day, on_deadline
  sent_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, scholarship_id, reminder_type)
);

-- AI recommendations log
CREATE TABLE IF NOT EXISTS ai_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  recommended_scholarships UUID[] DEFAULT '{}',
  match_scores JSONB,
  reasoning TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for scholarships (public read, admin write)
CREATE POLICY "Anyone can view scholarships" ON scholarships FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage scholarships" ON scholarships FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (false);

-- RLS Policies for applications
CREATE POLICY "Users can view their own applications" ON applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create applications" ON applications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own applications" ON applications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own applications" ON applications FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for reminders
CREATE POLICY "Users can view their own reminders" ON reminders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create reminders" ON reminders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own reminders" ON reminders FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for AI recommendations
CREATE POLICY "Users can view their own recommendations" ON ai_recommendations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create recommendations" ON ai_recommendations FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Insert sample scholarships
INSERT INTO scholarships (name, organization, description, amount, deadline, award_type, frequency, contact_email, eligibility_requirements) VALUES
('Bright Future Scholarship', 'Education Foundation', 'Merit-based scholarship for outstanding students', 5000.00, '2025-06-30', 'partial', 'annual', 'info@brightfuture.org', '{"min_gpa": 3.5, "majors": ["Engineering", "Computer Science"]}'),
('Community Leaders Award', 'Local Community Foundation', 'For students demonstrating community service', 2500.00, '2025-05-15', 'partial', 'one_time', 'awards@community.org', '{"min_gpa": 3.0, "community_hours": 50}'),
('STEM Excellence Grant', 'National Science Board', 'Supporting future scientists and engineers', 7500.00, '2025-07-31', 'partial', 'annual', 'stem@nsb.gov', '{"min_gpa": 3.6, "majors": ["Engineering", "Physics", "Computer Science", "Biology"]}'),
('First Generation Scholarship', 'Higher Education Initiative', 'Supporting first-generation college students', 3000.00, '2025-06-15', 'partial', 'annual', 'fg@heinitiative.org', '{"first_generation": true}'),
('Women in Technology Grant', 'Tech Diversity Fund', 'Empowering women in tech fields', 4000.00, '2025-08-31', 'partial', 'annual', 'wit@techfund.org', '{"gender": "female", "majors": ["Computer Science", "Engineering", "Data Science"]}');
