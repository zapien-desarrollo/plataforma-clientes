import type { Database } from "@/lib/database.types";

type TipoPregunta = Database["public"]["Enums"]["tipo_pregunta"];

export type Pregunta = {
  id: string;
  texto: string;
  ayuda: string | null;
  tipo: TipoPregunta;
  opciones: string[] | null;
  obligatoria: boolean;
};

export const TIPO_PREGUNTA_TEXTO: Record<TipoPregunta, string> = {
  texto: "Texto corto",
  texto_largo: "Texto largo",
  numero: "Número",
  email: "Mail",
  telefono: "Teléfono",
  opcion: "Opciones",
};

/** Error de formato de una respuesta no vacía, o null si está bien. */
export function errorDeFormato(p: Pregunta, valor: string): string | null {
  if (valor.length > 5000) return "Es demasiado largo.";
  switch (p.tipo) {
    case "numero":
      return /^[0-9.,\s-]+$/.test(valor) ? null : "Escribí solo números.";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? null : "Escribí un mail válido.";
    case "telefono":
      return /^[0-9+()\s-]{6,}$/.test(valor) ? null : "Escribí un teléfono válido, con código de área.";
    case "opcion":
      return p.opciones?.includes(valor) ? null : "Elegí una de las opciones.";
    default:
      return null;
  }
}
