import { cx } from '../../utils/cx';
import { cs, pct } from '../modelo/formato';

/** Bloque con borde a la izquierda: título, monto y aclaración. nocaja = no sale dinero (borde punteado). */
export function BloqueCosto({ titulo, valor, detalle, nocaja = false }) {
  return (
    <div className={cx('bloque', nocaja && 'nocaja')}>
      <span>{titulo}</span>
      <strong>{valor}</strong>
      {detalle && <span>{detalle}</span>}
    </div>
  );
}

/** ¿Qué es cada costo? Inversión, costo operativo, depreciación, IR e ingreso sin IVA. */
export default function EstructuraCostos({ ev }) {
  const s = ev.solicitud, prm = ev.prm, n = s.plazo;
  const irTotal = ev.flujo.reduce((a, r) => a + r.ir, 0);
  return (
    <div className="estructura">
      <BloqueCosto titulo="Inversión inicial (se paga una vez, mes 0)" valor={cs(s.inversion)} detalle="Costo de instalación. Se recupera con los pagos." />
      <BloqueCosto titulo="Costo operativo mensual (sale de caja cada mes)" valor={cs(ev.C) + ' /mes'} detalle={`Suma del desglose · ${cs(ev.C * n)} en ${n} meses`} />
      <BloqueCosto titulo="Depreciación (no sale dinero)" valor={cs(ev.D) + ' /mes'} detalle={`Inversión ÷ ${prm.vidaUtil} meses. Baja el IR en ${cs(ev.D * prm.tasaIR)} /mes`} nocaja />
      <BloqueCosto titulo={`IR (${pct(prm.tasaIR, 0)} de la utilidad)`} valor={cs(irTotal / n) + ' /mes'} detalle={`${cs(irTotal)} en ${n} meses`} />
      <BloqueCosto titulo="Ingreso sin IVA" valor={cs(ev.P) + ' /mes'} detalle={`El IVA (${pct(prm.iva, 0)}) no es de la empresa`} />
    </div>
  );
}
