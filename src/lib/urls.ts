import "server-only";
import { headers } from "next/headers";

/** Dirección del sitio que atendió este pedido (producción, preview o local). */
export async function origen(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Solo rutas internas ("/algo"), para no redirigir a otro sitio con ?siguiente=. */
export function rutaSegura(valor: unknown, porDefecto = "/"): string {
  if (typeof valor !== "string" || !valor.startsWith("/") || valor.startsWith("//") || valor.includes("\\")) {
    return porDefecto;
  }
  return valor;
}
