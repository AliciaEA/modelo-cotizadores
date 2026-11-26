import { Link } from 'react-router-dom';

export default function AvisoParametros() {
  return (
    <div className="aviso-param" role="status">
      Está usando parámetros de empresa modificados. <Link to="/parametros">Ver o restaurar</Link>
    </div>
  );
}
