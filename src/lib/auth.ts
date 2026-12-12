import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

/**
 * Capa de acceso: el único lugar donde la app pregunta quién es el usuario.
 * Leen cookies, así que se llaman desde componentes dentro de <Suspense>,
 * desde Server Actions o desde Route Handlers.
 *
 * Esto decide a qué pantalla va cada uno. Lo que puede ver o tocar lo decide
 * RLS en la base: aunque una pantalla se saltee, la consulta no devuelve nada.
 */

export type Rol = Database["public"]["Enums"]["rol"];

export type Usuario = {
  id: string;
  email: string;
  rol: Rol;
  nombre: string | null;
};

/** Usuario con sesión, o redirige al login. Se resuelve una vez por pedido. */
export const getUsuario = cache(async (): Promise<Usuario> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/ingresar");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("rol, nombre")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? "",
    rol: perfil?.rol ?? "cliente",
    nombre: perfil?.nombre ?? null,
  };
});

export function esStaff(usuario: Usuario) {
  return usuario.rol === "admin" || usuario.rol === "equipo";
}

/** Para pantallas y acciones del panel admin. */
export async function requireStaff(): Promise<Usuario> {
  const usuario = await getUsuario();
  if (!esStaff(usuario)) redirect("/");
  return usuario;
}

export type Acceso = Database["public"]["Functions"]["mi_acceso"]["Returns"][number];

/** Estado de acceso del cliente (null si el usuario no tiene ficha de cliente). */
export const getAcceso = cache(async (): Promise<Acceso | null> => {
  await getUsuario();
  const supabase = await createClient();
  const { data } = await supabase.rpc("mi_acceso");
  return data?.[0] ?? null;
});

/** Para pantallas del cliente: con ficha y con el acceso vigente. */
export async function requireClienteConAcceso() {
  const usuario = await getUsuario();
  const acceso = await getAcceso();
  if (!acceso) redirect(esStaff(usuario) ? "/admin" : "/sin-ficha");
  if (!acceso.tiene_acceso) redirect("/acceso-vencido");
  return { usuario, acceso };
}
