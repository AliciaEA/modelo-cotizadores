/*
 * ui.js — Piezas de pantalla compartidas por todas las páginas:
 * formato de moneda, menú, guardado en localStorage, formulario de solicitud y barras de intervalo.
 */
(function () {
  'use strict';
  const M = window.Modelo;

  // ---------------- Formato (siempre C$) ----------------
  const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const cs = (v) => (v == null || !isFinite(v)) ? '—' : (v < 0 ? '−C$\u00a0' + nf2.format(-v) : 'C$\u00a0' + nf2.format(v));
  const cs0 = (v) => (v == null || !isFinite(v)) ? '—' : (v < 0 ? '−C$\u00a0' + nf0.format(-v) : 'C$\u00a0' + nf0.format(v));
  const pct = (v, d = 2) => (v == null || !isFinite(v)) ? '—' : (v * 100).toFixed(d) + ' %';
  const num = (v, d = 2) => (v == null || !isFinite(v)) ? '—' : new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  const meses = (v) => (v == null || !isFinite(v)) ? 'No se recupera en el plazo' : v.toFixed(1) + ' meses';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------- localStorage (con try/catch: puede estar bloqueado) ----------------
  const leer = (clave, defecto) => {
    try { const v = localStorage.getItem('cot.' + clave); return v ? JSON.parse(v) : defecto; } catch (e) { return defecto; }
  };
  const guardar = (clave, valor) => { try { localStorage.setItem('cot.' + clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ } };
  const borrar = (clave) => { try { localStorage.removeItem('cot.' + clave); } catch (e) { } };

  const parametros = () => Object.assign({}, M.PARAMETROS_BASE, leer('parametros', {}));
  const parametrosModificados = () => Object.keys(leer('parametros', {})).length > 0;
  const solicitudesGuardadas = () => leer('solicitudes', []);
  const copia = (o) => JSON.parse(JSON.stringify(o));

  // ---------------- Menú ----------------
  const PAGINAS = [
    ['index.html', 'Evaluar'], ['comparar.html', 'Comparar'], ['casos.html', 'Casos'],
    ['sensibilidad.html', 'Sensibilidad'], ['parametros.html', 'Parámetros'], ['como-funciona.html', 'Cómo funciona']
  ];
  function menu() {
    const actual = location.pathname.split('/').pop() || 'index.html';
    const header = document.createElement('header');
    header.className = 'topbar';
    header.innerHTML = `
      <a class="marca" href="index.html">Cotizadores</a>
      <nav>${PAGINAS.map(([href, txt]) => `<a href="${href}" class="${href === actual ? 'activo' : ''}">${txt}</a>`).join('')}</nav>`;
    document.body.prepend(header);
    if (parametrosModificados()) {
      const aviso = document.createElement('div');
      aviso.className = 'aviso-param';
      aviso.innerHTML = 'Está usando parámetros de empresa modificados. <a href="parametros.html">Ver o restaurar</a>';
      header.after(aviso);
    }
    const pie = document.createElement('footer');
    pie.className = 'pie';
    pie.innerHTML = 'Trabajo de curso de Ingeniería Económica · Universidad Americana · 2026 · Equipo Cotizadores. ' +
      'Todos los cálculos se hacen en su navegador; nada se envía a ningún servidor.';
    document.body.append(pie);
  }

  // ---------------- Formulario de una solicitud ----------------
  const AYUDA = {
    inversion: 'Sale de la cotización técnica de la instalación (fibra, mano de obra, equipos). La empresa ya la conoce.',
    equipo: 'Valor del ONT/router que se recupera al terminar el contrato, en córdobas.',
    mensualidad: 'Precio del plan que elige el cliente, con IVA (tarifario de Ventas).',
    costos: 'Lo que le cuesta a la empresa, cada mes, mantener a este cliente conectado. Sale de contabilidad.',
    plazo: 'Duración del contrato que firmaría el cliente.'
  };

  /**
   * Crea el formulario dentro de `cont`. Llama a onChange(solicitud) cada vez que cambia algo.
   * Devuelve { obtener(), poner(solicitud) }.
   */
  function formularioSolicitud(cont, solicitudInicial, onChange, prefijo = 'f') {
    let s = copia(solicitudInicial);
    const id = (k) => `${prefijo}-${k}`;
    cont.innerHTML = `
      <label class="campo ancho"><span>Nombre o identificación</span>
        <input id="${id('nombre')}" type="text" maxlength="80"></label>
      <label class="campo"><span>Tipo de cliente</span>
        <select id="${id('tipo')}"><option>Residencial</option><option>Empresarial</option></select></label>
      <label class="campo"><span>Plazo del contrato <em>meses</em></span>
        <input id="${id('plazo')}" type="number" min="1" max="60" step="1">
        <small>${AYUDA.plazo}</small></label>
      <label class="campo"><span>Inversión inicial (costo de instalación) <em>C$</em></span>
        <input id="${id('inversion')}" type="number" min="1" step="0.01">
        <small>${AYUDA.inversion}</small></label>
      <label class="campo"><span>Mensualidad que paga el cliente, con IVA <em>C$/mes</em></span>
        <input id="${id('mensualidad')}" type="number" min="0" step="0.01">
        <small>${AYUDA.mensualidad}</small></label>
      <label class="campo"><span>Equipo que se recupera al final <em>C$</em></span>
        <input id="${id('equipo')}" type="number" min="0" step="0.01">
        <small>${AYUDA.equipo}</small></label>
      <fieldset class="costos ancho">
        <legend>Costo operativo mensual <em>C$/mes</em></legend>
        <small>${AYUDA.costos}</small>
        ${M.COMPONENTES_COSTO.map(c => `
          <label class="fila-costo"><span>${c.nombre}</span>
            <input id="${id('c-' + c.clave)}" type="number" min="0" step="0.01" data-costo="${c.clave}"></label>`).join('')}
        <div class="fila-costo total"><span>= Costo operativo mensual (suma)</span><strong id="${id('ctotal')}"></strong></div>
      </fieldset>`;

    const $ = (k) => cont.querySelector('#' + id(k));
    function poner(nueva) {
      s = copia(nueva);
      $('nombre').value = s.nombre || '';
      $('tipo').value = s.tipo;
      $('plazo').value = s.plazo;
      $('inversion').value = s.inversion;
      $('mensualidad').value = s.mensualidad;
      $('equipo').value = s.equipo;
      M.COMPONENTES_COSTO.forEach(c => { $('c-' + c.clave).value = s.costos[c.clave] ?? 0; });
      $('ctotal').textContent = cs(M.costoOperativo(s.costos));
    }
    function leerForm() {
      s.nombre = $('nombre').value;
      s.plazo = Math.max(1, Math.min(60, Math.round(Number($('plazo').value) || 1)));
      s.inversion = Number($('inversion').value) || 0;
      s.mensualidad = Number($('mensualidad').value) || 0;
      s.equipo = Number($('equipo').value) || 0;
      s.costos = {};
      M.COMPONENTES_COSTO.forEach(c => { s.costos[c.clave] = Number($('c-' + c.clave).value) || 0; });
      delete s.demo;
      $('ctotal').textContent = cs(M.costoOperativo(s.costos));
    }
    cont.addEventListener('input', (e) => {
      if (e.target === $('tipo')) return;
      leerForm(); onChange(copia(s));
    });
    $('tipo').addEventListener('change', () => {
      // Al cambiar el tipo se cargan la mensualidad y los costos de ese plan
      leerForm();
      s.tipo = $('tipo').value;
      const plan = M.PLANES[s.tipo];
      s.mensualidad = plan.mensualidad;
      s.costos = copia(plan.costos);
      poner(s); onChange(copia(s));
    });
    poner(s);
    return { obtener: () => copia(s), poner: (n) => { poner(n); onChange(copia(s)); } };
  }

  // ---------------- Barra de intervalo (verde / amarillo / rojo) ----------------
  /**
   * zonas: [{hasta, clase, texto}] en orden ascendente; max: final de la escala; actual: marcador.
   */
  function barraIntervalo(zonas, max, actual, etiquetaActual) {
    const pos = (v) => Math.max(0, Math.min(100, (v / max) * 100));
    let desde = 0;
    const tramos = zonas.map(z => {
      const ancho = pos(z.hasta) - pos(desde);
      const html = `<div class="tramo ${z.clase}" style="width:${ancho}%" title="${esc(z.texto)}"></div>`;
      desde = z.hasta; return html;
    }).join('');
    const marcas = zonas.slice(0, -1).map(z => `<span class="marca-lim" style="left:${pos(z.hasta)}%">${cs0(z.hasta)}</span>`).join('');
    return `
      <div class="barra">
        <div class="tramos">${tramos}</div>
        <div class="marcador" style="left:${pos(actual)}%"><span>${esc(etiquetaActual)}</span></div>
        <div class="limites">${marcas}</div>
      </div>
      <div class="leyenda">${zonas.map(z => `<span><i class="${z.clase}"></i>${esc(z.texto)}</span>`).join('')}</div>`;
  }

  const claseDecision = (d) => ({ ACEPTAR: 'ok', CONDICIONAR: 'warn', RECHAZAR: 'bad' }[d]);

  /** Título corto del veredicto. */
  const tituloDecision = (d) => ({ ACEPTAR: 'Se acepta.', CONDICIONAR: 'Se acepta con condición.', RECHAZAR: 'No se acepta.' }[d]);

  /** Frase que explica la decisión en córdobas (sin hablar de "VPN mayor que cero"). */
  function fraseDecision(ev) {
    const margen = pct(ev.prm.margenMinimo, 0);
    const colchon = `la empresa pide un colchón del ${margen} de la inversión, es decir ${cs0(ev.vpnExigido)}, para cubrir errores en las estimaciones`;
    if (ev.vpn < 0) {
      return `Con estas condiciones la empresa pierde ${cs0(-ev.vpn)} en dinero de hoy: los pagos no alcanzan a cubrir el costo del dinero (${pct(ev.wacc)} anual). ` +
        `Para aceptarla tendría que ganar al menos ${cs0(ev.vpnExigido)}.`;
    }
    if (ev.vpn < ev.vpnExigido) {
      return `Hoy la solicitud crea ${cs0(ev.vpn)} de valor. Es positivo, pero ${colchon}. Le faltan ${cs0(ev.vpnExigido - ev.vpn)}.`;
    }
    return `Hoy la solicitud crea ${cs0(ev.vpn)} de valor, más que el colchón que pide la empresa (${cs0(ev.vpnExigido)}, el ${margen} de la inversión). Le sobran ${cs0(ev.vpn - ev.vpnExigido)}.`;
  }

  /** Opciones concretas para volver aceptable una solicitud. La primera es la recomendada. */
  function opciones(ev) {
    const s = ev.solicitud, lista = [];
    if (ev.decision === 'ACEPTAR') return lista;
    if (ev.plazoMinimo && ev.plazoMinimo <= ev.prm.plazoMaximo) {
      lista.push({ titulo: 'Alargar el contrato', monto: ev.plazoMinimo + ' meses', detalle: `En vez de ${s.plazo}. Es el cambio más sencillo de negociar.` });
    }
    const dif = ev.mensualidadMinConIVA - s.mensualidad;
    lista.push({ titulo: 'Subir la mensualidad', monto: cs(ev.mensualidadMinConIVA), detalle: `Con IVA. Son ${cs(dif)} más al mes, con ${s.plazo} meses.` });
    lista.push({ titulo: 'Cobrar instalación', monto: cs(ev.cargo), detalle: 'Un cargo único al firmar, sin IVA.' });
    return lista;
  }

  function recomendacion(ev) {
    if (ev.decision === 'ACEPTAR') return 'Instalar con el plazo solicitado.';
    const op = [];
    if (ev.plazoMinimo && ev.plazoMinimo <= ev.prm.plazoMaximo) op.push(`un contrato de al menos ${ev.plazoMinimo} meses`);
    op.push(`una mensualidad de al menos ${cs(ev.mensualidadMinConIVA)} con IVA`);
    op.push(`un cargo de instalación de ${cs(ev.cargo)} sin IVA`);
    if (ev.decision === 'CONDICIONAR') return 'Ofrecer al cliente una de estas opciones: ' + op.join(', o ') + '.';
    return 'No instalar. Ni con el plazo máximo conviene; solo procedería con ' + op.join(', o ') + '.';
  }

  window.UI = {
    cs, cs0, pct, num, meses, esc, leer, guardar, borrar, parametros, parametrosModificados, solicitudesGuardadas, copia,
    menu, formularioSolicitud, barraIntervalo, claseDecision, tituloDecision, fraseDecision, opciones, recomendacion
  };
  document.addEventListener('DOMContentLoaded', menu);
})();
