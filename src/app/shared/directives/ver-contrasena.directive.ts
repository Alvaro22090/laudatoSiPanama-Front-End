import { Directive, ElementRef, OnInit, Renderer2, inject } from '@angular/core';

/** Añade al campo de contraseña un botón con ojo para mostrarla u ocultarla. */
@Directive({ selector: 'input[appVerContrasena]' })
export class VerContrasenaDirective implements OnInit {
  private readonly input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly r = inject(Renderer2);

  ngOnInit(): void {
    const caja = this.r.createElement('span');
    this.r.addClass(caja, 'ver-contrasena');
    this.r.insertBefore(this.r.parentNode(this.input), caja, this.input);
    this.r.appendChild(caja, this.input);

    const boton: HTMLButtonElement = this.r.createElement('button');
    boton.type = 'button';
    boton.className = 'ver-contrasena__btn';
    const icono = this.r.createElement('i');
    icono.setAttribute('aria-hidden', 'true');
    this.r.appendChild(boton, icono);
    this.r.appendChild(caja, boton);

    const pintar = () => {
      const visible = this.input.type === 'text';
      boton.setAttribute('aria-label', visible ? 'Ocultar contraseña' : 'Mostrar contraseña');
      boton.setAttribute('aria-pressed', String(visible));
      icono.className = visible ? 'fas fa-eye-slash' : 'fas fa-eye';
    };
    this.r.listen(boton, 'click', () => {
      this.input.type = this.input.type === 'password' ? 'text' : 'password';
      pintar();
      this.input.focus();
    });
    pintar();
  }
}
