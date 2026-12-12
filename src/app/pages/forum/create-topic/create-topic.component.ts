import { mensajeDeError } from '../../../core/utils/errores';
import { Title } from '@angular/platform-browser';
import {
  AfterViewInit, Component, DestroyRef, ElementRef,
  inject, OnInit, signal, ViewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Quill from 'quill';
import { firstValueFrom } from 'rxjs';
import { AvisosService } from '../../../core/services/avisos.service';

const Delta = Quill.import('delta') as any;
const TIPOS_IMAGEN = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_ANEXOS = 10;

import { AuthService }  from '../../../core/services/auth.service';
import { ROLES } from '../../../core/interfaces/user.interface';
import { ForumService } from '../../../core/services/forum.service';
import { Anexo, TopicData, Topicos } from '../../../core/interfaces/forum.interface';

/** La hora de fin exige la de inicio y debe ser posterior. */
function horarioValido(g: AbstractControl): ValidationErrors | null {
  const inicio = g.get('topicoHoraInicio')?.value, fin = g.get('topicoHoraFin')?.value;
  return fin && (!inicio || fin <= inicio) ? { horario: true } : null;
}

/** Con «cupo limitado» hace falta el número de plazas. */
function cupoSegunModo(g: AbstractControl): ValidationErrors | null {
  return g.get('topicoFechaEvento')?.value && g.get('modoInscripcion')?.value === 'limitado' && !g.get('topicoCupo')?.value
    ? { cupoRequerido: true } : null;
}

/** limitado = con inscripción y cupo; abierto = con inscripción sin límite; sin = no se inscribe nadie. */
export type ModoInscripcion = 'limitado' | 'abierto' | 'sin';

@Component({
  selector: 'app-create-topic',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-topic.component.html',
  styleUrl: './create-topic.component.css',
})
export class CreateTopicComponent implements OnInit, AfterViewInit {
  @ViewChild('quillContainer') quillContainer!: ElementRef<HTMLDivElement>;

  private destroyRef   = inject(DestroyRef);
  private fb           = inject(FormBuilder);
  readonly router      = inject(Router);
  readonly authService = inject(AuthService);
  private forumService = inject(ForumService);
  private titulo       = inject(Title);

  /** ?editar=ID: el mismo formulario sirve para editar una publicación existente. */
  readonly editarId = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('editar')) || null;
  cargandoEdicion = false;
  private contenidoPendiente: string | null = null;

  form!: FormGroup;
  userId?: string;
  token?: string;

  mainImagePreview: string | null = null;
  selectedImage: File | null = null;

  isSubmitting = false;
  submitError  = '';
  readonly palabras = signal(0);
  readonly anexos = signal<Anexo[]>([]);
  readonly subiendoAnexos = signal<string[]>([]);
  readonly arrastrando = signal(false);
  readonly aceptaAnexos = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.txt,.csv,.jpg,.jpeg,.png,.webp,.gif';
  readonly subiendoImagen = signal(false);
  private avisos = inject(AvisosService);

  // min para la fecha del evento: el día local, no el de UTC (que en Panamá ya es mañana a partir de las 19:00)
  readonly today = new Date().toLocaleDateString('en-CA');
  readonly creationDate = new Date();

  private quill!: Quill;

  ngOnInit(): void {
    this.form = this.fb.group({
      topicoTitulo:     ['', [Validators.required, Validators.minLength(5)]],
      topicoCategoria:  ['Anuncio', Validators.required],
      topicoFechaEvento: [''],
      modoInscripcion:  ['abierto' as ModoInscripcion],
      topicoCupo:       [null, [Validators.min(1), Validators.max(100000)]],
      topicoHoraInicio: [''],
      topicoHoraFin:    [''],
      topicoLugar:      ['', Validators.maxLength(200)],
      topicoContenido:  ['', [Validators.required, Validators.minLength(20)]],
      // Al editar, la portada actual se conserva si no se elige otra.
      topicoImagen:     [null, this.editarId ? [] : Validators.required],
    }, { validators: [horarioValido, cupoSegunModo] });

    if (this.editarId) {
      this.titulo.setTitle("Editar publicación · Laudato Si' Panamá");
      this.cargarParaEditar(this.editarId);
    }

    this.authService.currentUser$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(user => {
      this.userId = user?.user;
      this.token  = user?.jwTtoken;
    });
  }

  ngAfterViewInit(): void {
    if (!this.quillContainer) return;

    this.quill = new Quill(this.quillContainer.nativeElement, {
      theme: 'snow',
      modules: {
        toolbar: {
          container: [
            [{ header: [2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ list: 'ordered' }, { list: 'bullet' }, { align: [] }],
            ['blockquote', 'link', 'image'],
            ['clean'],
          ],
          handlers: { image: () => this.elegirImagenContenido() },
        },
        // Imágenes pegadas o arrastradas: se suben a Cloudinary en lugar de guardarse en base64 dentro del texto.
        uploader: {
          mimetypes: TIPOS_IMAGEN,
          handler: (rango: { index: number }, archivos: File[]) => this.subirImagenesContenido(archivos, rango.index),
        },
      },
      placeholder: 'Escribe aquí los detalles del anuncio, noticia o evento. Puedes pegar o arrastrar imágenes.',
    });
    this.ponerAyudasBarra();
    // Imágenes en base64 pegadas desde Word u otras webs: se descartan (no caben en el texto guardado).
    this.quill.clipboard.addMatcher('IMG', (nodo, delta) =>
      (nodo as HTMLImageElement).src?.startsWith('data:') ? new Delta() : delta);
    if (this.contenidoPendiente) this.ponerContenido(this.contenidoPendiente);

    this.quill.on('text-change', () => {
      const palabras = this.quill.getText().trim().split(/\s+/).filter(Boolean).length;
      this.palabras.set(palabras);
      const html = this.quill.root.innerHTML;
      // Considera vacío si Quill sólo tiene el párrafo por defecto
      const value = html === '<p><br></p>' ? '' : html;
      this.form.patchValue({ topicoContenido: value });
      this.form.get('topicoContenido')?.markAsDirty();
    });
  }

  /** Textos de ayuda en español al pasar el ratón (y para lectores de pantalla). */
  private ponerAyudasBarra(): void {
    const ayudas: Record<string, string> = {
      'ql-bold': 'Negrita (Ctrl+B)', 'ql-italic': 'Cursiva (Ctrl+I)', 'ql-underline': 'Subrayado (Ctrl+U)',
      'ql-strike': 'Tachado', 'ql-blockquote': 'Cita', 'ql-link': 'Insertar enlace',
      'ql-image': 'Insertar imagen', 'ql-clean': 'Quitar formato',
    };
    const barra = this.quillContainer.nativeElement.previousElementSibling as HTMLElement | null;
    barra?.setAttribute('aria-label', 'Formato del texto');
    barra?.querySelectorAll<HTMLElement>('button, .ql-picker-label').forEach(b => {
      const clase = [...b.classList].find(c => ayudas[c]);
      let ayuda = clase ? ayudas[clase] : '';
      if (b.classList.contains('ql-list')) ayuda = b.getAttribute('value') === 'ordered' ? 'Lista numerada' : 'Lista con viñetas';
      if (b.closest('.ql-header')) ayuda = 'Tipo de texto: normal, título o subtítulo';
      if (b.closest('.ql-align')) ayuda = 'Alineación';
      if (ayuda) { b.title = ayuda; b.setAttribute('aria-label', ayuda); }
    });
  }

  private elegirImagenContenido(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = TIPOS_IMAGEN.join(',');
    input.onchange = () => {
      const archivo = input.files?.[0];
      const indice = this.quill.getSelection(true)?.index ?? this.quill.getLength();
      if (archivo) this.subirImagenesContenido([archivo], indice);
    };
    input.click();
  }

  private async subirImagenesContenido(archivos: File[], indice: number): Promise<void> {
    for (const archivo of archivos) {
      if (archivo.size > MAX_BYTES) {
        this.avisos.error(`«${archivo.name}» pesa más de 10 MB. Elige una imagen más pequeña.`);
        continue;
      }
      this.subiendoImagen.set(true);
      try {
        const { imageUrl } = await firstValueFrom(this.forumService.uploadContentImage(archivo));
        this.quill.insertEmbed(indice, 'image', imageUrl, 'user');
        this.quill.setSelection(++indice, 0, 'user');
      } catch (e) {
        this.avisos.error(mensajeDeError(e, 'No se pudo subir la imagen. Inténtalo de nuevo.'));
      } finally {
        this.subiendoImagen.set(false);
      }
    }
  }

  private cargarParaEditar(id: number): void {
    this.cargandoEdicion = true;
    this.forumService.getTopicoPorId(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: t => {
        // Solo el autor o un administrador editan; el servidor también lo comprueba.
        const u = this.authService.getCurrentUser();
        if (!u || (u.role !== ROLES.ADMIN && u.user.toLowerCase() !== t.topicoAutor.toLowerCase())) {
          this.router.navigate(['/foro', t.topicoId]);
          return;
        }
        this.form.patchValue({
          topicoTitulo:      t.topicoTitulo,
          topicoCategoria:   t.topicoCategoria ?? 'Anuncio',
          topicoFechaEvento: t.topicoFechaEvento ?? '',
          topicoCupo:        t.topicoCupo ?? null,
          modoInscripcion:   t.topicoConInscripcion === false ? 'sin' : t.topicoCupo ? 'limitado' : 'abierto',
          topicoHoraInicio:  t.topicoHoraInicio?.slice(0, 5) ?? '',
          topicoHoraFin:     t.topicoHoraFin?.slice(0, 5) ?? '',
          topicoLugar:       t.topicoLugar ?? '',
          topicoContenido:   t.topicoContenido,
        });
        this.mainImagePreview = t.topicoImagen || null;
        this.anexos.set(t.topicoAnexos ?? []);
        if (this.quill) this.ponerContenido(t.topicoContenido); else this.contenidoPendiente = t.topicoContenido;
        this.cargandoEdicion = false;
      },
      error: () => {
        this.submitError = 'No se pudo cargar la publicación.';
        this.cargandoEdicion = false;
      },
    });
  }

  private ponerContenido(html: string): void {
    this.quill.clipboard.dangerouslyPasteHTML(html);
    this.contenidoPendiente = null;
  }

  onImageSelected(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedImage = file;
    this.form.patchValue({ topicoImagen: file });

    const reader = new FileReader();
    reader.onload = () => { this.mainImagePreview = reader.result as string; };
    reader.readAsDataURL(file);
  }

  onAnexosElegidos(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.subirAnexos([...(input.files ?? [])]);
    input.value = '';
  }

  onSoltarAnexos(e: DragEvent): void {
    e.preventDefault();
    this.arrastrando.set(false);
    this.subirAnexos([...(e.dataTransfer?.files ?? [])]);
  }

  private async subirAnexos(archivos: File[]): Promise<void> {
    for (const archivo of archivos) {
      if (this.anexos().length + this.subiendoAnexos().length >= MAX_ANEXOS) {
        this.avisos.error(`Puedes adjuntar como máximo ${MAX_ANEXOS} archivos.`);
        return;
      }
      if (archivo.size > MAX_BYTES) {
        this.avisos.error(`«${archivo.name}» pesa más de 10 MB.`);
        continue;
      }
      this.subiendoAnexos.update(l => [...l, archivo.name]);
      try {
        const anexo = await firstValueFrom(this.forumService.subirAnexo(archivo));
        this.anexos.update(l => [...l, anexo]);
      } catch (err) {
        this.avisos.error(mensajeDeError(err, `No se pudo adjuntar «${archivo.name}». Inténtalo de nuevo.`));
      } finally {
        this.subiendoAnexos.update(l => { const i = l.indexOf(archivo.name); return l.filter((_, j) => j !== i); });
      }
    }
  }

  quitarAnexo(indice: number): void {
    this.anexos.update(l => l.filter((_, i) => i !== indice));
  }

  tamano(bytes: number): string {
    return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  icono(a: Anexo): string {
    if (a.tipo === 'image') return 'fas fa-file-image';
    const ext = a.nombre.split('.').pop()?.toLowerCase() ?? '';
    if (ext === 'pdf') return 'fas fa-file-pdf';
    if (['doc', 'docx', 'odt'].includes(ext)) return 'fas fa-file-word';
    if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'fas fa-file-excel';
    if (['ppt', 'pptx', 'odp'].includes(ext)) return 'fas fa-file-powerpoint';
    return 'fas fa-file-alt';
  }

  submit(): void {
    if (this.subiendoAnexos().length || this.subiendoImagen()) {
      this.avisos.info('Espera a que terminen de subirse los archivos.');
      return;
    }
    if (this.form.invalid || !this.userId || !this.token) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitError  = '';

    const v = this.form.value;
    const esEvento = !!v.topicoFechaEvento;
    const modo: ModoInscripcion = v.modoInscripcion;
    const cupo = esEvento && modo === 'limitado' ? Number(v.topicoCupo) : null;
    const evento = {
      topicoConInscripcion: !esEvento || modo !== 'sin',
      topicoHoraInicio: esEvento && v.topicoHoraInicio ? v.topicoHoraInicio : null,
      topicoHoraFin:    esEvento && v.topicoHoraFin ? v.topicoHoraFin : null,
      topicoLugar:      esEvento && v.topicoLugar?.trim() ? v.topicoLugar.trim() : null,
    };

    if (this.editarId) {
      this.forumService.actualizarTopico(this.editarId, {
        topicoTitulo:      v.topicoTitulo,
        topicoCategoria:   v.topicoCategoria,
        topicoFechaEvento: v.topicoFechaEvento || null,
        // 0 quita el límite de plazas
        topicoCupo:        esEvento ? cupo ?? 0 : null,
        topicoResumen:     this.resumen(v.topicoContenido),
        topicoContenido:   v.topicoContenido,
        topicoImagen:      this.selectedImage,
        topicoAnexos:      this.anexos(),
        ...evento,
      }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => this.router.navigate(['/foro', this.editarId]),
        error: e => {
          this.submitError  = mensajeDeError(e, 'No se pudieron guardar los cambios. Intenta de nuevo.');
          this.isSubmitting = false;
        },
      });
      return;
    }

    const topicData: TopicData = {
      topicoAutor:      this.userId,
      topicoTitulo:     v.topicoTitulo,
      topicoCategoria:  v.topicoCategoria,
      topicoFechaEvento: v.topicoFechaEvento || null,
      // El cupo solo tiene sentido en eventos con cupo limitado
      topicoCupo:       cupo,
      topicoResumen:    this.resumen(v.topicoContenido),
      topicoImagen:     this.selectedImage,
      topicoContenido:  v.topicoContenido,
      topicoAnexos:     this.anexos(),
      ...evento,
    };

    this.forumService.submitTopico(topicData).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: () => this.router.navigate(['/foro']),
      error: e => {
        this.submitError  = mensajeDeError(e, 'Hubo un error al publicar. Intenta de nuevo.');
        this.isSubmitting = false;
      }
    });
  }

  /** Primeros 150 caracteres del texto; «…» solo si se recortó. */
  private resumen(html: string): string {
    const texto = this.stripHtml(html).trim();
    return texto.length > 150 ? texto.substring(0, 150).trimEnd() + '…' : texto;
  }

  /** Texto plano; los párrafos, títulos y elementos de lista quedan separados por un espacio. */
  private stripHtml(html: string): string {
    const d = document.createElement('div');
    d.innerHTML = html.replace(/<\/(p|h[1-6]|li|blockquote|pre|div)>|<br\s*\/?>/gi, '$& ');
    return (d.textContent ?? '').replace(/\s+/g, ' ');
  }

  // Helpers para el template
  ctrl(name: string) { return this.form.get(name)!; }
  invalid(name: string) {
    const c = this.ctrl(name);
    return c.invalid && (c.dirty || c.touched);
  }
}
