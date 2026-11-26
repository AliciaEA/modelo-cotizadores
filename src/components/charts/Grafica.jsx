import { useEffect, useRef } from 'react';
import { Chart } from '../../features/graficas/chartSetup';

/**
 * Lienzo de Chart.js. Recibe la configuración ya armada (memorizada con useMemo en quien la usa):
 * cada vez que cambia, se destruye la gráfica anterior y se dibuja la nueva.
 */
export default function Grafica({ config, label }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const grafica = new Chart(canvasRef.current, config);
    return () => grafica.destroy();
  }, [config]);

  return (
    <div className="chart-box">
      <canvas ref={canvasRef} role="img" aria-label={label} />
    </div>
  );
}
