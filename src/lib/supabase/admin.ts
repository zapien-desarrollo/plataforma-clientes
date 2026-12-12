import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { supabaseUrl } from "./config";

/**
 * Cliente con la clave secreta: saltea RLS. Solo para lo que el usuario no puede
 * hacer con su sesión (invitar usuarios en Auth). Nunca importarlo desde el navegador,
 * y verificar siempre antes que quien llama es del staff.
 */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) {
    throw new Error("Falta SUPABASE_SECRET_KEY: configurala en Vercel y en .env.local.");
  }
  return createClient<Database>(supabaseUrl, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
