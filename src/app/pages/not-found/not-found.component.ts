import { Component, OnDestroy, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="nf">
      <p class="nf-code">404</p>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe o se ha movido.</p>
      <nav class="nf-links" aria-label="Enlaces útiles">
        <a routerLink="/" class="nf-btn">Ir al inicio</a>
        <a routerLink="/foro" class="nf-link">Ver el foro</a>
      </nav>
    </section>
  `,
  styles: `
    .nf { min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center;
          text-align: center; padding: 3rem 1.5rem; gap: .75rem; }
    .nf-code { font-family: var(--font-primary); font-size: clamp(4rem, 14vw, 7rem); font-weight: 900;
               color: var(--color-earth); margin: 0; line-height: 1; }
    h1 { margin: 0; font-size: clamp(1.5rem, 4vw, 2rem); }
    p { color: var(--tech-gray); margin: 0; }
    .nf-links { display: flex; gap: 1.25rem; align-items: center; margin-top: 1rem; flex-wrap: wrap; justify-content: center; }
    .nf-btn { background: var(--primary-green); color: #fff; padding: .75rem 1.5rem; border-radius: 999px;
              text-decoration: none; font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; }
    .nf-link { color: var(--color-earth); font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; }
  `
})
export class NotFoundComponent implements OnDestroy {
  // Vercel responde 200 a cualquier ruta (SPA): esto evita que Google la indexe.
  private readonly meta = inject(Meta);
  constructor() { this.meta.updateTag({ name: 'robots', content: 'noindex' }); }
  ngOnDestroy(): void { this.meta.removeTag("name='robots'"); }
}
