import { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './core/guards/auth.guard';
import { ROLES } from './core/interfaces/user.interface';
import { PAGINAS } from './core/routing/seo-paginas';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    title: PAGINAS['/'].titulo,
    data: { descripcion: PAGINAS['/'].descripcion }
  },
  {
    path: 'quienes-somos',
    loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent),
    title: PAGINAS['/quienes-somos'].titulo,
    data: { descripcion: PAGINAS['/quienes-somos'].descripcion }
  },
  {
    path: 'recursos',
    loadComponent: () => import('./pages/recursos/recursos.component').then(m => m.RecursosComponent),
    title: PAGINAS['/recursos'].titulo,
    data: { descripcion: PAGINAS['/recursos'].descripcion }
  },
  {
    path: 'recursos/:seccion',
    loadComponent: () => import('./pages/recursos/seccion/recursos-seccion.component').then(m => m.RecursosSeccionComponent),
    title: 'Recursos'
  },
  {
    path: 'contacto',
    loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent),
    title: PAGINAS['/contacto'].titulo,
    data: { descripcion: PAGINAS['/contacto'].descripcion }
  },
  {
    path: 'foro',
    loadComponent: () => import('./pages/forum/forum.component').then(m => m.ForumComponent),
    title: PAGINAS['/foro'].titulo,
    data: { descripcion: PAGINAS['/foro'].descripcion }
  },
  {
    path: 'foro/:id',
    loadComponent: () => import('./pages/forum/topic/topic.component').then(m => m.TopicComponent),
    title: 'Publicación'
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent),
    title: PAGINAS['/registro'].titulo,
    data: { descripcion: PAGINAS['/registro'].descripcion },
    canActivate: [invitadoGuard]
  },
  {
    path: 'verificar-email',
    loadComponent: () => import('./pages/auth/email-verification/email-verification.component').then(m => m.EmailVerificationComponent),
    title: 'Verificar Correo',
    canActivate: [invitadoGuard]
  },
  {
    path: 'recuperar-contrasena',
    loadComponent: () => import('./pages/auth/recuperar-contrasena/recuperar-contrasena.component').then(m => m.RecuperarContrasenaComponent),
    title: 'Recuperar contraseña',
    canActivate: [invitadoGuard]
  },
  {
    path: 'restablecer-contrasena',
    loadComponent: () => import('./pages/auth/recuperar-contrasena/recuperar-contrasena.component').then(m => m.RecuperarContrasenaComponent),
    title: 'Restablecer contraseña',
    canActivate: [invitadoGuard]
  },
  {
    path: 'usuario',
    loadComponent: () => import('./pages/auth/user/user.component').then(m => m.UserComponent),
    canActivate: [authGuard],
    title: 'Mi Perfil'
  },
  {
    path: 'registro-topico',
    loadComponent: () => import('./pages/forum/create-topic/create-topic.component').then(m => m.CreateTopicComponent),
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN, ROLES.ESCRITOR] },
    title: 'Crear Tópico'
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then(m => m.AdminComponent),
    canActivate: [authGuard],
    data: { roles: [ROLES.ADMIN] },
    title: 'Panel Administrador'
  },
  {
    path: 'politica-privacidad',
    loadComponent: () => import('./pages/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent),
    title: PAGINAS['/politica-privacidad'].titulo,
    data: { descripcion: PAGINAS['/politica-privacidad'].descripcion }
  },
  {
    path: 'terminos-condiciones',
    loadComponent: () => import('./pages/terms-and-conditions/terms-and-conditions.component').then(m => m.TermsAndConditionsComponent),
    title: PAGINAS['/terminos-condiciones'].titulo,
    data: { descripcion: PAGINAS['/terminos-condiciones'].descripcion }
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'Página no encontrada'
  }
];
