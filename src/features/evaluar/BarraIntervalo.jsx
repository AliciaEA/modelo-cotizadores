import { cs0 } from '../modelo/formato';

/**
 * Barra verde / amarilla / roja con un marcador para la solicitud actual.
 * zonas: [{ hasta, clase, texto }] en orden ascendente; max: final de la escala.
 */
export default function BarraIntervalo({ zonas, max, actual, etiqueta }) {
  const pos = (v) => Math.max(0, Math.min(100, (v / max) * 100));
  const tramos = zonas.map((z, k) => ({ ...z, ancho: pos(z.hasta) - pos(k === 0 ? 0 : zonas[k - 1].hasta) }));

  return (
    <>
      <div className="barra">
        <div className="tramos">
          {tramos.map((z) => <div key={z.clase} className={`tramo ${z.clase}`} style={{ width: z.ancho + '%' }} title={z.texto} />)}
        </div>
        <div className="marcador" style={{ left: pos(actual) + '%' }}><span>{etiqueta}</span></div>
        <div className="limites">
          {zonas.slice(0, -1).map((z) => (
            <span key={z.clase} className="marca-lim" style={{ left: pos(z.hasta) + '%' }}>{cs0(z.hasta)}</span>
          ))}
        </div>
      </div>
      <div className="leyenda">
        {zonas.map((z) => <span key={z.clase}><i className={z.clase} />{z.texto}</span>)}
      </div>
    </>
  );
}
