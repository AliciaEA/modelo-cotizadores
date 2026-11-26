import { formatearMiles, limpiarNumero, posicionTras } from '../../utils/numero';

describe('numero (formato de miles)', () => {
  it('pone comas de miles y conserva los decimales tal como se escriben', () => {
    expect(formatearMiles('4280.58')).toBe('4,280.58');
    expect(formatearMiles('1234567')).toBe('1,234,567');
    expect(formatearMiles('12.')).toBe('12.');
    expect(formatearMiles('')).toBe('');
  });

  it('limpia lo que no es número y deja un solo punto', () => {
    expect(limpiarNumero('1,2a3.4.5')).toBe('123.45');
    expect(limpiarNumero('-4,000')).toBe('-4000');
  });

  it('ubica el cursor después del mismo dígito tras reformatear', () => {
    expect(posicionTras('1,234', 2)).toBe(3);
    expect(posicionTras('1,234', 4)).toBe(5);
    expect(posicionTras('1,234', 0)).toBe(0);
  });
});
