import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
const forcedDemo = String(import.meta.env.VITE_DEMO_MODE || '').toLowerCase() === 'true'

const looksReal = Boolean(
  url && anonKey &&
  /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)$/i.test(url) &&
  anonKey.length > 40
)

export const isSupabaseConfigured = looksReal && !forcedDemo

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      }
    })
  : null

export const DEMO_MODE = !isSupabaseConfigured
export const AI_ENDPOINT = import.meta.env.VITE_AI_ENDPOINT?.trim() || ''

export const backendLabel = DEMO_MODE ? 'Demonstração local' : 'Supabase conectado'
