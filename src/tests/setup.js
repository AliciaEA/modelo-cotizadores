// Matchers de jest-dom (toBeInTheDocument, toHaveAttribute…) sobre el "expect" global de Vitest.
// Se usan los globals (vite.config.js → test.globals) en lugar de importar 'vitest' en cada archivo:
// en Windows, si la carpeta se abre como "c:\" en minúscula, Vitest puede cargarse dos veces y fallar.
import * as matchers from '@testing-library/jest-dom/matchers';

expect.extend(matchers);

// jsdom no trae matchMedia (lo usa el layout para saber si es móvil)
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

// jsdom tampoco implementa scrollTo (el layout sube al inicio al cambiar de página)
window.scrollTo = () => {};

// Sin canvas real: Chart.js recibe un contexto nulo y simplemente no dibuja
HTMLCanvasElement.prototype.getContext = () => null;
Element.prototype.scrollIntoView = () => {};
