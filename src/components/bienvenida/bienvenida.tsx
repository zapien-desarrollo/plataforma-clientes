"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Personaje, type Pose } from "./personaje";

/** Lo que la bienvenida necesita saber del cliente para personalizarse (docs/BIENVENIDA.md). */
export type DatosBienvenida = {
  nombre: string;
  tienda: string;
  plan: string | null;
  rediseno: boolean;
  publicada: boolean;
  mantenimiento: boolean;
  /** Si el menú muestra Pendientes (mismo criterio que el layout del cliente). */
  muestraPendientes: boolean;
  /** El primer pendiente abierto: es el "próximo paso". */
  primerPendiente: { tipo: string; titulo: string } | null;
  /** Qué estamos haciendo nosotros, para cuando no tiene nada pendiente. */
  nosToca?: string;
};

type Seccion = { selector: string; titulo: string; texto: string };

type Pantalla =
  | { tipo: "gracias" }
  | { tipo: "seccion"; seccion: Seccion; n: number; de: number }
  | { tipo: "final" };

function secciones(d: DatosBienvenida): Seccion[] {
  return [
    ...(d.muestraPendientes
      ? [
          {
            selector: '[data-seccion="/pendientes"]',
            titulo: "Pendientes",
            texto: "Lo que necesitamos de vos para avanzar: tus datos, las fotos y los accesos.",
          },
        ]
      : []),
    {
      selector: '[data-seccion="/tutoriales"]',
      titulo: "Tutoriales",
      texto: "Videos cortos para manejar tu tienda sin depender de nadie.",
    },
    {
      selector: '[data-seccion="/soporte"]',
      titulo: "Soporte",
      texto:
        "Hablá con nosotros cuando lo necesites. Te respondemos por acá." +
        (d.mantenimiento ? " Desde ahí también podés pedirnos cambios." : ""),
    },
    {
      selector: '[data-seccion="cuenta"]',
      titulo: "Mi plan",
      texto: "Está en el menú con tu nombre: qué incluye tu plan y qué suma el siguiente.",
    },
  ];
}

function pantallas(d: DatosBienvenida): Pantalla[] {
  const s = secciones(d);
  return [
    { tipo: "gracias" },
    ...s.map((seccion, i) => ({ tipo: "seccion" as const, seccion, n: i + 1, de: s.length })),
    { tipo: "final" },
  ];
}

const PASO: Record<Pantalla["tipo"], number> = { gracias: 1, seccion: 2, final: 3 };
const POSE: Record<Pantalla["tipo"], Pose> = { gracias: "zapi", seccion: "explica", final: "pulgar" };

type Rect = { top: number; left: number; width: number; height: number };
const MARGEN_FOCO = 8;
const MOVIL = 640;

/**
 * Bienvenida del cliente: tres pasos sobre Inicio, con los personajes de los reels.
 * Es un <dialog> modal: atrapa el foco, Escape la cierra (= Saltear) y al cerrarse el foco vuelve a Inicio.
 * En el paso 2 marca cada sección del menú real con un recuadro dorado y oscurece el resto.
 */
