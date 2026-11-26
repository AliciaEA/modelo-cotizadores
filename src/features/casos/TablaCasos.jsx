import { X } from 'lucide-react';
import DataTable from '../../components/custom/table/DataTable';
import Button from '../../components/custom/ui/Button';
import DecisionPill from '../solicitud/DecisionPill';
import { cs, num, pct } from '../modelo/formato';

/** Resultados de los casos de prueba y de las solicitudes guardadas (estas se pueden borrar). */
export default function TablaCasos({ filas, onBorrar }) {
  const columnas = [
    { key: 'etiqueta', header: 'Caso' },
    { key: 'nombre', header: 'Descripción', izq: true, render: (f) => f.s.nombre },
    { key: 'decision', header: 'Decisión', izq: true, render: (f) => <DecisionPill decision={f.ev.decision} /> },
    { key: 'inversion', header: 'Inversión', render: (f) => cs(f.s.inversion) },
    { key: 'mensualidad', header: 'Mensualidad', render: (f) => cs(f.s.mensualidad) },
    { key: 'costo', header: 'Costo op.', render: (f) => cs(f.ev.C) },
    { key: 'plazo', header: 'Plazo', render: (f) => f.s.plazo + ' m' },
    { key: 'feo', header: 'FEO', render: (f) => cs(f.ev.feo) },
    { key: 'vpn', header: 'VPN', render: (f) => cs(f.ev.vpn) },
    { key: 'exigido', header: 'VPN exigido', render: (f) => cs(f.ev.vpnExigido) },
    { key: 'ir', header: 'Índ. rent.', render: (f) => num(f.ev.ir) },
    { key: 'tir', header: 'TIR anual', render: (f) => pct(f.ev.tirA, 1) },
    { key: 'prid', header: 'PRID', render: (f) => (f.ev.prid ? f.ev.prid.toFixed(1) : 'No se recupera') },
    { key: 'mensMin', header: 'Mensualidad mín.', render: (f) => cs(f.ev.mensualidadMinConIVA) },
    { key: 'plazoMin', header: 'Plazo mín.', render: (f) => (f.ev.plazoMinimo ? f.ev.plazoMinimo + ' m' : '> 60 m') },
    {
      key: 'borrar',
      header: '',
      render: (f) => f.guardada >= 0 && (
        <Button variant="peligro" title="Borrar" aria-label={`Borrar ${f.s.nombre}`} onClick={() => onBorrar(f.guardada)}>
          <X size={14} aria-hidden="true" />
        </Button>
      ),
    },
  ];
  return <DataTable columns={columnas} rows={filas} rowKey={(f) => f.etiqueta} />;
}
