/** Los recursos viven en la base de datos (los gestiona el administrador); aquí solo las secciones, que son fijas. */
export interface Recurso {
  id: number; seccion: string; titulo: string; detalle: string | null; url: string | null;
  archivoNombre: string | null; archivoTipo: 'image' | 'raw' | null; archivoTamano: number | null;
  icono: string | null; orden: number;
}
export interface DatosRecurso {
  seccion: string; titulo: string; detalle: string | null; url: string | null;
  archivo: import('../../core/interfaces/forum.interface').Anexo | null; icono: string | null; orden: number | null;
}
export interface Seccion { id: string; etiqueta: string; titulo: string; descripcion: string; }

/** En la página principal cada sección muestra como mucho estos; el resto, en «Ver todos». */
export const LIMITE_POR_SECCION = 6;

export const SECCIONES: Seccion[] = [
  { id: 'documentos', etiqueta: 'Para leer', titulo: 'Documentos de la Iglesia',
    descripcion: 'Los textos que inspiran al movimiento, en su versión oficial.' },
  { id: 'formacion', etiqueta: 'Para aprender', titulo: 'Conociendo la encíclica',
    descripcion: 'Módulos de formación preparados por el movimiento para estudiar Laudato Si\' paso a paso.' },
  { id: 'escuchar', etiqueta: 'Para escuchar y ver', titulo: 'Radio, pódcast y video',
    descripcion: 'Acompáñanos en la radio y en nuestras redes.' },
  { id: 'comunicados', etiqueta: 'Nuestra voz', titulo: 'Comunicados',
    descripcion: 'Pronunciamientos del movimiento y de la Iglesia sobre el cuidado de la creación en Panamá.' },
];

/** Iconos que puede elegir el administrador (Font Awesome 6). */
export const ICONOS = [
  { clase: 'fas fa-file-lines', nombre: 'Documento' },
  { clase: 'fas fa-file-pdf', nombre: 'PDF' },
  { clase: 'fas fa-book-bible', nombre: 'Biblia o encíclica' },
  { clase: 'fas fa-scroll', nombre: 'Carta o exhortación' },
  { clase: 'fas fa-hands-praying', nombre: 'Oración' },
  { clase: 'fas fa-person-chalkboard', nombre: 'Formación' },
  { clase: 'fas fa-list-check', nombre: 'Resumen' },
  { clase: 'fas fa-radio', nombre: 'Radio' },
  { clase: 'fab fa-spotify', nombre: 'Spotify' },
  { clase: 'fab fa-youtube', nombre: 'YouTube' },
  { clase: 'far fa-calendar-check', nombre: 'Calendario' },
  { clase: 'fas fa-church', nombre: 'Iglesia' },
  { clase: 'fas fa-dove', nombre: 'Paloma' },
  { clase: 'fas fa-earth-americas', nombre: 'Planeta' },
  { clase: 'fas fa-water', nombre: 'Agua' },
  { clase: 'fas fa-leaf', nombre: 'Hoja' },
  { clase: 'fas fa-link', nombre: 'Enlace' },
];

/** Para buscar sin que importen mayúsculas ni tildes. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}
