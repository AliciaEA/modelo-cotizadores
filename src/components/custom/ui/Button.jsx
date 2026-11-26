import { cx } from '../../../utils/cx';

const VARIANTES = {
  default: '',
  primario: 'primario',
  demo: 'demo',          // borde punteado: acciones de demostración
  peligro: 'peligro',    // borrar / restaurar
  enlace: 'enlace',      // parece un enlace
  'enlace-fuerte': 'enlace fuerte',
  icono: 'btn-icono',    // redondo, solo ícono
};

/** Botón único de la app (estilos en styles/components/button.css). */
export default function Button({ variant = 'default', leftIcon, className, type = 'button', children, ...props }) {
  return (
    <button type={type} className={cx(VARIANTES[variant], leftIcon && 'con-icono', className) || undefined} {...props}>
      {leftIcon}
      {children}
    </button>
  );
}
