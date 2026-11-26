import { useMemo } from 'react';
import { Download } from 'lucide-react';
import PageHeader from '../components/custom/page/PageHeader';
import Panel from '../components/custom/card/Panel';
import NotaPie from '../components/custom/page/NotaPie';
import Button from '../components/custom/ui/Button';
import Grafica from '../components/charts/Grafica';
import TablaCasos from '../features/casos/TablaCasos';
import CriterioRapido from '../features/casos/CriterioRapido';
import { exportarCasosCsv } from '../features/casos/exportarCsv';
import { vpnCasos } from '../features/graficas/configGraficas';
import { CASOS_PRUEBA, evaluar } from '../features/modelo/modelo';
import { useParametros } from '../hooks/useParametros';
import { useSolicitudes } from '../hooks/useSolicitudes';

export default function Casos() {
  const { prm } = useParametros();
  const { guardadas, borrarSolicitud } = useSolicitudes();

  const filas = useMemo(() => [
    ...CASOS_PRUEBA.map((s) => ({ etiqueta: s.id, s, guardada: -1 })),
    ...guardadas.map((s, k) => ({ etiqueta: 'G' + (k + 1), s, guardada: k })),
  ].map((f) => ({ ...f, ev: evaluar(f.s, prm) })), [guardadas, prm]);

  const grafica = useMemo(() => vpnCasos(filas), [filas]);

  return (
    <>
      <PageHeader eyebrow="Validación" titulo="Casos de prueba y solicitudes guardadas">
        Las seis solicitudes con las que se validó el modelo, más las que usted guarde desde “Evaluar”. Las guardadas quedan solo en este navegador.
      </PageHeader>

      <Panel titulo="Resultados">
        <TablaCasos filas={filas} onBorrar={borrarSolicitud} />
        <NotaPie>
          Con la regla vigente (VPN de al menos el 10 % de la inversión), el Caso 2 se condiciona: gana, pero con tan poco margen que una baja del 5 % en la mensualidad lo vuelve no rentable.
        </NotaPie>
        <div className="botones">
          <Button leftIcon={<Download size={16} aria-hidden="true" />} onClick={() => exportarCasosCsv(filas)}>Descargar tabla (CSV)</Button>
        </div>
      </Panel>

      <Panel titulo="VPN de cada solicitud contra el VPN exigido">
        <Grafica config={grafica} label="VPN de cada solicitud contra el VPN exigido" />
        <NotaPie>Verde: aceptar · amarillo: condicionar · rojo: rechazar. El rombo marca el VPN exigido (10 % de la inversión) de cada solicitud.</NotaPie>
      </Panel>

      <Panel titulo="Criterio rápido: inversión máxima que se acepta sin más cálculo">
        <p className="sub">Si la inversión de una solicitud es menor o igual que el valor de su celda, se acepta. Se recalcula si cambian los parámetros.</p>
        <CriterioRapido prm={prm} />
      </Panel>
    </>
  );
}
