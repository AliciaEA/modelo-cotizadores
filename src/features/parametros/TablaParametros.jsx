import DataTable from '../../components/custom/table/DataTable';
import InputParametro from './InputParametro';
import { DEFINICIONES, ETIQUETAS_TIPO } from './definicionesParametros';
import { PARAMETROS_BASE } from '../modelo/modelo';

/** Tabla editable de parámetros, con su tipo, fuente y cuándo cambian. */
export default function TablaParametros({ prm, onCambiar }) {
  const columnas = [
    { key: 'nombre', header: 'Parámetro', ajustar: true, style: () => ({ minWidth: 150 }) },
    {
      key: 'valor',
      header: 'Valor',
      render: (d) => (
        <>
          <InputParametro
            // la clave reinicia la casilla cuando el valor cambia desde fuera (p. ej. "Restaurar")
            key={prm[d.clave]}
            valor={prm[d.clave]}
            porcentaje={d.unidad === '%'}
            cambiado={prm[d.clave] !== PARAMETROS_BASE[d.clave]}
            aria-label={d.nombre}
            onCommit={(v) => onCambiar(d.clave, v)}
          />
          {' '}{d.unidad}
        </>
      ),
    },
    { key: 'tipo', header: 'Tipo', izq: true, render: (d) => <span className={`tag ${d.tipo}`}>{ETIQUETAS_TIPO[d.tipo]}</span> },
    { key: 'fuente', header: 'Fuente o base', izq: true, ajustar: true, style: () => ({ minWidth: 200 }) },
    { key: 'cuando', header: '¿Cuándo cambia?', izq: true, ajustar: true, style: () => ({ minWidth: 160 }) },
  ];
  return <DataTable columns={columnas} rows={DEFINICIONES} rowKey={(d) => d.clave} />;
}
