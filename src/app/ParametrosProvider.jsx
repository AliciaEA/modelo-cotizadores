import { useCallback, useMemo } from 'react';
import { ParametrosContext } from './contexts';
import { PARAMETROS_BASE } from '../features/modelo/modelo';
import { useLocalStorage } from '../hooks/useLocalStorage';

/**
 * Guarda solo los parámetros que difieren del valor base (clave "cot.parametros").
 * Al cambiar uno, todas las páginas se recalculan solas: ya no hace falta recargar.
 */
export function ParametrosProvider({ children }) {
  const [cambios, setCambios] = useLocalStorage('parametros', {});

  const cambiar = useCallback((clave, valor) => {
    setCambios((prev) => {
      const sig = { ...prev };
      if (valor === PARAMETROS_BASE[clave]) delete sig[clave];
      else sig[clave] = valor;
      return sig;
    });
  }, [setCambios]);

  const restaurar = useCallback(() => setCambios({}), [setCambios]);

  const valor = useMemo(() => ({
    prm: { ...PARAMETROS_BASE, ...cambios },
    modificados: Object.keys(cambios).length > 0,
    cambiar,
    restaurar,
  }), [cambios, cambiar, restaurar]);

  return <ParametrosContext.Provider value={valor}>{children}</ParametrosContext.Provider>;
}
