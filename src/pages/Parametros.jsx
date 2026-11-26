import PageHeader from '../components/custom/page/PageHeader';
import Panel from '../components/custom/card/Panel';
import NotaPie from '../components/custom/page/NotaPie';
import Button from '../components/custom/ui/Button';
import TablaParametros from '../features/parametros/TablaParametros';
import Derivados from '../features/parametros/Derivados';
import { ETIQUETAS_TIPO } from '../features/parametros/definicionesParametros';
import { useParametros } from '../hooks/useParametros';

export default function Parametros() {
  const { prm, cambiar, restaurar } = useParametros();

  return (
    <>
      <PageHeader eyebrow="Configuración" titulo="Parámetros de la empresa">
        Son iguales para todas las solicitudes. Durante una evaluación <strong>se mantienen fijos</strong> (variables controladas); solo cambian los datos
        de la solicitud. La columna “¿Cuándo cambia?” dice qué haría que la empresa los actualice.
      </PageHeader>

      <Panel>
        <TablaParametros prm={prm} onCambiar={cambiar} />
        <div className="botones">
          <Button variant="peligro" onClick={restaurar}>Restaurar valores base del informe</Button>
        </div>
        <NotaPie>
          Los cambios se guardan en este navegador y afectan a todas las páginas. Úselos para mostrar qué pasa si cambia el mercado; para la evaluación
          oficial, use los valores base.
        </NotaPie>
      </Panel>

      <Panel titulo="Resultado con estos parámetros">
        <Derivados prm={prm} />
      </Panel>

      <Panel titulo="Leyenda">
        <p><span className="tag ley">{ETIQUETAS_TIPO.ley}</span> Lo fija la Ley 822; solo cambia si cambia la ley.</p>
        <p><span className="tag politica">{ETIQUETAS_TIPO.politica}</span> Lo decide la gerencia; cambia solo si cambia la política.</p>
        <p><span className="tag mercado">{ETIQUETAS_TIPO.mercado}</span> Depende del entorno económico; se revisa al menos una vez al año con datos del BCN, INIDE y los bancos.</p>
      </Panel>
    </>
  );
}
