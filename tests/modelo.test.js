// Pruebas automáticas: la página debe dar los mismos números que el Excel (informe, Tablas 13, 14 y 16).
// Ejecutar con:  node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/modelo.js');

const cerca = (real, esperado, tol, msg) =>
  assert.ok(Math.abs(real - esperado) <= tol, `${msg}: obtuvo ${real}, esperaba ${esperado}`);

// Con margen 0 el modelo es exactamente el del Excel (regla VPN ≥ 0)
const EXCEL = { margenMinimo: 0 };

test('WACC y tasa mensual (Parametros)', () => {
  const d = M.derivados(M.PARAMETROS_BASE);
  cerca(d.ke, 0.12476, 1e-5, 'Ke');
  cerca(d.wacc * 100, 10.3388, 1e-3, 'WACC %');
  cerca(d.i * 100, 0.8232, 1e-4, 'i mensual %');
});

test('Caso 2 igual que el cálculo manual de la semana 4 (Tabla 14)', () => {
  const ev = M.evaluar(M.CASOS_PRUEBA[1], EXCEL);
  cerca(ev.C, 300, 1e-9, 'Costo operativo (suma del desglose)');
  cerca(ev.feo, 549.23, 0.01, 'FEO');
  cerca(ev.vpn, 747.96, 0.01, 'VPN');
  cerca(ev.tirA * 100, 16.95, 0.01, 'TIR anual %');
  cerca(ev.pri, 21.57, 0.01, 'PRI');
  cerca(ev.prid, 23.84, 0.01, 'PRID');
  cerca(ev.mensualidadMinConIVA, 1093.37, 0.01, 'Mensualidad mínima con IVA');
  assert.strictEqual(ev.plazoMinimo, 23);
});

test('Los seis casos dan el VPN y la decisión de la Tabla 13 (regla anterior)', () => {
  const esperado = [
    [7492.24, 'ACEPTAR'], [747.96, 'ACEPTAR'], [-7302.37, 'RECHAZAR'],
    [-4847.52, 'CONDICIONAR'], [19276.59, 'ACEPTAR'], [-19382.91, 'CONDICIONAR']
  ];
  M.CASOS_PRUEBA.forEach((c, k) => {
    const ev = M.evaluar(c, EXCEL);
    cerca(ev.vpn, esperado[k][0], 0.01, `VPN ${c.id}`);
    assert.strictEqual(ev.decision, esperado[k][1], `Decisión ${c.id}`);
  });
});

test('Inversión máxima del criterio rápido (Tabla 16)', () => {
  const r = M.evaluar(M.CASOS_PRUEBA[1], EXCEL);
  cerca(r.invMax(12), 6705.52, 0.01, 'Residencial 12 m');
  cerca(r.invMax(24), 12684.52, 0.01, 'Residencial 24 m');
  cerca(r.invMax(36), 18733.97, 0.01, 'Residencial 36 m');
  const e = M.evaluar(M.CASOS_PRUEBA[4], EXCEL);
  cerca(e.invMax(24), 42497.79, 0.01, 'Empresarial 24 m');
});

test('Sensibilidad del Caso 2 (Tabla 15)', () => {
  const s = M.sensibilidad(M.evaluar(M.CASOS_PRUEBA[1], EXCEL));
  const porClave = Object.fromEntries(s.map(v => [v.clave, v]));
  cerca(porClave.ingreso.elasticidad, 20.31, 0.01, 'Elasticidad tarifa');
  cerca(porClave.inversion.elasticidad, -14.12, 0.01, 'Elasticidad inversión');
  cerca(porClave.ingreso.valores[2], -11, 1, 'VPN tarifa −5 %');
});

test('Regla nueva: IR ≥ 1.10', () => {
  const ev = M.evaluar(M.CASOS_PRUEBA[1]);
  cerca(ev.vpnExigido, 1184.56, 0.01, 'VPN exigido = 10 % de la inversión');
  assert.strictEqual(ev.decision, 'CONDICIONAR');
  // En el límite de inversión verde, el VPN es justo el 10 % de la inversión
  const lim = ev.intervalo.inversion.verdeHasta;
  const enLimite = M.evaluar({ ...M.CASOS_PRUEBA[1], inversion: lim });
  cerca(enLimite.vpn, 0.10 * lim, 0.01, 'VPN en el límite');
  // Con la mensualidad mínima, también
  const conMin = M.evaluar({ ...M.CASOS_PRUEBA[1], mensualidad: ev.mensualidadMinConIVA });
  cerca(conMin.ir, 1.10, 1e-6, 'IR con mensualidad mínima');
  assert.strictEqual(conMin.decision, 'ACEPTAR');
});

test('Comparación: con plazos distintos usa VAE', () => {
  const a = M.evaluar(M.CASOS_PRUEBA[0]); // C1, 24 m
  const b = M.evaluar(M.CASOS_PRUEBA[4]); // C5, 24 m
  const r = M.comparar(a, b, 0);
  assert.strictEqual(r.criterio, 'VPN');
  assert.strictEqual(r.ganador, 'B');
  const r2 = M.comparar(a, b, 10000); // B no cabe
  assert.strictEqual(r2.ganador, 'A');
  const c = M.evaluar({ ...M.CASOS_PRUEBA[4], plazo: 36 });
  assert.strictEqual(M.comparar(a, c, 0).criterio, 'VAE');
});
