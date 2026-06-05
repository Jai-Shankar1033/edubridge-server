// src/config/supabase.js
// Server-side Supabase client using the SERVICE ROLE key
// This bypasses Row Level Security — only use server-side, NEVER expose to frontend

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

const SUPABASE_URL         = process.env.SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('[Supabase] Missing env vars — check your .env file')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

module.exports = { supabase }
