import { cx } from '../../../utils/cx';

/**
 * Etiqueta + control + ayuda, al estilo del TextBox de rrhh: label chico y gris,
 * caja compacta y anillo de color al enfocar. El control va como children.
 */
export default function Campo({ label, unidad, ayuda, ancho = false, className, children }) {
  return (
    <label className={cx('campo', ancho && 'ancho', className)}>
      <span>
        {label}
        {unidad && <> <em>{unidad}</em></>}
      </span>
      {children}
      {ayuda && <small>{ayuda}</small>}
    </label>
  );
}
