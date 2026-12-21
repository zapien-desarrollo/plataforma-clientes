import Link from "next/link";
import { Suspense } from "react";
import { BarraEtapas } from "@/components/cliente/barra-etapas";
import { BienvenidaInicio } from "@/components/bienvenida/bienvenida-inicio";
import { NovedadesInicio } from "@/components/novedades/novedades-inicio";
import { Aviso } from "@/components/ui/aviso";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { fechaCorta } from "@/lib/catalogo";
import { getMiCliente, getPendientesAbiertos } from "@/lib/cliente";
import { getNovedades } from "@/lib/novedades";
import { getPlanes } from "@/lib/planes";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

type Etapa = Database["public"]["Enums"]["etapa"];

export default function Inicio() {
  return (
    <Suspense fallback={<p className="text-muted">Cargando…</p>}>
      <Contenido />
    </Suspense>
  );
}

// Qué estamos haciendo cuando el cliente no tiene nada pendiente.
const NOS_TOCA: Record<Exclude<Etapa, "publicada">, string> = {
  formulario: "Ya tenemos lo que necesitamos para arrancar. Pronto empezamos con el diseño.",
  diseno: "Estamos diseñando tu tienda.",
  carga_productos: "Estamos cargando tus productos.",
  revision: "Estamos revisando que todo funcione bien antes de publicarla.",
};

async function Contenido() {
  const { usuario, acceso, cliente } = await getMiCliente();
  const publicada = cliente.etapa === "publicada";
  // Después de publicada también puede tener pendientes (por ejemplo, si sube de plan).
  const supabase = await createClient();
  const [pendientes, planes, novedades, { data: perfil }] = await Promise.all([
    getPendientesAbiertos(),
    getPlanes(),
    getNovedades(),
    supabase.from("perfiles").select("bienvenida_vista_at").eq("id", usuario.id).maybeSingle(),
  ]);
  // El plan que cuenta (con la mensualidad sin activar, Tienda), igual que en Mi plan.
  const plan = planes.find((p) => p.id === acceso.plan_efectivo);

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <header className="flex flex-col gap-3">
        <Eyebrow>{cliente.nombre_tienda}</Eyebrow>
        <h1 className="text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-title">Hola, {cliente.nombre}</h1>
        {plan && (
          <p className="text-[0.92rem]">
            Tu plan: <span className="font-semibold">{plan.nombre}</span>
          </p>
        )}
        <p className="text-muted">
          {publicada
            ? "Tu tienda ya está publicada. Desde acá podés aprender a usarla y hablar con nosotros."
            : "Acá seguís el avance de tu tienda y ves lo que necesitamos de vos."}
        </p>
      </header>

      {acceso.vence_el && (
        <Aviso>
          Tu acceso a la plataforma vence el {fechaCorta(acceso.vence_el)}. Para seguir viendo los tutoriales y hablando con
          soporte después de esa fecha, activá el mantenimiento.{" "}
          <Link href="/mi-plan" className="font-semibold underline underline-offset-4">
            Ver cómo activarlo
          </Link>
        </Aviso>
      )}

      {pendientes.length > 0 && (
        <Card highlight className="flex flex-col gap-4">
          <Eyebrow>Tu próximo paso</Eyebrow>
          <div className="flex flex-col gap-2">
            <h2 className="text-[1.3rem] font-semibold">{pendientes[0].titulo}</h2>
            {pendientes[0].descripcion && <p className="text-muted">{pendientes[0].descripcion}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {pendientes[0].tipo === "formulario" ? (
              <ButtonLink href="/pendientes/formulario">Completar mis datos</ButtonLink>
            ) : (
              <ButtonLink href="/pendientes">Ver mis pendientes</ButtonLink>
            )}
            {pendientes.length > 1 && (
              <span className="text-[0.88rem] text-muted">
                {pendientes.length === 2 ? "Te queda 1 pendiente más." : `Te quedan ${pendientes.length - 1} pendientes más.`}
              </span>
            )}
          </div>
        </Card>
      )}

      <NovedadesInicio nuevas={novedades.filter((n) => n.nueva)} />

      {publicada ? (
        <AccesosRapidos cliente={cliente} />
      ) : (
        pendientes.length === 0 && (
          <Card className="flex flex-col gap-2">
            <Eyebrow>Ahora nos toca a nosotros</Eyebrow>
            <p className="font-medium">{NOS_TOCA[cliente.etapa as Exclude<Etapa, "publicada">]}</p>
            <p className="text-[0.9rem] text-muted">No tenés nada pendiente. Si necesitamos algo, va a aparecer acá.</p>
          </Card>
        )
      )}

      <BarraEtapas etapa={cliente.etapa} />

      {/* Se abre sola la primera vez; después, desde "Ver la bienvenida" en el menú de la cuenta. */}
      <BienvenidaInicio
        yaVista={Boolean(perfil?.bienvenida_vista_at)}
        datos={{
          nombre: cliente.nombre,
          tienda: cliente.nombre_tienda,
          plan: plan?.nombre ?? null,
          rediseno: cliente.tipo_trabajo === "rediseno",
          publicada,
          mantenimiento: acceso.mantenimiento_activo,
          muestraPendientes: !publicada || pendientes.length > 0,
          primerPendiente: pendientes[0] ? { tipo: pendientes[0].tipo, titulo: pendientes[0].titulo } : null,
          nosToca: publicada ? undefined : NOS_TOCA[cliente.etapa as Exclude<Etapa, "publicada">],
        }}
      />
    </div>
  );
}

type Cliente = Awaited<ReturnType<typeof getMiCliente>>["cliente"];

function AccesosRapidos({ cliente }: { cliente: Cliente }) {
  const accesos = [
    cliente.url_tienda && { titulo: "Tu tienda", detalle: sinProtocolo(cliente.url_tienda), href: cliente.url_tienda, boton: "Abrir mi tienda" },
    cliente.url_admin_tienda && {
      titulo: "Panel de administración",
      detalle: "Para cargar productos, ver ventas y cambiar precios.",
      href: cliente.url_admin_tienda,
      boton: "Abrir el panel",
    },
    cliente.dominio && { titulo: "Tu dominio", detalle: cliente.dominio },
  ].filter(Boolean) as { titulo: string; detalle: string; href?: string; boton?: string }[];

  if (!accesos.length) return null;

  return (
    <section aria-labelledby="titulo-accesos" className="flex flex-col gap-4">
      <h2 id="titulo-accesos" className="text-[1.05rem] font-semibold">
        Accesos rápidos
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {accesos.map((a) => (
          <Card key={a.titulo} className="flex flex-col gap-3 p-5">
            <div className="flex flex-col gap-1">
              <h3 className="text-[0.95rem] font-semibold">{a.titulo}</h3>
              <p className="text-[0.88rem] break-words text-muted">{a.detalle}</p>
            </div>
            {a.href && (
              <ButtonLink href={a.href} target="_blank" rel="noopener noreferrer" variant="ghost" size="sm" className="mt-auto self-start">
                {a.boton}
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </ButtonLink>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}

function sinProtocolo(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
