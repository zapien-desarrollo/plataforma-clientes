"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Aviso } from "@/components/ui/aviso";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  CAMPOS_MENSAJE,
  ESTADO_PEDIDO_TEXTO,
  MAX_ADJUNTO,
  TIPOS_ADJUNTO,
  nombreAdjunto,
  rutaAdjunto,
  type EstadoPedido,
  type Mensaje,
  type Pedido,
} from "./tipos";

type Props = {
  clienteId: string;
  usuarioId: string;
  /** true en el panel admin: escribe como Zapien y maneja el estado de los pedidos. */
  soyZapien: boolean;
  mensajesIniciales: Mensaje[];
  pedidosIniciales: Pedido[];
  /** Solo clientes con mantenimiento activo. */
  puedePedirCambio?: boolean;
  /** Nombre del otro lado, para los textos ("Zapien" o el nombre del cliente). */
  otroNombre: string;
  /** Mensaje ya escrito (por ejemplo, desde "Quiero este plan"). No se envía solo. */
  textoInicial?: string;
};

const ZONA = "America/Argentina/Buenos_Aires";
const fmtHora = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, hour: "2-digit", minute: "2-digit" });
const fmtDia = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, weekday: "long", day: "numeric", month: "numeric" });
const claveDia = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date(iso));

