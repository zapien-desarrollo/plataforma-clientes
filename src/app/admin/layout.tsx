import { Suspense } from "react";
import { Encabezado } from "@/components/marco/encabezado";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { MenuSecciones } from "@/components/marco/menu-secciones";
import { requireStaff } from "@/lib/auth";

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Encabezado
        inicio="/admin"
        menu={
          <Suspense>
            <MenuSecciones
              raiz="/admin"
              items={[
                { href: "/admin", texto: "Clientes" },
                { href: "/admin/preguntas", texto: "Preguntas" },
                { href: "/admin/tutoriales", texto: "Tutoriales" },
              ]}
            />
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
