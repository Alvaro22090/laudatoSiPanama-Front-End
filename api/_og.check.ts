/**
 * Comprobación de api/_og.ts (no se publica: empieza por "_"). Ejecutar desde la raíz del frontend:
 *   npx esbuild api/_og.check.ts --bundle --platform=node --outfile=dist/og-check.cjs --log-level=warning && node dist/og-check.cjs
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { inyectarMeta, metaDeRuta } from './_og';

const html = readFileSync('src/index.html', 'utf8');

const apiFalsa = (async (url: string) => {
  if (url.endsWith('/topicos/1')) {
    return new Response(JSON.stringify({
      topicoTitulo: 'Bienvenidos "a" <casa>', topicoResumen: 'Resumen corto', topicoImagen: '/images/bienvenida.webp',
    }));
  }
  return new Response('{}', { status: 404 });
}) as typeof fetch;

(async () => {
  const foro = await metaDeRuta('/foro/1', apiFalsa);
  assert.equal(foro.titulo, "Bienvenidos \"a\" <casa> · Laudato Si' Panamá");
  assert.equal(foro.imagen, 'https://www.laudatosipanama.org/images/bienvenida.webp');
  assert.equal(foro.url, 'https://www.laudatosipanama.org/foro/1');

  const h = inyectarMeta(html, foro);
  assert.match(h, /<title>Bienvenidos &quot;a&quot; &lt;casa&gt; · Laudato Si' Panamá<\/title>/);
  assert.match(h, /<meta name="description" content="Resumen corto">/);
  assert.match(h, /<meta property="og:image" content="https:\/\/www\.laudatosipanama\.org\/images\/bienvenida\.webp">/);
  assert.match(h, /<link rel="canonical" href="https:\/\/www\.laudatosipanama\.org\/foro\/1">/);
  assert.ok(!h.includes('<casa>'), 'el HTML de la API debe ir escapado');
  assert.ok(!h.includes('og:image:width'), 'las medidas de og-image.jpg no valen para otra imagen');
  assert.ok(inyectarMeta(html, await metaDeRuta('/contacto', apiFalsa)).includes('og:image:width'), 'con la imagen general se conservan');

  const noExiste = await metaDeRuta('/foro/999', apiFalsa);
  assert.equal(noExiste.titulo, "Laudato Si' Panamá");

  const seccion = await metaDeRuta('/recursos/documentos/', apiFalsa);
  assert.equal(seccion.titulo, "Documentos de la Iglesia · Recursos · Laudato Si' Panamá");
  assert.equal(seccion.url, 'https://www.laudatosipanama.org/recursos/documentos');

  const fija = await metaDeRuta('/contacto?x=1', apiFalsa);
  assert.equal(fija.titulo, "Contacto · Laudato Si' Panamá");

  console.log('og: todas las comprobaciones pasan');
})().catch(e => { console.error(e); process.exit(1); });
