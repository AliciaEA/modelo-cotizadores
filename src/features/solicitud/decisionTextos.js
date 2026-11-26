/*
 * decisionTextos.js — Cómo se explica en palabras (y en córdobas) la decisión del modelo.
 */
import { cs, cs0, pct } from '../modelo/formato';

/** Clase de color de cada decisión. */
export const claseDecision = (d) => ({ ACEPTAR: 'ok', CONDICIONAR: 'warn', RECHAZAR: 'bad' }[d]);

/** Título corto del veredicto. */
export const tituloDecision = (d) => ({ ACEPTAR: 'Se acepta.', CONDICIONAR: 'Se acepta con condición.', RECHAZAR: 'No se acepta.' }[d]);

/** Frase que explica la decisión en córdobas (sin hablar de "VPN mayor que cero"). */
export function fraseDecision(ev) {
  const margen = pct(ev.prm.margenMinimo, 0);
  if (ev.vpn < 0) {
    return `Con estas condiciones la empresa pierde ${cs0(-ev.vpn)} en dinero de hoy: los pagos no alcanzan a cubrir el costo del dinero (${pct(ev.wacc)} anual). ` +
      `Para aceptarla tendría que ganar al menos ${cs0(ev.vpnExigido)}.`;
  }
  if (ev.vpn < ev.vpnExigido) {
    return `Hoy la solicitud crea ${cs0(ev.vpn)} de valor. Es positivo, pero la empresa pide un colchón del ${margen} de la inversión, ` +
      `es decir ${cs0(ev.vpnExigido)}, para cubrir errores en las estimaciones. Le faltan ${cs0(ev.vpnExigido - ev.vpn)}.`;
  }
  return `Hoy la solicitud crea ${cs0(ev.vpn)} de valor, más que el colchón que pide la empresa (${cs0(ev.vpnExigido)}, el ${margen} de la inversión). ` +
    `Le sobran ${cs0(ev.vpn - ev.vpnExigido)}.`;
}

/** Opciones concretas para volver aceptable una solicitud. La primera es la recomendada. */
export function opcionesParaAceptar(ev) {
  const s = ev.solicitud, lista = [];
  if (ev.decision === 'ACEPTAR') return lista;
  if (ev.plazoMinimo && ev.plazoMinimo <= ev.prm.plazoMaximo) {
    lista.push({ titulo: 'Alargar el contrato', monto: ev.plazoMinimo + ' meses', detalle: `En vez de ${s.plazo}. Es el cambio más sencillo de negociar.` });
  }
  const dif = ev.mensualidadMinConIVA - s.mensualidad;
  lista.push({ titulo: 'Subir la mensualidad', monto: cs(ev.mensualidadMinConIVA), detalle: `Con IVA. Son ${cs(dif)} más al mes, con ${s.plazo} meses.` });
  lista.push({ titulo: 'Cobrar instalación', monto: cs(ev.cargo), detalle: 'Un cargo único al firmar, sin IVA.' });
  return lista;
}
