import Pill from '../../components/custom/ui/Pill';
import { claseDecision } from './decisionTextos';

/** ACEPTAR / CONDICIONAR / RECHAZAR con su color. */
export default function DecisionPill({ decision }) {
  return <Pill clase={claseDecision(decision)}>{decision}</Pill>;
}
