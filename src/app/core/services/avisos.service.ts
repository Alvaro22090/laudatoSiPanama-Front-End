import { Injectable, signal } from '@angular/core';

export type TipoAviso = 'exito' | 'error' | 'info';
export interface Aviso { id: number; tipo: TipoAviso; texto: string; }
export interface Confirmacion {
  titulo: string;
  texto?: string;
  aceptar?: string;
  /** Texto del botón que no hace nada; por defecto «Cancelar». */
  rechazar?: string;
  peligro?: boolean;
  responder: (ok: boolean) => void;
}

/** Avisos breves y confirmaciones propias de la web (en lugar de alert/confirm del navegador). */
@Injectable({ providedIn: 'root' })
export class AvisosService {
  readonly avisos = signal<Aviso[]>([]);
  readonly confirmacion = signal<Confirmacion | null>(null);
  private siguienteId = 0;

  exito(texto: string): void { this.mostrar('exito', texto); }
  error(texto: string): void { this.mostrar('error', texto, 7000); }
  info(texto: string): void { this.mostrar('info', texto); }

  cerrar(id: number): void {
    this.avisos.update(l => l.filter(a => a.id !== id));
  }

  /** Resuelve true si la persona acepta. */
  confirmar(opciones: Omit<Confirmacion, 'responder'>): Promise<boolean> {
    return new Promise(resolve => this.confirmacion.set({
      ...opciones,
      responder: ok => { this.confirmacion.set(null); resolve(ok); },
    }));
  }

  private mostrar(tipo: TipoAviso, texto: string, duracion = 4500): void {
    if (this.avisos().some(a => a.texto === texto)) return; // p. ej. varias peticiones con 401 a la vez
    const id = ++this.siguienteId;
    this.avisos.update(l => [...l.slice(-2), { id, tipo, texto }]);
    setTimeout(() => this.cerrar(id), duracion);
  }
}
