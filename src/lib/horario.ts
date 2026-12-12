/** Horario de atención (solo aviso, no bloquea el chat): lunes a viernes de 9 a 18, hora de Argentina. */
export const HORARIO_TEXTO = "lunes a viernes de 9 a 18 (hora de Argentina)";

export function enHorario(ahora = new Date()): boolean {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(ahora);
  const dia = partes.find((p) => p.type === "weekday")?.value;
  const hora = Number(partes.find((p) => p.type === "hour")?.value);
  return !["Sat", "Sun"].includes(dia ?? "") && hora >= 9 && hora < 18;
}
