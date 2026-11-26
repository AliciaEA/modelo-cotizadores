import { useCallback, useMemo, useState } from 'react';
import { SolicitudesContext } from './contexts';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { guardar } from '../services/almacenamiento';
import { solicitudVacia } from '../features/solicitud/solicitudHelpers';

export function SolicitudesProvider({ children }) {
  // Solicitudes que el usuario guarda desde "Evaluar" (clave "cot.solicitudes")
  const [guardadas, setGuardadas] = useLocalStorage('solicitudes', []);
  // Lo escrito en "Evaluar" se conserva al cambiar de página, pero no entre recargas:
  // al abrir la app el formulario arranca vacío.
  const [borradorEvaluar, setBorradorEvaluar] = useState(solicitudVacia);

  /** Guarda (o reemplaza, si ya existe una con ese nombre) y devuelve el nombre usado. */
  const guardarSolicitud = useCallback((s) => {
    const nombre = s.nombre || 'Solicitud ' + new Date().toLocaleString('es-NI');
    setGuardadas((lista) => [...lista.filter((x) => x.nombre !== nombre), { ...s, nombre }]);
    return nombre;
  }, [setGuardadas]);

  const borrarSolicitud = useCallback((indice) => {
    setGuardadas((lista) => lista.filter((_, k) => k !== indice));
  }, [setGuardadas]);

  /** La última solicitud evaluada se ofrece en "Sensibilidad" (clave "cot.ultima"). */
  const recordarUltima = useCallback((s) => guardar('ultima', s), []);

  const valor = useMemo(() => ({
    guardadas, guardarSolicitud, borrarSolicitud, recordarUltima, borradorEvaluar, setBorradorEvaluar,
  }), [guardadas, guardarSolicitud, borrarSolicitud, recordarUltima, borradorEvaluar]);

  return <SolicitudesContext.Provider value={valor}>{children}</SolicitudesContext.Provider>;
}
