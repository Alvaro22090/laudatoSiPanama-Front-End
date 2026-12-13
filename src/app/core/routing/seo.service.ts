import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

const SITIO = "Laudato Si' Panamá";
// shortcut: dominio fijo; si el sitio cambia de dominio, cámbialo aquí (y en index.html).
const URL_SITIO = 'https://www.laudatosipanama.org';
const IMAGEN = `${URL_SITIO}/og-image.jpg`;
export const DESCRIPCION_SITIO =
  "Laudato Si' Panamá: comunidad que impulsa el cuidado de la Casa Común en las parroquias de Panamá. Eventos, formación y foro de la comunidad.";

/** Título, descripción, vista previa al compartir (Open Graph) y URL canónica de cada página. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  // Sin Router a propósito: TitleStrategy lo usa el propio Router y crearía una dependencia circular.
  aplicar(pagina: string | undefined, descripcion?: string, imagen?: string | null,
          ruta: string = this.doc.location.pathname): void {
    const titulo = pagina ? `${pagina} · ${SITIO}` : SITIO;
    const desc = recortar(descripcion || DESCRIPCION_SITIO);
    const url = URL_SITIO + (ruta.split(/[?#]/)[0].replace(/\/$/, '') || '/');

    this.title.setTitle(titulo);
    this.meta.updateTag({ name: 'description', content: desc });
    this.meta.updateTag({ property: 'og:title', content: titulo });
    this.meta.updateTag({ property: 'og:description', content: desc });
    this.meta.updateTag({ property: 'og:url', content: url });
    // Las redes sociales exigen URL absoluta; las imágenes propias del sitio llegan como '/images/...'.
    this.meta.updateTag({ property: 'og:image', content: imagen ? new URL(imagen, URL_SITIO).href : IMAGEN });

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.rel = 'canonical';
      this.doc.head.appendChild(canonical);
    }
    canonical.href = url;
  }
}

/** Google muestra unos 160 caracteres; cortamos en un espacio para no partir palabras. */
export function recortar(texto: string, max = 160): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.lastIndexOf(' ', max - 1);
  return limpio.slice(0, corte > 0 ? corte : max - 1) + '…';
}
