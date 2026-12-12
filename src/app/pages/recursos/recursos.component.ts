import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { REDES } from '../../core/data/redes.data';
import { AuthService } from '../../core/services/auth.service';
import { RecursosService } from '../../core/services/recursos.service';
import { ROLES } from '../../core/interfaces/user.interface';
import { RecursosGrupoComponent } from './grupo/recursos-grupo.component';
import { LIMITE_POR_SECCION, Recurso, SECCIONES } from './recursos.data';

@Component({
  selector: 'app-recursos',
  standalone: true,
  imports: [RouterLink, RecursosGrupoComponent],
  templateUrl: './recursos.component.html',
  styleUrl: './recursos.component.css'
})
export class RecursosComponent {
  private readonly servicio = inject(RecursosService);
  readonly redes = REDES;
  readonly limite = LIMITE_POR_SECCION;
  readonly recursos = signal<Recurso[] | null>(null);
  readonly error = signal(false);
  private readonly esAdmin = toSignal(inject(AuthService).currentUser$.pipe(map(u => u?.role === ROLES.ADMIN)), { initialValue: false });

  /** Las secciones vacías solo las ve el administrador (para añadir el primero). */
  readonly grupos = computed(() => SECCIONES
    .map(s => ({ seccion: s, recursos: (this.recursos() ?? []).filter(r => r.seccion === s.id) }))
    .filter(g => g.recursos.length || this.esAdmin()));

  constructor() { this.cargar(); }

  cargar(): void {
    this.servicio.listar().subscribe({
      next: l => { this.recursos.set(l); this.error.set(false); },
      error: () => this.error.set(true),
    });
  }

  /** Los enlaces del índice saltan a la sección sin cambiar de ruta. */
  ir(id: string): void {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  }
}
