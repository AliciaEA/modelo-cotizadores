/** Encabezado numerado de cada paso del reporte ("1 Los datos", "2 El veredicto"…). */
export default function Paso({ n, children }) {
  return (
    <div className="paso">
      <span className="n">{n}</span>
      <h2>{children}</h2>
    </div>
  );
}
