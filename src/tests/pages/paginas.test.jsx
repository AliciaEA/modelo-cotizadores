import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

describe('Páginas', () => {
  beforeEach(() => localStorage.clear());

  it('Evaluar: al cargar el Caso 2 muestra el veredicto y las opciones', async () => {
    const user = userEvent.setup();
    abrir('/');
    expect(await screen.findByText(/Escriba la inversión, la mensualidad y el plazo/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cargar un caso de prueba o una solicitud guardada' }));
    await user.click(screen.getByRole('option', { name: /^C2 –/ }));

    expect(await screen.findByText('Se acepta con condición.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Residencial a distancia media (≈300 m)' })).toBeInTheDocument();
    expect(screen.getByText('Alargar el contrato')).toBeInTheDocument();
  });

  it('Evaluar: escribir los datos a mano recalcula y guardar la solicitud la lleva a Casos', async () => {
    const user = userEvent.setup();
    abrir('/');
    await user.type(await screen.findByLabelText(/Plazo del contrato/), '24');
    await user.type(screen.getByLabelText(/Inversión inicial/), '4280.58');
    await user.type(screen.getByLabelText(/Mensualidad que paga/), '1150');
    expect(await screen.findByText('Se acepta.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nombre o identificación'), 'Cliente de prueba');
    await user.click(screen.getByRole('button', { name: 'Guardar solicitud' }));
    expect(JSON.parse(localStorage.getItem('cot.solicitudes'))[0].nombre).toBe('Cliente de prueba');

    await user.click(screen.getByRole('link', { name: 'Casos' }));
    expect(await screen.findByRole('cell', { name: 'Cliente de prueba' }, { timeout: 5000 })).toBeInTheDocument();
  });

  it('Evaluar: el formulario siempre está visible y los números se escriben con comas de miles', async () => {
    const user = userEvent.setup();
    abrir('/');
    const inversion = await screen.findByLabelText(/Inversión inicial/);
    await user.type(inversion, '4280.58');
    expect(inversion).toHaveValue('4,280.58');
    expect(screen.queryByRole('button', { name: /Ocultar el formulario|Editar datos/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Mensualidad que paga/)).toBeVisible();
  });

  it('Comparar: con dos casos dice cuál conviene', async () => {
    const user = userEvent.setup();
    abrir('/comparar');
    await user.click(await screen.findByRole('button', { name: 'Cargar caso en A' }));
    await user.click(screen.getByRole('option', { name: /^C1 –/ }));
    await user.click(screen.getByRole('button', { name: 'Cargar caso en B' }));
    await user.click(screen.getByRole('option', { name: /^C3 –/ }));
    expect(await screen.findByText('Conviene más la solicitud A')).toBeInTheDocument();
  });

  it('Casos, Sensibilidad y Parámetros se dibujan sin errores', async () => {
    const { unmount } = abrir('/casos');
    const tablaCasos = await screen.findByRole('heading', { name: 'Resultados' });
    expect(within(tablaCasos.closest('.panel')).getAllByRole('row')).toHaveLength(7); // encabezado + 6 casos
    unmount();

    const s = abrir('/sensibilidad');
    expect(await screen.findByRole('heading', { name: 'Diagrama de tornado' })).toBeInTheDocument();
    s.unmount();

    abrir('/parametros');
    expect(await screen.findByText('WACC anual')).toBeInTheDocument();
  });

  it('Parámetros: cambiar uno avisa en todas las páginas y "Restaurar" lo quita', async () => {
    const user = userEvent.setup();
    abrir('/parametros');
    const iva = await screen.findByRole('textbox', { name: 'IVA' });
    await user.clear(iva);
    await user.type(iva, '20{Enter}');
    expect(await screen.findByText(/parámetros de empresa modificados/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('cot.parametros'))).toEqual({ iva: 0.2 });

    await user.click(screen.getByRole('button', { name: 'Restaurar valores base del informe' }));
    expect(screen.queryByText(/parámetros de empresa modificados/)).not.toBeInTheDocument();
  });
});
