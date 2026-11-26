import Decision from '../../components/custom/card/Decision';
import { claseDecision, fraseDecision, tituloDecision } from '../solicitud/decisionTextos';

export default function Veredicto({ ev }) {
  return (
    <Decision clase={claseDecision(ev.decision)} titulo={tituloDecision(ev.decision)}>
      <p>{fraseDecision(ev)}</p>
    </Decision>
  );
}
