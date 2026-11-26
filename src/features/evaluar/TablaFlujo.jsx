import DataTable from '../../components/custom/table/DataTable';
import { num } from '../modelo/formato';

const COLUMNAS = [
  { key: 't', header: 'Mes' },
  { key: 'ingreso', header: 'Ingreso sin IVA', render: (r) => num(r.ingreso) },
  { key: 'costo', header: 'Costo operativo', render: (r) => num(-r.costo) },
  { key: 'dep', header: 'Depreciación', render: (r) => num(-r.dep) },
  { key: 'uai', header: 'Utilidad antes de IR', render: (r) => num(r.uai) },
  { key: 'ir', header: 'IR', render: (r) => num(-r.ir) },
  { key: 'feo', header: 'FEO', render: (r) => num(r.feo) },
  { key: 'rescate', header: 'Rescate', render: (r) => num(r.rescate) },
  { key: 'neto', header: 'Flujo neto', render: (r) => num(r.neto) },
  { key: 'factor', header: 'Factor', render: (r) => r.factor.toFixed(5) },
  { key: 'descontado', header: 'Flujo descontado', render: (r) => num(r.descontado) },
  { key: 'acum', header: 'Acum. simple', render: (r) => num(r.acum) },
  { key: 'acumDesc', header: 'Acum. descontado', render: (r) => num(r.acumDesc) },
];

/** Flujo de efectivo después de impuestos, mes a mes; el pie suma el VPN. */
export default function TablaFlujo({ ev }) {
  return (
    <DataTable
      columns={COLUMNAS}
      rows={ev.flujo}
      rowKey={(r) => r.t}
      footer={(
        <tr>
          <td className="izq" colSpan={10}><strong>VPN = suma de flujos descontados</strong></td>
          <td><strong>{num(ev.vpn)}</strong></td>
          <td /><td />
        </tr>
      )}
    />
  );
}
