export interface CarruselImagen {
  src: string;
  alt: string;
  /** object-position CSS para la variante "fondo" del hero (sin valor: el de la hoja de estilos). */
  posicion?: string;
}

/**
 * Imágenes del carrusel de la página de inicio.
 * Los archivos viven en /public/carrusel/ y se sirven como assets estáticos.
 * Para agregar/quitar fotos del carrusel, solo edita este arreglo.
 */
export const IMAGENES_CARRUSEL: CarruselImagen[] = [
  { src: 'carrusel/carrusel-01.webp', alt: 'Capacitación de agentes pastorales, 2018' },
  { src: 'carrusel/carrusel-02.webp', alt: 'Encuentro comunitario al aire libre' },
  { src: 'carrusel/carrusel-03.webp', alt: 'Encuentro parroquial con la comunidad', posicion: 'center 65%' },
  { src: 'carrusel/carrusel-04.webp', alt: "Stand informativo Laudato Si' en la USMA" },
  { src: 'carrusel/carrusel-05.webp', alt: "Jornada masiva Laudato Si' Panamá" },
  { src: 'carrusel/carrusel-06.webp', alt: "Equipo de Laudato Si' Panamá" },
  { src: 'carrusel/carrusel-07.webp', alt: 'Marcha por el cuidado de la Casa Común' },
  { src: 'carrusel/carrusel-08.webp', alt: "Stand de Laudato Si' Panamá en feria comunitaria" },
  { src: 'carrusel/carrusel-09.webp', alt: 'Encuentro del Movimiento Panamá Vale Más Sin Minería' },
];
