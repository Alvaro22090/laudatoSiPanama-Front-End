import { AvisosService } from '../services/avisos.service';
import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const avisos = inject(AvisosService);
  const token = authService.getToken();

  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      // Con sesión abierta, un 401 significa que caducó o se cerró desde otro dispositivo.
      if (err.status === 401 && token && !req.url.endsWith('/login')) {
        authService.logout();
        avisos.info('Tu sesión ha caducado. Inicia sesión de nuevo.');
      }
      return throwError(() => err);
    })
  );
};
