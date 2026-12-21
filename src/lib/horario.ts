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

const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;
/** Argentina está siempre a UTC-3: corrida así, los métodos getUTC… devuelven la hora de acá. */
const enAr = (d: Date) => new Date(d.getTime() - 3 * HORA);

/** Domingo de Pascua (algoritmo de Meeus), en UTC. */
function pascua(anio: number): number {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(anio, Math.floor(n / 31) - 1, (n % 31) + 1);
}

/** Feriados nacionales de Argentina, por ley 27.399. No incluye los puentes turísticos, que se fijan por decreto. */
function feriados(anio: number): Set<number> {
  const dia = (mes: number, d: number) => Date.UTC(anio, mes - 1, d);
  const fijos = [dia(1, 1), dia(3, 24), dia(4, 2), dia(5, 1), dia(5, 25), dia(6, 20), dia(7, 9), dia(12, 8), dia(12, 25)];
  // Martes y miércoles pasan al lunes anterior; jueves y viernes, al lunes siguiente.
  const trasladables = [dia(6, 17), dia(8, 17), dia(10, 12), dia(11, 20)].map((t) => {
    const semana = new Date(t).getUTCDay();
    return t + ([0, 0, -1, -2, 4, 3, 0][semana] ?? 0) * DIA;
  });
  const p = pascua(anio);
  return new Set([...fijos, ...trasladables, p - 48 * DIA, p - 47 * DIA, p - 2 * DIA]);
}

/** Día hábil: ni sábado, ni domingo, ni feriado. Recibe la medianoche del día en UTC. */
function esHabil(dia: number): boolean {
  const d = new Date(dia);
  return ![0, 6].includes(d.getUTCDay()) && !feriados(d.getUTCFullYear()).has(dia);
}

/**
 * Cuándo sale un correo de avance: ahora, si es un día hábil de 8 a 18; si no, a las 8:00 del próximo
 * día hábil (antes de las 8 de un día hábil, ese mismo día).
 */
export function momentoDeEnvio(ahora = new Date()): Date {
  const ar = enAr(ahora);
  let dia = Date.UTC(ar.getUTCFullYear(), ar.getUTCMonth(), ar.getUTCDate());
  const hora = ar.getUTCHours();
  if (esHabil(dia) && hora >= 8 && hora < 18) return ahora;
  if (hora >= 8) dia += DIA;
  while (!esHabil(dia)) dia += DIA;
  return new Date(dia + 11 * HORA); // 8:00 de Argentina
}

/** "lunes 28/12 a las 8:00", en hora de Argentina. */
export function fechaHoraAr(momento: Date | string): string {
  const d = enAr(new Date(momento));
  const semana = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d.getUTCDay()];
  const dos = (n: number) => String(n).padStart(2, "0");
  return `${semana} ${dos(d.getUTCDate())}/${dos(d.getUTCMonth() + 1)} a las ${d.getUTCHours()}:${dos(d.getUTCMinutes())}`;
}
