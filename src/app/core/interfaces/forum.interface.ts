export interface TopicData {
  topicoTitulo: string;
  topicoAutor: string;
  topicoResumen: string;
  topicoCategoria?: string;
  topicoFechaEvento?: string | null;
  topicoImagen?: File | null;
  topicoContenido: string;
  /** Plazas del evento; null o 0 = sin límite. */
  topicoCupo?: number | null;
  /** false = evento abierto a todo público que no requiere inscripción. */
  topicoConInscripcion?: boolean;
  /** "HH:mm"; solo eventos, opcionales. */
  topicoHoraInicio?: string | null;
  topicoHoraFin?: string | null;
  topicoLugar?: string | null;
  topicoAnexos?: Anexo[];
}

/** Archivo adjunto: imágenes con url para verlas; el resto se descarga por la API. */
export interface Anexo {
  nombre: string;
  publicId: string;
  tipo: 'image' | 'raw';
  tamano: number;
  url?: string | null;
}

export interface Topicos {
  topicoId: number;
  topicoTitulo: string;
  topicoAutor: string;
  topicoCategoria?: string;
  topicoFecha: Date;
  /** "AAAA-MM-DD"; usar fechaLocal() para mostrarla. */
  topicoFechaEvento?: string | null;
  topicoResumen: string;
  topicoImagen: string;
  topicoContenido: string;
  activo: boolean;
  /** null = sin límite de plazas. */
  topicoCupo?: number | null;
  /** false = evento abierto a todo público que no requiere inscripción. */
  topicoConInscripcion?: boolean;
  /** Solo en el detalle de un evento. */
  inscritos?: number | null;
  /** "HH:mm:ss" o null. */
  topicoHoraInicio?: string | null;
  topicoHoraFin?: string | null;
  topicoLugar?: string | null;
  topicoAnexos?: Anexo[];
}

/** Contrato de respuesta paginada del backend */
export interface PaginaTopicoRespuesta {
  contenido: Topicos[];
  totalPaginas: number;
  totalElementos: number;
  esUltimaPagina: boolean;
}

/** Persona inscrita en un evento (solo la ven el autor y los administradores). */
export interface Inscrito {
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioParroquia: string | null;
  fechaInscripcion: string;
  /** No ha confirmado tras un cambio de fecha, hora o lugar. */
  cambioPendiente: boolean;
}

export interface Comentario {
  comentarioId: number;
  usuarioId: string;
  usuarioNombre: string;
  usuarioPerfil: string | null;
  contenido: string;
  fecha: string;
}
