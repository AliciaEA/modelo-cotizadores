/** Encabezado de página: antetítulo, título y bajada. */
export default function PageHeader({ eyebrow, titulo, children }) {
  return (
    <>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{titulo}</h1>
      {children && <p className="sub">{children}</p>}
    </>
  );
}
