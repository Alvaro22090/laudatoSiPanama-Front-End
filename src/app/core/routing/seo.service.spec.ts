import { recortar } from './seo.service';
import { eventoJsonLd } from './seo-paginas';

describe('recortar (descripción para buscadores)', () => {
  it('deja intacto un texto corto y normaliza espacios', () => {
    expect(recortar('  Hola\n  mundo ')).toBe('Hola mundo');
  });

  it('corta en un espacio sin pasar del máximo', () => {
    const r = recortar('uno dos tres cuatro', 12);
    expect(r).toBe('uno dos…');
    expect(r.length).toBeLessThanOrEqual(12);
  });

  it('corta una palabra larga sin espacios', () => {
    expect(recortar('a'.repeat(20), 10)).toBe('a'.repeat(9) + '…');
  });
});

describe('eventoJsonLd (datos de evento para Google)', () => {
  const base = { topicoId: 7, topicoTitulo: 'Siembra de árboles', topicoResumen: 'Jornada de reforestación', topicoImagen: '/images/a.webp' };

  it('devuelve null si la publicación no es un evento', () => {
    expect(eventoJsonLd({ ...base, topicoFechaEvento: null })).toBeNull();
    expect(eventoJsonLd({ ...base, topicoFechaEvento: 'mañana' })).toBeNull();
  });

  it('arma el evento con hora de Panamá, lugar e imagen absoluta', () => {
    const e = eventoJsonLd({ ...base, topicoFechaEvento: '2027-01-20', topicoHoraInicio: '08:30:00',
      topicoHoraFin: '12:00:00', topicoLugar: 'Parroquia San Juan, Chitré' }) as Record<string, any>;
    expect(e['@type']).toBe('Event');
    expect(e['startDate']).toBe('2027-01-20T08:30:00-05:00');
    expect(e['endDate']).toBe('2027-01-20T12:00:00-05:00');
    expect(e['url']).toBe('https://www.laudatosipanama.org/foro/7');
    expect(e['image']).toEqual(['https://www.laudatosipanama.org/images/a.webp']);
    expect(e['location'].address.addressCountry).toBe('PA');
  });

  it('sin hora ni lugar usa solo la fecha y omite location', () => {
    const e = eventoJsonLd({ ...base, topicoFechaEvento: '2027-01-20' }) as Record<string, any>;
    expect(e['startDate']).toBe('2027-01-20');
    expect(e['endDate']).toBeUndefined();
    expect(e['location']).toBeUndefined();
  });
});
