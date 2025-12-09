


import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = 'https://pearxhfnfocvmennaoku.supabase.co'
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlYXJ4aGZuZm9jdm1lbm5hb2t1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyMDU3MTIsImV4cCI6MjA4MDc4MTcxMn0.8q_ZMikQ3t7IWs9yJrKq3Eaj8_NfQRqMbPo7V8H7_l8'
  
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
