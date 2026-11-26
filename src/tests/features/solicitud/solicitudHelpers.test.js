import { borradorDe, conPlan, estaLista, solicitudDe, solicitudVacia } from '../../../features/solicitud/solicitudHelpers';
import { CASOS_PRUEBA, PLANES, evaluar } from '../../../features/modelo/modelo';
import { opcionesParaAceptar, tituloDecision } from '../../../features/solicitud/decisionTextos';

describe('solicitudHelpers', () => {
  it('la solicitud vacía no está lista para evaluar', () => {
    expect(estaLista(solicitudDe(solicitudVacia()))).toBe(false);
  });

  it('ida y vuelta: caso de prueba → borrador → solicitud da los mismos números', () => {
    const c = CASOS_PRUEBA[1];
    const s = solicitudDe(borradorDe(c));
    expect(s).toMatchObject({ tipo: c.tipo, plazo: c.plazo, inversion: c.inversion, mensualidad: c.mensualidad, equipo: c.equipo, costos: c.costos });
    expect(estaLista(s)).toBe(true);
  });

  it('el plazo se limita a 1–60 meses y se redondea', () => {
    expect(solicitudDe({ ...solicitudVacia(), plazo: '90' }).plazo).toBe(60);
    expect(solicitudDe({ ...solicitudVacia(), plazo: '12.6' }).plazo).toBe(13);
    expect(solicitudDe({ ...solicitudVacia(), plazo: '' }).plazo).toBe(0);
  });

  it('cambiar el tipo carga la mensualidad y los costos del plan', () => {
    const b = conPlan(solicitudVacia(), 'Empresarial');
    expect(Number(b.mensualidad)).toBe(PLANES.Empresarial.mensualidad);
    expect(solicitudDe(b).costos).toEqual(PLANES.Empresarial.costos);
  });
});

describe('decisionTextos', () => {
  it('una solicitud aceptada no necesita opciones', () => {
    const ev = evaluar(CASOS_PRUEBA[0]);
    expect(ev.decision).toBe('ACEPTAR');
    expect(tituloDecision(ev.decision)).toBe('Se acepta.');
    expect(opcionesParaAceptar(ev)).toEqual([]);
  });

  it('el Caso 2 se condiciona y la opción recomendada es alargar el contrato', () => {
    const ev = evaluar(CASOS_PRUEBA[1]);
    expect(ev.decision).toBe('CONDICIONAR');
    expect(opcionesParaAceptar(ev)[0].titulo).toBe('Alargar el contrato');
  });
});
