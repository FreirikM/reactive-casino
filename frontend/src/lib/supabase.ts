import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://iyczgpmdcxmcbvdbvqlr.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml5Y3pncG1kY3htY2J2ZGJ2cWxyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5ODIwNDUsImV4cCI6MjA3NjU1ODA0NX0.pvScsmRfpAxFZZ7tPEss7bMQ6wDA6C9FoBRLAyO3uM0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)