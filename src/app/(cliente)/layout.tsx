import { Suspense } from "react";
import { Encabezado } from "@/components/marco/encabezado";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { MenuSecciones, type ItemMenu } from "@/components/marco/menu-secciones";
import { getMiCliente, getPendientesAbiertos } from "@/lib/cliente";
import { getNovedades } from "@/lib/novedades";
import { createClient } from "@/lib/supabase/server";

export default function LayoutCliente({ children }: LayoutProps<"/">) {
  return (
    <>
      <Encabezado
        inicio="/"
        menu={
          <Suspense>
            <Menu />
          </Suspense>
        }
        cuenta={
          <Suspense>
            <Cuenta />
          </Suspense>
        }
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10">{children}</main>
    </>
  );
}

async function Menu() {
  const { cliente } = await getMiCliente();
  const [pendientes, novedades] = await Promise.all([getPendientesAbiertos(), getNovedades()]);
  const supabase = await createClient();
  const { count: sinLeer } = await supabase
    .from("mensajes")
    .select("id", { count: "exact", head: true })
    .eq("cliente_id", cliente.id)
    .eq("de_zapien", true)
    .is("leido_at", null);
  const items: ItemMenu[] = [
    { href: "/", texto: "Inicio" },
    // Pendientes mientras se arma la tienda, o después si hay algo abierto (por ejemplo, al subir de plan).
    ...(cliente.etapa !== "publicada" || pendientes.length ? [{ href: "/pendientes", texto: "Pendientes" }] : []),
    { href: "/tutoriales", texto: "Tutoriales" },
    { href: "/soporte", texto: "Soporte", contador: sinLeer ?? 0, contadorTexto: "mensajes sin leer" },
    // Aparece con la primera novedad que le toque.
    ...(novedades.length
      ? [{ href: "/novedades", texto: "Novedades", contador: novedades.filter((n) => n.nueva).length, contadorTexto: "sin leer" }]
      : []),
  ];
  return <MenuSecciones raiz="/" items={items} />;
}

async function Cuenta() {
  const { usuario, cliente } = await getMiCliente();
  return (
    <MenuCuenta
      nombre={cliente.nombre}
      email={usuario.email}
      links={[
        { href: "/mi-plan", texto: "Mi plan" },
        { href: "/?bienvenida", texto: "Ver la bienvenida" },
        { href: "/cuenta/contrasena", texto: "Cambiar contraseña" },
      ]}
    />
  );
}
