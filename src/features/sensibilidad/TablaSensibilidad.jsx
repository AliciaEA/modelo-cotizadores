import DataTable from '../../components/custom/table/DataTable';
import { VARIACIONES } from '../modelo/modelo';
import { num, variacion } from '../modelo/formato';

/** VPN de cada variable entre −20 % y +20 %, rango y elasticidad. En rojo, lo que ya no cumple el margen. */
export default function TablaSensibilidad({ sens, ev }) {
  const s = ev.solicitud, margen = ev.prm.margenMinimo;
  // Si la variable es la inversión, el VPN exigido también cambia con ella
  const cumple = (v, k) => v.valores[k] >= margen * (v.clave === 'inversion' ? s.inversion * (1 + VARIACIONES[k]) : s.inversion);

  const columnas = [
    { key: 'nombre', header: 'Variable' },
    ...VARIACIONES.map((d, k) => ({
      key: 'v' + k,
      header: d === 0 ? 'Base' : variacion(d),
      render: (v) => num(v.valores[k], 0),
      style: (v) => (cumple(v, k) ? undefined : { color: 'var(--bad)' }),
    })),
    { key: 'rango', header: 'Rango', render: (v) => num(v.rango, 0) },
    { key: 'elasticidad', header: 'Elasticidad', render: (v) => <strong>{v.elasticidad.toFixed(2)}</strong> },
  ];
  return <DataTable columns={columnas} rows={sens} rowKey={(v) => v.clave} />;
}
