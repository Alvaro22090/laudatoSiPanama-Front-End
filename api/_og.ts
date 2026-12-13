/**
 * Lógica de api/og.ts, separada para poder probarla (los archivos con "_" en api/ no se publican como funciones).
 * Los robots de redes sociales no ejecutan JavaScript: les damos el index.html con las etiquetas
 * de la página ya puestas. El cuerpo es el mismo, así que si un navegador llega aquí, funciona igual.
 */
import {
  DESCRIPCION_SITIO, IMAGEN_SITIO, PAGINAS, imagenAbsoluta, recortar, tituloCompleto, urlCanonica,
} from '../src/app/core/routing/seo-paginas';
import { SECCIONES } from '../src/app/pages/recursos/recursos.data';

export interface MetaPagina { titulo: string; descripcion: string; imagen: string; url: string; }

export const API = 'https://api.laudatosipanama.org';

/** Título, descripción e imagen de una ruta. Solo /foro/:id consulta la API. */
export async function metaDeRuta(ruta: string, f: typeof fetch = fetch): Promise<MetaPagina> {
  const limpia = ruta.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  let pagina: string | undefined;
  let descripcion = DESCRIPCION_SITIO;
  let imagen: string | null = null;

  const fija = PAGINAS[limpia];
  const foro = limpia.match(/^\/foro\/(\d+)$/);
  const seccion = limpia.match(/^\/recursos\/([\w-]+)$/);

  if (fija) {
    pagina = limpia === '/' ? undefined : fija.titulo;
    descripcion = fija.descripcion;
  } else if (foro) {
    const r = await f(`${API}/topicos/${foro[1]}`, { signal: AbortSignal.timeout(3000) });
    if (r.ok) {
      const t = await r.json() as { topicoTitulo?: string; topicoResumen?: string; topicoImagen?: string | null };
      pagina = t.topicoTitulo || undefined;
      descripcion = t.topicoResumen || descripcion;
      imagen = t.topicoImagen ?? null;
    }
  } else if (seccion) {
    const s = SECCIONES.find(x => x.id === seccion[1]);
    if (s) {
      pagina = `${s.titulo} · Recursos`;
      descripcion = `${s.descripcion} Recursos de Laudato Si' Panamá.`;
    }
  }

  return {
    titulo: tituloCompleto(pagina),
    descripcion: recortar(descripcion),
    imagen: imagenAbsoluta(imagen),
    url: urlCanonica(limpia),
  };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Sustituye título, descripción y Open Graph del index.html, y añade og:url y canonical. */
export function inyectarMeta(html: string, m: MetaPagina): string {
  const meta = (attr: string, valor: string) => (h: string) =>
    h.replace(new RegExp(`(<meta ${attr} content=")[^"]*(")`), `$1${esc(valor)}$2`);
  let h = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.titulo)}</title>`);
  for (const paso of [
    meta('name="description"', m.descripcion),
    meta('property="og:title"', m.titulo),
    meta('property="og:description"', m.descripcion),
    meta('property="og:image"', m.imagen),
  ]) h = paso(h);
  // Las medidas y el texto alternativo de index.html son de og-image.jpg; con otra imagen ya no valen.
  if (m.imagen !== IMAGEN_SITIO) h = h.replace(/\s*<meta property="og:image:(width|height|alt)"[^>]*>/g, '');
  return h.replace('</head>',
    `  <meta property="og:url" content="${esc(m.url)}">\n  <link rel="canonical" href="${esc(m.url)}">\n</head>`);
}
