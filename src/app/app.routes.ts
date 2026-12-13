import { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './core/guards/auth.guard';
import { ROLES } from './core/interfaces/user.interface';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    title: 'Inicio',
    data: { descripcion: "Laudato Si' Panamá: comunidad que impulsa el cuidado de la Casa Común en las parroquias de Panamá. Eventos, formación y foro de la comunidad." }
  },
  {
    path: 'description',
    loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent),
    title: 'Quiénes somos',
    data: { descripcion: "Conoce Laudato Si' Panamá: nuestro origen, la encíclica Laudato Si' del papa Francisco, nuestra misión y los valores que guían el cuidado de la Casa Común." }
  },
  {
    path: 'recursos',
    loadComponent: () => import('./pages/recursos/recursos.component').then(m => m.RecursosComponent),
    title: 'Recursos',
    data: { descripcion: "Documentos de la Iglesia, formación sobre la encíclica Laudato Si', radio, pódcast, video y comunicados de Laudato Si' Panamá." }
  },
  {
    path: 'recursos/:seccion',
    loadComponent: () => import('./pages/recursos/seccion/recursos-seccion.component').then(m => m.RecursosSeccionComponent),
    title: 'Recursos'
  },
  {
    path: 'contacto',
    loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent),
    title: 'Contacto',
    data: { descripcion: "Escríbenos: dudas, propuestas o cómo sumarte a Laudato Si' Panamá en tu parroquia." }
  },
  {
    path: 'foro',
    loadComponent: () => import('./pages/forum/forum.component').then(m => m.ForumComponent),
    title: 'Foro',
    data: { descripcion: "Anuncios, actividades y eventos de Laudato Si' Panamá. Infórmate, comenta e inscríbete en las próximas actividades." }
  },
  {
    path: 'foro/:id',
    loadComponent: () => import('./pages/forum/topic/topic.component').then(m => m.TopicComponent),
    title: 'Publicación'
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent),
    title: 'Registro',
    data: { descripcion: "Crea tu cuenta en Laudato Si' Panamá para comentar en el foro e inscribirte en actividades." },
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
    title: 'Política de Privacidad',
    data: { descripcion: "Cómo Laudato Si' Panamá recoge, usa y protege tus datos personales." }
  },
  {
    path: 'terminos-condiciones',
    loadComponent: () => import('./pages/terms-and-conditions/terms-and-conditions.component').then(m => m.TermsAndConditionsComponent),
    title: 'Términos y Condiciones',
    data: { descripcion: "Condiciones de uso del sitio y del foro de Laudato Si' Panamá." }
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'Página no encontrada'
  }
];
