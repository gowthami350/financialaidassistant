-- IMPORTANT: Run this in your Supabase SQL Editor
-- This fixes the RLS policies and creates the trigger for auto-profile creation

-- Step 1: Create the trigger function to handle profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 2: Create the trigger on auth.users table
-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create new trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Step 3: Fix the RLS policy for INSERT on profiles table
-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Create a new policy that allows inserts from the trigger function
CREATE POLICY "Users can insert their own profile" ON profiles
FOR INSERT WITH CHECK (true);

-- Alternative: If you want stricter security, use this policy instead:
-- CREATE POLICY "Users can insert their own profile" ON profiles
-- FOR INSERT WITH CHECK (auth.uid() = id);

-- Step 4: Verify all RLS policies are in place
-- View existing policies
SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'profiles';
