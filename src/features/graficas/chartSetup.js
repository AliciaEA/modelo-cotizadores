/*
 * Registro de Chart.js: solo las piezas que se usan (en vez de "chart.js/auto"), así el paquete pesa menos.
 */
import {
  Chart, BarController, LineController, BarElement, LineElement, PointElement,
  CategoryScale, LinearScale, Legend, Tooltip, SubTitle,
} from 'chart.js';

Chart.register(BarController, LineController, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Legend, Tooltip, SubTitle);
Chart.defaults.font.family = '"DM Sans", system-ui, sans-serif';
Chart.defaults.font.size = 12;

export { Chart };
