import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from "./shared/components/navbar/navbar.component";
import { FooterComponent } from './shared/components/footer/footer.component';
import { AvisosComponent } from './shared/components/avisos/avisos.component';
import { ViewportScroller } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent, AvisosComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent{
  title = 'laudatoSiPanama-Front-End';

  constructor() {
    // Los anclajes (#pilares, #circulos…) no deben quedar bajo el navbar fijo.
    // El router ignora scroll-margin, así que se le da la altura del navbar.
    inject(ViewportScroller).setOffset(() =>
      [0, (document.querySelector('nav.navbar')?.getBoundingClientRect().height ?? 0) + 16]);
  }
}
