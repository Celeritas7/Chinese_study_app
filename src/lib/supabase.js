import { createClient } from '@supabase/supabase-js'
import { createVerifiedTechnicalClient } from './technical-session.mjs'

const verified = createVerifiedTechnicalClient(createClient,
  import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
export const supabase = verified.client
export const technicalSession = verified.gate
