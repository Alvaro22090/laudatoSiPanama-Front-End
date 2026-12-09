import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Pone "Página · Laudato Si' Panamá" en la pestaña del navegador y en los buscadores. */
@Injectable({ providedIn: 'root' })
export class TituloSitioStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly sitio = "Laudato Si' Panamá";

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pagina = this.buildTitle(snapshot);
    this.title.setTitle(pagina ? `${pagina} · ${this.sitio}` : this.sitio);
  }
}
