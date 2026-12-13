import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DESCRIPCION_SITIO, imagenAbsoluta, recortar, tituloCompleto, urlCanonica } from './seo-paginas';

export { recortar } from './seo-paginas';

/** Título, descripción, vista previa al compartir (Open Graph) y URL canónica de cada página. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  // Sin Router a propósito: TitleStrategy lo usa el propio Router y crearía una dependencia circular.
  aplicar(pagina: string | undefined, descripcion?: string, imagen?: string | null,
          ruta: string = this.doc.location.pathname): void {
    const titulo = tituloCompleto(pagina);
    const desc = recortar(descripcion || DESCRIPCION_SITIO);
    const url = urlCanonica(ruta);

    this.title.setTitle(titulo);
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ property: 'og:title', content: titulo });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: imagenAbsoluta(imagen) });

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.rel = 'canonical';
      this.doc.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}
