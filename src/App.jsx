import { BrowserRouter } from 'react-router-dom';
import AppProvider from './app/AppProvider';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <AppProvider>
      {/* basename = "base" de vite.config.js (/modelo-cotizadores/ en GitHub Pages) */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRouter />
      </BrowserRouter>
    </AppProvider>
  );
}
