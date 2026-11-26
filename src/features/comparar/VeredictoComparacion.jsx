import Decision from '../../components/custom/card/Decision';
import { num } from '../modelo/formato';

/** Cuál solicitud conviene más y por qué. r = resultado de comparar(). */
export default function VeredictoComparacion({ r, margenMinimo }) {
  const titulo = r.ganador
    ? (r.ambas ? `Se pueden hacer las dos; si hay que elegir, la ${r.ganador}` : `Conviene más la solicitud ${r.ganador}`)
    : 'No conviene ninguna tal como vienen';
  return (
    <Decision compacta clase={r.ganador ? 'ok' : 'bad'} titulo={titulo} tituloClassName="ganador">
      <p>{r.explicacion}</p>
      <p>
        Criterio usado: <strong>{r.criterio === 'VPN' ? 'VPN (mismo plazo)' : 'VAE, VPN mensual equivalente (plazos distintos)'}</strong>.
        {' '}Solo compiten las que cumplen el margen mínimo (índice de rentabilidad ≥ {num(1 + margenMinimo)}).
      </p>
    </Decision>
  );
}
