import { Suspense } from "react";
import { Cuenta, Encabezado } from "@/components/marco/encabezado";
import { requireClienteConAcceso } from "@/lib/auth";

// El menú completo (Pendientes, Tutoriales, Soporte, Mi plan) llega en la fase 3.
export default function LayoutCliente({ children }: LayoutProps<"/">) {
  return (
    <>
      <Encabezado
        inicio="/"
        items={[{ href: "/", texto: "Inicio" }]}
        cuenta={
          <Suspense>
            <CuentaCliente />
          </Suspense>
        }
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-10">{children}</main>
    </>
  );
}

async function CuentaCliente() {
  const { usuario } = await requireClienteConAcceso();
  return <Cuenta email={usuario.email} />;
}
