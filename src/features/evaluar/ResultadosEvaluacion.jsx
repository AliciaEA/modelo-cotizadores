import { useMemo } from 'react';
import Paso from '../../components/custom/page/Paso';
import Panel from '../../components/custom/card/Panel';
import Grafica from '../../components/charts/Grafica';
import Veredicto from './Veredicto';
import OpcionesAceptar from './OpcionesAceptar';
import Indicadores from './Indicadores';
import IntervalosDecision from './IntervalosDecision';
import EstructuraCostos from './EstructuraCostos';
import TablaFlujo from './TablaFlujo';
import { opcionesParaAceptar } from '../solicitud/decisionTextos';
import { acumulado } from '../graficas/configGraficas';

/** Pasos 2 a 5 del reporte: veredicto, qué hacer, números y de dónde salen. */
export default function ResultadosEvaluacion({ ev }) {
  const opciones = opcionesParaAceptar(ev);
  const conOpciones = opciones.length > 0;
  const graficaAcumulado = useMemo(() => acumulado(ev), [ev]);

  return (
    <>
      <Paso n={2}>El veredicto</Paso>
      <Veredicto ev={ev} />

      {conOpciones && (
        <>
          <Paso n={3}>{ev.decision === 'RECHAZAR' ? 'Qué tendría que cambiar' : 'Qué hacer para aceptarla'}</Paso>
          <OpcionesAceptar opciones={opciones} />
        </>
      )}

      <Paso n={conOpciones ? 4 : 3}>Los números detrás</Paso>
      <Indicadores ev={ev} />
      <IntervalosDecision ev={ev} />

      <Paso n={conOpciones ? 5 : 4}>De dónde salen</Paso>
      <Panel>
        <h3 className="mt-0">Flujo acumulado: ¿cuándo se recupera la inversión?</h3>
        <Grafica config={graficaAcumulado} label="Flujo acumulado simple y descontado" />
        <p className="sub nota-pie">Eje X: mes del contrato. Eje Y: C$ acumulados. Donde cada curva cruza el cero está el PRI (simple) y el PRID (descontado).</p>
      </Panel>
      <Panel>
        <h3 className="mt-0">¿Qué es cada costo?</h3>
        <p className="sub">La suma de los componentes da el <strong>costo operativo mensual</strong>: solo lo que se repite cada mes. No incluye la inversión ni la depreciación.</p>
        <EstructuraCostos ev={ev} />
      </Panel>
      <Panel>
        <details className="plegable">
          <summary>Flujo de efectivo después de impuestos, mes a mes</summary>
          <div className="mt-md"><TablaFlujo ev={ev} /></div>
        </details>
      </Panel>
    </>
  );
}
