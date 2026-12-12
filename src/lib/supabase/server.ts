import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";
import { supabaseKey, supabaseUrl } from "./config";

/**
 * Cliente de Supabase con la sesión del usuario (cookies). Respeta RLS:
 * usarlo para todo lo que hace el usuario. Lee cookies, así que el componente
 * que lo use tiene que estar dentro de un <Suspense>.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // En un Server Component no se pueden escribir cookies; el proxy refresca la sesión.
        }
      },
    },
  });
}
