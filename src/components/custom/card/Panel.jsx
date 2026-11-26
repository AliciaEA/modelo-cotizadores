import { cx } from '../../../utils/cx';

/** Tarjeta blanca con borde. titulo opcional (h2 por defecto; nivel=3 para h3). */
export default function Panel({ titulo, nivel = 2, as: Etiqueta = 'div', className, children, ...props }) {
  const Titulo = `h${nivel}`;
  return (
    <Etiqueta className={cx('panel', className)} {...props}>
      {titulo && <Titulo>{titulo}</Titulo>}
      {children}
    </Etiqueta>
  );
}
