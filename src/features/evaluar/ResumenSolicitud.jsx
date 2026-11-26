import { cs, cs0 } from '../modelo/formato';

/** Línea con los datos principales de la solicitud (arriba del formulario). */
export default function ResumenSolicitud({ ev }) {
  const s = ev?.solicitud;
  const datos = s ? [
    ['Cliente', s.tipo],
    ['Inversión', cs(s.inversion)],
    ['Mensualidad', cs(s.mensualidad)],
    ['Plazo', s.plazo + ' meses'],
    ['Costo operativo', cs0(ev.C) + '/mes'],
  ] : [];

  // Se dibuja vacío cuando aún no hay datos (el CSS usa :empty para quitar el separador)
  return (
    <div className="resumen">
      {datos.map(([t, v]) => (
        <div key={t}><span>{t}</span><strong>{v}</strong></div>
      ))}
    </div>
  );
}
