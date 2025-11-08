-- Fix RLS issues by removing problematic policies and adding trigger for profile creation
-- This script sets up the proper trigger to auto-create profiles on signup

-- Drop existing restrictive policies on profiles
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Drop and recreate the profiles table with necessary changes
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_pkey;

-- Update profiles table structure to handle trigger-based creation
ALTER TABLE profiles ALTER COLUMN id SET DEFAULT auth.uid();

-- Create a trigger function to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email)
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    updated_at = CURRENT_TIMESTAMP;
  RETURN new;
END;
$$;

-- Create the trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update RLS policy to allow users to insert their own profile (now handled by trigger)
-- Create a new policy that's less restrictive during signup
CREATE POLICY "Users can insert their own profile" ON profiles
FOR INSERT WITH CHECK (auth.uid() = id OR auth.uid() IS NULL);

-- Fix email unique constraint issue - profiles.email should reference auth.users.email
ALTER TABLE profiles ADD CONSTRAINT profiles_email_unique UNIQUE (email) ON CONFLICT DO NOTHING;

-- Ensure all existing RLS policies work correctly
ALTER POLICY "Users can view their own profile" ON profiles USING (auth.uid() = id);
ALTER POLICY "Users can update their own profile" ON profiles USING (auth.uid() = id);
