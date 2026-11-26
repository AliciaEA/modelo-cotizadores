import ComboBox from '../../components/custom/ui/ComboBox';
import { CASOS_PRUEBA } from '../modelo/modelo';
import { useSolicitudes } from '../../hooks/useSolicitudes';

/**
 * Lista para cargar un caso de prueba o una solicitud guardada.
 * No queda nada elegido: al escoger, llama a onElegir(solicitud) y vuelve a "Cargar un caso…".
 */
export default function SelectorSolicitud({ onElegir, ariaLabel = 'Cargar un caso de prueba o una solicitud guardada' }) {
  const { guardadas } = useSolicitudes();

  const opciones = [
    { grupo: 'Casos de prueba', opciones: CASOS_PRUEBA.map((c, k) => ({ value: 'p' + k, label: `${c.id} – ${c.nombre}` })) },
    { grupo: 'Guardadas', opciones: guardadas.map((c, k) => ({ value: 'g' + k, label: c.nombre })) },
  ];

  const elegir = (v) => {
    const fuente = v[0] === 'p' ? CASOS_PRUEBA : guardadas;
    const s = fuente[Number(v.slice(1))];
    if (s) onElegir(s);
  };

  return <ComboBox value="" options={opciones} onChange={elegir} placeholder="Cargar un caso…" ariaLabel={ariaLabel} />;
}
