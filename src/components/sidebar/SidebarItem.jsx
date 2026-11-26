import { NavLink } from 'react-router-dom';
import { cx } from '../../utils/cx';

/** Enlace del menú: NavLink marca la página actual (clase "activo" y aria-current="page"). */
export default function SidebarItem({ to, icono: Icono, children, onClick }) {
  return (
    <NavLink
      to={to}
      end
      title={typeof children === 'string' ? children : undefined}
      className={({ isActive }) => cx('sidebar-item', isActive && 'activo')}
      onClick={onClick}
    >
      {Icono && <Icono size={20} className="icono" aria-hidden="true" />}
      <span>{children}</span>
    </NavLink>
  );
}
