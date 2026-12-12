import { mensajeDeError } from '../../core/utils/errores';
import { Component, inject, OnInit } from '@angular/core';

import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { ContactService } from '../../core/services/contact.service';
import { firstValueFrom } from 'rxjs';
import { REDES } from '../../core/data/redes.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent implements OnInit {
  readonly redes = REDES;

  private readonly contactService = inject(ContactService);

  contactForm!: FormGroup;
  enviando: boolean = false;
  enviado: boolean = false;
  errorEnvio: string = '';

  ngOnInit(): void {
    this.contactForm = new FormGroup({
      'name':    new FormControl(null, Validators.required),
      'email':   new FormControl(null, [Validators.required, Validators.email]),
      'subject': new FormControl(null, Validators.required),
      'message': new FormControl(null, [Validators.required, Validators.minLength(10)]),
      'sitioWeb': new FormControl('')   // campo trampa: lo rellenan solo los bots
    });
  }

  async onSubmit(): Promise<void> {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.enviando = true;
    this.errorEnvio = '';

    try {
      await firstValueFrom(this.contactService.enviarMensaje({
        nombre:  this.contactForm.value.name,
        email:   this.contactForm.value.email,
        asunto:  this.contactForm.value.subject,
        mensaje: this.contactForm.value.message,
        sitioWeb: this.contactForm.value.sitioWeb
      }));
      this.enviado = true;
      this.contactForm.reset();
    } catch (e) {
      this.errorEnvio = mensajeDeError(e, 'No se pudo enviar el mensaje. Por favor inténtalo de nuevo más tarde.');
    } finally {
      this.enviando = false;
    }
  }

  nuevoMensaje(): void {
    this.enviado = false;
    this.errorEnvio = '';
  }
}
