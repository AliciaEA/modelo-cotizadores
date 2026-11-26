# Evaluador de solicitudes de servicio · Cotizadores

Trabajo de curso de **Ingeniería Económica** (Universidad Americana, 2026).
Página web que decide si a la empresa Cotizadores le conviene **aceptar, condicionar o rechazar** la solicitud de servicio de un cliente nuevo. Es la versión web del modelo que antes estaba en Excel.

**Página publicada:** https://aliciaea.github.io/modelo-cotizadores/

## Qué hace

| Página | Para qué sirve |
|---|---|
| `index.html` (Evaluar) | Evalúa una solicitud: decisión, VPN, índice de rentabilidad, TIR, PRI, PRID, mensualidad y plazo mínimos, intervalo aceptar/condicionar/rechazar y flujo mes a mes. |
| `comparar.html` | Compara dos solicitudes y dice en cuál conviene más invertir (VPN con el mismo plazo, VAE con plazos distintos; considera el presupuesto). |
| `casos.html` | Los seis casos de prueba, las solicitudes guardadas y el criterio rápido de inversión máxima. |
| `sensibilidad.html` | Sensibilidad ±5/10/20 %, elasticidades, tornado, araña, escenarios y puntos de equilibrio. |
| `parametros.html` | Parámetros de la empresa, con su fuente y qué los haría cambiar. |
| `como-funciona.html` | De dónde salen los datos, las fórmulas y la regla de decisión. |

## Regla de decisión

Se acepta si el VPN es al menos el **10 % de la inversión** (índice de rentabilidad ≥ 1.10). Si no llega, pero llega con un plazo de hasta 36 meses, se **condiciona**. Si ni así llega, se **rechaza**.

## Cómo está hecho

- HTML, CSS y JavaScript puro. No hay servidor: todos los cálculos se hacen en el navegador.
- `js/modelo.js` contiene toda la matemática (sin nada de pantalla).
- `localStorage` guarda los parámetros que se cambien, las solicitudes guardadas y los últimos datos escritos (solo en ese navegador).
- Las gráficas usan Chart.js 4.4.1, incluido en `js/vendor/` para que la página funcione aunque no haya internet en la presentación.
- Tipografías: Fraunces (títulos) y DM Sans (texto), incluidas en `fonts/` con su licencia SIL OFL. El diseño de la página es el "Reporte guiado": datos, veredicto, qué hacer y números.

## Pruebas

`tests/modelo.test.js` comprueba que la página da los mismos números que el Excel y que el cálculo manual (Caso 2: VPN C$ 747.96, TIR 16.95 %, PRI 21.57 y PRID 23.84 meses).

```bash
node --test tests/modelo.test.js
```

## Usarla sin internet

Descargue el repositorio y abra `index.html` con doble clic.
