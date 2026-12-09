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
  /** Solo en el detalle de un evento. */
  inscritos?: number | null;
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
}

export interface Comentario {
  comentarioId: number;
  usuarioId: string;
  usuarioNombre: string;
  usuarioPerfil: string | null;
  contenido: string;
  fecha: string;
}
