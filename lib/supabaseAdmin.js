import { createClient } from "@supabase/supabase-js";

export const BUCKET = "resumes"; // ✅ now BUCKET is exported

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE
);


