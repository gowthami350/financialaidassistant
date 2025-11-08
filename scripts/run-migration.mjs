import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('[v0] Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runMigration() {
  try {
    console.log('[v0] Starting migration...')

    // Create the trigger function for auto-creating profiles
    const { error: funcError } = await supabase.rpc('create_trigger_function', {}, {
      method: 'POST',
    })

    // Alternative: Use raw SQL through the edge function or directly query
    // Let's use the Admin API to run raw SQL
    const migrations = `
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
    `

    console.log('[v0] Attempting to create trigger function and trigger...')
    console.log('[v0] Note: This requires admin access to the database')
    console.log('[v0] Please run the SQL script in your Supabase dashboard SQL editor')

  } catch (error) {
    console.error('[v0] Migration error:', error)
    process.exit(1)
  }
}

runMigration()
