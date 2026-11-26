import { Calculator, Scale, ListChecks, Activity, SlidersHorizontal, Receipt, BookOpen } from 'lucide-react';

/**
 * Única lista de páginas: de aquí salen el menú lateral, el título de la pestaña
 * y las redirecciones desde las direcciones viejas (*.html) de la versión sin React.
 */
export const PAGINAS = [
  { path: '/', etiqueta: 'Evaluar', titulo: 'Evaluar solicitud', icono: Calculator, legado: 'index.html' },
  { path: '/comparar', etiqueta: 'Comparar', titulo: 'Comparar solicitudes', icono: Scale, legado: 'comparar.html' },
  { path: '/casos', etiqueta: 'Casos', titulo: 'Casos de prueba', icono: ListChecks, legado: 'casos.html' },
  { path: '/sensibilidad', etiqueta: 'Sensibilidad', titulo: 'Sensibilidad', icono: Activity, legado: 'sensibilidad.html' },
  { path: '/parametros', etiqueta: 'Parámetros', titulo: 'Parámetros de la empresa', icono: SlidersHorizontal, legado: 'parametros.html' },
  { path: '/costos', etiqueta: 'Costos operativos', titulo: 'Costos operativos', icono: Receipt },
  { path: '/como-funciona', etiqueta: 'Cómo funciona', titulo: 'Cómo funciona', icono: BookOpen, legado: 'como-funciona.html' },
];

export const NOMBRE_APP = 'Cotizadores';
