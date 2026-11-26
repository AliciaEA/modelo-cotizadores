import { useMemo, useState } from 'react';
import PageHeader from '../components/custom/page/PageHeader';
import Panel from '../components/custom/card/Panel';
import NotaPie from '../components/custom/page/NotaPie';
import Campo from '../components/custom/ui/Campo';
import ComboBox from '../components/custom/ui/ComboBox';
import Grafica from '../components/charts/Grafica';
import DecisionPill from '../features/solicitud/DecisionPill';
import TablaSensibilidad from '../features/sensibilidad/TablaSensibilidad';
import TablaEscenarios from '../features/sensibilidad/TablaEscenarios';
import TablaEquilibrio from '../features/sensibilidad/TablaEquilibrio';
import { arana, tornado } from '../features/graficas/configGraficas';
import { CASOS_PRUEBA, VARIACIONES, evaluar, sensibilidad } from '../features/modelo/modelo';
import { cs } from '../features/modelo/formato';
import { leer } from '../services/almacenamiento';
import { useParametros } from '../hooks/useParametros';
import { useSolicitudes } from '../hooks/useSolicitudes';

export default function Sensibilidad() {
  const { prm } = useParametros();
  const { guardadas } = useSolicitudes();
  const [ultima] = useState(() => leer('ultima', null));

  // Solicitudes que se pueden analizar: la última evaluada, los casos de prueba y las guardadas
  const fuentes = useMemo(() => [
    ...(ultima ? [{ nombre: 'Última evaluada: ' + (ultima.nombre || 'sin nombre'), s: ultima }] : []),
    ...CASOS_PRUEBA.map((c) => ({ nombre: c.id + ' – ' + c.nombre, s: c })),
    ...guardadas.map((c) => ({ nombre: 'Guardada: ' + c.nombre, s: c })),
  ], [ultima, guardadas]);
  // Por defecto, la última evaluada o, si no hay, el Caso 2 (el de referencia del informe)
  const [elegida, setElegida] = useState(ultima ? '0' : '1');

  const s = (fuentes[Number(elegida)] || fuentes[0]).s;
  const ev = useMemo(() => evaluar(s, prm), [s, prm]);
  const sens = useMemo(() => sensibilidad(ev), [ev]);
  const masCritica = useMemo(() => [...sens].sort((a, b) => Math.abs(b.elasticidad) - Math.abs(a.elasticidad))[0], [sens]);
  const graficaTornado = useMemo(() => tornado(sens, ev.vpn, ev.vpnExigido), [sens, ev]);
  const graficaArana = useMemo(() => arana(sens, VARIACIONES, ev.vpnExigido), [sens, ev]);

  return (
    <>
      <PageHeader eyebrow="Análisis de riesgo" titulo="¿Qué tan segura es la decisión?">
        Se cambia una variable a la vez (−20 % a +20 %) y todas las demás se mantienen en su valor base. Así se ve cuál pesa más.
      </PageHeader>

      <Panel>
        <Campo label="Solicitud que se analiza" className="campo-angosto">
          <ComboBox value={elegida} onChange={setElegida} options={fuentes.map((f, k) => ({ value: String(k), label: f.nombre }))} />
        </Campo>
        <p className="nota mt-md">
          Decisión base: <DecisionPill decision={ev.decision} /> · VPN {cs(ev.vpn)} · VPN exigido {cs(ev.vpnExigido)}.{' '}
          La variable más crítica es <strong>{masCritica.nombre.toLowerCase()}</strong> (elasticidad {masCritica.elasticidad.toFixed(2)}).{' '}
          Se mantienen constantes: plazo ({s.plazo} meses), IVA, vida útil ({prm.vidaUtil} meses) y las demás variables.
        </p>
      </Panel>

      <Panel titulo="VPN ante cambios de cada variable (C$)">
        <TablaSensibilidad sens={sens} ev={ev} />
        <NotaPie>
          Elasticidad = cuánto cambia el VPN (en %) por cada 1 % que cambia la variable, medida entre −10 % y +10 %. Mientras más grande su valor absoluto,
          más crítica es la variable. En rojo, los valores que ya no alcanzan el VPN exigido.
        </NotaPie>
      </Panel>

      <div className="grid g2 mt-md">
        <Panel titulo="Diagrama de tornado">
          <Grafica config={graficaTornado} label="Diagrama de tornado del VPN" />
          <NotaPie>Barras ordenadas de mayor a menor efecto sobre el VPN.</NotaPie>
        </Panel>
        <Panel titulo="Gráfico de araña">
          <Grafica config={graficaArana} label="Gráfico de araña del VPN" />
          <NotaPie>Mientras más inclinada la línea, más sensible es el VPN a esa variable.</NotaPie>
        </Panel>
      </div>

      <div className="grid g2 mt-md">
        <Panel titulo="Escenarios (varias variables a la vez)">
          <TablaEscenarios ev={ev} />
        </Panel>
        <Panel titulo="Puntos de equilibrio (justo en el margen mínimo)">
          <TablaEquilibrio ev={ev} />
          <NotaPie>Cada valor es el límite de esa variable para que la solicitud se acepte, dejando todo lo demás igual.</NotaPie>
        </Panel>
      </div>
    </>
  );
}
