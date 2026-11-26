import { lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { PAGINAS } from './paginas';

// Lazy loading de cada página (code splitting): Chart.js solo se descarga en las páginas con gráficas
const Evaluar = lazy(() => import('../pages/Evaluar'));
const Comparar = lazy(() => import('../pages/Comparar'));
const Casos = lazy(() => import('../pages/Casos'));
const Sensibilidad = lazy(() => import('../pages/Sensibilidad'));
const Parametros = lazy(() => import('../pages/Parametros'));
const CostosOperativos = lazy(() => import('../pages/CostosOperativos'));
const ComoFunciona = lazy(() => import('../pages/ComoFunciona'));

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Evaluar />} />
        <Route path="comparar" element={<Comparar />} />
        <Route path="casos" element={<Casos />} />
        <Route path="sensibilidad" element={<Sensibilidad />} />
        <Route path="parametros" element={<Parametros />} />
        <Route path="costos" element={<CostosOperativos />} />
        <Route path="como-funciona" element={<ComoFunciona />} />

        {/* Enlaces viejos de la versión HTML (index.html, comparar.html, …) */}
        {PAGINAS.filter((p) => p.legado).map((p) => (
          <Route key={p.legado} path={p.legado} element={<Navigate to={p.path} replace />} />
        ))}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
