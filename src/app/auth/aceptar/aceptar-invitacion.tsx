"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Aviso } from "@/components/ui/aviso";
import { createClient } from "@/lib/supabase/client";

/**
 * El mail de invitación de Supabase trae la sesión en el fragmento de la URL
 * (#access_token=…&refresh_token=…). La guardamos en cookies y mandamos al cliente
 * a elegir su contraseña.
 */
async function abrirInvitacion(): Promise<{ ok: true } | { ok: false; error: string }> {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  // Sacamos los tokens de la barra de direcciones y del historial.
  window.history.replaceState(null, "", window.location.pathname);

  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");

  if (!accessToken || !refreshToken) {
    const vencido = hash.get("error_code") === "otp_expired";
    return {
      ok: false,
      error: vencido
        ? "La invitación venció. Pedile a Zapien que te mande una nueva."
        : "El enlace no es válido. Abrí de nuevo el enlace de tu mail o pedile a Zapien una invitación nueva.",
    };
  }

  const { error } = await createClient().auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (error) return { ok: false, error: "No pudimos validar tu invitación. Pedile a Zapien que te mande una nueva." };
  return { ok: true };
}

export function AceptarInvitacion() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    abrirInvitacion().then((resultado) => {
      if (resultado.ok) router.replace("/cuenta/contrasena?bienvenida=1");
      else setError(resultado.error);
    });
  }, [router]);

  if (error) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-[1.75rem] font-bold tracking-title">No pudimos abrir tu invitación</h1>
        <Aviso tono="error">{error}</Aviso>
        <Link href="/ingresar" className="self-start text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
          Ir a ingresar
        </Link>
      </div>
    );
  }

  return <p className="text-muted">Abriendo tu invitación…</p>;
}
