import { Link } from 'react-router-dom';
import { Router } from 'lucide-react';
import { NOMBRE_APP } from '../../routes/paginas';

export default function SidebarHeader({ onNavegar }) {
  return (
    <Link className="sidebar-cab" to="/" title={NOMBRE_APP} onClick={onNavegar}>
      <span className="sidebar-logo"><Router size={20} className="icono" aria-hidden="true" /></span>
      <span className="sidebar-titulo">
        <strong>{NOMBRE_APP}</strong>
        <small>Evaluador de solicitudes</small>
      </span>
    </Link>
  );
}
