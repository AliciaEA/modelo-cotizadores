import Campo from '../../components/custom/ui/Campo';
import ComboBox from '../../components/custom/ui/ComboBox';
import InputNumero from '../../components/custom/ui/InputNumero';
import { PLANES, costoOperativo } from '../modelo/modelo';
import { cs } from '../modelo/formato';

const AYUDA = {
  inversion: 'Sale de la cotización técnica de la instalación (fibra, mano de obra, equipos). La empresa ya la conoce.',
  equipo: 'Valor del ONT/router que se recupera al terminar el contrato, en córdobas.',
  mensualidad: 'Precio del plan que elige el cliente, con IVA (tarifario de Ventas).',
  plazo: 'Duración del contrato que firmaría el cliente.',
};

const TIPOS = Object.keys(PLANES).map((t) => ({ value: t, label: t }));

/**
 * Formulario de una solicitud. form = resultado de useSolicitudForm().
 * prefijo: distingue los id cuando hay dos formularios en la misma página (Comparar A y B).
 */
export default function SolicitudForm({ form, prefijo = 'f' }) {
  const { borrador: b, solicitud, cambiarCampo, cambiarTipo } = form;
  const id = (k) => `${prefijo}-${k}`;

  return (
    <div className="form">
      <Campo label="Nombre o identificación" ancho>
        <input id={id('nombre')} type="text" maxLength={80} value={b.nombre} onChange={(e) => cambiarCampo('nombre', e.target.value)} />
      </Campo>
      <Campo label="Tipo de cliente">
        <ComboBox id={id('tipo')} value={b.tipo} options={TIPOS} onChange={cambiarTipo} />
      </Campo>
      <Campo label="Plazo del contrato" unidad="meses" ayuda={AYUDA.plazo}>
        <InputNumero id={id('plazo')} valor={b.plazo} onCambio={(v) => cambiarCampo('plazo', v)} />
      </Campo>
      <Campo label="Inversión inicial (costo de instalación)" unidad="C$" ayuda={AYUDA.inversion}>
        <InputNumero id={id('inversion')} valor={b.inversion} onCambio={(v) => cambiarCampo('inversion', v)} />
      </Campo>
      <Campo label="Mensualidad que paga el cliente, con IVA" unidad="C$/mes" ayuda={AYUDA.mensualidad}>
        <InputNumero id={id('mensualidad')} valor={b.mensualidad} onCambio={(v) => cambiarCampo('mensualidad', v)} />
      </Campo>
      <Campo label="Equipo que se recupera al final" unidad="C$" ayuda={AYUDA.equipo}>
        <InputNumero id={id('equipo')} valor={b.equipo} onCambio={(v) => cambiarCampo('equipo', v)} />
      </Campo>
      <p className="sub ancho sin-margen">
        Costo operativo mensual de este tipo de cliente: <strong>{cs(costoOperativo(solicitud.costos))}</strong>.
        Se toma de la pestaña “Costos operativos”.
      </p>
    </div>
  );
}
