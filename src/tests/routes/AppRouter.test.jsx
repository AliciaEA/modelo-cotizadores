import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppProvider from '../../app/AppProvider';
import AppRouter from '../../routes/AppRouter';

const abrir = (ruta) => render(
  <AppProvider>
    <MemoryRouter initialEntries={[ruta]}>
      <AppRouter />
    </MemoryRouter>
  </AppProvider>,
);

describe('AppRouter', () => {
  beforeEach(() => localStorage.clear());

  it('muestra el menú con todas las páginas y marca la actual', async () => {
    abrir('/como-funciona');
    expect(await screen.findByRole('heading', { level: 1, name: 'Cómo funciona el evaluador' })).toBeInTheDocument();
    const actual = screen.getByRole('link', { name: 'Cómo funciona' });
    expect(actual).toHaveAttribute('aria-current', 'page');
    for (const nombre of ['Evaluar', 'Comparar', 'Casos', 'Sensibilidad', 'Parámetros']) {
      expect(screen.getByRole('link', { name: nombre })).toBeInTheDocument();
    }
  });

  it('redirige las direcciones viejas *.html a la ruta nueva', async () => {
    abrir('/parametros.html');
    expect(await screen.findByRole('heading', { level: 1, name: 'Parámetros de la empresa' })).toBeInTheDocument();
  });

  it('una ruta desconocida vuelve a Evaluar', async () => {
    abrir('/no-existe');
    expect(await screen.findByRole('heading', { level: 1, name: '¿Conviene instalar el servicio a este cliente?' })).toBeInTheDocument();
  });

  it('avisa cuando hay parámetros modificados', async () => {
    localStorage.setItem('cot.parametros', JSON.stringify({ iva: 0.2 }));
    abrir('/parametros');
    expect(await screen.findByText(/parámetros de empresa modificados/)).toBeInTheDocument();
  });
});
