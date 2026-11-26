/*
 * modelo.js — Toda la matemática del evaluador (sin nada de pantalla).
 * Es el equivalente a las hojas Parametros, Evaluador, Casos, Sensibilidad y Criterio del Excel.
 * No depende de React: se usa igual en la app y en las pruebas (src/tests).
 *
 * Unidades: montos en córdobas (C$), tasas en decimales, plazos en meses.
 */

// ---------------------------------------------------------------
// 1. Parámetros de la empresa (valores base del informe)
// ---------------------------------------------------------------
export const PARAMETROS_BASE = {
  inflacion: 0.04,        // f  — INIDE, julio 2026
  premioRiesgo: 0.03,     // p  — riesgo de retiro o mora del cliente
  rendimiento: 0.05,      // r  — mayor que la tasa de depósitos del BCN
  proporcionCapital: 0.60,// E/V
  costoDeuda: 0.1019,     // Kd — tasa promedio de créditos (BCN, mayo 2026)
  tasaIR: 0.30,           // T  — Ley 822
  iva: 0.15,              // Ley 822
  vidaUtil: 60,           // meses, línea recta (Ley 822)
  plazoMaximo: 36,        // meses, plazo más largo que ofrece Ventas
  rescate: 0.50,          // % del valor del equipo que se recupera al final
  margenMinimo: 0.10      // VPN exigido como % de la inversión (IR ≥ 1.10)
};

/** Calcula Ke, WACC y la tasa mensual equivalente a partir de los parámetros. */
export function derivados(prm) {
  const ke = (1 + prm.inflacion) * (1 + prm.premioRiesgo) * (1 + prm.rendimiento) - 1; // Ec. 6
  const dv = 1 - prm.proporcionCapital;
  const wacc = prm.proporcionCapital * ke + dv * prm.costoDeuda * (1 - prm.tasaIR);       // Ec. 5
  const i = Math.pow(1 + wacc, 1 / 12) - 1;                                                // Ec. 7
  return { ke, dv, wacc, i };
}

// ---------------------------------------------------------------
// 2. Factores de ingeniería económica
// ---------------------------------------------------------------
// Tolerancia (C$) al comparar contra el VPN exigido: evita que el redondeo de coma flotante rechace
// una solicitud que está justo en el límite (p. ej. con la mensualidad mínima exacta).
const TOLERANCIA = 1e-6;

export const factorPA = (i, n) => (1 - Math.pow(1 + i, -n)) / i; // (P/A, i, n)
export const factorPF = (i, n) => Math.pow(1 + i, -n);           // (P/F, i, n)

/** Suma de los componentes del costo operativo mensual. */
export function costoOperativo(costos) {
  if (typeof costos === 'number') return costos;
  return Object.values(costos || {}).reduce((s, v) => s + (Number(v) || 0), 0);
}

/**
 * VPN con flujo mensual constante (Ec. 8). Recibe los valores "planos"
 * para poder reutilizarla en sensibilidad, escenarios y plazo mínimo.
 */
export function vpnPlano({ inversion, ingreso, costo, tasaIR, vidaUtil, i, n, rescateCS }) {
  const D = inversion / vidaUtil;
  const feo = (ingreso - costo - D) * (1 - tasaIR) + D;   // Ec. 3
  return -inversion + feo * factorPA(i, n) + rescateCS * factorPF(i, n);
}

/** TIR mensual por bisección (equivale a TIR()/TASA() de Excel). */
export function tirMensual(flujos) {
  const vpn = (r) => flujos.reduce((s, f, t) => s + f / Math.pow(1 + r, t), 0);
  let lo = -0.99, hi = 1;
  let flo = vpn(lo);
  if (flo * vpn(hi) > 0) return NaN;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2, fm = vpn(mid);
    if (Math.abs(fm) < 1e-10) return mid;
    if (flo * fm < 0) hi = mid; else { lo = mid; flo = fm; }
  }
  return (lo + hi) / 2;
}

// ---------------------------------------------------------------
// 3. Evaluación completa de una solicitud
// ---------------------------------------------------------------
/**
 * solicitud = { nombre, tipo, inversion, equipo (C$), mensualidad (con IVA), costos, plazo }
 */
