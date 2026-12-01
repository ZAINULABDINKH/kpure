import { createClient } from '@supabase/supabase-js'

let supabaseClient = null

export function getSupabase() {
  if (supabaseClient) return supabaseClient

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim()
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim()
  if (!url || !anonKey) return null

  supabaseClient = createClient(url, anonKey, {
    auth: { persistSession: false },
  })
  return supabaseClient
}
