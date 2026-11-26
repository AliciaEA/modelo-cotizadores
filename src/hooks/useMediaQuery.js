import { useSyncExternalStore } from 'react';

/** true mientras la media query se cumpla (se actualiza al cambiar el tamaño de la ventana). */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', avisar);
      return () => mq.removeEventListener('change', avisar);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const MOVIL = '(max-width: 767px)';
