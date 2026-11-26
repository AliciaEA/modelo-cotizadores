/*
 * graficas.js — Gráficas con Chart.js (incluido en js/vendor para que funcione sin internet).
 */
(function () {
  'use strict';
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const fmt = (v) => (v < 0 ? '−C$ ' : 'C$ ') + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 0 });

  if (window.Chart) { Chart.defaults.font.family = '"DM Sans", system-ui, sans-serif'; Chart.defaults.font.size = 12; }

  function base(titleX, titleY) {
    const txt = css('--muted'), line = css('--line');
    return {
      responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { labels: { color: css('--text') } },
        tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmt(c.parsed.y)}` } } },
      scales: {
        x: { title: { display: true, text: titleX, color: txt }, ticks: { color: txt }, grid: { color: line } },
        y: { title: { display: true, text: titleY, color: txt }, ticks: { color: txt, callback: (v) => typeof v === 'number' ? fmt(v) : v }, grid: { color: line } }
      }
    };
  }

  function reemplazar(prev, canvasId, config) {
    if (prev) prev.destroy();
    return new Chart(document.getElementById(canvasId), config);
  }

  /** Flujo acumulado simple y descontado (PRI y PRID). */
  function acumulado(canvasId, ev, prev) {
    const labels = ev.flujo.map(r => r.t);
    const opts = base('Mes del contrato', 'C$ acumulados');
    return reemplazar(prev, canvasId, {
      type: 'line',
      data: { labels, datasets: [
        { label: 'Acumulado simple', data: ev.flujo.map(r => r.acum), borderColor: css('--accent'), backgroundColor: css('--accent'), pointRadius: 0, borderWidth: 2 },
        { label: 'Acumulado descontado', data: ev.flujo.map(r => r.acumDesc), borderColor: css('--warn'), backgroundColor: css('--warn'), pointRadius: 0, borderWidth: 2 },
        { label: 'Cero (recuperado)', data: labels.map(() => 0), borderColor: css('--bad'), borderDash: [6, 4], pointRadius: 0, borderWidth: 1 }
      ] },
      options: opts
    });
  }

  /** Tornado: rango de VPN entre −20 % y +20 % de cada variable. */
  function tornado(canvasId, sens, vpnBase, exigido, prev) {
    const orden = [...sens].sort((a, b) => b.rango - a.rango);
    const opts = base('VPN (C$)', '');
    opts.indexAxis = 'y';
    opts.scales.y.ticks.callback = function (v) { return this.getLabelForValue(v); };
    opts.plugins.tooltip.callbacks.label = (c) => `${c.dataset.label}: VPN ${fmt(c.raw[1])}`;
    return reemplazar(prev, canvasId, {
      type: 'bar',
      data: { labels: orden.map(v => v.nombre), datasets: [
        { label: 'Variable −20 %', data: orden.map(v => [vpnBase, v.valores[0]]), backgroundColor: css('--bad') },
        { label: 'Variable +20 %', data: orden.map(v => [vpnBase, v.valores[6]]), backgroundColor: css('--ok') }
      ] },
      options: Object.assign(opts, { plugins: Object.assign(opts.plugins, {
        subtitle: { display: true, text: `VPN base ${fmt(vpnBase)} · VPN exigido ${fmt(exigido)}`, color: css('--muted') } }) })
    });
  }

  /** Araña: VPN contra % de cambio de cada variable. */
  function arana(canvasId, sens, variaciones, exigido, prev) {
    const colores = ['#3b6ea5', '#2e7d4f', '#b3412f', '#c9822b', '#7a5ea8', '#8a8173'];
    const opts = base('Cambio de la variable (%)', 'VPN (C$)');
    return reemplazar(prev, canvasId, {
      type: 'line',
      data: { labels: variaciones.map(d => (d > 0 ? '+' : '') + Math.round(d * 100) + ' %'), datasets: [
        ...sens.map((v, k) => ({ label: v.nombre, data: v.valores, borderColor: colores[k], backgroundColor: colores[k], borderWidth: 2, pointRadius: 3 })),
        { label: 'VPN exigido', data: variaciones.map(() => exigido), borderColor: css('--bad'), borderDash: [6, 4], pointRadius: 0, borderWidth: 1 }
      ] },
      options: opts
    });
  }

  /** VPN de cada caso con colores por decisión. */
  function vpnCasos(canvasId, filas, prev) {
    const color = { ACEPTAR: css('--ok'), CONDICIONAR: css('--warn'), RECHAZAR: css('--bad') };
    const opts = base('Solicitud', 'VPN (C$)');
    opts.plugins.legend = { display: false };
    return reemplazar(prev, canvasId, {
      type: 'bar',
      data: { labels: filas.map(f => f.etiqueta), datasets: [
        { label: 'VPN', data: filas.map(f => f.ev.vpn), backgroundColor: filas.map(f => color[f.ev.decision]) },
        { type: 'line', label: 'VPN exigido', data: filas.map(f => f.ev.vpnExigido), borderColor: css('--text'), pointStyle: 'rectRot', pointRadius: 6, backgroundColor: css('--text'), showLine: false }
      ] },
      options: opts
    });
  }

  window.Graficas = { acumulado, tornado, arana, vpnCasos };
})();
