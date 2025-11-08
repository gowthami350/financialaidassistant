import { createBrowserClient } from "@supabase/ssr"

// Prevent multiple GoTrueClient instances in development
// by using a truly persistent singleton via globalThis
let instance: ReturnType<typeof createBrowserClient> | null = null

export function createClient() {
  // Check globalThis first (survives module reloads)
  if (globalThis.supabaseClient) {
    return globalThis.supabaseClient
  }

  // Check module-level cache
  if (instance) {
    return instance
  }

  // Create only once
  const client = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  // Store in both places
  instance = client
  globalThis.supabaseClient = client

  return client
}

// Prevent re-creation on hot reload
if (typeof globalThis !== "undefined" && !globalThis.supabaseClient) {
  globalThis.supabaseClient = undefined
}
