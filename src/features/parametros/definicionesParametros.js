/** Cada parámetro de la empresa: de dónde sale y qué lo haría cambiar. */
export const DEFINICIONES = [
  { clave: 'inflacion', nombre: 'Inflación anual (f)', unidad: '%', tipo: 'mercado', fuente: 'INIDE: inflación interanual a julio de 2026 (4.0 %).', cuando: 'Cuando INIDE publique un nuevo dato.' },
  { clave: 'premioRiesgo', nombre: 'Premio al riesgo (p)', unidad: '%', tipo: 'politica', fuente: 'Riesgo de retiro o mora del cliente.', cuando: 'Si sube o baja la mora de los clientes.' },
  { clave: 'rendimiento', nombre: 'Rendimiento esperado (r)', unidad: '%', tipo: 'mercado', fuente: 'Mayor que la tasa de depósitos del BCN (4.50 %).', cuando: 'Si cambian las tasas de depósito.' },
  { clave: 'proporcionCapital', nombre: 'Proporción de capital propio (E/V)', unidad: '%', tipo: 'politica', fuente: 'Estructura de financiamiento mixta: 60 % propio, 40 % deuda.', cuando: 'Si la empresa se endeuda más o menos.' },
  { clave: 'costoDeuda', nombre: 'Costo de la deuda (Kd)', unidad: '%', tipo: 'mercado', fuente: 'Tasa promedio de créditos bancarios, mayo 2026 (BCN, citado por La Prensa).', cuando: 'Cuando cambian las tasas de los bancos.' },
  { clave: 'tasaIR', nombre: 'Tasa de IR (T)', unidad: '%', tipo: 'ley', fuente: 'Ley 822, tasa general del IR de rentas de actividades económicas.', cuando: 'Solo si cambia la ley.' },
  { clave: 'iva', nombre: 'IVA', unidad: '%', tipo: 'ley', fuente: 'Ley 822. Se resta de la mensualidad porque no es ingreso de la empresa.', cuando: 'Solo si cambia la ley.' },
  { clave: 'vidaUtil', nombre: 'Vida útil de la instalación', unidad: 'meses', tipo: 'ley', fuente: 'Depreciación en línea recta (único método fiscal en la Ley 822).', cuando: 'Si cambia la tabla de depreciación.' },
  { clave: 'plazoMaximo', nombre: 'Plazo máximo de contrato', unidad: 'meses', tipo: 'politica', fuente: 'Plazo más largo que ofrece Ventas.', cuando: 'Si Ventas ofrece contratos más largos.' },
  { clave: 'rescate', nombre: 'Rescate del equipo al final', unidad: '%', tipo: 'politica', fuente: 'Parte del valor del ONT/router que se recupera al terminar el contrato.', cuando: 'Si cambia el estado en que se recuperan los equipos.' },
  { clave: 'margenMinimo', nombre: 'Margen mínimo exigido (VPN / inversión)', unidad: '%', tipo: 'politica', fuente: 'Sale del análisis de sensibilidad: un margen del 10 % resiste una baja de 5 % en la mensualidad.', cuando: 'Si la gerencia quiere más o menos seguridad.' },
];

export const ETIQUETAS_TIPO = {
  ley: 'Fijo por ley',
  politica: 'Política de la empresa',
  mercado: 'Se actualiza con el mercado',
};
