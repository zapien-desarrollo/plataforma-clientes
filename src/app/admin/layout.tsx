import { Suspense } from "react";
import { Cuenta, Encabezado } from "@/components/marco/encabezado";
import { requireStaff } from "@/lib/auth";

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Encabezado
        inicio="/admin"
        items={[{ href: "/admin", texto: "Clientes" }]}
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
  return <Cuenta email={usuario.email} />;
}
