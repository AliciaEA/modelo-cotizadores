/** Descarga la tabla de casos como CSV (con BOM para que Excel respete las tildes). */
export function exportarCasosCsv(filas, nombreArchivo = 'casos-cotizadores.csv') {
  const encabezado = ['Caso', 'Descripción', 'Inversión C$', 'Mensualidad C$', 'Costo operativo C$', 'Plazo', 'FEO C$', 'VPN C$', 'VPN exigido C$', 'Índice de rentabilidad', 'TIR anual', 'Decisión'];
  const lineas = filas.map(({ etiqueta, s, ev }) => [
    etiqueta, s.nombre, s.inversion, s.mensualidad, ev.C, s.plazo, ev.feo.toFixed(2), ev.vpn.toFixed(2),
    ev.vpnExigido.toFixed(2), ev.ir.toFixed(3), (ev.tirA * 100).toFixed(2) + ' %', ev.decision,
  ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));

  const blob = new Blob(['﻿' + [encabezado.join(','), ...lineas].join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
