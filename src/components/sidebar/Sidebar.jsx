import SidebarHeader from './SidebarHeader';
import SidebarItem from './SidebarItem';
import { PAGINAS } from '../../routes/paginas';

export default function Sidebar({ inert, onNavegar }) {
  return (
    <aside className="sidebar" id="sidebar" inert={inert}>
      <div className="sidebar-interior">
        <SidebarHeader onNavegar={onNavegar} />
        <nav className="sidebar-nav" aria-label="Páginas">
          {PAGINAS.map((p) => (
            <SidebarItem key={p.path} to={p.path} icono={p.icono} onClick={onNavegar}>
              {p.etiqueta}
            </SidebarItem>
          ))}
        </nav>
        <div className="sidebar-pie">Ingeniería Económica<br />Universidad Americana · 2026</div>
      </div>
    </aside>
  );
}
