import KpiGrid from '../../components/custom/card/KpiGrid';
import { derivados } from '../modelo/modelo';
import { num, pct } from '../modelo/formato';

/** Lo que resulta de los parámetros: Ke, D/V, WACC, tasa mensual e IR mínimo. */
export default function Derivados({ prm }) {
  const d = derivados(prm);
  const items = [
    { k: 'Costo del capital propio (Ke)', v: pct(d.ke), n: '1 + Ke = (1 + f)(1 + p)(1 + r)' },
    { k: 'Proporción de deuda (D/V)', v: pct(d.dv, 0), n: 'D/V = 1 − E/V' },
    { k: 'WACC anual', v: pct(d.wacc), n: 'WACC = (E/V)Ke + (D/V)Kd(1 − T)' },
    { k: 'Tasa mensual equivalente (i)', v: pct(d.i, 4), n: 'i = (1 + WACC)^(1/12) − 1' },
    { k: 'Índice de rentabilidad mínimo', v: num(1 + prm.margenMinimo), n: 'Se acepta si IR ≥ este valor' },
  ];
  return <KpiGrid items={items} className="mt-0" />;
}
