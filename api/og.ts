/**
 * Función de Vercel solo para robots (redes sociales y buscadores). vercel.json envía aquí
 * las páginas cuando el user-agent es de un robot; los visitantes reciben el index.html estático.
 */
import { inyectarMeta, metaDeRuta } from './_og';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const ruta = url.searchParams.get('ruta') || '/';
  const html = await (await fetch(new URL('/index.html', url.origin))).text();

  let cuerpo = html;
  try {
    cuerpo = inyectarMeta(html, await metaDeRuta(ruta));
  } catch {
    // Si la API falla, el robot recibe la vista previa general: mejor que un error.
  }
  return new Response(cuerpo, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400',
    },
  });
}
