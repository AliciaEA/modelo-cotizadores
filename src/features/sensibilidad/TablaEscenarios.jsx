import DataTable from '../../components/custom/table/DataTable';
import Pill from '../../components/custom/ui/Pill';
import { escenarios } from '../modelo/modelo';
import { cs, variacion } from '../modelo/formato';

const cambio = (e, k) => variacion(e.cambios[k] || 0);

const COLUMNAS = [
  { key: 'nombre', header: 'Escenario' },
  { key: 'inversion', header: 'Inversión', render: (e) => cambio(e, 'inversion') },
  { key: 'ingreso', header: 'Mensualidad', render: (e) => cambio(e, 'ingreso') },
  { key: 'costo', header: 'Costo op.', render: (e) => cambio(e, 'costo') },
  { key: 'wacc', header: 'WACC', render: (e) => cambio(e, 'wacc') },
  { key: 'vpn', header: 'VPN', render: (e) => cs(e.vpn) },
  { key: 'cumple', header: '¿Se acepta?', render: (e) => <Pill clase={e.cumple ? 'ok' : 'bad'}>{e.cumple ? 'Sí' : 'No'}</Pill> },
];

/** Optimista / probable / pesimista: varias variables a la vez. */
export default function TablaEscenarios({ ev }) {
  return <DataTable columns={COLUMNAS} rows={escenarios(ev)} rowKey={(e) => e.nombre} />;
}
