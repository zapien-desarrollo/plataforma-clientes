import { Suspense } from "react";
import { Encabezado } from "@/components/marco/encabezado";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { MenuSecciones, type ItemMenu } from "@/components/marco/menu-secciones";
import { getMiCliente } from "@/lib/cliente";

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
  const items: ItemMenu[] = [
    { href: "/", texto: "Inicio" },
    // Pendientes solo mientras se arma la tienda.
    ...(cliente.etapa !== "publicada" ? [{ href: "/pendientes", texto: "Pendientes" }] : []),
    { href: "/tutoriales", texto: "Tutoriales" },
    { href: "/soporte", texto: "Soporte" },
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
        { href: "/cuenta/contrasena", texto: "Cambiar contraseña" },
      ]}
    />
  );
}
