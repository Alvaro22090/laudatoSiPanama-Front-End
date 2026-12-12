import { mensajeDeError } from '../../../core/utils/errores';
import { Title } from '@angular/platform-browser';
import {
  AfterViewInit, Component, DestroyRef, ElementRef,
  inject, OnInit, ViewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Quill from 'quill';

import { AuthService }  from '../../../core/services/auth.service';
import { ROLES } from '../../../core/interfaces/user.interface';
import { ForumService } from '../../../core/services/forum.service';
import { TopicData, Topicos } from '../../../core/interfaces/forum.interface';

/** La hora de fin exige la de inicio y debe ser posterior. */
function horarioValido(g: AbstractControl): ValidationErrors | null {
  const inicio = g.get('topicoHoraInicio')?.value, fin = g.get('topicoHoraFin')?.value;
  return fin && (!inicio || fin <= inicio) ? { horario: true } : null;
}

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

  // min para la fecha del evento: el día local, no el de UTC (que en Panamá ya es mañana a partir de las 19:00)
  readonly today = new Date().toLocaleDateString('en-CA');
  readonly creationDate = new Date();

  private quill!: Quill;

  ngOnInit(): void {
    this.form = this.fb.group({
      topicoTitulo:     ['', [Validators.required, Validators.minLength(5)]],
      topicoCategoria:  ['Anuncio', Validators.required],
      topicoFechaEvento: [''],
      topicoCupo:       [null, [Validators.min(1), Validators.max(100000)]],
      topicoHoraInicio: [''],
      topicoHoraFin:    [''],
      topicoLugar:      ['', Validators.maxLength(200)],
      topicoContenido:  ['', [Validators.required, Validators.minLength(20)]],
      // Al editar, la portada actual se conserva si no se elige otra.
      topicoImagen:     [null, this.editarId ? [] : Validators.required],
    }, { validators: horarioValido });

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
        toolbar: [
          ['bold', 'italic', 'underline'],
          [{ header: [2, 3, false] }],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['blockquote', 'link'],
          ['clean'],
        ],
      },
      placeholder: 'Escribe aquí los detalles del anuncio, noticia o evento…',
    });
    if (this.contenidoPendiente) this.ponerContenido(this.contenidoPendiente);

    this.quill.on('text-change', () => {
      const html = this.quill.root.innerHTML;
      // Considera vacío si Quill sólo tiene el párrafo por defecto
      const value = html === '<p><br></p>' ? '' : html;
      this.form.patchValue({ topicoContenido: value });
      this.form.get('topicoContenido')?.markAsDirty();
    });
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
          topicoHoraInicio:  t.topicoHoraInicio?.slice(0, 5) ?? '',
          topicoHoraFin:     t.topicoHoraFin?.slice(0, 5) ?? '',
          topicoLugar:       t.topicoLugar ?? '',
          topicoContenido:   t.topicoContenido,
        });
        this.mainImagePreview = t.topicoImagen || null;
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

  submit(): void {
    if (this.form.invalid || !this.userId || !this.token) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.submitError  = '';

    const v = this.form.value;
    const esEvento = !!v.topicoFechaEvento;
    const evento = {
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
        topicoCupo:        esEvento ? Number(v.topicoCupo) || 0 : null,
        topicoResumen:     this.resumen(v.topicoContenido),
        topicoContenido:   v.topicoContenido,
        topicoImagen:      this.selectedImage,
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
      // El cupo solo tiene sentido en eventos
      topicoCupo:       v.topicoFechaEvento && v.topicoCupo ? Number(v.topicoCupo) : null,
      topicoResumen:    this.resumen(v.topicoContenido),
      topicoImagen:     this.selectedImage,
      topicoContenido:  v.topicoContenido,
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

  private stripHtml(html: string): string {
    const d = document.createElement('div');
    d.innerHTML = html;
    return d.textContent ?? d.innerText ?? '';
  }

  // Helpers para el template
  ctrl(name: string) { return this.form.get(name)!; }
  invalid(name: string) {
    const c = this.ctrl(name);
    return c.invalid && (c.dirty || c.touched);
  }
}
