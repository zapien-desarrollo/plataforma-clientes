import type { Metadata } from "next";
import { Encabezado } from "@/components/marco/encabezado";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { MenuSecciones } from "@/components/marco/menu-secciones";
import { DemoBienvenida } from "@/components/bienvenida/demo";

export const metadata: Metadata = { title: "Muestrario · Bienvenida" };

// Prueba de la bienvenida con datos de ejemplo y el encabezado real del cliente (sin sesión).
// ?variante=nueva|rediseno|publicada|sin-pendientes|mantenimiento la abre directo.
export default function MuestrarioBienvenida() {
  return (
    <>
      <Encabezado
        inicio="/muestrario/bienvenida"
        menu={
          <MenuSecciones
            raiz="/muestrario/bienvenida"
            items={[
              { href: "/muestrario/bienvenida", texto: "Inicio" },
              { href: "/pendientes", texto: "Pendientes" },
              { href: "/tutoriales", texto: "Tutoriales" },
              { href: "/soporte", texto: "Soporte" },
            ]}
          />
        }
        cuenta={<MenuCuenta nombre="Ana" email="ana@panaderialuna.com" links={[{ href: "/mi-plan", texto: "Mi plan" }]} />}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10">
        <DemoBienvenida />
      </main>
    </>
  );
}
