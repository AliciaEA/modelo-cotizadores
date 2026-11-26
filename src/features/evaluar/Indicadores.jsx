import KpiGrid from '../../components/custom/card/KpiGrid';
import { cs, cs0, num, pct } from '../modelo/formato';

/** Los números detrás del veredicto: principales y secundarios. */
export default function Indicadores({ ev }) {
  const s = ev.solicitud, prm = ev.prm;
  const principales = [
    { k: 'VPN', v: cs(ev.vpn), n: 'Valor creado, en dinero de hoy. Se exige ' + cs0(ev.vpnExigido) },
    { k: 'Índice de rentabilidad', v: num(ev.ir), n: 'C$ que vuelven por cada C$ 1. La meta es ' + num(1 + prm.margenMinimo) },
    { k: 'TIR anual', v: pct(ev.tirA), n: 'Contra un costo del dinero de ' + pct(ev.wacc) },
    { k: 'Recuperación (PRID)', v: ev.prid ? ev.prid.toFixed(1) + ' meses' : 'No se recupera', n: 'De ' + s.plazo + ' meses de contrato' },
  ];
  const secundarios = [
    { k: 'Le queda cada mes (FEO)', v: cs(ev.feo), n: 'Después de costos e IR' },
    { k: 'Mensualidad mínima', v: cs(ev.mensualidadMinConIVA), n: 'Con IVA, para cumplir el margen' },
    { k: 'Plazo mínimo', v: ev.plazoMinimo ? ev.plazoMinimo + ' meses' : 'Más de 60', n: 'Para cumplir el margen' },
    { k: 'CAUE mensual', v: cs(ev.caue), n: 'Costo equivalente por mes, después de IR' },
  ];
  return (
    <>
      <KpiGrid items={principales} />
      <KpiGrid items={secundarios} secundarios />
    </>
  );
}
