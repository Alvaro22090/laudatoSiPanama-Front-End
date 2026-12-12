import { HttpErrorResponse } from '@angular/common/http';

/**
 * Mensaje para la persona usuaria a partir de un error HTTP. Usa el «mensaje» del servidor
 * solo en errores de la petición (4xx); nunca muestra códigos ni textos técnicos.
 */
export function mensajeDeError(e: unknown, porDefecto: string): string {
  if (!(e instanceof HttpErrorResponse)) return porDefecto;
  if (e.status === 0) return 'No hay conexión con el servidor. Revisa tu conexión a Internet e inténtalo de nuevo.';
  if (e.status === 429) return e.error?.mensaje ?? 'Has hecho demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
  if (e.status >= 500) return porDefecto;
  const m = e.error?.mensaje;
  return typeof m === 'string' && m.trim() ? m : porDefecto;
}
