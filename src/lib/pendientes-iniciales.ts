import type { Database } from "@/lib/database.types";

type Plataforma = Database["public"]["Enums"]["plataforma"];
type PendienteNuevo = Pick<
  Database["public"]["Tables"]["pendientes"]["Insert"],
  "tipo" | "titulo" | "descripcion" | "orden"
>;

const ACCESO_PLATAFORMA: Record<Plataforma, { titulo: string; descripcion: string }> = {
  tiendanube: {
    titulo: "Agregá a Zapien como usuario en tu Tiendanube",
    descripcion: "Así podemos armar tu tienda sin que tengas que pasarnos tu contraseña.",
  },
  shopify: {
    titulo: "Agregá a Zapien como colaborador en tu Shopify",
    descripcion: "Así podemos armar tu tienda sin que tengas que pasarnos tu contraseña.",
  },
  woocommerce: {
    titulo: "Creá un usuario para Zapien en tu WordPress",
    descripcion: "Con el rol de administrador. Así no tenés que pasarnos tu contraseña.",
  },
};

/**
 * Pendientes que se le crean a un cliente nuevo en el alta. El admin puede sumar o
 * quitar después. Nunca pedimos contraseñas: los accesos son como colaborador.
 */
export function pendientesIniciales(plataforma: Plataforma, ordenPlan: number): PendienteNuevo[] {
  const lista: PendienteNuevo[] = [
    {
      tipo: "formulario",
      titulo: "Completá tus datos",
      descripcion: "Los necesitamos para configurar los cobros y la facturación de tu tienda.",
    },
    {
      tipo: "fotos_drive",
      titulo: "Subí las fotos de tus productos",
      descripcion: "Abrí tu carpeta de Drive, subí las fotos y avisanos cuando termines.",
    },
    { tipo: "acceso_colaborador", ...ACCESO_PLATAFORMA[plataforma] },
  ];

  if (ordenPlan >= 2) {
    lista.push(
      {
        tipo: "acceso_colaborador",
        titulo: "Dale acceso a Zapien a tu portfolio comercial de Meta",
        descripcion: "Lo necesitamos para dejar listas tus cuentas de publicidad de Facebook e Instagram.",
      },
      {
        tipo: "acceso_colaborador",
        titulo: "Dale acceso a Zapien a tu cuenta de TikTok Ads",
        descripcion: "Lo necesitamos para dejar lista tu cuenta de publicidad de TikTok.",
      },
    );
  }

  return lista.map((p, i) => ({ ...p, orden: (i + 1) * 10 }));
}
