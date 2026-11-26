/*
 * solicitudHelpers.js — Conversión entre lo que se escribe en el formulario (borrador, todo texto)
 * y la solicitud numérica que entiende el modelo.
 *
 * Se guarda el texto tal cual se escribe (limpio, sin comas) para que los campos numéricos no "salten"
 * mientras el usuario teclea (p. ej. "12." o un campo vacío).
 * Los costos operativos no están en el formulario: vienen de la pestaña "Costos operativos".
 */
import { PLANES } from '../modelo/modelo';

const texto = (v) => (v === '' || v == null ? '' : String(v));

/** Borrador en blanco: el formulario arranca vacío, sin datos de ejemplo. */
export const solicitudVacia = () => ({
  nombre: '', tipo: 'Residencial', plazo: '', inversion: '', mensualidad: '', equipo: '', demo: false,
});

/** Solicitud (caso de prueba, guardada o demo) → borrador para el formulario. */
export const borradorDe = (s) => ({
  nombre: s.nombre || '',
  tipo: s.tipo || 'Residencial',
  plazo: texto(s.plazo),
  inversion: texto(s.inversion),
  mensualidad: texto(s.mensualidad),
  equipo: texto(s.equipo),
  demo: Boolean(s.demo),
});

/**
 * Borrador → solicitud numérica. El plazo se limita a 1–60 meses; vacío = 0 (aún no hay plazo).
 * costos = { anchoBanda, soporte, … } del tipo de cliente (los da useCostos); por defecto, los del plan base.
 */
export function solicitudDe(b, costos = PLANES[b.tipo]?.costos ?? PLANES.Residencial.costos) {
  const plazo = Number(b.plazo);
  const s = {
    nombre: b.nombre,
    tipo: b.tipo,
    plazo: plazo ? Math.max(1, Math.min(60, Math.round(plazo))) : 0,
    inversion: Number(b.inversion) || 0,
    mensualidad: Number(b.mensualidad) || 0,
    equipo: Number(b.equipo) || 0,
    costos: { ...costos },
  };
  if (b.demo) s.demo = true;
  return s;
}

/** Hay datos suficientes para evaluar. */
export const estaLista = (s) => s.inversion > 0 && s.plazo > 0;

/** Al cambiar el tipo de cliente se carga la mensualidad base de ese plan. */
export const conPlan = (b, tipo) => ({
  ...b,
  tipo,
  mensualidad: texto(PLANES[tipo].mensualidad),
  demo: false,
});
