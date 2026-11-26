import { useCallback, useMemo } from 'react';
import { borradorDe, conPlan, solicitudDe } from './solicitudHelpers';
import { useCostos } from '../../hooks/useCostos';

/**
 * Lógica del formulario de una solicitud. El estado (borrador) vive en quien lo usa:
 * useState en "Comparar", o el contexto en "Evaluar" para no perderlo al cambiar de página.
 *
 * Devuelve { borrador, solicitud, cambiarCampo, cambiarTipo, cargar }.
 * Los costos operativos vienen de la pestaña "Costos operativos" según el tipo de cliente.
 * Cualquier cambio a mano quita la marca de "datos de demostración".
 */
export function useSolicitudForm(borrador, setBorrador) {
  const { costosDe } = useCostos();
  const solicitud = useMemo(() => solicitudDe(borrador, costosDe(borrador.tipo)), [borrador, costosDe]);

  const cambiarCampo = useCallback((campo, valor) => {
    setBorrador((b) => ({ ...b, [campo]: valor, demo: false }));
  }, [setBorrador]);

  const cambiarTipo = useCallback((tipo) => setBorrador((b) => conPlan(b, tipo)), [setBorrador]);

  const cargar = useCallback((s) => setBorrador(borradorDe(s)), [setBorrador]);

  return { borrador, solicitud, cambiarCampo, cambiarTipo, cargar };
}
