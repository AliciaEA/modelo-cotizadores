import { useMemo, useState } from 'react';
import { FolderOpen, Settings2 } from 'lucide-react';
import PageHeader from '../components/custom/page/PageHeader';
import Paso from '../components/custom/page/Paso';
import Panel from '../components/custom/card/Panel';
import NotaPie from '../components/custom/page/NotaPie';
import PanelLateral from '../components/custom/panel/PanelLateral';
import Button from '../components/custom/ui/Button';
import Campo from '../components/custom/ui/Campo';
import InputNumero from '../components/custom/ui/InputNumero';
import EtiquetaDemo from '../components/custom/ui/EtiquetaDemo';
import SolicitudForm from '../features/solicitud/SolicitudForm';
import SelectorSolicitud from '../features/solicitud/SelectorSolicitud';
import { useSolicitudForm } from '../features/solicitud/useSolicitudForm';
import { estaLista, solicitudVacia } from '../features/solicitud/solicitudHelpers';
import VeredictoComparacion from '../features/comparar/VeredictoComparacion';
import TablaComparacion from '../features/comparar/TablaComparacion';
import { comparar, evaluar, solicitudDemo } from '../features/modelo/modelo';
import { useParametros } from '../hooks/useParametros';

/** Sección "Cargar en A/B" del panel lateral. */
function seccionCargar(letra, form) {
  return {
    id: 'cargar-' + letra,
    titulo: 'Cargar en ' + letra,
    icono: FolderOpen,
    corto: letra,
    contenido: (
      <div className="pilas">
        <SelectorSolicitud onElegir={form.cargar} ariaLabel={'Cargar caso en ' + letra} />
        <Button variant="demo" onClick={() => form.cargar(solicitudDemo())}>Datos de demostración</Button>
      </div>
    ),
  };
}

export default function Comparar() {
  const { prm } = useParametros();
  // Arranca vacío: las dos solicitudes se llenan desde cero o cargando un caso
  const [borradorA, setBorradorA] = useState(solicitudVacia);
  const [borradorB, setBorradorB] = useState(solicitudVacia);
  const [presupuestoTexto, setPresupuestoTexto] = useState('');
  const formA = useSolicitudForm(borradorA, setBorradorA);
  const formB = useSolicitudForm(borradorB, setBorradorB);
  const presupuesto = Number(presupuestoTexto) || 0;

  const resultado = useMemo(() => {
    if (!estaLista(formA.solicitud) || !estaLista(formB.solicitud)) return null;
    const a = evaluar(formA.solicitud, prm), b = evaluar(formB.solicitud, prm);
    return { a, b, r: comparar(a, b, presupuesto) };
  }, [formA.solicitud, formB.solicitud, prm, presupuesto]);

  const secciones = [
    seccionCargar('A', formA),
    seccionCargar('B', formB),
    {
      id: 'config',
      titulo: 'Configuración',
      icono: Settings2,
      contenido: (
        <Campo label="Presupuesto para instalar" unidad="C$ (opcional)" ayuda="Si una solicitud cuesta más que el presupuesto, queda fuera.">
          <InputNumero
            id="presupuesto"
            placeholder="Déjelo vacío si no hay límite"
            valor={presupuestoTexto}
            onCambio={setPresupuestoTexto}
          />
        </Campo>
      ),
    },
  ];

  return (
    <div className="con-lateral">
      <div className="principal">
        <PageHeader eyebrow="Comparación" titulo="Comparar dos solicitudes">
          Se evalúa cada una por separado y luego se ve en cuál conviene más invertir. Sirve cuando no hay dinero para atender las dos.
        </PageHeader>

        <Paso n={1}>Ingrese las dos solicitudes</Paso>
        <div className="grid g2">
          {[['A', formA], ['B', formB]].map(([letra, form]) => (
            <Panel key={letra} as="section" titulo={<>Solicitud {letra} <EtiquetaDemo visible={form.borrador.demo} /></>}>
              <SolicitudForm form={form} prefijo={'f' + letra} />
            </Panel>
          ))}
        </div>

        <Paso n={2}>El resultado</Paso>
        <Panel>
          {resultado
            ? <VeredictoComparacion r={resultado.r} margenMinimo={prm.margenMinimo} />
            : <p className="sub sin-margen">Llene la inversión, la mensualidad y el plazo de las dos solicitudes para ver cuál conviene.</p>}
        </Panel>

        <Panel titulo="Indicadores lado a lado" className="mt-md">
          {resultado && (
            <TablaComparacion
              {...resultado}
              presupuesto={presupuesto}
              nombreA={formA.solicitud.nombre}
              nombreB={formB.solicitud.nombre}
            />
          )}
          <NotaPie>
            <strong>¿Por qué el VAE?</strong> Si los plazos son distintos, comparar el VPN no es justo: una solicitud de 36 meses tiene más meses para
            acumular valor. El VAE reparte el VPN en cuotas mensuales iguales (VAE = VPN × (A/P, i, n)), así que compara el valor que crea cada solicitud por mes.
          </NotaPie>
        </Panel>
      </div>

      <PanelLateral secciones={secciones} />
    </div>
  );
}
