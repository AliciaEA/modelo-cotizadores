import { cx } from '../../../utils/cx';

/** Recuadro de veredicto de color (clase "ok" | "warn" | "bad") con título grande y explicación. */
export default function Decision({ clase, titulo, compacta = false, tituloClassName, children }) {
  return (
    <div className={cx('decision', compacta && 'compacta', clase)}>
      <div className={cx('titulo', tituloClassName)}>{titulo}</div>
      {children}
    </div>
  );
}
