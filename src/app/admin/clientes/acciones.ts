"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { avisarAvance } from "@/lib/avisar-avance";
import { ordenEtapa } from "@/lib/avance";
import { requireStaff } from "@/lib/auth";
import { ETAPAS, PLATAFORMAS, TIPOS_TRABAJO } from "@/lib/catalogo";
import type { Database } from "@/lib/database.types";
import { despacharCorreos } from "@/lib/correos";
import { pendientesIniciales } from "@/lib/pendientes-iniciales";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { origen } from "@/lib/urls";

type ClienteInsert = Database["public"]["Tables"]["clientes"]["Insert"];

export type EstadoCliente = {
  error?: string;
  ok?: string;
  errores?: Partial<Record<string, string>>;
  valores?: Record<string, string>;
} | null;

const texto = (fd: FormData, campo: string) => String(fd.get(campo) ?? "").trim();
const opcional = (fd: FormData, campo: string) => texto(fd, campo) || null;

function esUrl(valor: string | null) {
  if (!valor) return true;
  try {
    return ["https:", "http:"].includes(new URL(valor).protocol);
  } catch {
    return false;
  }
}

/** Lee y valida los campos comunes del alta y de la ficha. */
function leerCliente(fd: FormData, { conEmail, conEtapa }: { conEmail: boolean; conEtapa: boolean }) {
  const errores: Record<string, string> = {};
  const valores = Object.fromEntries([...fd.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));

  const datos: Partial<ClienteInsert> = {
    nombre: texto(fd, "nombre"),
    nombre_tienda: texto(fd, "nombre_tienda"),
    rubro: opcional(fd, "rubro"),
    plan_id: texto(fd, "plan_id"),
    mantenimiento_activo: fd.get("mantenimiento_activo") === "on",
    link_drive: opcional(fd, "link_drive"),
  };

  if (!datos.nombre) errores.nombre = "Escribí el nombre del cliente.";
  if (!datos.nombre_tienda) errores.nombre_tienda = "Escribí el nombre de la tienda.";
  if (!datos.plan_id) errores.plan_id = "Elegí un plan.";
  if (!esUrl(datos.link_drive ?? null)) errores.link_drive = "Pegá el link completo de la carpeta (empieza con https://).";

  const plataforma = texto(fd, "plataforma");
  if (PLATAFORMAS.includes(plataforma as never)) datos.plataforma = plataforma as ClienteInsert["plataforma"];
  else errores.plataforma = "Elegí la plataforma de la tienda.";

  const tipoTrabajo = texto(fd, "tipo_trabajo");
  if (TIPOS_TRABAJO.includes(tipoTrabajo as never)) datos.tipo_trabajo = tipoTrabajo as ClienteInsert["tipo_trabajo"];
  else errores.tipo_trabajo = "Elegí si es una tienda nueva o un rediseño.";

  if (conEmail) {
    datos.email = texto(fd, "email").toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) errores.email = "Escribí un mail válido.";
  }

  if (conEtapa) {
    const etapa = texto(fd, "etapa");
    if (ETAPAS.includes(etapa as never)) datos.etapa = etapa as ClienteInsert["etapa"];
    else errores.etapa = "Elegí la etapa.";
    datos.fecha_entrega = opcional(fd, "fecha_entrega");
    datos.url_tienda = opcional(fd, "url_tienda");
    datos.url_admin_tienda = opcional(fd, "url_admin_tienda");
    datos.dominio = opcional(fd, "dominio");
    if (!esUrl(datos.url_tienda ?? null)) errores.url_tienda = "Pegá el link completo (empieza con https://).";
    if (!esUrl(datos.url_admin_tienda ?? null)) errores.url_admin_tienda = "Pegá el link completo (empieza con https://).";
  }

  return { datos, errores, valores };
}