function tituloDia(iso: string) {
  const hoy = claveDia(new Date().toISOString());
  const ayer = claveDia(new Date(Date.now() - 864e5).toISOString());
  const dia = claveDia(iso);
  if (dia === hoy) return "Hoy";
  if (dia === ayer) return "Ayer";
  const t = fmtDia.format(new Date(iso));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

const esImagen = (ruta: string) => /\.(jpe?g|png|webp|gif)$/i.test(ruta);

export function Chat({
  clienteId,
  usuarioId,
  soyZapien,
  mensajesIniciales,
  pedidosIniciales,
  puedePedirCambio = false,
  otroNombre,
  textoInicial = "",
}: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [mensajes, setMensajes] = useState(mensajesIniciales);
  const [pedidos, setPedidos] = useState<Record<string, Pedido>>(
    Object.fromEntries(pedidosIniciales.map((p) => [p.mensaje_id, p])),
  );
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [texto, setTexto] = useState(textoInicial);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [modoPedido, setModoPedido] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listaRef = useRef<HTMLDivElement>(null);
  const archivoRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const mensajesRef = useRef(mensajes);
  useEffect(() => {
    mensajesRef.current = mensajes;
  }, [mensajes]);
  const marcarLeidos = useCallback(() => {
    if (document.visibilityState !== "visible") return;
    // Solo si hay algo del otro lado sin leer.
    if (!mensajesRef.current.some((m) => m.de_zapien !== soyZapien && !m.leido_at)) return;
    // El builder de Supabase no manda nada hasta que se espera su resultado.
    supabase
      .rpc("marcar_mensajes_leidos", { p_cliente_id: clienteId })
      .then(({ error }) => {
        // Actualiza los contadores de "sin leer" del menú.
        if (!error) router.refresh();
      });
  }, [supabase, clienteId, router, soyZapien]);

  // Mensajes nuevos y "leídos" en tiempo real (Realtime respeta RLS).
  useEffect(() => {
    marcarLeidos();
    const canal = supabase
      .channel(`chat-${clienteId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "mensajes", filter: `cliente_id=eq.${clienteId}` },
        (payload) => {
          const nuevo = payload.new as Mensaje;
          setMensajes((prev) => (prev.some((m) => m.id === nuevo.id) ? prev : [...prev, nuevo]));
          if (nuevo.de_zapien !== soyZapien) {
            mensajesRef.current = [...mensajesRef.current, nuevo];
            marcarLeidos();
          }
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "mensajes", filter: `cliente_id=eq.${clienteId}` },
        (payload) => {
          const cambiado = payload.new as Mensaje;
          setMensajes((prev) => prev.map((m) => (m.id === cambiado.id ? { ...m, ...cambiado } : m)));
        },
      )
      .subscribe();
    document.addEventListener("visibilitychange", marcarLeidos);
    return () => {
      document.removeEventListener("visibilitychange", marcarLeidos);
      void supabase.removeChannel(canal);
    };
  }, [supabase, clienteId, soyZapien, marcarLeidos]);

  // Links firmados (1 hora) para los adjuntos: el bucket es privado.
  useEffect(() => {
    const faltan = mensajes.flatMap((m) => m.adjuntos).filter((r) => !urls[r]);
    if (!faltan.length) return;
    void supabase.storage
      .from("adjuntos")
      .createSignedUrls(faltan, 3600)
      .then(({ data }) => {
        const nuevas: Record<string, string> = Object.fromEntries(
          (data ?? []).flatMap((d) => (d.signedUrl && d.path ? [[d.path, d.signedUrl]] : [])),
        );
        if (Object.keys(nuevas).length) setUrls((prev) => ({ ...prev, ...nuevas }));
      });
  }, [mensajes, urls, supabase]);

  // Siempre abajo, en el último mensaje.
  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight });
  }, [mensajes.length]);

  function elegirArchivos(lista: FileList | null) {
    setError(null);
    const nuevos = [...(lista ?? [])];
    const invalido = nuevos.find((f) => f.type && !TIPOS_ADJUNTO.includes(f.type));
    const pesado = nuevos.find((f) => f.size > MAX_ADJUNTO);
    if (invalido) return setError(`No podemos recibir “${invalido.name}”. Mandá fotos, PDF, Word, Excel o texto.`);
    if (pesado) return setError(`“${pesado.name}” pesa más de 10 MB. Para archivos grandes usá tu carpeta de Drive.`);
    setArchivos((prev) => [...prev, ...nuevos].slice(0, 5));
    if (archivoRef.current) archivoRef.current.value = "";
  }

  async function enviar(e?: FormEvent) {
    e?.preventDefault();
    const limpio = texto.trim();
    if (enviando || (!limpio && !archivos.length)) return;
    if (modoPedido && !limpio) return setError("Contanos qué querés cambiar.");
    setEnviando(true);
    setError(null);

    const adjuntos: string[] = [];
    for (const archivo of archivos) {
      const ruta = rutaAdjunto(clienteId, archivo);
      const { error: errorSubida } = await supabase.storage
        .from("adjuntos")
        .upload(ruta, archivo, { contentType: archivo.type || undefined });
      if (errorSubida) {
        setEnviando(false);
        return setError(`No pudimos subir “${archivo.name}”. Revisá que sea una foto, PDF, Word, Excel o texto de hasta 10 MB.`);
      }
      adjuntos.push(ruta);
    }

    const { data: mensaje, error: errorMensaje } = await supabase
      .from("mensajes")
      .insert({ cliente_id: clienteId, autor_id: usuarioId, de_zapien: soyZapien, texto: limpio, adjuntos })
      .select(CAMPOS_MENSAJE)
      .single();
    if (errorMensaje || !mensaje) {
      setEnviando(false);
      return setError("No pudimos enviar el mensaje. Revisá tu conexión y probá de nuevo.");
    }
    setMensajes((prev) => (prev.some((m) => m.id === mensaje.id) ? prev : [...prev, mensaje]));

    if (modoPedido) {
      const { data: pedido, error: errorPedido } = await supabase
        .from("pedidos_cambio")
        .insert({ cliente_id: clienteId, mensaje_id: mensaje.id })
        .select("id, mensaje_id, estado")
        .single();
      if (errorPedido || !pedido) setError("Tu mensaje llegó, pero no pudimos registrarlo como pedido de cambio. Avisanos por acá.");
      else setPedidos((prev) => ({ ...prev, [pedido.mensaje_id]: pedido }));
    }

    setTexto("");
    setArchivos([]);
    setModoPedido(false);
    setEnviando(false);
  }

  function alTeclear(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter envía en compu; en celular Enter es salto de línea y se usa el botón.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      void enviar();
    }
  }

  async function cambiarEstado(pedido: Pedido, estado: EstadoPedido) {
    const { error: errorEstado } = await supabase.from("pedidos_cambio").update({ estado }).eq("id", pedido.id);
    if (errorEstado) return setError("No se pudo cambiar el estado del pedido.");
    setPedidos((prev) => ({ ...prev, [pedido.mensaje_id]: { ...pedido, estado } }));
  }

  const ultimoMio = [...mensajes].reverse().find((m) => m.de_zapien === soyZapien);

  return (
    <div className="flex flex-col overflow-hidden rounded-brand border border-line bg-surface">
      <div
        ref={listaRef}
        role="log"
        aria-live="polite"
        aria-label={`Conversación con ${otroNombre}`}
        className="flex h-[min(60dvh,560px)] min-h-72 flex-col gap-1 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {!mensajes.length && (
          <p className="m-auto max-w-xs text-center text-[0.9rem] text-muted">
            {soyZapien ? `Todavía no hay mensajes con ${otroNombre}.` : "Escribinos lo que necesites. Te respondemos por acá."}
          </p>
        )}
        {mensajes.map((m, i) => {
          const mio = m.de_zapien === soyZapien;
          const nuevoDia = i === 0 || claveDia(m.created_at) !== claveDia(mensajes[i - 1].created_at);
          const pedido = pedidos[m.id];
          return (
            <div key={m.id} className="flex flex-col">
              {nuevoDia && (
                <p className="my-3 text-center text-[0.75rem] font-medium tracking-[0.06em] text-muted uppercase">
                  {tituloDia(m.created_at)}
                </p>
              )}
              <div className={cn("flex flex-col gap-1", mio ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "flex max-w-[85%] flex-col gap-2 rounded-brand border px-4 py-2.5 sm:max-w-[70%]",
                    mio ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink",
                    pedido && "border-gold",
                  )}
                >
                  {pedido && (
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge tone="gold">Pedido de cambio</Badge>
                      {soyZapien ? (
                        <Select
                          aria-label="Estado del pedido"
                          value={pedido.estado}
                          onChange={(e) => cambiarEstado(pedido, e.target.value as EstadoPedido)}
                          className="w-auto! py-1 pr-8 pl-2 text-[0.8rem]"
                        >
                          {Object.entries(ESTADO_PEDIDO_TEXTO).map(([id, t]) => (
                            <option key={id} value={id}>
                              {t}
                            </option>
                          ))}
                        </Select>
                      ) : (
                        <span className="text-[0.8rem] font-medium">{ESTADO_PEDIDO_TEXTO[pedido.estado]}</span>
                      )}
                    </span>
                  )}
                  {m.texto && <p className="text-[0.93rem] leading-relaxed break-words whitespace-pre-wrap">{m.texto}</p>}
                  {m.adjuntos.length > 0 && (
                    <ul className="flex flex-col gap-2">
                      {m.adjuntos.map((ruta) => (
                        <li key={ruta}>
                          {urls[ruta] && esImagen(ruta) ? (
                            <a href={urls[ruta]} target="_blank" rel="noopener noreferrer" className="block">
                              {/* Link firmado y temporal: next/image no aplica. */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={urls[ruta]}
                                alt={nombreAdjunto(ruta)}
                                onLoad={() => listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight })}
                                className="max-h-60 rounded-brand object-contain"
                              />
                            </a>
                          ) : (
                            <a
                              href={urls[ruta] ?? undefined}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={cn("text-[0.88rem] break-all underline underline-offset-4", mio ? "text-paper" : "text-gold-text")}
                            >
                              {nombreAdjunto(ruta)}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="px-1 text-[0.72rem] text-muted">
                  {!mio && soyZapien ? "" : !mio ? "Zapien · " : ""}
                  {fmtHora.format(new Date(m.created_at))}
                  {mio && m.id === ultimoMio?.id && m.leido_at ? " · Leído" : ""}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={enviar} className="flex flex-col gap-3 border-t border-line p-4 sm:px-6">
        {error && <Aviso tono="error">{error}</Aviso>}
        {modoPedido && (
          <Aviso>
            Contanos qué querés cambiar en tu tienda (fotos, precios, banners). Podés adjuntar las fotos nuevas. Te avisamos
            acá cuando esté listo.
          </Aviso>
        )}
        {archivos.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {archivos.map((a, i) => (
              <li key={`${a.name}-${i}`} className="flex items-center gap-2 rounded-brand border border-line bg-paper px-2.5 py-1 text-[0.82rem]">
                <span className="max-w-[22ch] truncate">{a.name}</span>
                <button
                  type="button"
                  onClick={() => setArchivos((prev) => prev.filter((_, j) => j !== i))}
                  className="cursor-pointer text-muted hover:text-ink"
                  aria-label={`Quitar ${a.name}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor={`mensaje-${clienteId}`} className="sr-only">
          {modoPedido ? "Tu pedido de cambio" : "Tu mensaje"}
        </label>
        <Textarea
          id={`mensaje-${clienteId}`}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={alTeclear}
          placeholder={modoPedido ? "Por ejemplo: cambiar el precio de la torta de chocolate a $25.000" : "Escribí tu mensaje"}
          maxLength={5000}
          autoFocus={Boolean(textoInicial)}
          rows={2}
          className="min-h-0 resize-none"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={archivoRef}
            type="file"
            multiple
            accept={TIPOS_ADJUNTO.join(",")}
            onChange={(e) => elegirArchivos(e.target.files)}
            className="sr-only"
            id={`adjuntos-${clienteId}`}
          />
          <label
            htmlFor={`adjuntos-${clienteId}`}
            className="cursor-pointer text-[0.88rem] font-medium text-gold-text underline underline-offset-4"
          >
            Adjuntar archivo
          </label>
          {puedePedirCambio && !soyZapien && (
            <button
              type="button"
              onClick={() => setModoPedido((v) => !v)}
              aria-pressed={modoPedido}
              className="cursor-pointer text-[0.88rem] font-medium text-gold-text underline underline-offset-4"
            >
              {modoPedido ? "Es un mensaje común" : "Pedir un cambio"}
            </button>
          )}
          <Button type="submit" size="sm" variant={modoPedido ? "primary" : "dark"} disabled={enviando} className="ml-auto">
            {enviando ? "Enviando…" : modoPedido ? "Enviar pedido" : "Enviar"}
          </Button>
        </div>
      </form>
    </div>
  );
}
