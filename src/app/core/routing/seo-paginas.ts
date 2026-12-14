/**
 * Datos de SEO sin dependencias de Angular: los usan las rutas (app.routes.ts), SeoService
 * y la función de Vercel api/og.ts, que entrega estas etiquetas a los robots de redes sociales.
 */
export const SITIO = "Laudato Si' Panamá";
// shortcut: dominio fijo; si el sitio cambia de dominio, cámbialo aquí (y en index.html).
export const URL_SITIO = 'https://www.laudatosipanama.org';
export const IMAGEN_SITIO = `${URL_SITIO}/og-image.jpg`;
export const DESCRIPCION_SITIO =
  "Laudato Si' Panamá: comunidad que impulsa el cuidado de la Casa Común en las parroquias de Panamá. Eventos, formación y foro de la comunidad.";

export interface PaginaSeo { titulo: string; descripcion: string; }

/** Páginas públicas fijas, por ruta. Las rutas dinámicas (/foro/:id, /recursos/:seccion) se resuelven aparte. */
export const PAGINAS: Record<string, PaginaSeo> = {
  '/': { titulo: 'Inicio', descripcion: DESCRIPCION_SITIO },
  '/quienes-somos': { titulo: 'Quiénes somos',
    descripcion: "Conoce Laudato Si' Panamá: nuestro origen, la encíclica Laudato Si' del papa Francisco, nuestra misión y los valores que guían el cuidado de la Casa Común." },
  '/recursos': { titulo: 'Recursos',
    descripcion: "Documentos de la Iglesia, formación sobre la encíclica Laudato Si', radio, pódcast, video y comunicados de Laudato Si' Panamá." },
  '/contacto': { titulo: 'Contacto',
    descripcion: "Escríbenos: dudas, propuestas o cómo sumarte a Laudato Si' Panamá en tu parroquia." },
  '/foro': { titulo: 'Foro',
    descripcion: "Anuncios, actividades y eventos de Laudato Si' Panamá. Infórmate, comenta e inscríbete en las próximas actividades." },
  '/registro': { titulo: 'Registro',
    descripcion: "Crea tu cuenta en Laudato Si' Panamá para comentar en el foro e inscribirte en actividades." },
  '/politica-privacidad': { titulo: 'Política de Privacidad',
    descripcion: "Cómo Laudato Si' Panamá recoge, usa y protege tus datos personales." },
  '/terminos-condiciones': { titulo: 'Términos y Condiciones',
    descripcion: "Condiciones de uso del sitio y del foro de Laudato Si' Panamá." },
};

/** "Página · Laudato Si' Panamá", o solo el nombre del sitio. */
export function tituloCompleto(pagina?: string): string {
  return pagina ? `${pagina} · ${SITIO}` : SITIO;
}

/** Google muestra unos 160 caracteres; cortamos en un espacio para no partir palabras. */
export function recortar(texto: string, max = 160): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.lastIndexOf(' ', max - 1);
  return limpio.slice(0, corte > 0 ? corte : max - 1) + '…';
}

/** URL canónica de una ruta (sin consulta ni barra final). */
export function urlCanonica(ruta: string): string {
  return URL_SITIO + (ruta.split(/[?#]/)[0].replace(/\/$/, '') || '/');
}

/** Las redes sociales exigen URL absoluta; las imágenes propias del sitio llegan como '/images/...'. */
export function imagenAbsoluta(imagen?: string | null): string {
  return imagen ? new URL(imagen, URL_SITIO).href : IMAGEN_SITIO;
}

/** Campos de una publicación que necesita el JSON-LD de evento (subconjunto de Topicos). */
export interface DatosEvento {
  topicoId: number; topicoTitulo: string; topicoResumen?: string | null; topicoImagen?: string | null;
  topicoFechaEvento?: string | null; topicoHoraInicio?: string | null; topicoHoraFin?: string | null;
  topicoLugar?: string | null;
}

/** "AAAA-MM-DD" + "HH:mm[:ss]" → fecha ISO con la zona de Panamá (UTC-5, sin horario de verano). */
function fechaIso(fecha: string, hora?: string | null): string {
  return hora ? `${fecha}T${hora.slice(0, 5)}:00-05:00` : fecha;
}

/**
 * Datos estructurados schema.org/Event para que Google pueda mostrar el evento con fecha y lugar.
 * null si la publicación no es un evento. Sin "offers": no sabemos si todos los eventos son gratuitos.
 */
export function eventoJsonLd(t: DatosEvento): Record<string, unknown> | null {
  if (!t.topicoFechaEvento || !/^\d{4}-\d{2}-\d{2}$/.test(t.topicoFechaEvento)) return null;
  const evento: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: t.topicoTitulo,
    startDate: fechaIso(t.topicoFechaEvento, t.topicoHoraInicio),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: urlCanonica(`/foro/${t.topicoId}`),
    image: [imagenAbsoluta(t.topicoImagen)],
    organizer: { '@type': 'Organization', name: SITIO, url: URL_SITIO },
  };
  if (t.topicoHoraFin) evento['endDate'] = fechaIso(t.topicoFechaEvento, t.topicoHoraFin);
  if (t.topicoResumen) evento['description'] = recortar(t.topicoResumen, 300);
  if (t.topicoLugar) {
    evento['location'] = {
      '@type': 'Place', name: t.topicoLugar,
      address: { '@type': 'PostalAddress', streetAddress: t.topicoLugar, addressCountry: 'PA' },
    };
  }
  return evento;
}
