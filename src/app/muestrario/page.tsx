import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BarraEtapas } from "@/components/cliente/barra-etapas";
import { MenuCuenta } from "@/components/marco/menu-cuenta";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Isotipo, Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Muestrario" };

// Muestrario interno de la marca. Se restringe al admin cuando exista el login (fase 2).

const colores = [
  ["ink", "bg-ink", "#14161A"],
  ["ink-2", "bg-ink-2", "#1F2227"],
  ["paper", "bg-paper", "#F7F5F0"],
  ["surface", "bg-surface", "#FFFFFF"],
  ["gold", "bg-gold", "#C9A24A"],
  ["gold-text", "bg-gold-text", "#7A5C14"],
  ["gold-soft", "bg-gold-soft", "#F3EAD2"],
  ["muted", "bg-muted", "#5B5F66"],
  ["line", "bg-line", "#E2DED5"],
  ["line-strong", "bg-line-strong", "#80858C"],
  ["danger", "bg-danger", "#B3410E"],
] as const;

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5 border-t border-line pt-8">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

export default function Muestrario() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-3">
        <Eyebrow>Sistema de diseño</Eyebrow>
        <h1 className="text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-title">Muestrario</h1>
        <p className="max-w-prose text-muted">
          Los colores, tipografías y componentes base de la plataforma. Todo sale de{" "}
          <code className="text-[0.9em]">ESTILO-VISUAL.md</code>.
        </p>
      </header>

      <Seccion titulo="Colores">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {colores.map(([nombre, clase, hex]) => (
            <li key={nombre} className="flex items-center gap-3">
              <span className={`h-10 w-10 flex-none rounded-brand border border-line ${clase}`} />
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-medium">{nombre}</span>
                <span className="text-xs text-muted">{hex}</span>
              </span>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Tipografía">
        <div className="flex flex-col gap-3">
          <p className="font-display text-3xl font-bold tracking-title">Montserrat 700 · Tu tienda está en revisión</p>
          <p className="font-display text-xl font-semibold">Montserrat 600 · Pendientes</p>
          <p>Inter 400 · Subí las fotos de tus productos a tu carpeta de Drive.</p>
          <p className="font-medium">Inter 500 · Texto con énfasis</p>
          <p className="text-sm text-muted">Inter 400 · Texto secundario</p>
          <p className="text-sm">
            <a href="#" className="font-medium text-gold-text underline underline-offset-4">
              Link con acento
            </a>
          </p>
        </div>
      </Seccion>

      <Seccion titulo="Botones">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Enviar formulario</Button>
          <Button variant="dark">Guardar cambios</Button>
          <Button variant="ghost">Cancelar</Button>
          <Button size="sm">Pedir un cambio</Button>
          <Button variant="ghost" size="sm">
            Ver tutorial
          </Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-brand bg-ink p-6">
          <Logo on="oscuro" height={18} />
          <Button variant="light">Activar mantenimiento</Button>
        </div>
      </Seccion>

      <Seccion titulo="Formulario">
        <form className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Field label="Razón social" required>
            {(p) => <Input {...p} placeholder="Panadería Luna S.R.L." />}
          </Field>
          <Field label="CUIT" required hint="Sin guiones: 20123456789">
            {(p) => <Input {...p} inputMode="numeric" />}
          </Field>
          <Field label="Condición frente al IVA" required>
            {(p) => (
              <Select {...p} defaultValue="">
                <option value="" disabled>
                  Elegí una opción
                </option>
                <option>Monotributo</option>
                <option>Responsable inscripto</option>
              </Select>
            )}
          </Field>
          <Field label="DNI del titular" required error="El DNI tiene que tener 7 u 8 números.">
            {(p) => <Input {...p} defaultValue="123" />}
          </Field>
          <Field label="Comentarios" className="sm:col-span-2">
            {(p) => <Textarea {...p} placeholder="Algo que tengamos que saber" />}
          </Field>
        </form>
      </Seccion>

      <Seccion titulo="Tarjetas y etiquetas">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Subí las fotos de tus productos</h3>
              <Badge>Pendiente</Badge>
            </div>
            <p className="text-sm text-muted">Abrí tu carpeta de Drive y subí las fotos. Cuando termines, avisanos.</p>
          </Card>
          <Card highlight className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Tu próximo paso</h3>
              <Badge tone="gold">Ahora</Badge>
            </div>
            <p className="text-sm text-muted">Completá tus datos fiscales para que podamos conectar los pagos.</p>
          </Card>
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge>Recibido</Badge>
          <Badge tone="gold">En curso</Badge>
          <Badge tone="dark">Listo</Badge>
          <Badge tone="danger">Vencido</Badge>
        </div>
        <div className="rounded-brand border border-gold-soft bg-gold-soft px-4 py-3 text-sm">
          Tu acceso vence el 15/01. <strong className="font-semibold">Activá el mantenimiento</strong> para seguir
          viendo los tutoriales y hablar con soporte.
        </div>
      </Seccion>

      <Seccion titulo="Avisos">
        <Aviso>Tu acceso a la plataforma vence el 15/01.</Aviso>
        <Aviso tono="error">El mail o la contraseña no son correctos.</Aviso>
        <Aviso tono="ok">Cambios guardados.</Aviso>
      </Seccion>

      <Seccion titulo="Etapas de la tienda">
        <BarraEtapas etapa="carga_productos" />
        <BarraEtapas etapa="publicada" />
      </Seccion>

      <Seccion titulo="Menú de la cuenta">
        <div className="flex justify-end">
          <MenuCuenta
            nombre="Ana"
            email="ana@ejemplo.com"
            links={[
              { href: "/mi-plan", texto: "Mi plan" },
              { href: "/cuenta/contrasena", texto: "Cambiar contraseña" },
            ]}
          />
        </div>
      </Seccion>

      <Seccion titulo="Logos">
        <div className="flex flex-wrap items-center gap-8">
          <Logo height={22} />
          <Isotipo size={32} />
        </div>
      </Seccion>
    </main>
  );
}
