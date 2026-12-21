import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Corre antes de cada página: refresca la sesión de Supabase (cookies) y manda al login
 * a quien no inició sesión. Los permisos por rol y por plan NO se deciden acá: los
 * controlan los layouts (src/lib/auth.ts) y, sobre todo, RLS en la base.
 */

// Rutas que se ven sin sesión (el muestrario no tiene datos; /api/correos la llama la base).
const PUBLICAS = ["/ingresar", "/recuperar", "/auth/", "/muestrario", "/api/correos"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // No poner código entre createServerClient y getClaims: puede cerrar sesiones al azar.
  const { data } = await supabase.auth.getClaims();
  const conSesion = Boolean(data?.claims);

  const { pathname, search } = request.nextUrl;
  const esPublica = PUBLICAS.some((ruta) => pathname === ruta || pathname.startsWith(ruta));

  if (!conSesion && !esPublica) {
    const url = request.nextUrl.clone();
    url.pathname = "/ingresar";
    url.search = pathname === "/" ? "" : `?siguiente=${encodeURIComponent(pathname + search)}`;
    return redirigir(url, response);
  }

  if (conSesion && (pathname === "/ingresar" || pathname === "/recuperar")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return redirigir(url, response);
  }

  return response;
}

/** Redirige sin perder las cookies de sesión que Supabase acaba de refrescar. */
function redirigir(url: URL, response: NextResponse) {
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos, imágenes y los logos.
    "/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|marca/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
