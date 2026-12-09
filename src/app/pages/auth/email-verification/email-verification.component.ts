import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { UserService } from '../../../core/services/user.service';

type Estado = 'cargando' | 'exito' | 'error';

@Component({
  selector: 'app-email-verification',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './email-verification.component.html',
  styleUrls: ['./email-verification.component.css', '../recuperar-contrasena/recuperar-contrasena.component.css']
})
export class EmailVerificationComponent implements OnInit {
  private readonly route       = inject(ActivatedRoute);
  private readonly userService = inject(UserService);

  estado: Estado = 'cargando';
  mensajeError: string = '';

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.estado = 'error';
      this.mensajeError = 'El enlace de verificación no es válido o está incompleto.';
      return;
    }

    this.userService.verificarEmail(token)
      .then(() => {
        this.estado = 'exito';
      })
      .catch(() => {
        this.estado = 'error';
        this.mensajeError = 'El enlace de verificación caducó (dura 24 horas), ya se usó o no es válido.';
      });
  }

  // Pedir un enlace nuevo cuando el anterior caducó
  readonly formReenvio = inject(FormBuilder).nonNullable.group({
    usuarioEmail: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
  });
  reenviando = signal(false);
  reenviado  = signal(false);
  errorReenvio = signal('');

  async reenviar(): Promise<void> {
    if (this.formReenvio.invalid) { this.formReenvio.markAllAsTouched(); return; }
    this.reenviando.set(true);
    this.errorReenvio.set('');
    try {
      await this.userService.reenviarVerificacion(this.formReenvio.getRawValue().usuarioEmail);
      this.reenviado.set(true);
    } catch {
      this.errorReenvio.set('No se pudo enviar. Intenta de nuevo en unos minutos.');
    } finally {
      this.reenviando.set(false);
    }
  }
}