export function evaluar(solicitud, prm) {
  prm = Object.assign({}, PARAMETROS_BASE, prm || {});
  const { wacc, i, ke } = derivados(prm);
  const I = Number(solicitud.inversion);
  const n = Math.round(Number(solicitud.plazo));
  const T = prm.tasaIR, V = prm.vidaUtil, m = prm.margenMinimo;

  const P = Number(solicitud.mensualidad) / (1 + prm.iva);   // Ec. 2: mensualidad sin IVA
  const C = costoOperativo(solicitud.costos);                // costo operativo mensual
  const D = I / V;                                           // Ec. 1: depreciación mensual
  const S = Number(solicitud.equipo) * prm.rescate;          // valor de rescate (C$)
  const feo = (P - C - D) * (1 - T) + D;                     // Ec. 3
  const a = factorPA(i, n), f = factorPF(i, n);

  const vpn = -I + feo * a + S * f;                          // Ec. 8
  const vpnExigido = m * I;                                  // margen mínimo
  const ir = (vpn + I) / I;                                  // Ec. 10
  const vae = vpn / a;                                       // VPN mensual equivalente

  // Flujo mes a mes (equivalente a la tabla del Evaluador)
  const flujo = [];
  let acum = -I, acumDesc = -I;
  flujo.push({ t: 0, ingreso: 0, costo: 0, dep: 0, uai: 0, ir: 0, neta: 0, feo: 0, rescate: 0,
    neto: -I, factor: 1, descontado: -I, acum, acumDesc });
  for (let t = 1; t <= n; t++) {
    const uai = P - C - D;
    const impuesto = uai * T;
    const neta = uai - impuesto;
    const feoT = neta + D;
    const resc = t === n ? S : 0;
    const neto = feoT + resc;
    const factor = 1 / Math.pow(1 + i, t);
    acum += feoT; acumDesc += feoT * factor;   // PRI/PRID sin rescate (como en el Excel)
    flujo.push({ t, ingreso: P, costo: C, dep: D, uai, ir: impuesto, neta, feo: feoT, rescate: resc,
      neto, factor, descontado: neto * factor, acum, acumDesc });
  }

  const tirM = tirMensual(flujo.map(r => r.neto));
  const tirA = Math.pow(1 + tirM, 12) - 1;

  // Periodos de recuperación (Ec. 11)
  const pri = feo * n >= I ? I / feo : null;
  const arg = 1 - (I * i) / feo;
  const pridVal = arg > 0 ? -Math.log(arg) / Math.log(1 + i) : Infinity;
  const prid = pridVal <= n ? pridVal : null;

  // Función auxiliar: VPN de esta misma solicitud con otro plazo
  const vpnConPlazo = (k) => vpnPlano({ inversion: I, ingreso: P, costo: C, tasaIR: T, vidaUtil: V, i, n: k, rescateCS: S });

  // Plazo mínimo con el que se cumple el margen (VPN ≥ m·I)
  let plazoMinimo = null;
  for (let k = 1; k <= 60; k++) if (vpnConPlazo(k) >= m * I - TOLERANCIA) { plazoMinimo = k; break; }

  // Mensualidad mínima (con el plazo pedido) para cumplir el margen
  const mensualidadMinSinIVA = P - (vpn - m * I) / ((1 - T) * a);
  const mensualidadMinConIVA = mensualidadMinSinIVA * (1 + prm.iva);
  // CAUE mensual después de IR (definición del Excel: con VPN = 0)
  const caue = (P - vpn / ((1 - T) * a)) * (1 - T);
  // Cargo de instalación que cubre lo que falta para el margen
  const cargo = Math.max(0, m * I - vpn) / (1 - T);

  // Límites del intervalo de decisión
  const invMax = (k) => {
    const ak = factorPA(i, k), fk = factorPF(i, k);
    return ((P - C) * (1 - T) * ak + S * fk) / (1 + m - (T / V) * ak);      // Ec. 14 con margen
  };
  const mensMin = (k) => {  // mensualidad mínima con IVA para el plazo k
    const ak = factorPA(i, k);
    return (P - (vpnConPlazo(k) - m * I) / ((1 - T) * ak)) * (1 + prm.iva);
  };

  let decision;
  if (vpn >= vpnExigido - TOLERANCIA) decision = 'ACEPTAR';
  else if (plazoMinimo !== null && plazoMinimo <= prm.plazoMaximo) decision = 'CONDICIONAR';
  else decision = 'RECHAZAR';

  return {
    solicitud, prm, ke, wacc, i, P, C, D, S, feo, a, f, vpn, vpnExigido, ir, vae, tirM, tirA,
    pri, prid, plazoMinimo, mensualidadMinSinIVA, mensualidadMinConIVA, caue, cargo, decision, flujo,
    intervalo: {
      inversion: { verdeHasta: invMax(n), amarilloHasta: invMax(prm.plazoMaximo), actual: I },
      mensualidad: { verdeDesde: mensMin(n), amarilloDesde: mensMin(prm.plazoMaximo), actual: Number(solicitud.mensualidad) }
    },
    invMax, mensMin, vpnConPlazo
  };
}

