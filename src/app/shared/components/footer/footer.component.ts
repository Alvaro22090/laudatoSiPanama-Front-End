import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { REDES } from '../../../core/data/redes.data';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  readonly redes = REDES;
    currentYear = new Date().getFullYear();
}