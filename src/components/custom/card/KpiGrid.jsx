import { cx } from '../../../utils/cx';

/** Un indicador: nombre (k), valor grande (v) y nota (n). */
export function Kpi({ k, v, n }) {
  return (
    <div className="kpi">
      <div className="k">{k}</div>
      <div className="v">{v}</div>
      <div className="n">{n}</div>
    </div>
  );
}

/** Rejilla de indicadores. items: [{ k, v, n }]. secundarios = valores más chicos. */
export default function KpiGrid({ items, secundarios = false, className }) {
  return (
    <div className={cx('kpis', secundarios && 'secundarios', className)}>
      {items.map((it) => <Kpi key={it.k} {...it} />)}
    </div>
  );
}
