import { recortar } from './seo.service';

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
