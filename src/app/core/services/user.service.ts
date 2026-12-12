import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApplicationData } from '../interfaces/user-data.interface';
import { PerfilUsuario } from '../interfaces/perfil-usuario.interface';
import { DatosActualizarPerfil, DatosCambiarContrasena, DatosDesactivarCuenta, InscripcionResumen } from '../interfaces/perfil.interface';
import { Topicos } from '../interfaces/forum.interface';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http           = inject(HttpClient);
  private readonly authService    = inject(AuthService);
  private readonly applicationUrl = `${environment.apiUrl}/registros`;
  private readonly userUrl        = `${environment.apiUrl}/usuarios`;
  private readonly perfilUrl      = `${environment.apiUrl}/perfil`;

  /** Registro de nuevo usuario con imagen de perfil opcional (endpoint público) */
  async submitApplication(usuario: ApplicationData): Promise<void> {
    const formData    = new FormData();
    const usuarioData = { ...usuario };
    const imagen      = usuarioData.usuarioPerfil;
    delete usuarioData.usuarioPerfil;

    formData.append('usuarioData', new Blob([JSON.stringify(usuarioData)], { type: 'application/json' }));
    if (imagen) formData.append('usuarioPerfil', imagen);

    await firstValueFrom(this.http.post<void>(this.applicationUrl, formData));
  }

  /** ¿Está libre este nombre de usuario? Validación async del registro (endpoint público) */
  async isUsuarioDisponible(usuarioId: string): Promise<boolean> {
    const res = await firstValueFrom(
      this.http.get<{ disponible: boolean }>(`${this.applicationUrl}/disponible`, { params: { usuarioId } })
    );
    return res.disponible;
  }

  /** Perfil público del usuario (requiere auth — interceptor añade el token) */
  async getUserById(usuarioId: string): Promise<PerfilUsuario> {
    return firstValueFrom(this.http.get<PerfilUsuario>(`${this.userUrl}/${usuarioId}`));
  }

  /** Verifica el email usando el token recibido por correo (endpoint público) */
  async verificarEmail(token: string): Promise<{ mensaje: string }> {
    return firstValueFrom(
      this.http.get<{ mensaje: string }>(`${this.applicationUrl}/verificar`, { params: { token } })
    );
  }

  /** Envía un enlace para restablecer la contraseña (siempre responde igual, exista o no el correo) */
  async solicitarRecuperacion(usuarioEmail: string): Promise<void> {
    await firstValueFrom(this.http.post<void>(`${this.applicationUrl}/recuperar`, { usuarioEmail }));
  }

  /** Pide un enlace de verificación nuevo (el anterior caduca a las 24 h) */
  async reenviarVerificacion(usuarioEmail: string): Promise<void> {
    await firstValueFrom(this.http.post<void>(`${this.applicationUrl}/reenviar-verificacion`, { usuarioEmail }));
  }

  /** Cambia la contraseña con el token del correo de recuperación */
  async restablecerContrasena(token: string, nuevaContrasena: string): Promise<{ mensaje: string }> {
    return firstValueFrom(
      this.http.post<{ mensaje: string }>(`${this.applicationUrl}/restablecer`, { token, nuevaContrasena })
    );
  }

    /** Solicita al admin el rol de ESCRITOR (requiere auth) */
  async solicitarEscritor(): Promise<{ mensaje: string }> {
    return firstValueFrom(
      this.http.post<{ mensaje: string }>(`${this.userUrl}/solicitar-escritor`, {})
    );
  }

  /** Actualizar datos personales */
  async actualizarPerfil(datos: DatosActualizarPerfil): Promise<PerfilUsuario> {
    return firstValueFrom(this.http.put<PerfilUsuario>(this.perfilUrl, datos));
  }

  /** Cambiar contraseña */
  async cambiarContrasena(datos: DatosCambiarContrasena): Promise<void> {
    const { jwTtoken } = await firstValueFrom(this.http.put<{ jwTtoken: string }>(`${this.perfilUrl}/contrasena`, datos));
    // Las demás sesiones quedan cerradas; esta sigue con el token nuevo.
    this.authService.actualizarToken(jwTtoken);
  }

  /** Desactivar cuenta propia */
  async desactivarCuenta(datos: DatosDesactivarCuenta): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.perfilUrl}/desactivar`, datos));
  }

  /** Listar inscripciones del usuario autenticado */
  async getInscripciones(): Promise<InscripcionResumen[]> {
    return firstValueFrom(this.http.get<InscripcionResumen[]>(`${this.perfilUrl}/inscripciones`));
  }

  /** Inscribirse a un evento */
  async inscribirse(topicoId: number): Promise<InscripcionResumen> {
    return firstValueFrom(this.http.post<InscripcionResumen>(`${this.perfilUrl}/inscripciones/${topicoId}`, {}));
  }

  /** Desinscribirse de un evento */
  async desinscribirse(topicoId: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.perfilUrl}/inscripciones/${topicoId}`));
  }

  /** Estado de inscripción en un evento */
  async estadoInscripcion(topicoId: number): Promise<{ inscrito: boolean; cambioPendiente: boolean }> {
    return firstValueFrom(this.http.get<{ inscrito: boolean; cambioPendiente: boolean }>(
      `${this.perfilUrl}/inscripciones/${topicoId}/estado`));
  }

  /** Sigo pudiendo asistir tras un cambio de fecha, hora o lugar */
  async confirmarCambio(topicoId: number): Promise<void> {
    await firstValueFrom(this.http.post<void>(`${this.perfilUrl}/inscripciones/${topicoId}/confirmar`, {}));
  }

  /** Tópicos creados por el usuario autenticado */
  async getMisTopicos(): Promise<Topicos[]> {
    return firstValueFrom(this.http.get<Topicos[]>(`${this.perfilUrl}/topicos`));
  }
}
