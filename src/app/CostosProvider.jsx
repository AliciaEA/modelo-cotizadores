import { useCallback, useMemo } from 'react';
import { CostosContext } from './contexts';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { COMPONENTES_COSTO, PLANES } from '../features/modelo/modelo';

const valorBase = (tipo, clave) => PLANES[tipo]?.costos[clave] ?? 0;

/**
 * Costos operativos mensuales por tipo de cliente (clave "cot.costos").
 * Son del proyecto, no de la empresa: por eso no van con los parámetros de la empresa.
 * Se guardan como texto, igual que las casillas, para que se pueda escribir "12." sin perder el punto.
 */
export function CostosProvider({ children }) {
  const [cambios, setCambios] = useLocalStorage('costos', {});

  /** Texto de una casilla: lo que escribió el usuario o, si no tocó nada, el valor base. */
  const valorCosto = useCallback((tipo, clave) => {
    const escrito = cambios[tipo]?.[clave];
    return escrito !== undefined ? escrito : String(valorBase(tipo, clave));
  }, [cambios]);

  /** Costos numéricos de un tipo de cliente, listos para el modelo. */
  const costosDe = useCallback((tipo) => (
    Object.fromEntries(COMPONENTES_COSTO.map((c) => [c.clave, Number(valorCosto(tipo, c.clave)) || 0]))
  ), [valorCosto]);

  const cambiarCosto = useCallback((tipo, clave, texto) => {
    setCambios((prev) => ({ ...prev, [tipo]: { ...prev[tipo], [clave]: texto } }));
  }, [setCambios]);

  const restaurarCostos = useCallback(() => setCambios({}), [setCambios]);

  const valor = useMemo(() => {
    const modificados = Object.keys(PLANES).some((tipo) => (
      COMPONENTES_COSTO.some((c) => (Number(valorCosto(tipo, c.clave)) || 0) !== valorBase(tipo, c.clave))
    ));
    return { valorCosto, costosDe, cambiarCosto, restaurarCostos, modificados };
  }, [valorCosto, costosDe, cambiarCosto, restaurarCostos]);

  return <CostosContext.Provider value={valor}>{children}</CostosContext.Provider>;
}
