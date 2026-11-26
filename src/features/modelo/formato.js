/*
 * formato.js — Cómo se muestran los números (siempre en córdobas, C$).
 */
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nfCache = new Map();
const nfDecimales = (d) => {
  if (!nfCache.has(d)) nfCache.set(d, new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
  return nfCache.get(d);
};

const valido = (v) => v != null && Number.isFinite(v);
const conSigno = (v, f) => (v < 0 ? '−C$ ' + f.format(-v) : 'C$ ' + f.format(v));

/** C$ con dos decimales. */
export const cs = (v) => (valido(v) ? conSigno(v, nf2) : '—');
/** C$ sin decimales. */
export const cs0 = (v) => (valido(v) ? conSigno(v, nf0) : '—');
/** Porcentaje a partir de un decimal (0.1 → "10.00 %"). */
export const pct = (v, d = 2) => (valido(v) ? (v * 100).toFixed(d) + ' %' : '—');
/** Número con separador de miles. */
export const num = (v, d = 2) => (valido(v) ? nfDecimales(d).format(v) : '—');
/** Meses con un decimal. */
export const meses = (v) => (valido(v) ? v.toFixed(1) + ' meses' : 'No se recupera en el plazo');
/** Variación con signo (0.1 → "+10 %", −0.05 → "−5 %"). */
export const variacion = (d) => (d === 0 ? '0 %' : (d > 0 ? '+' : '−') + Math.abs(Math.round(d * 100)) + ' %');
