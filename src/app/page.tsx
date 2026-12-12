import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Logo } from "@/components/ui/logo";

// Pantalla provisoria hasta que exista el login (fase 2).
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <Logo height={22} />
      <div className="flex flex-col gap-4">
        <Eyebrow>Plataforma de clientes</Eyebrow>
        <h1 className="text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-title">
          Estamos preparando tu espacio
        </h1>
        <p className="text-muted">
          Desde acá vas a seguir el avance de tu tienda, completar tus pendientes y aprender a usarla.
        </p>
      </div>
      <div>
        <ButtonLink href="/muestrario" variant="ghost" size="sm">
          Ver muestrario de componentes
        </ButtonLink>
      </div>
    </main>
  );
}
