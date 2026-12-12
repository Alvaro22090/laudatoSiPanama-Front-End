import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Comentario, Inscrito, PaginaTopicoRespuesta, TopicData, Topicos, Anexo } from '../interfaces/forum.interface';

@Injectable({ providedIn: 'root' })
export class ForumService {
  private readonly http    = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/topicos`;

  /** Lista paginada de tópicos (endpoint público) */
  getTopicos(page = 0, size = 6, categoria = '', sort = 'topicoFecha,desc'): Observable<PaginaTopicoRespuesta> {
    return this.http.get<PaginaTopicoRespuesta>(this.baseUrl, {
      params: categoria ? { page, size, sort, categoria } : { page, size, sort }
    });
  }

  /** Hasta 3 eventos de hoy en adelante (endpoint público) */
  getProximosEventos(): Observable<Topicos[]> {
    return this.http.get<Topicos[]>(`${this.baseUrl}/proximos`);
  }

  /** Búsqueda full-text con debounce aplicado en el componente (endpoint público) */
  searchTopicos(query: string, page = 0, size = 6, categoria = ''): Observable<PaginaTopicoRespuesta> {
    return this.http.get<PaginaTopicoRespuesta>(`${this.baseUrl}/search`, {
      params: categoria ? { q: query, page, size, categoria } : { q: query, page, size }
    });
  }

  /** Detalle de un tópico por ID (endpoint público) */
  getTopicoPorId(id: number): Observable<Topicos> {
    return this.http.get<Topicos>(`${this.baseUrl}/${id}`);
  }

  /** Sube un archivo adjunto; se asocia a la publicación al guardarla. */
  subirAnexo(archivo: File): Observable<Anexo> {
    const formData = new FormData();
    formData.append('archivo', archivo, archivo.name);
    return this.http.post<Anexo>(`${this.baseUrl}/anexos`, formData);
  }

  /** Descarga del adjunto número «indice» (el servidor redirige a un enlace firmado). */
  urlAnexo(id: number, indice: number): string {
    return `${this.baseUrl}/${id}/anexos/${indice}`;
  }

  /** Borra una publicación (su autor o un administrador) */
  eliminarTopico(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Enlace al archivo .ics del evento, para añadirlo al calendario */
  calendarioUrl(id: number): string {
    return `${this.baseUrl}/${id}/calendario.ics`;
  }

  /** Inscritos en un evento (autor del evento o ADMIN) */
  getInscritos(id: number): Observable<Inscrito[]> {
    return this.http.get<Inscrito[]>(`${this.baseUrl}/${id}/inscritos`);
  }

  getComentarios(id: number): Observable<Comentario[]> {
    return this.http.get<Comentario[]>(`${this.baseUrl}/${id}/comentarios`);
  }

  comentar(id: number, contenido: string): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.baseUrl}/${id}/comentarios`, { contenido });
  }

  borrarComentario(id: number, comentarioId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}/comentarios/${comentarioId}`);
  }

  /** Subida de imagen para el contenido del editor (requiere auth — interceptor añade el token) */
  uploadContentImage(imageFile: File): Observable<{ imageUrl: string }> {
    const formData = new FormData();
    formData.append('image', imageFile, imageFile.name);
    return this.http.post<{ imageUrl: string }>(`${this.baseUrl}/contenido/upload-image`, formData);
  }

  /** Publicación de un nuevo tópico (requiere auth — interceptor añade el token) */
  submitTopico(topico: TopicData): Observable<Topicos> {
    const payload = { ...topico };
    const imagen  = payload.topicoImagen;
    delete payload.topicoImagen;

    const formData = new FormData();
    formData.append('topicoData', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (imagen) formData.append('topicoImagen', imagen);

    return this.http.post<Topicos>(this.baseUrl, formData);
  }

  /** Editar: los campos null no cambian; con fecha de evento, hora y lugar se reemplazan juntos. */
  actualizarTopico(id: number, datos: Partial<TopicData>): Observable<Topicos> {
    const { topicoImagen, ...payload } = datos;
    const formData = new FormData();
    formData.append('topicoData', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (topicoImagen) formData.append('topicoImagen', topicoImagen);
    return this.http.put<Topicos>(`${this.baseUrl}/${id}`, formData);
  }
}
