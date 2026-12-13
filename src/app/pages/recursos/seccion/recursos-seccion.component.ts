import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { RecursosService } from '../../../core/services/recursos.service';
import { SeoService } from '../../../core/routing/seo.service';
import { RecursosGrupoComponent } from '../grupo/recursos-grupo.component';
import { Recurso, SECCIONES, normalizar } from '../recursos.data';

/** Todos los recursos de una sección, con buscador por título. */
@Component({
  selector: 'app-recursos-seccion',
  standalone: true,
  imports: [RouterLink, RecursosGrupoComponent],
  templateUrl: './recursos-seccion.component.html',
  styleUrl: '../recursos.component.css'
})
export class RecursosSeccionComponent {
  private readonly servicio = inject(RecursosService);
  private readonly router = inject(Router);

  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => p.get('seccion') ?? '')), { initialValue: '' });
  readonly seccion = computed(() => SECCIONES.find(s => s.id === this.id()));
  readonly todos = signal<Recurso[] | null>(null);
  readonly error = signal(false);
  readonly busqueda = signal('');
  private readonly seo = inject(SeoService);
  private readonly _seo = effect(() => {
    const s = this.seccion();
    if (s) this.seo.aplicar(`${s.titulo} · Recursos`, `${s.descripcion} Recursos de Laudato Si' Panamá.`);
  });

  readonly deLaSeccion = computed(() => (this.todos() ?? []).filter(r => r.seccion === this.id()));
  readonly filtrados = computed(() => {
    const q = normalizar(this.busqueda());
    return q ? this.deLaSeccion().filter(r => normalizar(r.titulo).includes(q)) : this.deLaSeccion();
  });

  constructor() {
    if (!SECCIONES.some(s => s.id === this.id())) { this.router.navigate(['/recursos']); return; }
    this.cargar();
  }

  cargar(): void {
    this.servicio.listar().subscribe({
      next: l => { this.todos.set(l); this.error.set(false); },
      error: () => this.error.set(true),
    });
  }
}
