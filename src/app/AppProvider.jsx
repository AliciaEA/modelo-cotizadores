import { ParametrosProvider } from './ParametrosProvider';
import { SolicitudesProvider } from './SolicitudesProvider';
import { CostosProvider } from './CostosProvider';

export default function AppProvider({ children }) {
  return (
    <ParametrosProvider>
      <CostosProvider>
        <SolicitudesProvider>
          {children}
        </SolicitudesProvider>
      </CostosProvider>
    </ParametrosProvider>
  );
}
