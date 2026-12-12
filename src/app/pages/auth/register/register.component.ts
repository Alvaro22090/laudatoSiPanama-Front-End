import { mensajeDeError } from '../../../core/utils/errores';
import { AvisosService } from '../../../core/services/avisos.service';
import { VerContrasenaDirective } from '../../../shared/directives/ver-contrasena.directive';
import { Component, inject } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { ApplicationData } from '../../../core/interfaces/user-data.interface';

import { Router, RouterLink } from '@angular/router';
import { ParroquiaSelectComponent } from '../../../shared/components/parroquia-select/parroquia-select.component';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, ParroquiaSelectComponent, VerContrasenaDirective],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  selectedFile: File | null = null;
  registroUsuario: FormGroup;
  imagenPreview: string | null = null;
  users: string[] | null = null;
  registroExitoso: boolean = false;
  emailRegistrado: string = '';
  isSubmitting: boolean = false;

  componentService = inject(UserService);
  registro = inject(FormBuilder);
  router = inject(Router);
  private avisos = inject(AvisosService);

  constructor() { 
    this.registroUsuario = this.registro.group({
      usuarioNombre: ['',[Validators.required, Validators.minLength(3)]],
      usuarioId: ['',[Validators.required, Validators.minLength(3)], [this.getUserValidator()]],
      usuarioEmail: ['',[Validators.required, Validators.email]],
      usuarioContraseña: ['',[Validators.required, this.passwordValidator()]],
      usuarioConfirmar: '',
      usuarioNacimiento: null,
      usuarioGenero: null,
      usuarioParroquia: null,
      sitioWeb: '',   // campo trampa: lo rellenan solo los bots
      usuarioPerfil: null,
      aceptaTerminos: [false, [Validators.requiredTrue]]
    }); 
    this.registroUsuario.addValidators(this.getPasswordMatchValidator());
  }
  passwordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
  
      if (!value) {
        return null;
      }
  
      const hasNumber = /[0-9]/.test(value);
      const hasLetter = /[a-zA-Z]/.test(value);
      const isValid = value.length >= 8 && hasNumber && hasLetter;
  
      return isValid ? null : { passwordStrength: true };
    };
  }
  getPasswordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const form = control as FormGroup;
      const password = form.get('usuarioContraseña')?.value;
      const confirmPassword = form.get('usuarioConfirmar')?.value;
      
      if (password === confirmPassword) {
        return null;
      }
      
      return { passwordMismatch: true };
    };
  }
  
  getUserValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Promise<ValidationErrors | null> => {
      const usuario = (control.value ?? '').trim();
      if (!usuario) return Promise.resolve(null);

      return this.componentService.isUsuarioDisponible(usuario).then((disponible) => {
        return disponible ? null : { user: true };
      }).catch((error) => {
        console.error('Error:', error);
        return null;
      });
    };
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.selectedFile = file;
      const fileNameElement = document.querySelector('.file-name');
      if (fileNameElement) {
        fileNameElement.textContent = file.name;
      }
      
      const reader = new FileReader();
      reader.onload = () => {
        this.imagenPreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }
  
  submitUsuario() {
    if (this.registroUsuario.invalid || this.isSubmitting) {
      this.registroUsuario.markAllAsTouched();
      return;
    }
    const usuario: ApplicationData = {
      usuarioNombre: this.registroUsuario.value.usuarioNombre,
      usuarioId: this.registroUsuario.value.usuarioId,
      usuarioEmail: this.registroUsuario.value.usuarioEmail,
      usuarioContraseña: this.registroUsuario.value.usuarioContraseña,
      usuarioNacimiento: this.registroUsuario.value.usuarioNacimiento ?? null,
      usuarioGenero: this.registroUsuario.value.usuarioGenero ?? '',
      usuarioParroquia: this.registroUsuario.value.usuarioParroquia ?? null,
      sitioWeb: this.registroUsuario.value.sitioWeb,
      usuarioPerfil: this.selectedFile ?? null
    };

    this.emailRegistrado = usuario.usuarioEmail;
    this.isSubmitting = true;
    this.componentService.submitApplication(usuario)
      .then(() => {
        this.registroUsuario.reset();
        this.selectedFile = null;
        this.imagenPreview = null;
        this.registroExitoso = true;
        // El formulario es largo; el aviso de «Revisa tu correo» queda arriba.
        window.scrollTo({ top: 0 });
      })
      .catch((e) => {
        // 409: usuario o correo ya registrados; el servidor explica cuál.
        this.avisos.error(mensajeDeError(e, 'No se pudo completar el registro. Revisa los datos e inténtalo de nuevo.'));
        this.isSubmitting = false;
      });
  }

  


}
