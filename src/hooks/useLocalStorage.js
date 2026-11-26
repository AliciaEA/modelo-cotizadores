import { useCallback, useState } from 'react';
import { leer, guardar } from '../services/almacenamiento';

/** useState que además se guarda en localStorage (con el prefijo "cot."). */
export function useLocalStorage(clave, defecto) {
  const [valor, setValor] = useState(() => leer(clave, defecto));
  const poner = useCallback((nuevo) => {
    setValor((prev) => {
      const v = typeof nuevo === 'function' ? nuevo(prev) : nuevo;
      guardar(clave, v);
      return v;
    });
  }, [clave]);
  return [valor, poner];
}
