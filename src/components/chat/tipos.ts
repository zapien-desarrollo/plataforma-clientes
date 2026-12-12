import type { Database } from "@/lib/database.types";

export type Mensaje = Pick<
  Database["public"]["Tables"]["mensajes"]["Row"],
  "id" | "cliente_id" | "autor_id" | "de_zapien" | "texto" | "adjuntos" | "leido_at" | "created_at"
>;
export type EstadoPedido = Database["public"]["Enums"]["estado_pedido"];
export type Pedido = { id: string; mensaje_id: string; estado: EstadoPedido };

export const CAMPOS_MENSAJE = "id, cliente_id, autor_id, de_zapien, texto, adjuntos, leido_at, created_at";

export const ESTADO_PEDIDO_TEXTO: Record<EstadoPedido, string> = {
  recibido: "Recibido",
  en_curso: "En curso",
  listo: "Listo",
};

export const TIPOS_ADJUNTO = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];
export const MAX_ADJUNTO = 10 * 1024 * 1024;

/** "1712345-ab12-foto-perfil.jpg" → "foto-perfil.jpg" */
export function nombreAdjunto(ruta: string) {
  return ruta.split("/").pop()!.replace(/^\d+-[a-z0-9]+-/, "");
}

export function rutaAdjunto(clienteId: string, archivo: File) {
  const limpio =
    archivo.name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(-80) || "archivo";
  return `${clienteId}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${limpio}`;
}
