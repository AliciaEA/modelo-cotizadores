import { cx } from '../../../utils/cx';

/**
 * Tabla genérica con scroll horizontal.
 *
 * columns: [{ key, header, izq?, ajustar?, render?(fila, i), className?(fila, i), style?(fila, i) }]
 *   - izq: alinea a la izquierda (por defecto los números van a la derecha)
 *   - ajustar: permite que el texto ocupe varias líneas
 * rows: datos; rowKey(fila, i): clave de cada fila; rowClassName(fila, i): clase de la fila
 * footer: contenido del <tfoot>; caption: leyenda de la tabla
 */
export default function DataTable({ columns, rows, rowKey = (_, i) => i, rowClassName, footer, caption, className }) {
  return (
    <div className="tabla-wrap">
      <table className={className}>
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c, j) => (
              <th key={c.key ?? j} className={cx(c.izq && 'izq', c.ajustar && 'ajustar') || undefined}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((fila, i) => (
            <tr key={rowKey(fila, i)} className={rowClassName?.(fila, i) || undefined}>
              {columns.map((c, j) => (
                <td
                  key={c.key ?? j}
                  className={cx(c.izq && 'izq', c.ajustar && 'ajustar', c.className?.(fila, i)) || undefined}
                  style={c.style?.(fila, i)}
                >
                  {c.render ? c.render(fila, i) : fila[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}
