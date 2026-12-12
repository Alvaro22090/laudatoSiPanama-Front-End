import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { AvisosService } from '../../../core/services/avisos.service';

@Component({
  selector: 'app-avisos',
  templateUrl: './avisos.component.html',
  styleUrl: './avisos.component.css',
})
export class AvisosComponent {
  readonly avisos = inject(AvisosService);
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');

  constructor() {
    // <dialog> nativo con showModal: foco atrapado, Esc para cancelar y fondo inerte.
    effect(() => {
      const d = this.dialogo()?.nativeElement;
      if (!d) return;
      if (this.avisos.confirmacion() && !d.open) {
        d.showModal();
        // El contenido se pinta tras abrir: el foco va a «Cancelar», la opción segura.
        setTimeout(() => d.querySelector<HTMLButtonElement>('.btn-cancelar')?.focus());
      }
      else if (!this.avisos.confirmacion() && d.open) d.close();
    });
  }

  responder(ok: boolean): void {
    this.avisos.confirmacion()?.responder(ok);
  }

  icono(tipo: string): string {
    return tipo === 'exito' ? 'fas fa-check-circle' : tipo === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-info-circle';
  }
}
