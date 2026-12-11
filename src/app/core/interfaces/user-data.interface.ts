export interface ApplicationData {
  usuarioNombre: string;
  usuarioId: string;
  usuarioEmail: string;
  usuarioContraseña: string;
  usuarioNacimiento: Date | null;
  usuarioGenero: string;
  usuarioParroquia?: string | null;
  sitioWeb?: string;   // campo trampa contra bots
  usuarioPerfil?: File | null;
}
