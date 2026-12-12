/** Redes oficiales del movimiento (las mismas del Linktree). */
export interface Red { nombre: string; url: string; icono: string; }

export const INSTAGRAM_URL = 'https://www.instagram.com/laudatosipanama/';

export const REDES: Red[] = [
  { nombre: 'Facebook',  url: 'https://www.facebook.com/laudatopanama/',                     icono: 'fab fa-facebook-f' },
  { nombre: 'Instagram', url: INSTAGRAM_URL,                                                  icono: 'fab fa-instagram' },
  { nombre: 'YouTube',   url: 'https://www.youtube.com/channel/UCp56UK40BQabiQLY11XfQIQ',    icono: 'fab fa-youtube' },
  { nombre: 'Spotify',   url: 'https://open.spotify.com/show/4MM2fi7zRywJBolG8lxfKZ',        icono: 'fab fa-spotify' },
];
