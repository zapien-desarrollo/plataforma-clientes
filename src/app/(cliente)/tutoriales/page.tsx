import type { Metadata } from "next";
import { Seccion } from "@/components/cliente/en-preparacion";

export const metadata: Metadata = { title: "Tutoriales" };

// Provisorio: la lista de videos llega en la fase 5.
export default function PaginaTutoriales() {
  return (
    <Seccion
      eyebrow="Tutoriales"
      titulo="Aprendé a usar tu tienda"
      bajada="Estamos preparando los videos para tu plataforma. Van a aparecer acá."
    />
  );
}
