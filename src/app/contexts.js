import { createContext } from 'react';

/** Parámetros de la empresa (WACC, IVA, IR…) compartidos por todas las páginas. */
export const ParametrosContext = createContext(null);

/** Solicitudes guardadas y borrador de la página Evaluar. */
export const SolicitudesContext = createContext(null);

/** Costos operativos mensuales por tipo de cliente (propios del proyecto). */
export const CostosContext = createContext(null);
