/** Etiqueta redondeada de color: clase = "ok" | "warn" | "bad". */
export default function Pill({ clase, children }) {
  return <span className={`pill ${clase}`}>{children}</span>;
}
