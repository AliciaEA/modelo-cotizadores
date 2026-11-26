import { useState } from 'react';
import InputNumero from '../../components/custom/ui/InputNumero';
import { cx } from '../../utils/cx';

/**
 * Casilla de un parámetro. Se escribe libremente y el cambio se aplica al salir de la casilla
 * o con Enter (como el evento "change" de la versión HTML). Los % se muestran como 10 y se guardan como 0.10.
 */
export default function InputParametro({ valor, porcentaje, cambiado, onCommit, ...props }) {
  const mostrar = (v) => String(porcentaje ? +(v * 100).toFixed(4) : v);
  const [texto, setTexto] = useState(() => mostrar(valor));

  const aplicar = () => {
    const v = Number(texto);
    if (texto.trim() === '' || !Number.isFinite(v)) { setTexto(mostrar(valor)); return; }
    onCommit(porcentaje ? v / 100 : v);
  };

  return (
    <InputNumero
      className={cx('input-param', cambiado && 'cambiado')}
      valor={texto}
      onCambio={setTexto}
      onBlur={aplicar}
      onKeyDown={(e) => { if (e.key === 'Enter') aplicar(); }}
      {...props}
    />
  );
}
