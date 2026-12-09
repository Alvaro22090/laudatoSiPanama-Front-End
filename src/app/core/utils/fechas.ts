/**
 * Las fechas de evento llegan como "AAAA-MM-DD" (sin hora). `new Date("2026-05-29")`
 * las toma como medianoche UTC, y en Panamá (UTC-5) se muestran como el día anterior.
 * Aquí se leen como fecha local.
 */
export function fechaLocal(valor: string | Date | null | undefined): Date | null {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(valor);
}

/** Un evento sigue abierto durante todo su día. */
export function eventoFinalizado(valor: string | Date | null | undefined): boolean {
  const f = fechaLocal(valor);
  if (!f) return false;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return f < hoy;
}

export function formatearFecha(valor: string | Date | null | undefined,
                               opciones: Intl.DateTimeFormatOptions): string {
  const f = fechaLocal(valor);
  return f ? f.toLocaleDateString('es-PA', opciones) : '';
}

/** Fecha y hora del servidor ("AAAA-MM-DDTHH:MM:SS", sin zona): el backend corre en UTC. */
export function fechaHoraServidor(valor: string): Date {
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(valor) ? valor : valor + 'Z');
}