// ---------------------------------------------------------------
// 4. Sensibilidad y escenarios
// ---------------------------------------------------------------
export const VARIACIONES = [-0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2];
export const VARIABLES_SENS = [
  { clave: 'inversion', nombre: 'Inversión inicial' },
  { clave: 'ingreso', nombre: 'Mensualidad (ingreso)' },
  { clave: 'costo', nombre: 'Costo operativo' },
  { clave: 'wacc', nombre: 'WACC (costo del dinero)' },
  { clave: 'rescate', nombre: 'Valor de rescate' },
  { clave: 'tasaIR', nombre: 'Tasa de IR' }
];

/** VPN cuando se multiplica cada variable por (1 + cambio). cambios = { inversion: 0.1, ... } */
export function vpnConCambios(ev, cambios) {
  const c = (k) => 1 + (cambios[k] || 0);
  const wacc = ev.wacc * c('wacc');
  const i = Math.pow(1 + wacc, 1 / 12) - 1;
  return vpnPlano({
    inversion: ev.solicitud.inversion * c('inversion'),
    ingreso: ev.P * c('ingreso'),
    costo: ev.C * c('costo'),
    tasaIR: ev.prm.tasaIR * c('tasaIR'),
    vidaUtil: ev.prm.vidaUtil,
    i, n: ev.solicitud.plazo,
    rescateCS: ev.S * c('rescate')
  });
}

export function sensibilidad(ev) {
  return VARIABLES_SENS.map(v => {
    const valores = VARIACIONES.map(d => vpnConCambios(ev, { [v.clave]: d }));
    const base = valores[3];
    const elasticidad = ((valores[5] - valores[1]) / base) / 0.2; // entre −10 % y +10 %
    return { ...v, valores, rango: Math.max(...valores) - Math.min(...valores), elasticidad };
  });
}

export const ESCENARIOS = [
  { nombre: 'Optimista', cambios: { inversion: -0.1, ingreso: 0.1, costo: -0.1, wacc: -0.1 } },
  { nombre: 'Probable (base)', cambios: {} },
  { nombre: 'Pesimista', cambios: { inversion: 0.1, ingreso: -0.1, costo: 0.1, wacc: 0.1 } }
];

export function escenarios(ev) {
  return ESCENARIOS.map(e => {
    const vpn = vpnConCambios(ev, e.cambios);
    const inv = ev.solicitud.inversion * (1 + (e.cambios.inversion || 0));
    return { ...e, vpn, cumple: vpn >= ev.prm.margenMinimo * inv };
  });
}

// ---------------------------------------------------------------
// 5. Comparación de dos solicitudes
// ---------------------------------------------------------------
/**
 * Regla: solo compiten las que cumplen el margen. Con el mismo plazo gana el mayor VPN;
 * con plazos distintos gana el mayor VPN mensual equivalente (VAE). Si hay presupuesto
 * se descarta la que no cabe, y si caben las dos y ambas cumplen, se pueden hacer ambas.
 */
export function comparar(evA, evB, presupuesto) {
  const etiqueta = ['A', 'B'];
  const evs = [evA, evB];
  const cabe = evs.map(e => !(presupuesto > 0) || e.solicitud.inversion <= presupuesto);
  const cumple = evs.map(e => e.decision === 'ACEPTAR');
  const mismoPlazo = evA.solicitud.plazo === evB.solicitud.plazo;
  const criterio = mismoPlazo ? 'VPN' : 'VAE';
  const valor = (e) => (mismoPlazo ? e.vpn : e.vae);
  const candidatos = [0, 1].filter(k => cumple[k] && cabe[k]);

  let ganador = null, ambas = false, explicacion;
  const sumaInv = evA.solicitud.inversion + evB.solicitud.inversion;
  if (candidatos.length === 0) {
    explicacion = 'Ninguna de las dos cumple el margen mínimo' + (presupuesto > 0 ? ' dentro del presupuesto' : '') +
      '. No conviene invertir en ninguna tal como vienen; revise las condiciones que propone el evaluador.';
  } else if (candidatos.length === 1) {
    ganador = etiqueta[candidatos[0]];
    const otra = 1 - candidatos[0];
    explicacion = `Solo la solicitud ${ganador} cumple el margen mínimo` +
      (!cabe[otra] ? ` (la ${etiqueta[otra]} no cabe en el presupuesto)` : '') + '.';
  } else {
    const k = valor(evA) >= valor(evB) ? 0 : 1;
    ganador = etiqueta[k];
    ambas = presupuesto > 0 && sumaInv <= presupuesto;
    explicacion = `Las dos cumplen. Conviene más la ${ganador} porque su ${criterio === 'VPN' ? 'VPN' : 'VPN mensual equivalente (VAE)'} es mayor` +
      (criterio === 'VAE' ? ' (los plazos son distintos, así que se compara el valor que crea cada mes)' : '') + '.' +
      (ambas ? ' Además el presupuesto alcanza para hacer las dos.' : (presupuesto > 0 ? ' El presupuesto no alcanza para ambas, así que se elige esta.' : ''));
  }
  return { ganador, ambas, criterio, explicacion, cabe, cumple, sumaInv };
}

