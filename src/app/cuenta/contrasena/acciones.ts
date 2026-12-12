"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function guardarContrasena(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string } | null> {
  const password = String(formData.get("password") ?? "");
  const confirmacion = String(formData.get("confirmacion") ?? "");

  if (password.length < 8) return { error: "La contraseña tiene que tener al menos 8 caracteres." };
  if (password !== confirmacion) return { error: "Las dos contraseñas no coinciden." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/ingresar?error=enlace");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { error: "Elegí una contraseña distinta de la anterior." };
    if (error.code === "weak_password") return { error: "Esa contraseña es muy fácil de adivinar. Probá con otra." };
    return { error: "No pudimos guardar tu contraseña. Probá de nuevo en un momento." };
  }

  redirect("/");
}
