import { cx } from '../../utils/cx';

/** Tarjetas "Opción A / B / C" con lo que haría falta para aceptar. La primera es la recomendada. */
export default function OpcionesAceptar({ opciones }) {
  return (
    <div className="opciones">
      {opciones.map((o, k) => (
        <div key={o.titulo} className={cx('opcion', k === 0 && 'recomendada')}>
          <div className="cab">Opción {'ABC'[k]}{k === 0 && <b>Recomendada</b>}</div>
          <h3>{o.titulo}</h3>
          <div className="monto">{o.monto}</div>
          <p>{o.detalle}</p>
        </div>
      ))}
    </div>
  );
}
