import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GRUPOS } from './recursos.data';
import { REDES } from '../../core/data/redes.data';

@Component({
  selector: 'app-recursos',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './recursos.component.html',
  styleUrl: './recursos.component.css'
})
export class RecursosComponent {
  readonly grupos = GRUPOS;
  readonly redes = REDES;

  /** Los enlaces del índice saltan a la sección sin cambiar de ruta. */
  ir(id: string): void {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  }
}
