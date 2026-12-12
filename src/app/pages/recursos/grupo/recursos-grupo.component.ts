import { Component, ElementRef, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom, map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AvisosService } from '../../../core/services/avisos.service';
import { ForumService } from '../../../core/services/forum.service';
import { RecursosService } from '../../../core/services/recursos.service';
import { Anexo } from '../../../core/interfaces/forum.interface';
import { ROLES } from '../../../core/interfaces/user.interface';
import { mensajeDeError } from '../../../core/utils/errores';
import { DatosRecurso, ICONOS, Recurso, SECCIONES, Seccion } from '../recursos.data';

const MAX_BYTES = 10 * 1024 * 1024;

/** Una sección de Recursos: tarjetas y, para el administrador, añadir, editar y borrar. */
@Component({
  selector: 'app-recursos-grupo',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './recursos-grupo.component.html',
  styleUrl: './recursos-grupo.component.css'
})
export class RecursosGrupoComponent {
  private readonly servicio = inject(RecursosService);
  private readonly forum = inject(ForumService);
  private readonly avisos = inject(AvisosService);

  readonly seccion = input.required<Seccion>();
  /** Recursos de esta sección, ya filtrados si hay búsqueda. */
  readonly recursos = input.required<Recurso[]>();
  /** Total de la sección (para «Ver todos»); null en la página de la sección. */
  readonly limite = input<number | null>(null);
  readonly cabecera = input(true);
  readonly vacio = input('Todavía no hay recursos en esta sección.');
  readonly cambio = output<void>();

  readonly esAdmin = toSignal(inject(AuthService).currentUser$.pipe(map(u => u?.role === ROLES.ADMIN)), { initialValue: false });
  readonly visibles = computed(() => { const l = this.limite(); return l ? this.recursos().slice(0, l) : this.recursos(); });
  readonly secciones = SECCIONES;
  readonly iconos = ICONOS;

  // ── Formulario (solo administrador) ──
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  readonly editando = signal<Recurso | null>(null);
  readonly archivoNuevo = signal<Anexo | null>(null);
  readonly subiendo = signal(false);
  readonly guardando = signal(false);
  readonly form = new FormGroup({
    seccion: new FormControl('', { nonNullable: true, validators: Validators.required }),
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    detalle: new FormControl('', { nonNullable: true, validators: Validators.maxLength(250) }),
    tipo: new FormControl<'enlace' | 'archivo'>('enlace', { nonNullable: true }),
    url: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500), Validators.pattern(/^https:\/\/\S+$/)] }),
    icono: new FormControl('fas fa-file-lines', { nonNullable: true }),
  });

  enlace(r: Recurso): string { return r.url ?? this.servicio.urlArchivo(r.id); }

  icono(r: Recurso): string { return r.icono || (r.url ? 'fas fa-link' : 'fas fa-file-arrow-down'); }

  /** «PDF · 2,1 MB» para los archivos subidos. */
  datosArchivo(r: Recurso): string {
    if (!r.archivoNombre) return '';
    const ext = r.archivoNombre.includes('.') ? r.archivoNombre.split('.').pop()!.toUpperCase() : 'Archivo';
    const mb = (r.archivoTamano ?? 0) / 1024 / 1024;
    return `${ext} · ${mb >= 1 ? mb.toLocaleString('es-PA', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(mb * 1024)) + ' KB'}`;
  }

  abrir(r: Recurso | null): void {
    this.editando.set(r);
    this.archivoNuevo.set(null);
    this.form.reset({
      seccion: r?.seccion ?? this.seccion().id, titulo: r?.titulo ?? '', detalle: r?.detalle ?? '',
      tipo: r && !r.url ? 'archivo' : 'enlace', url: r?.url ?? '', icono: r?.icono ?? 'fas fa-file-lines',
    });
    this.dialogo().nativeElement.showModal();
  }

  cerrar(): void { this.dialogo().nativeElement.close(); }

  async elegirArchivo(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo) return;
    if (archivo.size > MAX_BYTES) { this.avisos.error('El archivo supera los 10 MB.'); return; }
    this.subiendo.set(true);
    try {
      this.archivoNuevo.set(await firstValueFrom(this.forum.subirAnexo(archivo)));
      if (!this.form.controls.titulo.value) this.form.controls.titulo.setValue(archivo.name.replace(/\.[^.]+$/, ''));
    } catch (err) {
      this.avisos.error(mensajeDeError(err, `No se pudo subir «${archivo.name}».`));
    } finally {
      this.subiendo.set(false);
    }
  }

  async guardar(): Promise<void> {
    const v = this.form.getRawValue();
    const editando = this.editando();
    const conArchivo = v.tipo === 'archivo';
    if (this.form.invalid || (!conArchivo && !v.url.trim()) || (conArchivo && !this.archivoNuevo() && !editando?.archivoNombre)) {
      this.form.markAllAsTouched();
      this.avisos.error(conArchivo ? 'Completa el título y sube un archivo.' : 'Completa el título y un enlace que empiece por https://');
      return;
    }
    const datos: DatosRecurso = {
      seccion: v.seccion, titulo: v.titulo.trim(), detalle: v.detalle.trim() || null,
      url: conArchivo ? null : v.url.trim(), archivo: conArchivo ? this.archivoNuevo() : null,
      icono: v.icono || null, orden: editando && editando.seccion === v.seccion ? editando.orden : null,
    };
    this.guardando.set(true);
    try {
      await firstValueFrom(editando ? this.servicio.actualizar(editando.id, datos) : this.servicio.crear(datos));
      this.avisos.exito(editando ? 'Recurso actualizado.' : 'Recurso añadido.');
      this.cerrar();
      this.cambio.emit();
    } catch (err) {
      this.avisos.error(mensajeDeError(err, 'No se pudo guardar el recurso.'));
    } finally {
      this.guardando.set(false);
    }
  }

  async borrar(r: Recurso): Promise<void> {
    const ok = await this.avisos.confirmar({
      titulo: `¿Borrar «${r.titulo}»?`,
      texto: r.archivoNombre ? 'También se borrará el archivo subido. No se puede deshacer.' : 'Dejará de aparecer en Recursos.',
      aceptar: 'Borrar', peligro: true,
    });
    if (!ok) return;
    try {
      await firstValueFrom(this.servicio.eliminar(r.id));
      this.avisos.exito('Recurso borrado.');
      this.cambio.emit();
    } catch (err) {
      this.avisos.error(mensajeDeError(err, 'No se pudo borrar el recurso.'));
    }
  }
}