async function invitar(email: string, nombre: string): Promise<string | null> {
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return "Falta configurar la clave secreta de Supabase en el servidor, así que no se mandó la invitación.";
  }
  const { error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${await origen()}/auth/aceptar`,
    data: { nombre },
  });
  if (!error) return null;
  if (error.code === "email_exists") return "Ese mail ya tiene una cuenta activa: el cliente ya puede ingresar.";
  if (error.code === "email_address_not_authorized") {
    return "Supabase no aceptó ese mail: revisá que el SMTP propio siga configurado en el panel de Supabase.";
  }
  if (error.status === 429) return "Supabase no dejó mandar más mails por ahora. Probá de nuevo en un rato.";
  return `No se pudo mandar la invitación (${error.message}).`;
}

export async function crearCliente(_prev: EstadoCliente, fd: FormData): Promise<EstadoCliente> {
  await requireStaff();
  const { datos, errores, valores } = leerCliente(fd, { conEmail: true, conEtapa: false });
  if (Object.keys(errores).length) return { errores, valores, error: "Revisá los campos marcados." };

  const supabase = await createClient();
  const { data: plan } = await supabase.from("planes").select("orden").eq("id", datos.plan_id!).single();
  const { data: cliente, error } = await supabase
    .from("clientes")
    .insert(datos as ClienteInsert)
    .select("id")
    .single();

  if (error || !cliente) {
    if (error?.code === "23505") {
      return { valores, errores: { email: "Ya hay un cliente con ese mail." }, error: "Revisá los campos marcados." };
    }
    return { valores, error: "No se pudo guardar el cliente. Probá de nuevo." };
  }

  await supabase
    .from("pendientes")
    .insert(pendientesIniciales(datos.plataforma!, plan?.orden ?? 1).map((p) => ({ ...p, cliente_id: cliente.id })));

  const errorInvitacion = await invitar(datos.email!, datos.nombre!);
  redirect(`/admin/clientes/${cliente.id}?${errorInvitacion ? "invitacion=error" : "alta=ok"}`);
}

export async function guardarCliente(id: string, _prev: EstadoCliente, fd: FormData): Promise<EstadoCliente> {
  await requireStaff();
  const supabase = await createClient();
  const { data: actual } = await supabase
    .from("clientes")
    .select("usuario_id, plataforma, etapa, planes(orden)")
    .eq("id", id)
    .single();
  if (!actual) return { error: "Ese cliente ya no existe." };
  const formularioAbiertoAntes = await formularioAbierto(id);

  const { datos, errores, valores } = leerCliente(fd, { conEmail: !actual.usuario_id, conEtapa: true });
  // Al pasar a una etapa siguiente, el formulario trae el aviso para el cliente (se puede no mandar).
  const avanza = Boolean(datos.etapa) && ordenEtapa(datos.etapa!) > ordenEtapa(actual.etapa);
  const aviso = avanza && fd.get("avisar") === "on" ? { titulo: texto(fd, "aviso_titulo"), texto: texto(fd, "aviso_texto") } : null;
  if (aviso && !aviso.titulo) errores.aviso_titulo = "Escribí el título del aviso.";
  if (Object.keys(errores).length) return { errores, valores, error: "Revisá los campos marcados." };

  const { error } = await supabase.from("clientes").update(datos).eq("id", id);
  if (error) {
    if (error.code === "23505") {
      return { valores, errores: { email: "Ya hay un cliente con ese mail." }, error: "Revisá los campos marcados." };
    }
    return { valores, error: "No se pudieron guardar los cambios. Probá de nuevo." };
  }

  // Si sube de plan, se le suman los pendientes del plan nuevo que no tenga (por ejemplo, el
  // acceso a Meta). Los datos que falten del formulario los pide solo la base (trigger
  // clientes_pedir_datos_faltantes).
  const avisos: string[] = [];
  const { data: planNuevo } = await supabase.from("planes").select("orden").eq("id", datos.plan_id!).single();
  const ordenAntes = actual.planes?.orden ?? 1;
  if (planNuevo && planNuevo.orden > ordenAntes) {
    const antes = new Set(pendientesIniciales(actual.plataforma, ordenAntes).map((p) => p.titulo));
    const { data: tiene } = await supabase.from("pendientes").select("titulo").eq("cliente_id", id);
    const yaTiene = new Set((tiene ?? []).map((p) => p.titulo));
    const nuevos = pendientesIniciales(datos.plataforma!, planNuevo.orden).filter(
      (p) => p.tipo !== "formulario" && !antes.has(p.titulo) && !yaTiene.has(p.titulo),
    );
    if (nuevos.length) {
      await supabase.from("pendientes").insert(nuevos.map((p) => ({ ...p, cliente_id: id })));
      avisos.push(nuevos.length === 1 ? "Le sumamos 1 pendiente del plan nuevo." : `Le sumamos ${nuevos.length} pendientes del plan nuevo.`);
    }
  }
  if (!formularioAbiertoAntes && (await formularioAbierto(id))) {
    avisos.push("Le pedimos los datos del formulario que le faltan.");
  }

  const avisoAvance = await avisarAvance(supabase, id, actual.etapa, datos.etapa!, aviso);
  if (avisoAvance) avisos.push(avisoAvance);

  revalidatePath("/admin");
  refresh();
  return { ok: ["Cambios guardados.", ...avisos].join(" ") };
}

/** Vuelve a mandar un correo de avance que falló. */
export async function reintentarCorreo(id: string): Promise<EstadoCliente> {
  await requireStaff();
  const supabase = await createClient();
  await supabase
    .from("correos")
    .update({ intentos: 0, tomado_at: null })
    .eq("id", id)
    .is("enviado_at", null)
    .is("cancelado_at", null)
    .not("error", "is", null);
  await despacharCorreos(id).catch(console.error);
  const { data } = await supabase.from("correos").select("enviado_at").eq("id", id).maybeSingle();
  refresh();
  return data?.enviado_at ? { ok: "Correo enviado." } : { error: "No salió." };
}

async function formularioAbierto(clienteId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("pendientes")
    .select("id", { count: "exact", head: true })
    .eq("cliente_id", clienteId)
    .eq("tipo", "formulario")
    .eq("estado", "pendiente");
  return Boolean(count);
}

export async function reenviarInvitacion(id: string): Promise<EstadoCliente> {
  await requireStaff();
  const supabase = await createClient();
  const { data: cliente } = await supabase.from("clientes").select("email, nombre").eq("id", id).single();
  if (!cliente) return { error: "Ese cliente ya no existe." };

  const error = await invitar(cliente.email, cliente.nombre);
  if (error) return { error };
  refresh();
  return { ok: `Invitación enviada a ${cliente.email}.` };
}
