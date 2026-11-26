import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen, Settings2 } from 'lucide-react';
import PageHeader from '../components/custom/page/PageHeader';
import Paso from '../components/custom/page/Paso';
import Panel from '../components/custom/card/Panel';
import PanelLateral from '../components/custom/panel/PanelLateral';
import Button from '../components/custom/ui/Button';
import EtiquetaDemo from '../components/custom/ui/EtiquetaDemo';
import SolicitudForm from '../features/solicitud/SolicitudForm';
import SelectorSolicitud from '../features/solicitud/SelectorSolicitud';
import { useSolicitudForm } from '../features/solicitud/useSolicitudForm';
import { estaLista } from '../features/solicitud/solicitudHelpers';
import ResumenSolicitud from '../features/evaluar/ResumenSolicitud';
import ResultadosEvaluacion from '../features/evaluar/ResultadosEvaluacion';
import { evaluar, solicitudDemo } from '../features/modelo/modelo';
import { useParametros } from '../hooks/useParametros';
import { useSolicitudes } from '../hooks/useSolicitudes';

const TITULO = '¿Conviene instalar el servicio a este cliente?';

export default function Evaluar() {
  const { prm } = useParametros();
  const { borradorEvaluar, setBorradorEvaluar, guardarSolicitud, recordarUltima } = useSolicitudes();
  const form = useSolicitudForm(borradorEvaluar, setBorradorEvaluar);
  const { solicitud } = form;
  const [recienGuardada, setRecienGuardada] = useState(false);

  const ev = useMemo(() => (estaLista(solicitud) ? evaluar(solicitud, prm) : null), [solicitud, prm]);

  // La última solicitud evaluada queda disponible en "Sensibilidad"
  useEffect(() => { if (ev) recordarUltima(solicitud); }, [ev, solicitud, recordarUltima]);

  // "Guardada ✓" durante un momento
  useEffect(() => {
    if (!recienGuardada) return undefined;
    const t = setTimeout(() => setRecienGuardada(false), 1500);
    return () => clearTimeout(t);
  }, [recienGuardada]);

  const guardar = () => {
    guardarSolicitud(solicitud);
    setRecienGuardada(true);
  };

  const secciones = [
    {
      id: 'cargar',
      titulo: 'Cargar',
      icono: FolderOpen,
      contenido: (
        <div className="pilas">
          <SelectorSolicitud onElegir={form.cargar} />
          <Button variant="enlace" title="Llena valores aleatorios realistas. Solo para la demostración." onClick={() => form.cargar(solicitudDemo())}>
            Usar datos de demostración
          </Button>
        </div>
      ),
    },
    {
      id: 'config',
      titulo: 'Configuración',
      icono: Settings2,
      contenido: (
        <>
          <p className="sub">WACC, IVA, impuesto, vida útil y margen mínimo que usa todo el evaluador.</p>
          <div className="pilas">
            <Link className="boton" to="/parametros">Cambiar parámetros</Link>
            <Link className="boton" to="/costos">Cambiar costos operativos</Link>
          </div>
        </>
      ),
    },
  ];

  return (
    <div className="con-lateral">
      <div className="principal">
        <PageHeader eyebrow="Evaluación de solicitud" titulo={(ev && solicitud.nombre) || TITULO}>
          Todos los montos están en córdobas (C$). El resultado se actualiza solo al cambiar un dato.
        </PageHeader>

        <Paso n={1}>Los datos <EtiquetaDemo visible={form.borrador.demo} /></Paso>
        <section className="panel">
          <ResumenSolicitud ev={ev} />
          <div className="editor">
            <SolicitudForm form={form} />
          </div>
          <div className="botones">
            <Button variant="primario" onClick={guardar}>{recienGuardada ? 'Guardada ✓' : 'Guardar solicitud'}</Button>
          </div>
        </section>

        {ev ? (
          <ResultadosEvaluacion ev={ev} />
        ) : (
          <Panel className="mt-lg">
            <p className="sub sin-margen">
              Escriba la inversión, la mensualidad y el plazo del contrato para ver el veredicto. También puede cargar un caso desde la columna de la derecha.
            </p>
          </Panel>
        )}
      </div>

      <PanelLateral secciones={secciones} />
    </div>
  );
}
