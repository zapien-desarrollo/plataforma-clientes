import { Suspense } from "react";
import { Encabezado } from "@/components/marco/encabezado";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { MenuSecciones } from "@/components/marco/menu-secciones";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Encabezado
        inicio="/admin"
        menu={
          <Suspense>
            <MenuAdmin />
          </Suspense>
        }
        cuenta={
          <Suspense>
            <CuentaStaff />
          </Suspense>
        }
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10">{children}</main>
    </>
  );
}

const ITEMS = [
  { href: "/admin", texto: "Clientes" },
  { href: "/admin/pedidos", texto: "Pedidos" },
  { href: "/admin/preguntas", texto: "Preguntas" },
  { href: "/admin/tutoriales", texto: "Tutoriales" },
  { href: "/admin/novedades", texto: "Novedades" },
];

async function MenuAdmin() {
  await requireStaff();
  const supabase = await createClient();
  const [{ count: sinLeer }, { count: pedidos }] = await Promise.all([
    supabase.from("mensajes").select("id", { count: "exact", head: true }).eq("de_zapien", false).is("leido_at", null),
    supabase.from("pedidos_cambio").select("id", { count: "exact", head: true }).eq("estado", "recibido"),
  ]);
  const contadores: Record<string, { contador: number; contadorTexto: string }> = {
    "/admin": { contador: sinLeer ?? 0, contadorTexto: "mensajes sin leer" },
    "/admin/pedidos": { contador: pedidos ?? 0, contadorTexto: "pedidos nuevos" },
  };
  return <MenuSecciones raiz="/admin" items={ITEMS.map((i) => ({ ...i, ...contadores[i.href] }))} />;
}

async function CuentaStaff() {
  const usuario = await requireStaff();
  return (
    <MenuCuenta
      nombre={usuario.nombre ?? "Mi cuenta"}
      email={usuario.email}
      links={[{ href: "/cuenta/contrasena", texto: "Cambiar contraseña" }]}
    />
  );
}
