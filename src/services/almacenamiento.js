/*
 * almacenamiento.js — Acceso a localStorage con el prefijo "cot." (mismas claves que la versión HTML,
 * así se conservan los parámetros y solicitudes que ya estaban guardados en el navegador).
 * Todo va en try/catch: el almacenamiento puede estar bloqueado.
 */
const PREFIJO = 'cot.';

export function leer(clave, defecto) {
  try {
    const v = localStorage.getItem(PREFIJO + clave);
    return v ? JSON.parse(v) : defecto;
  } catch {
    return defecto;
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch {
    /* sin almacenamiento */
  }
}

export function borrar(clave) {
  try {
    localStorage.removeItem(PREFIJO + clave);
  } catch {
    /* sin almacenamiento */
  }
}
