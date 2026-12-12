import { salir } from "@/app/(acceso)/acciones";

/** Cerrar sesión como link de texto (pantallas sin encabezado). */
export function BotonSalir() {
  return (
    <form action={salir}>
      <button type="submit" className="cursor-pointer text-[0.9rem] font-medium text-gold-text underline underline-offset-4">
        Salir
      </button>
    </form>
  );
}
