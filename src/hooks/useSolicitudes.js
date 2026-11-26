import { useContext } from 'react';
import { SolicitudesContext } from '../app/contexts';

/** { guardadas, guardarSolicitud, borrarSolicitud, recordarUltima, borradorEvaluar, setBorradorEvaluar } */
export function useSolicitudes() {
  const ctx = useContext(SolicitudesContext);
  if (!ctx) throw new Error('useSolicitudes debe usarse dentro de <AppProvider>');
  return ctx;
}
