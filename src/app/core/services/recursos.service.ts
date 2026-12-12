import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosRecurso, Recurso } from '../../pages/recursos/recursos.data';

@Injectable({ providedIn: 'root' })
export class RecursosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/recursos`;

  listar(): Observable<Recurso[]> { return this.http.get<Recurso[]>(this.base); }
  crear(d: DatosRecurso): Observable<Recurso> { return this.http.post<Recurso>(this.base, d); }
  actualizar(id: number, d: DatosRecurso): Observable<Recurso> { return this.http.put<Recurso>(`${this.base}/${id}`, d); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
  /** El servidor redirige a una descarga firmada de Cloudinary. */
  urlArchivo(id: number): string { return `${this.base}/${id}/archivo`; }
}
