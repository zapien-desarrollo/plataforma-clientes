import { ETAPAS } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";

type Etapa = Database["public"]["Enums"]["etapa"];

/** Aviso que recibe el cliente al llegar a cada etapa. El admin lo puede cambiar antes de guardar. */
export const TEXTO_AVANCE: Record<Etapa, { titulo: string; texto: string }> = {
  formulario: { titulo: "Arrancamos con tu tienda", texto: "Completá tus datos en Pendientes para que podamos avanzar." },
  diseno: {
    titulo: "Empezamos a diseñar tu tienda",
    texto: "Ya tenemos lo que necesitábamos para arrancar con el diseño. Te avisamos cuando pasemos a cargar tus productos.",
  },
  carga_productos: {
    titulo: "Estamos cargando tus productos",
    texto: "El diseño está listo y empezamos a cargar tus productos. Después revisamos todo antes de publicarla.",
  },
  revision: {
    titulo: "Tu tienda está en revisión",
    texto: "Terminamos de armarla y estamos revisando que todo funcione bien antes de publicarla.",
  },
  publicada: {
    titulo: "Tu tienda ya está publicada",
    texto: "Ya podés empezar a vender. En la plataforma tenés los tutoriales para manejarla y el chat de soporte si te trabás.",
  },
};

export const ordenEtapa = (etapa: string) => ETAPAS.indexOf(etapa as Etapa);