export function Bienvenida({
  datos,
  abierta,
  onCerrar,
  pasoInicial = 0,
}: {
  datos: DatosBienvenida;
  abierta: boolean;
  onCerrar: () => void;
  /** Solo para el muestrario: en qué pantalla abre. */
  pasoInicial?: number;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const idTitulo = useId();
  const lista = pantallas(datos);
  const [i, setI] = useState(0);
  const pantalla = lista[Math.min(i, lista.length - 1)];
  const [foco, setFoco] = useState<Rect | null>(null);
  const [movil, setMovil] = useState(false);

  // Abrir y cerrar el diálogo nativo.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierta && !d.open) {
      setI(pasoInicial);
      window.scrollTo({ top: 0 });
      d.showModal();
    } else if (!abierta && d.open) {
      d.close();
    }
  }, [abierta, pasoInicial]);

  const cerrar = useCallback(() => {
    dialogo.current?.close();
    onCerrar();
  }, [onCerrar]);

  // Medir la sección que se está explicando (y volver a medir si cambia el tamaño o se desliza el menú).
  const selector = pantalla.tipo === "seccion" ? pantalla.seccion.selector : null;
  const medir = useCallback(() => {
    setMovil(window.innerWidth < MOVIL);
    const el = selector ? document.querySelector<HTMLElement>(selector) : null;
    if (!el) return setFoco(null);
    const r = el.getBoundingClientRect();
    setFoco({
      top: r.top - MARGEN_FOCO,
      left: r.left - MARGEN_FOCO,
      width: r.width + 2 * MARGEN_FOCO,
      height: r.height + 2 * MARGEN_FOCO,
    });
  }, [selector]);

  useLayoutEffect(() => {
    if (!abierta) return;
    const el = selector ? document.querySelector<HTMLElement>(selector) : null;
    // En el celular el menú es una fila que se desliza: llevar la sección a la vista.
    if (el) {
      const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "nearest", inline: "center", behavior: quieto ? "auto" : "smooth" });
    }
    const r = requestAnimationFrame(medir);
    const t = window.setTimeout(medir, 400);
    window.addEventListener("resize", medir);
    document.addEventListener("scroll", medir, true);
    return () => {
      cancelAnimationFrame(r);
      window.clearTimeout(t);
      window.removeEventListener("resize", medir);
      document.removeEventListener("scroll", medir, true);
    };
  }, [abierta, selector, medir]);

  // Al cambiar de pantalla, el foco va al título (lo lee el lector de pantalla).
  useEffect(() => {
    if (abierta) titulo.current?.focus();
  }, [abierta, i]);

  const siguiente = () => setI((n) => Math.min(n + 1, lista.length - 1));

  return (
    <dialog
      ref={dialogo}
      className="bienvenida"
      aria-labelledby={idTitulo}
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
    >
      {abierta && (
        <>
          {foco ? (
            <div aria-hidden className="bienvenida-foco" style={{ ...foco }} />
          ) : (
            <div aria-hidden className="bienvenida-velo" />
          )}

          <div className="bienvenida-tarjeta" style={posicionTarjeta(foco, movil)}>
            <Personaje key={`p-${pantalla.tipo}`} pose={POSE[pantalla.tipo]} />

            <div className="relative z-10 flex flex-col gap-5 rounded-brand border border-ink bg-surface p-6 shadow-hard">
              <div className="flex items-center justify-between gap-4">
                <Progreso paso={PASO[pantalla.tipo]} />
                <button
                  type="button"
                  onClick={cerrar}
                  className="cursor-pointer text-[0.85rem] font-medium text-muted underline-offset-4 transition-colors duration-200 ease-brand hover:text-ink hover:underline"
                >
                  Saltear
                </button>
              </div>

              <div key={i} className="bienvenida-texto flex flex-col gap-2">
                <Contenido pantalla={pantalla} datos={datos} idTitulo={idTitulo} titulo={titulo} />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {pantalla.tipo === "final" ? (
                  <Final datos={datos} cerrar={cerrar} />
                ) : (
                  <Button onClick={siguiente}>Siguiente</Button>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

/** Dónde va la tarjeta: abajo de la sección marcada (computadora) o abajo de todo (celular). */
function posicionTarjeta(foco: Rect | null, movil: boolean): CSSProperties {
  if (movil) return { left: 12, right: 12, bottom: 12 };
  if (!foco) return { left: "50%", top: "50%", translate: "-50% -40%" };
  const ancho = 460;
  const left = Math.min(Math.max(foco.left - 24, 16), window.innerWidth - ancho - 16);
  // Lugar para el personaje que asoma arriba de la tarjeta.
  return { left, top: foco.top + foco.height + 175 };
}

function Progreso({ paso }: { paso: number }) {
  return (
    <div className="flex items-center gap-3">
      <div aria-hidden className="flex gap-1.5">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={cn(
              "h-[3px] w-6 -skew-x-[40deg] transition-colors duration-300 ease-brand",
              n <= paso ? "bg-gold" : "bg-line",
            )}
          />
        ))}
      </div>
      <span className="font-display text-[0.72rem] font-medium tracking-eyebrow text-muted uppercase">
        Paso {paso} de 3
      </span>
    </div>
  );
}

function Contenido({
  pantalla,
  datos,
  idTitulo,
  titulo,
}: {
  pantalla: Pantalla;
  datos: DatosBienvenida;
  idTitulo: string;
  titulo: React.RefObject<HTMLHeadingElement | null>;
}) {
  const h = (texto: string) => (
    <h2 id={idTitulo} ref={titulo} tabIndex={-1} className="text-[1.35rem] font-bold tracking-title outline-none">
      {texto}
    </h2>
  );

  if (pantalla.tipo === "gracias") {
    return (
      <>
        {h(`Gracias por confiar en Zapien, ${datos.nombre}.`)}
        <p className="text-muted">
          {datos.publicada
            ? `${datos.tienda} ya está publicada.`
            : datos.rediseno
              ? `Vamos a renovar ${datos.tienda}.`
              : `Arranquemos con ${datos.tienda}.`}
        </p>
        {datos.plan && (
          <p className="text-[0.92rem]">
            Tu plan: <span className="font-semibold">{datos.plan}</span>
          </p>
        )}
      </>
    );
  }

  if (pantalla.tipo === "seccion") {
    return (
      <>
        <p className="text-[0.82rem] text-muted tabular-nums">
          {pantalla.n} de {pantalla.de}
        </p>
        {h(pantalla.seccion.titulo)}
        <p className="text-muted">{pantalla.seccion.texto}</p>
      </>
    );
  }

  const { primerPendiente, publicada, rediseno } = datos;
  if (primerPendiente?.tipo === "formulario")
    return (
      <>
        {h("Empezá completando tus datos.")}
        <p className="text-muted">Con eso arrancamos a {rediseno ? "renovar" : "armar"} tu tienda.</p>
      </>
    );
  if (primerPendiente)
    return (
      <>
        {h("Tu primer paso")}
        <p className="text-muted">{primerPendiente.titulo}</p>
      </>
    );
  if (publicada)
    return (
      <>
        {h("Tu tienda ya está andando.")}
        <p className="text-muted">Aprendé a manejarla con los tutoriales. Si te trabás, escribinos por Soporte.</p>
      </>
    );
  return (
    <>
      {h("Ahora nos toca a nosotros.")}
      <p className="text-muted">{datos.nosToca ?? "No tenés nada pendiente. Si necesitamos algo, va a aparecer en Inicio."}</p>
    </>
  );
}

function Final({ datos, cerrar }: { datos: DatosBienvenida; cerrar: () => void }) {
  const { primerPendiente, publicada } = datos;
  const ir = (href: string, texto: string) => (
    <ButtonLink href={href} onClick={cerrar}>
      {texto}
    </ButtonLink>
  );
  const alInicio = (
    <Button variant="ghost" onClick={cerrar}>
      Ir al inicio
    </Button>
  );
  if (primerPendiente?.tipo === "formulario")
    return (
      <>
        {ir("/pendientes/formulario", "Completar mis datos")}
        {alInicio}
      </>
    );
  if (primerPendiente)
    return (
      <>
        {ir("/pendientes", "Ver mis pendientes")}
        {alInicio}
      </>
    );
  if (publicada)
    return (
      <>
        {ir("/tutoriales", "Ver los tutoriales")}
        <ButtonLink href="/soporte" variant="ghost" onClick={cerrar}>
          Ir a Soporte
        </ButtonLink>
      </>
    );
  return <Button onClick={cerrar}>Ir al inicio</Button>;
}
