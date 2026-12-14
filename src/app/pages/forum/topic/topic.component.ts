import { mensajeDeError } from '../../../core/utils/errores';
import { AvisosService } from '../../../core/services/avisos.service';
import {
  Component, computed, DestroyRef, ElementRef, inject, OnInit, signal, viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import DOMPurify from 'dompurify';

import { ForumService } from '../../../core/services/forum.service';
import { SeoService } from '../../../core/routing/seo.service';
import { eventoJsonLd } from '../../../core/routing/seo-paginas';
import { AuthService }  from '../../../core/services/auth.service';
import { UserService }  from '../../../core/services/user.service';
import { Comentario, Inscrito, Topicos } from '../../../core/interfaces/forum.interface';
import { ROLES, User } from '../../../core/interfaces/user.interface';
import { eventoFinalizado, formatearFecha, fechaHoraServidor, horarioEvento } from '../../../core/utils/fechas';

@Component({
  selector: 'app-topic',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './topic.component.html',
  styleUrl: './topic.component.css',
})
export class TopicComponent implements OnInit {
  private destroyRef   = inject(DestroyRef);
  private route        = inject(ActivatedRoute);
  private router       = inject(Router);
  private sanitizer    = inject(DomSanitizer);
  private forumService = inject(ForumService);
  private authService  = inject(AuthService);
  private userService  = inject(UserService);
  private avisos       = inject(AvisosService);
  private seo          = inject(SeoService);

  topic     = signal<Topicos | null>(null);
  isLoading = signal(true);
  hasError  = signal(false);
  noExiste  = signal(false);

  usuario       = signal<User | null>(null);
  isLoggedIn    = computed(() => !!this.usuario());
  yaInscrito    = signal(false);
  /** El evento cambió y esta persona aún no confirmó que puede ir. */
  cambioPendiente = signal(false);
  confirmando     = signal(false);
  inscribiendose = signal(false);
  inscripcionMsg = signal('');

  safeContent = computed<SafeHtml>(() => {
    const c = this.topic()?.topicoContenido;
    if (!c) return '';
    const sanitized = DOMPurify.sanitize(c, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
    });
    // Imágenes enfocables con el teclado: Intro las amplía igual que un clic.
    return this.sanitizer.bypassSecurityTrustHtml(sanitized.replace(/<img /g, '<img tabindex="0" '));
  });

  isEvent = computed(() => !!this.topic()?.topicoFechaEvento);
  finalizado = computed(() => eventoFinalizado(this.topic()?.topicoFechaEvento));

  /** Búsqueda del lugar en Google Maps; funciona con direcciones, nombres de parroquia o coordenadas. */
  urlMapa(lugar: string): string {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lugar + ', Panamá');
  }

  /** null = sin límite. */
  plazasLibres = computed(() => {
    const t = this.topic();
    if (!t?.topicoCupo) return null;
    return Math.max(0, t.topicoCupo - (t.inscritos ?? 0));
  });

  /** El autor del evento y los administradores pueden ver quién se inscribió. */
  puedeVerInscritos = computed(() => {
    const u = this.usuario(), t = this.topic();
    if (!u || !t) return false;
    return u.role === ROLES.ADMIN || u.user.toLowerCase() === t.topicoAutor.toLowerCase();
  });

  // --- Inscritos ---
  inscritos         = signal<Inscrito[] | null>(null);
  cargandoInscritos = signal(false);
  errorInscritos    = signal('');

  // --- Comentarios ---
  comentarios       = signal<Comentario[]>([]);
  nuevoComentario   = '';
  enviandoComentario = signal(false);
  errorComentario   = signal('');
  readonly MAX_COMENTARIO = 1000;

  readingTime = computed(() => {
    const text  = this.topic()?.topicoContenido ?? '';
    const words = text.replace(/<[^>]*>/g, '').split(/\s+/).length;
    return `${Math.max(1, Math.ceil(words / 200))} min de lectura`;
  });

  ngOnInit(): void {
    // El evento es de esta publicación: al salir de la página no debe quedarse en el <head>.
    this.destroyRef.onDestroy(() => this.seo.datosEstructurados('ld-evento', null));
    this.authService.currentUser$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(user => this.usuario.set(user));

    this.route.paramMap.pipe(
      switchMap(params => {
        const id = Number(params.get('id'));
        this.isLoading.set(true);
        this.hasError.set(false);
        this.yaInscrito.set(false);
        this.cambioPendiente.set(false);
        this.inscripcionMsg.set('');
        this.inscritos.set(null);
        this.comentarios.set([]);
        this.cargarComentarios(id);
        return this.forumService.getTopicoPorId(id);
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: data => {
        this.topic.set(data);
        this.isLoading.set(false);
        // Título, resumen e imagen de la publicación para Google y para la vista previa al compartir.
        this.seo.aplicar(data.topicoTitulo, data.topicoResumen, data.topicoImagen);
        this.seo.datosEstructurados('ld-evento', eventoJsonLd(data));
        if (data.topicoFechaEvento && this.isLoggedIn()) {
          this.checkInscripcion(data.topicoId);
        }
      },
      error: e => {
        // 404, o un id que no es número (el servidor responde 400).
        this.noExiste.set(e?.status === 404 || e?.status === 400);
        this.hasError.set(true);
        this.isLoading.set(false);
      }
    });
  }

  private async checkInscripcion(topicoId: number): Promise<void> {
    try {
      const estado = await this.userService.estadoInscripcion(topicoId);
      this.yaInscrito.set(estado.inscrito);
      this.cambioPendiente.set(estado.cambioPendiente);
    } catch {
      // Si falla (ej. no autenticado), ignorar
    }
  }

  async toggleInscripcion(): Promise<void> {
    const id = this.topic()?.topicoId;
    if (!id || this.inscribiendose()) return;
    // Se pregunta antes de marcar «Procesando…», para que el botón no cambie mientras el diálogo está abierto.
    if (this.yaInscrito() && !await this.avisos.confirmar({
      titulo: '¿Cancelar tu inscripción?',
      texto: 'Dejarás tu plaza en este evento. Si tiene cupo, puede que no puedas volver a inscribirte.',
      aceptar: 'Sí, cancelar', rechazar: 'Mantener', peligro: true,
    })) return;

    this.inscribiendose.set(true);
    this.inscripcionMsg.set('');
    try {
      if (this.yaInscrito()) {
        await this.userService.desinscribirse(id);
        this.yaInscrito.set(false);
        this.cambioPendiente.set(false);
        this.ajustarInscritos(-1);
        this.inscripcionMsg.set('Te has desinscrito del evento.');
      } else {
        await this.userService.inscribirse(id);
        this.yaInscrito.set(true);
        this.ajustarInscritos(1);
        this.inscripcionMsg.set('¡Inscripción confirmada! Te enviamos un correo con los detalles.');
      }
    } catch (e) {
      this.inscripcionMsg.set(this.mensajeError(e, 'Ocurrió un error. Intenta de nuevo.'));
    } finally {
      this.inscribiendose.set(false);
    }
  }

  async confirmarCambio(): Promise<void> {
    const id = this.topic()?.topicoId;
    if (!id || this.confirmando()) return;
    this.confirmando.set(true);
    this.inscripcionMsg.set('');
    try {
      await this.userService.confirmarCambio(id);
      this.cambioPendiente.set(false);
      this.inscripcionMsg.set('¡Gracias! Tu plaza sigue reservada con el nuevo horario.');
    } catch (e) {
      this.inscripcionMsg.set(this.mensajeError(e, 'No se pudo confirmar. Intenta de nuevo.'));
    } finally {
      this.confirmando.set(false);
    }
  }

  horario(t: Topicos): string {
    return horarioEvento(t.topicoHoraInicio, t.topicoHoraFin);
  }

  private ajustarInscritos(delta: number): void {
    this.topic.update(t => t && t.inscritos != null ? { ...t, inscritos: t.inscritos + delta } : t);
    if (this.inscritos()) this.inscritos.set(null); // la lista ya no está al día
  }

  calendarioUrl(id: number): string {
    return this.forumService.calendarioUrl(id);
  }

  async cargarInscritos(): Promise<void> {
    const id = this.topic()?.topicoId;
    if (!id) return;
    this.cargandoInscritos.set(true);
    this.errorInscritos.set('');
    try {
      this.inscritos.set(await firstValueFrom(this.forumService.getInscritos(id)));
    } catch (e) {
      this.errorInscritos.set(this.mensajeError(e, 'No se pudo cargar la lista de inscritos.'));
    } finally {
      this.cargandoInscritos.set(false);
    }
  }

  /** CSV con separador ";" y BOM para que Excel en español lo abra bien. */
  descargarCsv(): void {
    const lista = this.inscritos(), t = this.topic();
    if (!lista || !t) return;
    const celda = (v: string | null | undefined) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const filas = [
      ['Usuario', 'Nombre', 'Correo', 'Parroquia', 'Fecha de inscripción', 'Estado'],
      ...lista.map(i => [i.usuarioId, i.usuarioNombre, i.usuarioEmail, i.usuarioParroquia,
                         fechaHoraServidor(i.fechaInscripcion).toLocaleString('es-PA'),
                         i.cambioPendiente ? 'Pendiente de confirmar el cambio' : 'Confirmado']),
    ];
    const csv = '\uFEFF' + filas.map(f => f.map(celda).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscritos-${t.topicoId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private async cargarComentarios(id: number): Promise<void> {
    try {
      this.comentarios.set(await firstValueFrom(this.forumService.getComentarios(id)));
    } catch {
      this.comentarios.set([]);
    }
  }

  async enviarComentario(): Promise<void> {
    const id = this.topic()?.topicoId, texto = this.nuevoComentario.trim();
    if (!id || !texto || this.enviandoComentario()) return;
    this.enviandoComentario.set(true);
    this.errorComentario.set('');
    try {
      const c = await firstValueFrom(this.forumService.comentar(id, texto));
      this.comentarios.update(l => [...l, c]);
      this.nuevoComentario = '';
    } catch (e) {
      this.errorComentario.set(this.mensajeError(e, 'No se pudo publicar el comentario.'));
    } finally {
      this.enviandoComentario.set(false);
    }
  }

  puedeBorrar(c: Comentario): boolean {
    const u = this.usuario();
    return !!u && (u.role === ROLES.ADMIN || u.user.toLowerCase() === c.usuarioId.toLowerCase());
  }

  urlAnexo(id: number, indice: number): string { return this.forumService.urlAnexo(id, indice); }

  tamanoAnexo(bytes: number): string {
    return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  iconoAnexo(nombre: string): string {
    const ext = nombre.split('.').pop()?.toLowerCase() ?? '';
    if (ext === 'pdf') return 'fas fa-file-pdf';
    if (['doc', 'docx', 'odt'].includes(ext)) return 'fas fa-file-word';
    if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'fas fa-file-excel';
    if (['ppt', 'pptx', 'odp'].includes(ext)) return 'fas fa-file-powerpoint';
    return 'fas fa-file-alt';
  }

  private readonly visor = viewChild<ElementRef<HTMLDialogElement>>('visor');
  readonly imagenVisor = signal<{ src: string; alt: string } | null>(null);

  verImagen(src: string, alt = ''): void {
    this.imagenVisor.set({ src, alt });
    this.visor()?.nativeElement.showModal();
  }

  clicEnContenido(e: Event): void {
    const el = e.target as HTMLElement;
    if (el instanceof HTMLImageElement) this.verImagen(el.src, el.alt);
  }

  /** Clic fuera de la imagen (en el fondo) cierra el visor. */
  cerrarVisor(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.visor()?.nativeElement.close();
  }

  eliminando = signal(false);

  async eliminarPublicacion(): Promise<void> {
    const t = this.topic();
    if (!t) return;
    const ok = await this.avisos.confirmar({
      titulo: '¿Eliminar esta publicación?',
      texto: t.topicoFechaEvento
        ? 'Se borrarán también sus comentarios y las inscripciones, y avisaremos por correo a los inscritos. No se puede deshacer.'
        : 'Se borrarán también sus comentarios. No se puede deshacer.',
      aceptar: 'Eliminar', peligro: true,
    });
    if (!ok) return;
    this.eliminando.set(true);
    try {
      await firstValueFrom(this.forumService.eliminarTopico(t.topicoId));
      this.avisos.exito('Publicación eliminada.');
      this.router.navigate(['/foro']);
    } catch (e) {
      this.avisos.error(mensajeDeError(e, 'No se pudo eliminar la publicación. Inténtalo de nuevo.'));
      this.eliminando.set(false);
    }
  }

  async borrarComentario(c: Comentario): Promise<void> {
    const id = this.topic()?.topicoId;
    if (!id) return;
    const ok = await this.avisos.confirmar({ titulo: '¿Borrar este comentario?', texto: 'No se podrá recuperar.', aceptar: 'Borrar', peligro: true });
    if (!ok) return;
    try {
      await firstValueFrom(this.forumService.borrarComentario(id, c.comentarioId));
      this.comentarios.update(l => l.filter(x => x.comentarioId !== c.comentarioId));
    } catch (e) {
      this.errorComentario.set(this.mensajeError(e, 'No se pudo borrar el comentario.'));
    }
  }

  formatFechaHora(f: string): string {
    return fechaHoraServidor(f).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }

  private mensajeError(e: unknown, porDefecto: string): string {
    return mensajeDeError(e, porDefecto);
  }

  volver(): void {
    this.router.navigate(['/foro']);
  }

  copiarEnlace(): void {
    const id = this.topic()?.topicoId;
    if (!id) return;
    navigator.clipboard
      .writeText(`${window.location.origin}/foro/${id}`)
      .then(() => this.avisos.exito('Enlace copiado al portapapeles.'))
      .catch(() => this.avisos.error('No se pudo copiar el enlace. Cópialo desde la barra de direcciones.'));
  }

  formatFecha(fecha: string | Date | null | undefined): string {
    return formatearFecha(fecha, { year: 'numeric', month: 'long', day: 'numeric' });
  }

  formatEventDate(fecha: string | Date | null | undefined): string {
    return formatearFecha(fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
}
