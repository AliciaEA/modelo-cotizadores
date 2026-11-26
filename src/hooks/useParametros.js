import { useContext } from 'react';
import { ParametrosContext } from '../app/contexts';

/** { prm, modificados, cambiar(clave, valor), restaurar() } */
export function useParametros() {
  const ctx = useContext(ParametrosContext);
  if (!ctx) throw new Error('useParametros debe usarse dentro de <AppProvider>');
  return ctx;
}
