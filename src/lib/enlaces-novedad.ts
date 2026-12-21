/** A dónde puede llevar una novedad, además de a un tutorial o a un link https. */
export const SECCIONES_NOVEDAD: Record<string, { opcion: string; boton: string }> = {
  "/": { opcion: "Inicio", boton: "Ir a Inicio" },
  "/tutoriales": { opcion: "Tutoriales", boton: "Ver los tutoriales" },
  "/soporte": { opcion: "Soporte", boton: "Ir a Soporte" },
  "/mi-plan": { opcion: "Mi plan", boton: "Ver mi plan" },
};

/** Texto del botón según a dónde lleva. */
export function textoDelEnlace(enlace: string): string {
  if (enlace.startsWith("/tutoriales/")) return "Ver el video";
  return SECCIONES_NOVEDAD[enlace]?.boton ?? "Abrir el link";
}
