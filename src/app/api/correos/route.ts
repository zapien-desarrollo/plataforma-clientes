import { despacharCorreos } from "@/lib/correos";

/**
 * Lo llama el programador de la base (private.despachar_correos) cuando hay correos para mandar.
 * No pide clave a propósito: no recibe ni devuelve datos, y solo manda lo que ya tenía que salir.
 */
export async function POST() {
  try {
    await despacharCorreos();
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error(e);
    return new Response(null, { status: 500 });
  }
}
