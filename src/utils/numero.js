/*
 * numero.js — Formato de miles mientras se escribe en una casilla numérica.
 *
 * El texto se guarda "limpio" (sin comas, p. ej. "4280.58") y solo se muestra con comas ("4,280.58").
 * Así el modelo siempre recibe un número válido y la casilla se ve como 4,280.58.
 */

/** Deja solo dígitos, un punto decimal y un signo menos al inicio. */
export function limpiarNumero(texto) {
  const txt = String(texto ?? '');
  const neg = txt.trimStart().startsWith('-') ? '-' : '';
  const [entero = '', ...decimales] = txt.replace(/[^\d.]/g, '').split('.');
  const punto = decimales.length ? '.' + decimales.join('') : '';
  return neg + entero + punto;
}

/** Texto limpio → texto con comas de miles. "12." se conserva para no cortar el punto mientras se teclea. */
export function formatearMiles(texto) {
  const limpio = limpiarNumero(texto);
  const neg = limpio.startsWith('-') ? '-' : '';
  const sinSigno = limpio.slice(neg.length);
  const [entero, decimales] = sinSigno.split('.');
  const enteroConComas = (entero || '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg + enteroConComas + (decimales !== undefined ? '.' + decimales : '');
}

/** Cuenta los caracteres que cuentan para la posición del cursor (dígitos, punto y signo). */
const esSignificativo = (c) => /[\d.-]/.test(c);
export const contarSignificativos = (texto) => [...texto].filter(esSignificativo).length;

/** Posición dentro de `mostrado` justo después del n-ésimo carácter significativo. */
export function posicionTras(mostrado, n) {
  if (n <= 0) return 0;
  let cuenta = 0;
  for (let p = 0; p < mostrado.length; p++) {
    if (esSignificativo(mostrado[p])) {
      cuenta++;
      if (cuenta === n) return p + 1;
    }
  }
  return mostrado.length;
}
