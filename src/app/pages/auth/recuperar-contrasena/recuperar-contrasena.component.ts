import { VerContrasenaDirective } from '../../../shared/directives/ver-contrasena.directive';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UserService } from '../../../core/services/user.service';

/**
 * Dos pasos en una pantalla:
 *  - /recuperar-contrasena: pide el correo y envía el enlace.
 *  - /restablecer-contrasena?token=…: elige la contraseña nueva.
 */
@Component({
  selector: 'app-recuperar-contrasena',
  imports: [ReactiveFormsModule, RouterLink, VerContrasenaDirective],
  templateUrl: './recuperar-contrasena.component.html',
  styleUrls: ['../email-verification/email-verification.component.css', './recuperar-contrasena.component.css'],
})
export class RecuperarContrasenaComponent {
  private readonly fb          = inject(FormBuilder);
  private readonly userService = inject(UserService);

  readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');

  enviando = signal(false);
  listo    = signal(false);
  error    = signal('');

  readonly formCorreo = this.fb.nonNullable.group({
    usuarioEmail: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
  });

  // Misma política que el registro: 8+ caracteres con al menos una letra y un número.
  readonly formClave = this.fb.nonNullable.group({
    nueva:     ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100),
                     Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
    confirmar: ['', Validators.required],
  });

  async pedirEnlace(): Promise<void> {
    if (this.formCorreo.invalid) { this.formCorreo.markAllAsTouched(); return; }
    await this.enviar(() => this.userService.solicitarRecuperacion(this.formCorreo.getRawValue().usuarioEmail));
  }

  async cambiarClave(): Promise<void> {
    const { nueva, confirmar } = this.formClave.getRawValue();
    if (this.formClave.invalid) { this.formClave.markAllAsTouched(); return; }
    if (nueva !== confirmar) { this.error.set('Las contraseñas no coinciden.'); return; }
    await this.enviar(() => this.userService.restablecerContrasena(this.token!, nueva));
  }

  private async enviar(accion: () => Promise<unknown>): Promise<void> {
    this.enviando.set(true);
    this.error.set('');
    try {
      await accion();
      this.listo.set(true);
    } catch (e) {
      const msg = e instanceof HttpErrorResponse && typeof e.error?.mensaje === 'string' ? e.error.mensaje : null;
      this.error.set(msg ?? 'No se pudo completar la solicitud. Intenta de nuevo en unos minutos.');
    } finally {
      this.enviando.set(false);
    }
  }
}
