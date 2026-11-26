/** Marca los resultados que salen de datos aleatorios de demostración. */
export default function EtiquetaDemo({ visible }) {
  return visible ? <span className="etiqueta-demo">Datos de demostración</span> : null;
}
