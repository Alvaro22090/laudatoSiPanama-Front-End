import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SeoService } from './seo.service';

/**
 * Pone "Página · Laudato Si' Panamá" en la pestaña y en los buscadores, y la descripción
 * de la ruta (data.descripcion). Las páginas con datos propios (una publicación, una
 * sección de Recursos) la sobrescriben después con SeoService.
 */
@Injectable({ providedIn: 'root' })
export class TituloSitioStrategy extends TitleStrategy {
  private readonly seo = inject(SeoService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    let ruta: ActivatedRouteSnapshot = snapshot.root;
    while (ruta.firstChild) ruta = ruta.firstChild;
    this.seo.aplicar(this.buildTitle(snapshot), ruta.data['descripcion'], null, snapshot.url);
  }
}
