import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: "implicit",
    detectSessionInUrl: false,
    persistSession: true,
    autoRefreshToken: true,
  },
});

export type Database = {
  users: {
    id: string;
    email: string;
    name: string;
    is_premium: boolean;
    created_at: string;
  };
};
