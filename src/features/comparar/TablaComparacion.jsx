import DataTable from '../../components/custom/table/DataTable';
import DecisionPill from '../solicitud/DecisionPill';
import { cs, meses, num, pct } from '../modelo/formato';

/**
 * Filas de la tabla: { nombre, ver(ev, i), mejor?: 'max' | 'min', valor?(ev): número para comparar, criterio?: es la fila que decide }
 */
function filas(r, presupuesto) {
  return [
    { nombre: 'Decisión individual', ver: (e) => <DecisionPill decision={e.decision} /> },
    { nombre: 'Inversión inicial', ver: (e) => cs(e.solicitud.inversion), mejor: 'min', valor: (e) => e.solicitud.inversion },
    { nombre: 'Plazo', ver: (e) => e.solicitud.plazo + ' meses' },
    { nombre: 'Ganancia en valor presente (VPN)', ver: (e) => cs(e.vpn), mejor: 'max', valor: (e) => e.vpn, criterio: r.criterio === 'VPN' },
    { nombre: 'VPN exigido (10 % de la inversión)', ver: (e) => cs(e.vpnExigido) },
    { nombre: 'VPN mensual equivalente (VAE)', ver: (e) => cs(e.vae), mejor: 'max', valor: (e) => e.vae, criterio: r.criterio === 'VAE' },
    { nombre: 'Índice de rentabilidad', ver: (e) => num(e.ir), mejor: 'max', valor: (e) => e.ir },
    { nombre: 'TIR anual', ver: (e) => pct(e.tirA), mejor: 'max', valor: (e) => e.tirA },
    { nombre: 'PRID', ver: (e) => meses(e.prid) },
    { nombre: 'Le queda cada mes (FEO)', ver: (e) => cs(e.feo), mejor: 'max', valor: (e) => e.feo },
    { nombre: '¿Cabe en el presupuesto?', ver: (e, i) => (presupuesto > 0 ? (r.cabe[i] ? 'Sí' : 'No') : 'Sin límite') },
  ];
}

/** Qué columna gana en una fila: 'A', 'B' o '' si empatan o no aplica. */
function ganadorFila(f, a, b) {
  if (!f.mejor) return '';
  const va = f.valor(a), vb = f.valor(b);
  if (va === vb) return '';
  return (f.mejor === 'max') === (va > vb) ? 'A' : 'B';
}

export default function TablaComparacion({ a, b, r, presupuesto, nombreA, nombreB }) {
  const columnas = [
    { key: 'nombre', header: 'Indicador' },
    { key: 'A', header: `A: ${nombreA || 'Solicitud A'}`, render: (f) => f.ver(a, 0), className: (f) => (ganadorFila(f, a, b) === 'A' ? 'gana' : '') },
    { key: 'B', header: `B: ${nombreB || 'Solicitud B'}`, render: (f) => f.ver(b, 1), className: (f) => (ganadorFila(f, a, b) === 'B' ? 'gana' : '') },
  ];
  return (
    <DataTable
      columns={columnas}
      rows={filas(r, presupuesto)}
      rowKey={(f) => f.nombre}
      rowClassName={(f) => (f.criterio ? 'destacado' : '')}
      caption="En verde, el mejor valor de cada fila. La fila resaltada es el criterio que decide."
    />
  );
}
