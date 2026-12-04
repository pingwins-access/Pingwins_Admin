import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://eqkcpdnqtwanplwscyco.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVxa2NwZG5xdHdhbnBsd3NjeWNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzMTYzODgsImV4cCI6MjA4MDg5MjM4OH0.qugZoZ12GTiUAv4xv9wKrp0ZI6gszsqRChmjsJlyHbU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
