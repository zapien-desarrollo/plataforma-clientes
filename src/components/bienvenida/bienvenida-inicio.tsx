"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bienvenida, type DatosBienvenida } from "./bienvenida";

/**
 * La bienvenida en Inicio: se abre sola la primera vez que el cliente entra (queda guardado en
 * perfiles.bienvenida_vista_at, así no se repite en otro dispositivo) y cuando la pide desde el
 * menú de la cuenta ("Ver la bienvenida" → /?bienvenida). Cerrarla o saltearla la marca como vista.
 */
export function BienvenidaInicio({ datos, yaVista }: { datos: DatosBienvenida; yaVista: boolean }) {
  const pedida = useSearchParams().has("bienvenida");
  const router = useRouter();
  const ruta = usePathname();
  const [cerrada, setCerrada] = useState(false);
  const [lista, setLista] = useState(false);

  // Se abre después de montar: el diálogo mide el menú real de la página.
  useEffect(() => {
    const r = requestAnimationFrame(() => setLista(true));
    return () => cancelAnimationFrame(r);
  }, []);

  // Si la vuelve a pedir desde el menú estando en Inicio, se abre otra vez.
  useEffect(() => {
    if (pedida) {
      const r = requestAnimationFrame(() => setCerrada(false));
      return () => cancelAnimationFrame(r);
    }
  }, [pedida]);

  const abierta = lista && !cerrada && (pedida || !yaVista);

  return (
    <Bienvenida
      datos={datos}
      abierta={abierta}
      onCerrar={() => {
        setCerrada(true);
        // La consulta de Supabase recién se manda con then/await: sin eso no se guardaba nada.
        if (!yaVista)
          createClient()
            .rpc("marcar_bienvenida_vista")
            .then(({ error }) => {
              if (error) console.error("No se pudo guardar que viste la bienvenida", error.message);
            });
        if (pedida) router.replace(ruta, { scroll: false });
      }}
    />
  );
}
