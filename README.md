# Evaluador de solicitudes de servicio · Cotizadores

Trabajo de curso de **Ingeniería Económica** (Universidad Americana, 2026).
Aplicación web que decide si a la empresa Cotizadores le conviene **aceptar, condicionar o rechazar** la solicitud de servicio de un cliente nuevo. Es la versión web del modelo que antes estaba en Excel.

**Página publicada:** https://aliciaea.github.io/modelo-cotizadores/

## Qué hace

| Ruta | Para qué sirve |
|---|---|
| `/` (Evaluar) | Evalúa una solicitud: decisión, VPN, índice de rentabilidad, TIR, PRI, PRID, mensualidad y plazo mínimos, intervalo aceptar/condicionar/rechazar y flujo mes a mes. |
| `/comparar` | Compara dos solicitudes y dice en cuál conviene más invertir (VPN con el mismo plazo, VAE con plazos distintos; considera el presupuesto). |
| `/casos` | Los seis casos de prueba, las solicitudes guardadas y el criterio rápido de inversión máxima. |
| `/sensibilidad` | Sensibilidad ±5/10/20 %, elasticidades, tornado, araña, escenarios y puntos de equilibrio. |
| `/parametros` | Parámetros de la empresa, con su fuente y qué los haría cambiar. |
| `/como-funciona` | De dónde salen los datos, las fórmulas y la regla de decisión. |

Las direcciones de la versión anterior (`index.html`, `comparar.html`, …) redirigen a la ruta nueva.

## Regla de decisión

Se acepta si el VPN es al menos el **10 % de la inversión** (índice de rentabilidad ≥ 1.10). Si no llega, pero llega con un plazo de hasta 36 meses, se **condiciona**. Si ni así llega, se **rechaza**.

## Cómo está hecho

- **React 19 + Vite**, con **React Router** para las rutas (cada página se carga bajo demanda). La estructura sigue la de `rrhh_react_maces`.
- No hay servidor: todos los cálculos se hacen en el navegador.
- `localStorage` guarda los parámetros que se cambien, las solicitudes guardadas y la última solicitud evaluada (solo en ese navegador; mismas claves `cot.*` que la versión HTML).
- Gráficas con Chart.js; íconos con lucide-react; tipografías Fraunces (títulos) y DM Sans (texto) con `@fontsource`.

```
src/
├── main.jsx, App.jsx        entrada, proveedores y router
├── app/                     contextos: parámetros de la empresa y solicitudes guardadas
├── routes/                  AppRouter (rutas) y paginas.js (menú, títulos y redirecciones)
├── pages/                   una página por ruta (Evaluar, Comparar, Casos…)
├── features/
│   ├── modelo/              toda la matemática (modelo.js) y el formato de números
│   ├── solicitud/           formulario, selector de casos y textos del veredicto
│   ├── evaluar/ comparar/ casos/ sensibilidad/ parametros/   piezas de cada página
│   └── graficas/            configuración de Chart.js
├── components/              piezas reutilizables
│   ├── layout/ sidebar/     estructura de la app y menú lateral
│   ├── custom/ui/           Button, ComboBox, Campo, Pill…
│   ├── custom/card/         Panel, KpiGrid, Decision
│   ├── custom/page/         PageHeader, Paso, NotaPie
│   ├── custom/table/        DataTable
│   ├── custom/panel/        PanelLateral (redimensionable)
│   └── charts/              Grafica
├── hooks/  services/        useParametros, useSolicitudes, useLocalStorage… y acceso a localStorage
├── styles/                  CSS por módulos (tema "Reporte guiado")
└── tests/                   pruebas con Vitest
```

## Comandos

```bash
npm install        # una sola vez
npm run dev        # servidor de desarrollo: http://localhost:3000/modelo-cotizadores/
npm test           # pruebas (modo observación); npm run test:run para una sola pasada
npm run lint       # revisión de código
npm run build      # versión final en dist/
npm run preview    # ver la versión final en local
```

## Pruebas

`src/tests/features/modelo/modelo.test.js` comprueba que la app da los mismos números que el Excel y que el cálculo manual (Caso 2: VPN C$ 747.96, TIR 16.95 %, PRI 21.57 y PRID 23.84 meses). Hay además pruebas de las rutas y de las páginas.

## Publicación

`.github/workflows/deploy.yml` compila y publica en GitHub Pages en cada push a `main`. En GitHub hay que tener **Settings → Pages → Source = GitHub Actions**. El build copia `index.html` como `404.html` para que al recargar una ruta (p. ej. `/comparar`) la app siga funcionando.

## Usarla sin internet

Después de `npm run build`, ejecute `npm run preview` y abra la dirección que muestra. (Ya no funciona abriendo `index.html` con doble clic: los navegadores no cargan módulos de JavaScript desde archivos locales.)
