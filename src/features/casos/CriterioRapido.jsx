import DataTable from '../../components/custom/table/DataTable';
import { EQUIPO_CS, PLANES, evaluar } from '../modelo/modelo';
import { cs } from '../modelo/formato';
import { useCostos } from '../../hooks/useCostos';

const PLAZOS = [12, 18, 24, 36];

/** Inversión máxima que se acepta por tipo de cliente y plazo, sin más cálculo. */
export default function CriterioRapido({ prm }) {
  const { costosDe } = useCostos();
  const filas = Object.keys(PLANES).map((tipo) => {
    const plan = PLANES[tipo];
    const ref = evaluar({ tipo, inversion: 10000, plazo: 24, equipo: EQUIPO_CS, mensualidad: plan.mensualidad, costos: costosDe(tipo) }, prm);
    return { tipo, mensualidad: plan.mensualidad, invMax: ref.invMax };
  });
  const columnas = [
    { key: 'tipo', header: 'Tipo de cliente', render: (f) => `${f.tipo} (${cs(f.mensualidad)} con IVA)` },
    ...PLAZOS.map((p) => ({ key: 'p' + p, header: `${p} meses`, render: (f) => cs(f.invMax(p)) })),
  ];
  return <DataTable columns={columnas} rows={filas} rowKey={(f) => f.tipo} />;
}
