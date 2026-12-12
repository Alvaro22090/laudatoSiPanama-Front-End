import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { NavigationError, provideRouter, TitleStrategy, withInMemoryScrolling, withNavigationErrorHandler, withRouterConfig} from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';

import { routes } from './app.routes';
import { TituloSitioStrategy } from './core/routing/titulo-sitio.strategy';

/**
 * Tras un despliegue, una pestaña abierta con la versión anterior pide trozos (chunks) que ya no existen
 * y la página no navega. Se recarga una vez hacia la URL pedida para traer la versión nueva.
 */
function recargarSiHayVersionNueva(e: NavigationError): void {
  const msg = String((e.error as Error)?.message ?? e.error);
  if (!/dynamically imported module|Importing a module script failed|ChunkLoadError/i.test(msg)) return;
  const marca = 'recarga-por-version';
  if (sessionStorage.getItem(marca) === e.url) return; // evita un bucle si el fallo persiste
  sessionStorage.setItem(marca, e.url);
  location.assign(e.url);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      withRouterConfig({ onSameUrlNavigation: 'reload' }),
      withNavigationErrorHandler(recargarSiHayVersionNueva)
    ),
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: TitleStrategy, useClass: TituloSitioStrategy },
  ]
};
