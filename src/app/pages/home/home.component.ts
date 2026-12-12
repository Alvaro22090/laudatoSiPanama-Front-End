import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CarruselComponent } from '../../shared/components/carrusel/carrusel.component';
import { InstagramFeedComponent } from '../../shared/components/instagram-feed/instagram-feed.component';
import { ForumService } from '../../core/services/forum.service';
import { AuthService } from '../../core/services/auth.service';
import { Topicos } from '../../core/interfaces/forum.interface';
import { formatearFecha, formatearHora } from '../../core/utils/fechas';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CarruselComponent, InstagramFeedComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly forumService = inject(ForumService);
  private readonly authService  = inject(AuthService);

  /** Si la API falla, la sección simplemente no aparece. */
  readonly proximos = toSignal(
    this.forumService.getProximosEventos().pipe(catchError(() => of([] as Topicos[]))),
    { initialValue: [] as Topicos[] });

  readonly sesionIniciada = toSignal(this.authService.currentUser$.pipe(map(u => !!u)), { initialValue: false });

  dia(f: string | null | undefined): string {
    return formatearFecha(f, { day: 'numeric' });
  }

  mes(f: string | null | undefined): string {
    return formatearFecha(f, { month: 'short' }).replace('.', '');
  }

  /** "9:00 a. m. · Parroquia San José" */
  cuando(e: Topicos): string {
    return [formatearHora(e.topicoHoraInicio), e.topicoLugar].filter(Boolean).join(' · ');
  }
}
