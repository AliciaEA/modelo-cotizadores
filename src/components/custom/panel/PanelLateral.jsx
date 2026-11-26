import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PanelRightClose, PanelRightOpen, Settings2 } from 'lucide-react';
import Button from '../ui/Button';
import { leer, guardar } from '../../../services/almacenamiento';
import { cx } from '../../../utils/cx';

const ANCHO = { min: 240, base: 280, max: 560 };

/**
 * Columna derecha con secciones (Cargar, Configuración…).
 * - Se ensancha o angosta arrastrando su borde izquierdo o con las flechas (doble clic restablece).
 * - Se oculta con un botón; oculta queda una franja con un ícono por sección.
 * El ancho y si está oculta se recuerdan entre páginas ("cot.lateral.ancho" / "cot.lateral.oculta").
 *
 * secciones: [{ id, titulo, icono?: Componente de lucide, corto?: letra sobre el ícono, contenido }]
 */
export default function PanelLateral({ secciones, ariaLabel = 'Cargar y configurar' }) {
  const asideRef = useRef(null);
  const seccionRefs = useRef({});
  const irA = useRef(null);
  const [oculta, setOculta] = useState(() => leer('lateral.oculta', false));
  const [ancho, setAncho] = useState(() => leer('lateral.ancho', ANCHO.base));
  const [maximo, setMaximo] = useState(ANCHO.max);
  const [arrastrando, setArrastrando] = useState(false);

  const calcularMaximo = useCallback(() => {
    const cont = asideRef.current?.parentElement?.getBoundingClientRect().width || 1200;
    return Math.max(ANCHO.min, Math.min(ANCHO.max, Math.round(cont * 0.55)));
  }, []);
  const limitar = useCallback((w, max) => Math.round(Math.max(ANCHO.min, Math.min(max, w))), []);

  // El máximo depende del ancho disponible: se mide al montar y al cambiar el tamaño de la ventana
  useLayoutEffect(() => {
    const medir = () => setMaximo(calcularMaximo());
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [calcularMaximo]);
  const anchoVisible = limitar(ancho, maximo);

  const cambiarOculta = (valor) => {
    setOculta(valor);
    guardar('lateral.oculta', valor);
  };
  const ponerAncho = (w) => {
    const v = limitar(w, maximo);
    setAncho(v);
    guardar('lateral.ancho', v);
  };

  // Desde la franja de íconos: mostrar el panel y llevar el foco a esa sección
  useEffect(() => {
    if (oculta || !irA.current) return;
    const p = seccionRefs.current[irA.current];
    irA.current = null;
    p?.scrollIntoView({ block: 'nearest' });
    p?.querySelector('button, input, a')?.focus({ preventScroll: true });
  }, [oculta]);

  // Arrastrar el borde: hacia la izquierda ensancha, hacia la derecha angosta
  const alPresionar = (e) => {
    if (oculta || e.button !== 0) return;
    e.preventDefault();
    const asa = e.currentTarget;
    asa.setPointerCapture(e.pointerId);
    const x0 = e.clientX, w0 = anchoVisible;
    let ultimo = w0;
    setArrastrando(true);
    const mover = (ev) => { ultimo = limitar(w0 + (x0 - ev.clientX), maximo); setAncho(ultimo); };
    const soltar = () => {
      asa.removeEventListener('pointermove', mover);
      asa.removeEventListener('pointerup', soltar);
      asa.removeEventListener('pointercancel', soltar);
      setArrastrando(false);
      guardar('lateral.ancho', ultimo);
    };
    asa.addEventListener('pointermove', mover);
    asa.addEventListener('pointerup', soltar);
    asa.addEventListener('pointercancel', soltar);
  };

  // Mientras se arrastra: cursor de redimensionar en toda la página y sin seleccionar texto
  useEffect(() => {
    document.body.classList.toggle('redimensionando', arrastrando);
    return () => document.body.classList.remove('redimensionando');
  }, [arrastrando]);

  const alTeclear = (e) => {
    const paso = e.shiftKey ? 64 : 16;
    if (e.key === 'ArrowLeft') ponerAncho(anchoVisible + paso);
    else if (e.key === 'ArrowRight') ponerAncho(anchoVisible - paso);
    else if (e.key === 'Home') ponerAncho(ANCHO.min);
    else if (e.key === 'End') ponerAncho(maximo);
    else return;
    e.preventDefault();
  };

  const textoBoton = oculta ? 'Mostrar el panel' : 'Ocultar el panel';

  return (
    <aside
      ref={asideRef}
      className={cx('lateral', oculta && 'oculta')}
      style={{ '--ancho-lateral': anchoVisible + 'px' }}
      aria-label={ariaLabel}
    >
      <div
        className="lateral-asa"
        tabIndex={0}
        role="separator"
        aria-orientation="vertical"
        aria-label="Cambiar el ancho del panel (arrastrar o usar las flechas; doble clic restablece)"
        aria-valuemin={ANCHO.min}
        aria-valuemax={maximo}
        aria-valuenow={anchoVisible}
        title="Arrastre para cambiar el ancho · doble clic para restablecer"
        onPointerDown={alPresionar}
        onDoubleClick={() => ponerAncho(ANCHO.base)}
        onKeyDown={alTeclear}
      />

      <div className="lateral-cab">
        <span>Opciones</span>
        <Button
          variant="icono"
          aria-controls="lateral-cuerpo"
          aria-expanded={!oculta}
          aria-label={textoBoton}
          title={textoBoton}
          onClick={() => cambiarOculta(!oculta)}
        >
          {oculta ? <PanelRightOpen size={18} className="icono" /> : <PanelRightClose size={18} className="icono" />}
        </Button>
      </div>

      <div className="lateral-riel">
        {secciones.map((s) => {
          const Icono = s.icono || Settings2;
          return (
            <Button
              key={s.id}
              variant="icono"
              title={s.titulo}
              aria-label={s.titulo}
              onClick={() => { irA.current = s.id; cambiarOculta(false); }}
            >
              <Icono size={18} className="icono" />
              {s.corto && <span className="riel-letra">{s.corto}</span>}
            </Button>
          );
        })}
      </div>

      <div className="lateral-cuerpo" id="lateral-cuerpo" hidden={oculta}>
        {secciones.map((s) => (
          <div key={s.id} className="panel" ref={(el) => { seccionRefs.current[s.id] = el; }}>
            <h3>{s.titulo}</h3>
            {s.contenido}
          </div>
        ))}
      </div>
    </aside>
  );
}
