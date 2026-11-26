import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Sidebar from '../sidebar/Sidebar';
import Footer from './Footer';
import AvisoParametros from './AvisoParametros';
import Cargando from './Cargando';
import { useParametros } from '../../hooks/useParametros';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useMediaQuery, MOVIL } from '../../hooks/useMediaQuery';
import { PAGINAS, NOMBRE_APP } from '../../routes/paginas';
import { cx } from '../../utils/cx';

/**
 * Layout de dos columnas: sidebar (parte del contenido, no encima) + contenido.
 * Cerrada en escritorio queda la franja de íconos; en móvil la sidebar se superpone
 * con un velo oscuro detrás y arranca cerrada.
 */
export default function Layout() {
  const { modificados } = useParametros();
  const { pathname } = useLocation();
  const movil = useMediaQuery(MOVIL);

  // En escritorio se recuerda entre visitas ("cot.sidebar"); en móvil siempre arranca cerrada
  const [abiertaEscritorio, setAbiertaEscritorio] = useLocalStorage('sidebar', true);
  const [abiertaMovil, setAbiertaMovil] = useState(false);
  const [movilPrevio, setMovilPrevio] = useState(movil);
  if (movil !== movilPrevio) {
    setMovilPrevio(movil);
    setAbiertaMovil(false);
  }
  const abierta = movil ? abiertaMovil : abiertaEscritorio;
  const alternar = () => (movil ? setAbiertaMovil(!abiertaMovil) : setAbiertaEscritorio(!abiertaEscritorio));
  const cerrarMovil = () => setAbiertaMovil(false);

  // Sin animación al cargar; se activa después del primer pintado
  const [animar, setAnimar] = useState(false);
  useEffect(() => {
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setAnimar(true)); });
    return () => cancelAnimationFrame(id);
  }, []);

  // Escape cierra la sidebar en móvil
  useEffect(() => {
    if (!(movil && abiertaMovil)) return undefined;
    const alPresionar = (e) => { if (e.key === 'Escape') setAbiertaMovil(false); };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [movil, abiertaMovil]);

  // Título de la pestaña y scroll arriba al cambiar de página
  useEffect(() => {
    const pagina = PAGINAS.find((p) => p.path === pathname);
    document.title = pagina ? `${pagina.titulo} · ${NOMBRE_APP}` : NOMBRE_APP;
    window.scrollTo(0, 0);
  }, [pathname]);

  const textoBoton = abierta ? 'Cerrar menú' : 'Abrir menú';

  return (
    <>
      <div className={cx('layout', !abierta && 'colapsado', animar && 'animar')}>
        <Sidebar inert={!abierta && movil} onNavegar={movil ? cerrarMovil : undefined} />
        <div className="contenido">
          {modificados && <AvisoParametros />}
          <main>
            <Suspense fallback={<Cargando />}>
              <Outlet />
            </Suspense>
          </main>
          <Footer />
        </div>
      </div>
      <div className={cx('sidebar-velo', abierta && movil && 'visible')} aria-hidden="true" onClick={cerrarMovil} />
      <button
        type="button"
        className="btn-sidebar"
        aria-controls="sidebar"
        aria-expanded={abierta}
        aria-label={textoBoton}
        title={textoBoton}
        onClick={alternar}
      >
        {abierta ? <ChevronLeft size={20} className="icono" /> : <ChevronRight size={20} className="icono" />}
      </button>
    </>
  );
}
