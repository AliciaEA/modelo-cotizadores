import PageHeader from '../components/custom/page/PageHeader';
import Panel from '../components/custom/card/Panel';
import Pill from '../components/custom/ui/Pill';
import DataTable from '../components/custom/table/DataTable';
import { BloqueCosto } from '../features/evaluar/EstructuraCostos';

const FUENTES = [
  { dato: 'Inversión inicial', real: 'Cotización técnica de la instalación que hace el área de Ingeniería (metros de fibra, mano de obra, equipos).', demo: 'Seis perfiles de instalación (cerca, media, lejos, muy lejos).' },
  { dato: 'Mensualidad', real: 'Plan que elige el cliente en el tarifario de Ventas.', demo: 'C$ 1,150 residencial y C$ 4,025 empresarial, con IVA.' },
  { dato: 'Costo operativo', real: 'Contabilidad de costos: ancho de banda, soporte, mantenimiento y administración repartidos por cliente.', demo: 'Estimación del equipo: 30 % de la mensualidad sin IVA, desglosada en cuatro componentes.' },
  { dato: 'Plazo', real: 'Contrato que firma el cliente.', demo: '12, 18, 24 o 36 meses.' },
  { dato: 'Equipo recuperable', real: 'Costo del ONT/router en inventario.', demo: 'C$ 1,648.09 (US$ 45 convertidos una sola vez al tipo de cambio oficial de C$ 36.6243).' },
];

const COLUMNAS_FUENTES = [
  { key: 'dato', header: 'Dato de la solicitud' },
  { key: 'real', header: 'Fuente real en la empresa', izq: true, ajustar: true },
  { key: 'demo', header: 'En la demostración', izq: true, ajustar: true },
];

const PASOS = [
  ['Mensualidad sin IVA: ', 'P = Mensualidad con IVA / (1 + IVA)'],
  ['Costo operativo mensual: ', 'C_op = ancho de banda + soporte + mantenimiento + administración'],
  ['Depreciación en línea recta: ', 'D = I₀ / vida útil'],
  ['Flujo que le queda a la empresa cada mes: ', 'FEO = (P − C_op − D)(1 − T) + D'],
  ['Valor presente neto: ', 'VPN = −I₀ + FEO·(P/A, i, n) + S·(P/F, i, n)'],
  ['Índice de rentabilidad: ', 'IR = (VPN + I₀) / I₀'],
  ['VPN mensual equivalente (para comparar plazos distintos): ', 'VAE = VPN / (P/A, i, n)'],
];

const Formula = ({ children }) => <span className="formula">{children}</span>;

export default function ComoFunciona() {
  return (
    <>
      <PageHeader eyebrow="Metodología" titulo="Cómo funciona el evaluador">
        Lo que entra, cómo se calcula y por qué se decide así.
      </PageHeader>

      <Panel titulo="1. Qué cambia y qué queda fijo">
        <div className="estructura">
          <BloqueCosto titulo="Cambia en cada solicitud (variables independientes)" valor="Inversión, mensualidad, costo operativo, plazo y tipo de cliente" />
          <BloqueCosto titulo="Fijo durante la evaluación (variables controladas)" valor="WACC, IR, IVA, vida útil, plazo máximo, % de rescate y margen mínimo" nocaja />
          <BloqueCosto titulo="Lo que se mide (variables dependientes)" valor="VPN, índice de rentabilidad, TIR, PRI, PRID, mensualidad y plazo mínimos, y la decisión" />
        </div>
      </Panel>

      <Panel titulo="2. ¿De dónde salen los datos que varían?">
        <DataTable columns={COLUMNAS_FUENTES} rows={FUENTES} rowKey={(f) => f.dato} />
        <p className="nota mt-md">
          El botón <strong>Usar datos de demostración</strong> llena valores aleatorios dentro de esos rangos, solo para mostrar en vivo que la decisión
          cambia cuando cambian los datos. Esos resultados se marcan como “Datos de demostración”.
        </p>
      </Panel>

      <Panel titulo="3. Cálculo paso a paso">
        <ol>
          {PASOS.slice(0, 4).map(([t, f]) => <li key={f}>{t}<Formula>{f}</Formula></li>)}
          <li>Tasa de descuento: <Formula>WACC = (E/V)·Ke + (D/V)·Kd·(1 − T)</Formula> y <Formula>i = (1 + WACC)^(1/12) − 1</Formula></li>
          {PASOS.slice(4).map(([t, f]) => <li key={f}>{t}<Formula>{f}</Formula></li>)}
        </ol>
      </Panel>

      <Panel titulo="4. La regla de decisión">
        <p>
          Una solicitud debe crear valor con holgura, no solo cubrir el costo del dinero. El análisis de sensibilidad mostró que una solicitud con poco
          margen (el Caso 2, con IR = 1.06) deja de convenir si la mensualidad baja solo 5 %. Por eso se exige un <strong>margen mínimo</strong>:
        </p>
        <p className="formula">ACEPTAR si VPN ≥ 10 % de la inversión, es decir, IR ≥ 1.10</p>
        <ul>
          <li><Pill clase="ok">ACEPTAR</Pill> IR ≥ 1.10 con el plazo pedido.</li>
          <li><Pill clase="warn">CONDICIONAR</Pill> No llega a 1.10, pero sí llega con un plazo de hasta 36 meses. Se ofrece ese plazo, la mensualidad mínima o un cargo de instalación.</li>
          <li><Pill clase="bad">RECHAZAR</Pill> Ni con 36 meses llega a 1.10.</li>
        </ul>
        <p>Los límites del intervalo se despejan de la ecuación del VPN:</p>
        <p className="formula">I₀,máx = [(P − C_op)(1 − T)(P/A) + S(P/F)] / [1 + m − (T / vida útil)(P/A)]</p>
        <p className="formula">Mensualidad mínima sin IVA = P − (VPN − m·I₀) / [(1 − T)(P/A)]</p>
        <p>donde m = 0.10 es el margen mínimo.</p>
      </Panel>

      <Panel titulo="5. Validación">
        <p>
          El archivo <code>src/tests/features/modelo/modelo.test.js</code> comprueba automáticamente que la página da los mismos resultados que el Excel y
          que el cálculo manual (Caso 2: VPN C$ 747.96, TIR 16.95 %, PRI 21.57 y PRID 23.84 meses; los seis casos; el criterio rápido y la sensibilidad).
          Diferencia máxima: menos de C$ 0.01.
        </p>
      </Panel>
    </>
  );
}
