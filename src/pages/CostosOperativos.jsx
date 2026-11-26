import PageHeader from '../components/custom/page/PageHeader';
import Panel from '../components/custom/card/Panel';
import NotaPie from '../components/custom/page/NotaPie';
import Button from '../components/custom/ui/Button';
import InputNumero from '../components/custom/ui/InputNumero';
import DataTable from '../components/custom/table/DataTable';
import { COMPONENTES_COSTO, PLANES, costoOperativo } from '../features/modelo/modelo';
import { cs } from '../features/modelo/formato';
import { useCostos } from '../hooks/useCostos';

const TIPOS = Object.keys(PLANES);

/**
 * Costos operativos mensuales de cada tipo de cliente. Son propios de este proyecto:
 * los parámetros de la empresa (WACC, IVA, IR…) no cambian al cambiar estos costos.
 */
export default function CostosOperativos() {
  const { valorCosto, costosDe, cambiarCosto, restaurarCostos, modificados } = useCostos();

  const columnas = [
    { key: 'nombre', header: 'Costo mensual', izq: true, ajustar: true, style: () => ({ minWidth: 220 }), render: (c) => c.nombre },
    ...TIPOS.map((tipo) => ({
      key: tipo,
      header: `${tipo} (C$/mes)`,
      render: (c) => (
        <InputNumero
          style={{ minWidth: '8rem' }}
          aria-label={`${c.nombre}, ${tipo}`}
          valor={valorCosto(tipo, c.clave)}
          onCambio={(v) => cambiarCosto(tipo, c.clave, v)}
        />
      ),
    })),
  ];

  return (
    <>
      <PageHeader eyebrow="Configuración" titulo="Costos operativos">
        Lo que le cuesta al proyecto, cada mes, atender a un cliente de cada tipo. Cada evaluación toma estos valores según el tipo de cliente
        de la solicitud, así que no hace falta escribirlos otra vez.
      </PageHeader>

      <Panel>
        <DataTable columns={columnas} rows={COMPONENTES_COSTO} rowKey={(c) => c.clave} />
        <p className="sub nota-pie">
          {TIPOS.map((tipo, k) => (
            <span key={tipo}>
              {k > 0 && ' · '}
              Costo total {tipo.toLowerCase()}: <strong>{cs(costoOperativo(costosDe(tipo)))}</strong>
            </span>
          ))}
        </p>
        <div className="botones">
          <Button variant="peligro" onClick={restaurarCostos} disabled={!modificados}>Restaurar valores base</Button>
        </div>
        <NotaPie>
          Los cambios se guardan en este navegador y afectan a todas las evaluaciones. Para la evaluación oficial, use los valores base del informe.
        </NotaPie>
      </Panel>
    </>
  );
}
