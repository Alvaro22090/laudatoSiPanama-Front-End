import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { INSTAGRAM_URL } from '../../../core/data/redes.data';

export interface PublicacionInstagram { id: string; imagen: string; enlace: string; texto: string; fecha: string; video: boolean; }

/** Últimas publicaciones de Instagram; si no hay (sin configurar o sin conexión), solo la invitación a seguir la cuenta. */
@Component({
  selector: 'app-instagram-feed',
  standalone: true,
  templateUrl: './instagram-feed.component.html',
  styleUrl: './instagram-feed.component.css'
})
export class InstagramFeedComponent {
  readonly perfil = INSTAGRAM_URL;
  readonly publicaciones = toSignal(
    inject(HttpClient).get<PublicacionInstagram[]>(`${environment.apiUrl}/instagram`)
      .pipe(catchError(() => of([] as PublicacionInstagram[]))),
    { initialValue: null });

  /** Texto alternativo: el pie de foto, o uno genérico si no tiene. */
  alt(p: PublicacionInstagram): string {
    return p.texto ? p.texto.slice(0, 120) : (p.video ? 'Video' : 'Foto') + " de Laudato Si' Panamá en Instagram";
  }
}
