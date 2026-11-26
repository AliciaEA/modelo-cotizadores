import { costoMaximo, waccMaximo } from '../modelo/modelo';
import { cs, pct } from '../modelo/formato';

/** Límite de cada variable para que la solicitud se acepte, dejando todo lo demás igual. */
export default function TablaEquilibrio({ ev }) {
  const s = ev.solicitud;
  const wm = waccMaximo(ev);
  const filas = [
    ['Mensualidad mínima (con IVA)', cs(s.mensualidad), cs(ev.mensualidadMinConIVA)],
    ['Inversión máxima', cs(s.inversion), cs(ev.intervalo.inversion.verdeHasta)],
    ['Costo operativo máximo (mensual)', cs(ev.C), cs(costoMaximo(ev))],
    ['WACC máximo (anual)', pct(ev.wacc), wm == null ? 'No se alcanza' : (Number.isFinite(wm) ? pct(wm) : 'Cualquier WACC')],
    ['Plazo mínimo', s.plazo + ' meses', ev.plazoMinimo ? ev.plazoMinimo + ' meses' : 'Más de 60'],
  ];
  return (
    <div className="tabla-wrap">
      <table>
        <thead><tr><th>Variable</th><th>Valor actual</th><th>Límite</th></tr></thead>
        <tbody>
          {filas.map(([nombre, actual, limite]) => (
            <tr key={nombre}><td>{nombre}</td><td>{actual}</td><td>{limite}</td></tr>
          ))}
          <tr><td>TIR (rentabilidad propia)</td><td colSpan={2}>{pct(ev.tirA)} anual</td></tr>
        </tbody>
      </table>
    </div>
  );
}
