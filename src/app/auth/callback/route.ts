import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rutaSegura } from "@/lib/urls";

/** Vuelta del enlace de "recuperar contraseña": cambia el código por una sesión. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const siguiente = rutaSegura(searchParams.get("siguiente"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(siguiente, origin));
  }

  return NextResponse.redirect(new URL("/ingresar?error=enlace", origin));
}