// ---------------------------------------------------------------
// 6. Datos de referencia: desgloses y los seis casos de prueba
// ---------------------------------------------------------------
export const TIPO_CAMBIO = 36.6243;                       // usado solo para convertir el equipo una vez
export const EQUIPO_CS = Math.round(45 * TIPO_CAMBIO * 100) / 100; // C$ 1,648.09

export const COMPONENTES_COSTO = [
  { clave: 'anchoBanda', nombre: 'Ancho de banda (capacidad de internet)' },
  { clave: 'soporte', nombre: 'Soporte técnico y atención al cliente' },
  { clave: 'mantenimiento', nombre: 'Mantenimiento de la red' },
  { clave: 'administracion', nombre: 'Facturación y administración' }
];

export const PLANES = {
  Residencial: { mensualidad: 1150, costos: { anchoBanda: 150, soporte: 60, mantenimiento: 60, administracion: 30 } },
  Empresarial: { mensualidad: 4025, costos: { anchoBanda: 600, soporte: 200, mantenimiento: 150, administracion: 100 } }
};

const caso = (id, nombre, tipo, inversion, plazo) => ({
  id, nombre, tipo, inversion, plazo, equipo: EQUIPO_CS,
  mensualidad: PLANES[tipo].mensualidad, costos: Object.assign({}, PLANES[tipo].costos)
});

export const CASOS_PRUEBA = [
  caso('C1', 'Residencial cerca de la red (≈100 m)', 'Residencial', 4280.58, 24),
  caso('C2', 'Residencial a distancia media (≈300 m)', 'Residencial', 11845.55, 24),
  caso('C3', 'Residencial lejos de la red (≈500 m)', 'Residencial', 20875.50, 24),
  caso('C4', 'Residencial a distancia media, contrato corto', 'Residencial', 11845.55, 12),
  caso('C5', 'Empresarial lejos de la red (≈500 m)', 'Empresarial', 20875.50, 24),
  caso('C6', 'Empresarial muy lejos (≈900 m), contrato corto', 'Empresarial', 42042.09, 12)
];

/** Solicitud aleatoria pero realista, SOLO para demostración. */
export function solicitudDemo(azar = Math.random) {
  const tipo = azar() < 0.65 ? 'Residencial' : 'Empresarial';
  const plan = PLANES[tipo];
  const rango = tipo === 'Residencial' ? [3500, 25000] : [8000, 50000];
  const inversion = Math.round((rango[0] + azar() * (rango[1] - rango[0])) * 100) / 100;
  const plazo = [12, 18, 24, 36][Math.floor(azar() * 4)];
  const ajuste = (v) => Math.round(v * (0.9 + azar() * 0.2));   // ±10 % en cada costo
  const costos = {};
  Object.keys(plan.costos).forEach(k => { costos[k] = ajuste(plan.costos[k]); });
  return { nombre: `Demostración – ${tipo.toLowerCase()} (${plazo} meses)`, tipo, inversion,
    equipo: EQUIPO_CS, mensualidad: plan.mensualidad, costos, plazo, demo: true };
}

// ---------------------------------------------------------------
// 7. Puntos de equilibrio (límites para cumplir justo el margen)
// ---------------------------------------------------------------
/** WACC anual con el que VPN = margen × inversión (bisección). null si ni con WACC ≈ 0 se cumple. */
export function waccMaximo(ev) {
  const objetivo = ev.vpnExigido;
  const f = (w) => vpnConCambios(ev, { wacc: w / ev.wacc - 1 }) - objetivo;
  let lo = 0.0001, hi = 20;
  if (f(lo) < 0) return null;
  if (f(hi) > 0) return Infinity;
  for (let k = 0; k < 100; k++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return lo;
}

/** Costo operativo mensual máximo con el que todavía se cumple el margen. */
export function costoMaximo(ev) {
  return ev.C + (ev.vpn - ev.vpnExigido) / ((1 - ev.prm.tasaIR) * ev.a);
}
