import { useContext } from 'react';
import { CostosContext } from '../app/contexts';

/** { valorCosto(tipo, clave), costosDe(tipo), cambiarCosto(tipo, clave, texto), restaurarCostos(), modificados } */
export function useCostos() {
  const ctx = useContext(CostosContext);
  if (!ctx) throw new Error('useCostos debe usarse dentro de <AppProvider>');
  return ctx;
}
