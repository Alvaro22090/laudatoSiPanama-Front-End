/**
 * Código fuente de api/og.js (función de Vercel solo para robots de redes sociales).
 * api/og.js es GENERADO: tras cambiar este archivo, _og.ts o src/app/core/routing/seo-paginas.ts, ejecuta
 *   npm run og:build
 * Se empaqueta en un solo archivo CommonJS porque Vercel no ejecutó la versión TypeScript
 * (FUNCTION_INVOCATION_FAILED, dic. 2026).
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { inyectarMeta, metaDeRuta } from './_og';
import { DESCRIPCION_SITIO, IMAGEN_SITIO, SITIO, URL_SITIO } from '../src/app/core/routing/seo-paginas';

/** Si no se puede leer index.html, al robot le basta con las etiquetas generales. */
const HTML_MINIMO = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${SITIO}</title>
<meta name="description" content="${DESCRIPCION_SITIO}">
<meta property="og:title" content="${SITIO}"><meta property="og:description" content="${DESCRIPCION_SITIO}">
<meta property="og:image" content="${IMAGEN_SITIO}"><meta property="og:url" content="${URL_SITIO}/">
</head><body></body></html>`;

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  let cuerpo = HTML_MINIMO;
  try {
    const consulta = new URL(req.url ?? '/', URL_SITIO).searchParams;
    const ruta = consulta.get('ruta') || '/';
    const r = await fetch(`${URL_SITIO}/index.html`, { signal: AbortSignal.timeout(3000) });
    const html = r.ok ? await r.text() : HTML_MINIMO;
    cuerpo = html;
    cuerpo = inyectarMeta(html, await metaDeRuta(ruta));
  } catch (e) {
    console.error('og:', e); // queda en los registros de Vercel; el robot recibe la vista previa general
  }
  res.statusCode = 200;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400');
  res.end(cuerpo);
}
