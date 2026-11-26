import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../../utils/cx';

/**
 * Lista desplegable propia (adaptada del ComboBox de rrhh_react_maces).
 *
 * options: [{ value, label }] o grupos [{ grupo: 'Título', opciones: [{ value, label }] }]
 * value: valor elegido ('' = ninguno: se muestra el placeholder)
 * onChange(value): al elegir una opción
 *
 * La lista va en un portal con position: fixed para que no la recorte un contenedor
 * con scroll (p. ej. el panel lateral). Se abre debajo del botón, o arriba si no cabe.
 */
export default function ComboBox({ value = '', onChange, options, placeholder = 'Seleccione…', ariaLabel, id }) {
  const [abierto, setAbierto] = useState(false);
  const cajaRef = useRef(null);
  const botonRef = useRef(null);
  const listaRef = useRef(null);
  const idLista = useId();

  const grupos = options.some((o) => o.opciones) ? options : [{ grupo: null, opciones: options }];
  const elegida = grupos.flatMap((g) => g.opciones).find((o) => String(o.value) === String(value));

  const cerrar = useCallback((enfocar) => {
    setAbierto(false);
    if (enfocar) botonRef.current?.focus();
  }, []);

  const posicionar = useCallback(() => {
    const boton = botonRef.current, lista = listaRef.current;
    if (!boton || !lista) return;
    const r = boton.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { cerrar(false); return; }
    Object.assign(lista.style, { minWidth: r.width + 'px', maxHeight: '', top: '', bottom: '' });
    const w = lista.offsetWidth, h = lista.offsetHeight;
    const abajo = window.innerHeight - r.bottom, arriba = r.top;
    const haciaArriba = abajo < h + 12 && arriba > abajo;
    let x = r.left;
    if (x + w > window.innerWidth - 8) x = Math.max(8, r.right - w);
    lista.style.left = x + 'px';
    if (haciaArriba) lista.style.bottom = (window.innerHeight - r.top + 6) + 'px';
    else lista.style.top = (r.bottom + 6) + 'px';
    lista.style.maxHeight = Math.max(120, Math.min(260, (haciaArriba ? arriba : abajo) - 16)) + 'px';
  }, [cerrar]);

  // Al abrir: colocar la lista y enfocar la opción elegida (o la primera)
  useLayoutEffect(() => {
    if (!abierto) return;
    posicionar();
    const lista = listaRef.current;
    const op = lista?.querySelector('[aria-selected="true"]') || lista?.querySelector('.combo-op');
    if (op) { op.focus({ preventScroll: true }); op.scrollIntoView({ block: 'nearest' }); }
  }, [abierto, posicionar]);

  // Mientras está abierta: seguir al botón si algo se desplaza y cerrar al hacer clic fuera
  useEffect(() => {
    if (!abierto) return undefined;
    const alDesplazar = (e) => { if (e.target !== listaRef.current) posicionar(); };
    const alClicFuera = (e) => {
      if (!cajaRef.current?.contains(e.target) && !listaRef.current?.contains(e.target)) cerrar(false);
    };
    window.addEventListener('scroll', alDesplazar, true);
    window.addEventListener('resize', posicionar);
    document.addEventListener('mousedown', alClicFuera);
    return () => {
      window.removeEventListener('scroll', alDesplazar, true);
      window.removeEventListener('resize', posicionar);
      document.removeEventListener('mousedown', alClicFuera);
    };
  }, [abierto, posicionar, cerrar]);

  const elegir = (op) => {
    cerrar(true);
    onChange?.(op.value);
  };

  const teclaLista = (e) => {
    const ops = [...listaRef.current.querySelectorAll('.combo-op')];
    const i = ops.indexOf(document.activeElement);
    const ir = (k) => { if (ops[k]) { e.preventDefault(); ops[k].focus(); } };
    if (e.key === 'ArrowDown') ir(Math.min(ops.length - 1, i + 1));
    else if (e.key === 'ArrowUp') ir(Math.max(0, i - 1));
    else if (e.key === 'Home') ir(0);
    else if (e.key === 'End') ir(ops.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); cerrar(true); }
    else if (e.key === 'Tab') cerrar(false);
  };

  const hayOpciones = grupos.some((g) => g.opciones.length > 0);

  return (
    <div className={cx('combo', abierto && 'abierto')} ref={cajaRef}>
      <button
        ref={botonRef}
        id={id}
        type="button"
        className="combo-btn"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? idLista : undefined}
        aria-label={ariaLabel}
        onClick={() => (abierto ? cerrar(true) : setAbierto(true))}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAbierto(true); } }}
      >
        <span className={cx('combo-texto', !elegida && 'vacio')}>{elegida ? elegida.label : placeholder}</span>
        <ChevronDown size={16} className="icono" aria-hidden="true" />
      </button>

      {abierto && createPortal(
        <div className="combo-lista" role="listbox" id={idLista} ref={listaRef} onKeyDown={teclaLista}>
          {!hayOpciones && <div className="combo-vacio">No hay opciones</div>}
          {grupos.map((g, k) => (
            <div key={g.grupo ?? k} role={g.grupo ? 'group' : undefined} aria-label={g.grupo ?? undefined}>
              {g.grupo && g.opciones.length > 0 && <div className="combo-grupo" role="presentation">{g.grupo}</div>}
              {g.opciones.map((op) => {
                const sel = elegida?.value === op.value;
                return (
                  <button key={op.value} type="button" role="option" className="combo-op" aria-selected={sel} onClick={() => elegir(op)}>
                    {op.label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}
