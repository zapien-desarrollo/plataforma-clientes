import { Logo } from "@/components/ui/logo";

/** Pantallas sin sesión: login, recuperar contraseña, aceptar invitación. */
export default function LayoutAcceso({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <Logo height={20} />
        {children}
      </div>
    </main>
  );
}
