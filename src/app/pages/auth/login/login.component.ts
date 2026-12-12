import { mensajeDeError } from '../../../core/utils/errores';
import { VerContrasenaDirective } from '../../../shared/directives/ver-contrasena.directive';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginData } from '../../../core/interfaces/user.interface';

@Component({
  selector: 'app-login',
  imports: [CommonModule, RouterLink, ReactiveFormsModule, VerContrasenaDirective],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  errorLogin = '';
  nombreUsuario: string = '';
  mostrarModal: boolean = false;
  loginUsuario: FormGroup;
  login = inject(FormBuilder);
  router = inject(Router);
  loginService = inject(AuthService);

  constructor() {
    this.loginUsuario = this.login.group({
      usuarioId: ['', Validators.required],
      usuarioContrasena: ['', Validators.required]
    });
  }

  submitLogin() {
    if (this.loginUsuario.invalid) {
      this.loginUsuario.markAllAsTouched();
      return;
    }
    const usuario: LoginData = {
      usuarioId: (this.loginUsuario.value.usuarioId ?? '').trim(),
      usuarioContrasena: this.loginUsuario.value.usuarioContrasena
    }
    this.errorLogin = '';
    this.loginService.submitLogin(usuario).then(() => {
      this.mostrarModal = false;
      this.loginUsuario.reset();
      this.router.navigate(['']);
    }).catch((error) => {
      this.errorLogin = mensajeDeError(error, 'No se pudo iniciar sesión. Inténtalo de nuevo.');
      this.loginUsuario.controls['usuarioContrasena'].reset();
    });
  }

  ngOnInit(): void {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.mostrarModal = false;
      }
    });
  }

  cerrarSesion(): void {
    this.loginService.logout();
    this.router.navigate(['']);
  }

  abrirModal(): void {
    this.errorLogin = '';
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

}

