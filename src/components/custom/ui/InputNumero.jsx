import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../../utils/cx';
import { contarSignificativos, formatearMiles, limpiarNumero, posicionTras } from '../../../utils/numero';

/**
 * Casilla numérica con separador de miles mientras se escribe.
 * valor: texto limpio (como "4280.58"). onCambio recibe el texto limpio, sin comas.
 * El resto de props (id, aria-label, onBlur, …) va directo al <input>.
 */
export default function InputNumero({ valor, onCambio, className, ...props }) {
  const ref = useRef(null);
  // Posición del cursor que hay que restaurar después de reformatear el texto
  const cursor = useRef(null);

  useLayoutEffect(() => {
    if (cursor.current != null && ref.current) {
      ref.current.setSelectionRange(cursor.current, cursor.current);
      cursor.current = null;
    }
  });

  const cambiar = (e) => {
    const { value, selectionStart } = e.target;
    const limpio = limpiarNumero(value);
    const antes = contarSignificativos(value.slice(0, selectionStart ?? value.length));
    cursor.current = posicionTras(formatearMiles(limpio), antes);
    onCambio(limpio);
  };

  return (
    <input
      ref={ref}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      {...props}
      className={cx('numero', className)}
      value={formatearMiles(valor)}
      onChange={cambiar}
    />
  );
}
