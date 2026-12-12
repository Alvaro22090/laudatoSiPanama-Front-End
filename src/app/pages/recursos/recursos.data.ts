/** Recursos del Linktree del movimiento, ordenados por tema. */
export interface Recurso { titulo: string; detalle: string; url: string; icono: string; }
export interface GrupoRecursos { id: string; etiqueta: string; titulo: string; descripcion: string; recursos: Recurso[]; }

const drive = (id: string) => `https://drive.google.com/file/d/${id}/view`;
const slides = (id: string) => `https://docs.google.com/presentation/d/${id}/edit`;

export const GRUPOS: GrupoRecursos[] = [
  {
    id: 'documentos', etiqueta: 'Para leer', titulo: 'Documentos de la Iglesia',
    descripcion: 'Los textos que inspiran al movimiento, en su versión oficial.',
    recursos: [
      { titulo: "Carta Encíclica Laudato Si'", detalle: 'Papa Francisco, 2015 · Sobre el cuidado de la casa común',
        url: 'https://www.vatican.va/content/francesco/es/encyclicals/documents/papa-francesco_20150524_enciclica-laudato-si.html', icono: 'fas fa-book-bible' },
      { titulo: 'Laudate Deum', detalle: 'Exhortación apostólica, 2023 · A todas las personas de buena voluntad sobre la crisis climática',
        url: 'https://www.vatican.va/content/francesco/es/apost_exhortations/documents/20231004-laudate-deum.html', icono: 'fas fa-scroll' },
      { titulo: "Libro de oraciones del Movimiento Laudato Si'", detalle: 'Oraciones para rezar en comunidad o a solas (PDF)',
        url: 'https://social.conferenciaepiscopal.es/wp-content/uploads/2022/05/Libro-de-oraciones-Laudato-Si.pdf', icono: 'fas fa-hands-praying' },
    ],
  },
  {
    id: 'formacion', etiqueta: 'Para aprender', titulo: 'Conociendo la encíclica',
    descripcion: 'Módulos de formación preparados por el movimiento para estudiar Laudato Si\' paso a paso.',
    recursos: [
      { titulo: 'Introducción y capítulos 1 y 2', detalle: 'Lo que le está pasando a nuestra casa · El evangelio de la creación',
        url: slides('1ZvhmyG7HwHEY7CdIQ1gXMA2zPwwDBFji'), icono: 'fas fa-person-chalkboard' },
      { titulo: 'Capítulos 3 y 4', detalle: 'Raíz humana de la crisis ecológica · Una ecología integral',
        url: slides('1KKxMG5zkY1Ug9KPLHCLir54S-Rkk3PLY'), icono: 'fas fa-person-chalkboard' },
      { titulo: 'Capítulos 5 y 6', detalle: 'Algunas líneas de orientación y acción · Educación y espiritualidad ecológica',
        url: slides('1ZacVuZHWhkZuH8mtYtGGTFURL1O1VrLk'), icono: 'fas fa-person-chalkboard' },
      { titulo: 'Resumen de la encíclica', detalle: 'Las ideas principales en una sola presentación',
        url: slides('1YhSZoMEe79_jXIndHmynr4DPb2wSgT0I'), icono: 'fas fa-list-check' },
    ],
  },
  {
    id: 'escuchar', etiqueta: 'Para escuchar y ver', titulo: 'Radio, pódcast y video',
    descripcion: 'Acompáñanos en la radio y en nuestras redes.',
    recursos: [
      { titulo: 'Momento Laudato Si en Radio Hogar', detalle: 'Nuestro programa de radio · Escúchalo en vivo',
        url: 'https://radiohogar.org/en-vivo/', icono: 'fas fa-radio' },
      { titulo: "Pódcast Laudato Si' Panamá", detalle: 'Los programas en Spotify',
        url: 'https://open.spotify.com/show/4MM2fi7zRywJBolG8lxfKZ', icono: 'fab fa-spotify' },
      { titulo: 'The Letter: una película Laudato Si', detalle: 'Documental sobre el mensaje de la encíclica (YouTube)',
        url: 'https://www.youtube.com/watch?v=Rps9bs85BII', icono: 'fab fa-youtube' },
      { titulo: 'Calendario de actividades', detalle: 'Agrega nuestro calendario de Google y no te pierdas nada',
        url: 'https://calendar.google.com/calendar/r?cid=bGF1ZGF0b3NpcGFuYW1hQGdtYWlsLmNvbQ', icono: 'far fa-calendar-check' },
    ],
  },
  {
    id: 'comunicados', etiqueta: 'Nuestra voz', titulo: 'Comunicados',
    descripcion: 'Pronunciamientos del movimiento y de la Iglesia sobre el cuidado de la creación en Panamá.',
    recursos: [
      { titulo: 'Día Mundial del Medio Ambiente', detalle: '«Río Pacora y sus afluentes»', url: drive('1-7GQM3i-XGQX9gAhO2vZKIQjcYLL7j0g'), icono: 'fas fa-water' },
      { titulo: 'Salvando nuestra Casa Común – Panamá', detalle: 'Comunicado del movimiento', url: drive('1J7kmgINJesLMad9JD7kgrRb8UoFQP_sr'), icono: 'fas fa-earth-americas' },
      { titulo: 'Comunicado del obispo a la Diócesis de Chitré', detalle: 'Mensaje a toda la diócesis', url: drive('1lySMThvU2OV8fyJo2FsbYfe77GKEI2pN'), icono: 'fas fa-church' },
      { titulo: 'Jornada Mundial de Oración por el Cuidado de la Creación', detalle: 'Mensaje del Santo Padre Francisco', url: drive('1CrkCkt3mIFoCJAeXXh1eVPixV_k4rD4q'), icono: 'fas fa-dove' },
    ],
  },
];
