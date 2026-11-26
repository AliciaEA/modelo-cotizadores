import Panel from '../../components/custom/card/Panel';
import BarraIntervalo from './BarraIntervalo';
import { cs, cs0 } from '../modelo/formato';

/** Zonas de la mensualidad: rechazar (abajo) → condicionar → aceptar (arriba). */
function zonasMensualidad(ev) {
  const im = ev.intervalo.mensualidad, plazo = ev.solicitud.plazo;
  const max = Math.max(im.verdeDesde * 1.35, im.actual * 1.15);
  const lim1 = Math.max(0, Math.min(im.amarilloDesde, im.verdeDesde));
  const zonas = [
    { hasta: lim1, clase: 'bad', texto: `Rechazar: menos de ${cs(lim1)}` },
    { hasta: Math.max(lim1, im.verdeDesde), clase: 'warn', texto: `Condicionar: entre ${cs(lim1)} y ${cs(im.verdeDesde)} (con más plazo)` },
    { hasta: max, clase: 'ok', texto: `Aceptar: desde ${cs(im.verdeDesde)} con ${plazo} meses` },
  ];
  const zona = im.actual >= im.verdeDesde
    ? 'en la zona verde'
    : im.actual >= lim1
      ? `en la zona amarilla, a ${cs0(Math.ceil(im.verdeDesde - im.actual))} de la verde`
      : `en la zona roja, a ${cs0(Math.ceil(lim1 - im.actual))} de la amarilla`;
  return { zonas, max, actual: im.actual, conclusion: `Esta solicitud cobra ${cs0(im.actual)} al mes: está ${zona}.` };
}

/** Zonas de la inversión: aceptar (abajo) → condicionar → rechazar (arriba). */
function zonasInversion(ev) {
  const iv = ev.intervalo.inversion, plazo = ev.solicitud.plazo;
  const max = Math.max(iv.amarilloHasta * 1.35, iv.actual * 1.1);
  const limite = Math.max(iv.verdeHasta, iv.amarilloHasta);
  const zonas = [
    { hasta: iv.verdeHasta, clase: 'ok', texto: `Aceptar: hasta ${cs(iv.verdeHasta)} con ${plazo} meses` },
    { hasta: limite, clase: 'warn', texto: `Condicionar: hasta ${cs(iv.amarilloHasta)} (con ${ev.prm.plazoMaximo} meses o un cargo)` },
    { hasta: max, clase: 'bad', texto: `Rechazar: más de ${cs(limite)}` },
  ];
  return { zonas, max, actual: iv.actual };
}

export default function IntervalosDecision({ ev }) {
  const m = zonasMensualidad(ev), inv = zonasInversion(ev);
  return (
    <Panel className="mt-lg">
      <h3 className="mt-0">Hasta dónde se acepta y desde dónde se rechaza</h3>
      <p className="sub sin-margen">Cada barra deja fijo todo lo demás y mueve un solo dato.</p>
      <h3>Mensualidad con IVA</h3>
      <BarraIntervalo zonas={m.zonas} max={m.max} actual={m.actual} etiqueta={'Esta solicitud: ' + cs0(m.actual)} />
      <h3>Inversión inicial</h3>
      <BarraIntervalo zonas={inv.zonas} max={inv.max} actual={inv.actual} etiqueta={'Esta solicitud: ' + cs0(inv.actual)} />
      <p className="conclusion">{m.conclusion}</p>
    </Panel>
  );
}
