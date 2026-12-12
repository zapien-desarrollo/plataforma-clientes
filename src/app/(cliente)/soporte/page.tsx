import type { Metadata } from "next";
import { Seccion } from "@/components/cliente/en-preparacion";

export const metadata: Metadata = { title: "Soporte" };

// Provisorio: el chat llega en la fase 6.
export default function PaginaSoporte() {
  return (
    <Seccion
      eyebrow="Soporte"
      titulo="Hablá con Zapien"
      bajada="Muy pronto vas a poder escribirnos desde acá. Atendemos de lunes a viernes de 9 a 18 (hora de Argentina)."
    />
  );
}
