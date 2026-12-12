"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { origen, rutaSegura } from "@/lib/urls";

export type EstadoFormulario = { error?: string; ok?: string; email?: string } | null;

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

export async function ingresar(_prev: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const email = texto(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Completá tu mail y tu contraseña.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: "El mail o la contraseña no son correctos.", email };
    }
    if (error.status === 429) {
      return { error: "Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.", email };
    }
    return { error: "No pudimos iniciar tu sesión. Probá de nuevo en un momento.", email };
  }

  redirect(rutaSegura(formData.get("siguiente")));
}

export async function pedirRecuperacion(
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const email = texto(formData, "email").toLowerCase();
  if (!email.includes("@")) return { error: "Escribí el mail con el que entrás a la plataforma.", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origen()}/auth/callback?siguiente=/cuenta/contrasena`,
  });
  if (error?.status === 429) {
    return { error: "Ya pediste varios mails. Esperá unos minutos y probá de nuevo.", email };
  }

  // Mismo mensaje exista o no la cuenta, para no revelar qué mails están registrados.
  return { ok: "Si ese mail tiene una cuenta, te mandamos un enlace para elegir una contraseña nueva." };
}

export async function salir() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/ingresar");
}
