# Financial Aid Assistant - Setup Instructions

## Step 1: Fix Database RLS Policies

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Navigate to your project
3. Go to the SQL Editor section
4. Open the file `scripts/02_fix_auth_and_rls.sql`
5. Copy the entire SQL content
6. Paste it into the Supabase SQL Editor
7. Click "Run" to execute

This creates the necessary trigger and updates RLS policies to allow sign-up.

## Step 2: Clear Browser Cache and Cookies

1. Open Developer Tools (F12)
2. Go to Application/Storage tab
3. Clear all cookies for localhost
4. Clear LocalStorage and SessionStorage
5. Close and reopen the browser

## Step 3: Test Sign-Up

1. Go to http://localhost:3000/auth/sign-up
2. Fill in the form:
   - Full Name: John Doe
   - Email: john@example.com
   - Password: SecurePassword123!
3. Click "Sign Up"
4. You should see a success message

## Step 4: Test Sign-In

1. Go to http://localhost:3000/auth/login
2. Enter the email and password from Step 3
3. You should be redirected to the dashboard

## Troubleshooting

### Still Getting RLS Error?

Make sure you:
- Ran the SQL script completely
- Waited a few seconds for the trigger to be created
- Cleared all browser cookies and cache
- The trigger must be created BEFORE you try to sign up

### Multiple GoTrueClient Instances Warning?

This has been fixed in the updated `lib/supabase/client.ts` file. The warning should go away after clearing cache.

### Login Still Not Working?

The trigger function auto-creates profiles when users sign up. If you manually created any users, you may need to create their profiles. Or simply try signing up a new account instead.
